// Steps 1 and 2 (PLAN.en.md 4.2): read every page.
// - A PDF page with a sound text layer: its text, no OCR.
// - Any other page: the page image from Cloudinary, read by tesseract.js (lines with boxes).
// - A page under 70% OCR confidence: Gemini reads the image instead (no boxes on that page).
//   The image itself cannot be redacted; the upload consent says so (decision M-11).
//   If Gemini fails, the Tesseract text is kept.
const storage = require("../storage");
const ocr = require("./ocr");
const gemini = require("./gemini");
const { checkPageText, readPdfPages } = require("./pdfText");
const withRetry = require("../../utils/withRetry");
const AnalysisError = require("./AnalysisError");

const MIN_CONFIDENCE = 70;

const toLines = (texts) => texts.map((text) => ({ text, box: null }));

function splitLines(text) {
  return String(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

// Width and height from the JPEG header (the SOF marker), so line boxes can be drawn to scale.
function jpegSize(buffer) {
  let offset = 2;
  while (offset + 9 < buffer.length) {
    const marker = buffer[offset + 1];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }
    offset += 2 + buffer.readUInt16BE(offset + 2);
  }
  return { width: null, height: null };
}

async function download(url) {
  try {
    return await storage.fetchBytes(url);
  } catch (err) {
    if (err.status === 404) throw new AnalysisError("FILE_MISSING", "File is gone from Cloudinary");
    throw err;
  }
}

async function readImage(file, pageInFile) {
  const page = file.format === "pdf" ? pageInFile : null;
  const image = await download(storage.pageImageUrl(file.publicId, { page, grayscale: true }));
  const result = await ocr.readPage(image);
  const lines = result.lines.map((line) => ({
    text: line.text,
    box: { x: line.bbox.x0, y: line.bbox.y0, w: line.bbox.x1 - line.bbox.x0, h: line.bbox.y1 - line.bbox.y0 },
  }));
  const ocrPage = { ...jpegSize(image), source: "ocr", confidence: Math.round(result.confidence), lines };
  if (result.confidence >= MIN_CONFIDENCE) return ocrPage;

  try {
    const texts = await withRetry(() => gemini.readPageImage(image));
    if (texts.length > 0) return { ...ocrPage, source: "gemini", lines: toLines(texts) };
  } catch (err) {
    console.warn(
      `Gemini OCR failed for ${file.publicId} page ${pageInFile}; keeping Tesseract text:`,
      err.message,
    );
  }
  return ocrPage;
}

async function readOnePage(file, pageInFile, pdfText) {
  if (pdfText !== undefined && checkPageText(pdfText).sound) {
    return {
      width: null,
      height: null,
      source: "pdf_text",
      confidence: null,
      lines: toLines(splitLines(pdfText)),
    };
  }
  return readImage(file, pageInFile);
}

// doc.files in page order. onPage(number) runs before each page; checkTime() throws after the time limit.
// Returns pages shaped like Document.pages.
async function readPages(doc, { onPage, checkTime }) {
  const pages = [];
  for (const [fileIndex, file] of doc.files.entries()) {
    let pdfTexts = [];
    if (file.format === "pdf") {
      const bytes = await withRetry(() => download(storage.originalUrl(file.publicId, "pdf")));
      pdfTexts = await readPdfPages(bytes);
    }
    for (let pageInFile = 1; pageInFile <= file.pageCount; pageInFile++) {
      checkTime();
      const number = pages.length + 1;
      await onPage(number);
      const page = await withRetry(() => readOnePage(file, pageInFile, pdfTexts[pageInFile - 1]));
      pages.push({ number, file: fileIndex, pageInFile, ...page });
    }
  }
  return pages;
}

module.exports = { readPages, jpegSize };
