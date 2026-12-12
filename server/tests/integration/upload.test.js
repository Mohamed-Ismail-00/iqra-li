// Upload signature, document creation, retry, page images, questions and the realtime token.
// Cloudinary checks, the background job, Gemini and Ably are mocked.
jest.mock("../../src/jobs/analyzeDocument", () => jest.fn(async () => {}));
jest.mock("../../src/services/uploadCheck", () => ({ checkUploadedFiles: jest.fn() }));
jest.mock("../../src/services/analysis/gemini", () => ({ answerQuestion: jest.fn() }));
jest.mock("../../src/services/realtime", () => ({
  publishToUser: jest.fn(),
  createTokenRequest: jest.fn(async (userId, reviewIds) => ({ userId, reviewIds })),
}));

const mongoose = require("mongoose");
const { clearDatabase, makeUser, loginAs, makeDocument, makeType } = require("../helpers");
const analyzeDocument = require("../../src/jobs/analyzeDocument");
const { checkUploadedFiles } = require("../../src/services/uploadCheck");
const gemini = require("../../src/services/analysis/gemini");
const storage = require("../../src/services/storage");
const Clause = require("../../src/models/Clause");
const ReviewRequest = require("../../src/models/ReviewRequest");

beforeEach(async () => {
  await clearDatabase();
  jest.clearAllMocks();
});
afterAll(() => mongoose.disconnect());

describe("upload and analysis routes", () => {
  test("POST /uploads/sign signs for the user's own folder; reviewers cannot upload", async () => {
    const user = await makeUser();
    const res = await (await loginAs(user)).post("/api/v1/uploads/sign");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      folder: `docs/${user._id}`,
      type: "authenticated",
      allowed_formats: "jpg,png,pdf",
    });
    expect(res.body.signature).toMatch(/^[a-f0-9]{40}$/);
    expect(res.body.api_secret).toBeUndefined();

    const reviewer = await loginAs(await makeUser({ role: "reviewer" }));
    expect((await reviewer.post("/api/v1/uploads/sign")).status).toBe(403);
  });

  test("POST /documents without consent is 400 CONSENT_REQUIRED and checks nothing", async () => {
    const agent = await loginAs(await makeUser());
    const res = await agent.post("/api/v1/documents").send({ title: "عقد", files: ["docs/x/a"] });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("CONSENT_REQUIRED");
    expect(checkUploadedFiles).not.toHaveBeenCalled();
  });

  test("POST /documents answers 202, starts the job, and a second upload is 409 ANALYSIS_RUNNING", async () => {
    const user = await makeUser({ language: "en" });
    const files = [{ publicId: `docs/${user._id}/a1`, format: "jpg", bytes: 1000, pageCount: 1 }];
    checkUploadedFiles.mockResolvedValue(files);
    const agent = await loginAs(user);
    const body = { title: " My lease ", files: [`docs/${user._id}/a1`], consent: true };

    const res = await agent.post("/api/v1/documents").send(body);

    expect(res.status).toBe(202);
    expect(res.body).toMatchObject({ title: "My lease", status: "queued", language: "en", pageCount: 1 });
    expect(res.body.files).toBeUndefined();
    expect(analyzeDocument).toHaveBeenCalledWith(expect.anything());
    expect(String(analyzeDocument.mock.calls[0][0])).toBe(res.body._id);

    const again = await agent.post("/api/v1/documents").send(body);
    expect(again.status).toBe(409);
    expect(again.body.code).toBe("ANALYSIS_RUNNING");
  });

  test("POST /documents/:id/retry works only on a failed document", async () => {
    const user = await makeUser();
    const done = await makeDocument(user, { status: "done" });
    const failed = await makeDocument(user, { status: "failed", errorCode: "AI_FAILED" });
    const agent = await loginAs(user);

    expect((await agent.post(`/api/v1/documents/${done._id}/retry`)).body.code).toBe("INVALID_STATE");

    const res = await agent.post(`/api/v1/documents/${failed._id}/retry`);
    expect(res.status).toBe(202);
    expect(res.body).toMatchObject({ status: "queued", errorCode: null });
    expect(analyzeDocument).toHaveBeenCalledTimes(1);
  });

  test("GET /documents/:id/pages/:n sends the image privately; others get 404", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    const fetchBytes = jest.spyOn(storage, "fetchBytes").mockResolvedValue(Buffer.from([0xff, 0xd8, 0xff]));
    const agent = await loginAs(owner);

    const res = await agent.get(`/api/v1/documents/${doc._id}/pages/1`);

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toBe("image/jpeg");
    expect(res.headers["cache-control"]).toBe("private, no-store");
    expect(fetchBytes.mock.calls[0][0]).toMatch(/\/image\/authenticated\/s--.+--\/c_limit,w_2000\//);
    expect((await agent.get(`/api/v1/documents/${doc._id}/pages/2`)).status).toBe(404);
    expect((await agent.get(`/api/v1/documents/${doc._id}/pages/9`)).status).toBe(400);

    const stranger = await loginAs(await makeUser());
    expect((await stranger.get(`/api/v1/documents/${doc._id}/pages/1`)).status).toBe(404);
  });

  test("POST /documents/:id/questions answers only with a clause that exists", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner, { status: "done" });
    await Clause.create({ document: doc._id, order: 1, key: "c1", text: "غرامة 500 جنيه", page: 1 });
    const agent = await loginAs(owner);
    const ask = () =>
      agent.post(`/api/v1/documents/${doc._id}/questions`).send({ question: "لو اتأخرت؟ 01012345678" });

    gemini.answerQuestion.mockResolvedValueOnce({ found: true, clauseId: "c1", answer: "هتدفع 500 جنيه." });
    const found = await ask();
    expect(found.status).toBe(200);
    expect(found.body).toMatchObject({ found: true, clauseKey: "c1", answer: "هتدفع 500 جنيه." });
    expect(gemini.answerQuestion.mock.calls[0][0].question).toBe("لو اتأخرت؟ [PHONE]");

    gemini.answerQuestion.mockResolvedValueOnce({ found: true, clauseId: "c9", answer: "made up" });
    expect((await ask()).body).toEqual({ found: false, answer: null, clauseId: null, clauseKey: null });
  });

  test("questions before the analysis is done are 409 INVALID_STATE", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner, { status: "processing" });
    const res = await (
      await loginAs(owner)
    )
      .post(`/api/v1/documents/${doc._id}/questions`)
      .send({ question: "ايه ده؟" });

    expect(res.status).toBe(409);
    expect(res.body.code).toBe("INVALID_STATE");
  });

  test("GET /realtime/token covers the user's own review chats", async () => {
    const owner = await makeUser();
    const doc = await makeDocument(owner);
    const type = await makeType("rental");
    const review = await ReviewRequest.create({ document: doc._id, user: owner._id, type: type._id });
    await ReviewRequest.create({ document: doc._id, user: (await makeUser())._id, type: type._id });

    const res = await (await loginAs(owner)).get("/api/v1/realtime/token");

    expect(res.status).toBe(200);
    expect(res.body.reviewIds).toEqual([String(review._id)]);
  });
});
