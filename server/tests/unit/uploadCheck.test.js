// Cloudinary is mocked: these tests check our rules, not the network.
jest.mock("../../src/services/storage", () => ({
  userFolder: (userId) => `docs/${userId}`,
  getFileInfo: jest.fn(),
  originalUrl: (publicId) => `https://cloudinary.test/${publicId}`,
  fetchFirstBytes: jest.fn(),
}));
const storage = require("../../src/services/storage");
const { checkUploadedFiles } = require("../../src/services/uploadCheck");

const USER = "665000000000000000000001";
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
const PDF = Buffer.from("%PDF");

beforeEach(() => jest.resetAllMocks());

describe("uploadCheck", () => {
  test("accepts own JPEGs and returns them in page order", async () => {
    storage.getFileInfo.mockResolvedValue({ format: "jpg", bytes: 2000, pages: 1 });
    storage.fetchFirstBytes.mockResolvedValue(JPEG);

    const files = await checkUploadedFiles(USER, [`docs/${USER}/a1`, `docs/${USER}/b2`]);

    expect(files).toEqual([
      { publicId: `docs/${USER}/a1`, format: "jpg", bytes: 2000, pageCount: 1 },
      { publicId: `docs/${USER}/b2`, format: "jpg", bytes: 2000, pageCount: 1 },
    ]);
  });

  test("a file outside the user's folder is BAD_FILE, before any Cloudinary call", async () => {
    await expect(checkUploadedFiles(USER, ["docs/665000000000000000000002/a1"])).rejects.toMatchObject({
      status: 400,
      code: "BAD_FILE",
    });
    await expect(checkUploadedFiles(USER, [`docs/${USER}/../x`])).rejects.toMatchObject({ code: "BAD_FILE" });
    expect(storage.getFileInfo).not.toHaveBeenCalled();
  });

  test("a missing file or wrong magic bytes is BAD_FILE", async () => {
    storage.getFileInfo.mockResolvedValueOnce(null);
    await expect(checkUploadedFiles(USER, [`docs/${USER}/gone`])).rejects.toMatchObject({ code: "BAD_FILE" });

    storage.getFileInfo.mockResolvedValueOnce({ format: "png", bytes: 100, pages: 1 });
    storage.fetchFirstBytes.mockResolvedValueOnce(JPEG); // says png, is not
    await expect(checkUploadedFiles(USER, [`docs/${USER}/fake`])).rejects.toMatchObject({ code: "BAD_FILE" });
  });

  test("size and page limits answer 413 TOO_LARGE", async () => {
    storage.getFileInfo.mockResolvedValueOnce({ format: "jpg", bytes: 9 * 1024 * 1024, pages: 1 });
    await expect(checkUploadedFiles(USER, [`docs/${USER}/big`])).rejects.toMatchObject({
      status: 413,
      code: "TOO_LARGE",
    });

    storage.getFileInfo.mockResolvedValueOnce({ format: "pdf", bytes: 5000, pages: 6 });
    storage.fetchFirstBytes.mockResolvedValueOnce(PDF);
    await expect(checkUploadedFiles(USER, [`docs/${USER}/long`])).rejects.toMatchObject({
      code: "TOO_LARGE",
    });
  });

  test("a PDF must be the only file", async () => {
    storage.getFileInfo
      .mockResolvedValueOnce({ format: "pdf", bytes: 5000, pages: 2 })
      .mockResolvedValueOnce({ format: "jpg", bytes: 5000, pages: 1 });
    storage.fetchFirstBytes.mockResolvedValueOnce(PDF).mockResolvedValueOnce(JPEG);

    await expect(checkUploadedFiles(USER, [`docs/${USER}/p`, `docs/${USER}/j`])).rejects.toMatchObject({
      code: "BAD_FILE",
    });
  });
});
