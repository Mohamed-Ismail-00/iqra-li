const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

// Small parts that always belong to one document are embedded (lecture 9: embed or reference).
const boxSchema = new mongoose.Schema({ x: Number, y: Number, w: Number, h: Number }, { _id: false });

const lineSchema = new mongoose.Schema(
  {
    text: { type: String, default: "" }, // stored after redaction
    box: { type: boxSchema, default: null },
  },
  { _id: false },
);

const fileSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true },
    format: { type: String, enum: ["jpg", "png", "pdf"], required: true },
    bytes: { type: Number, min: 1 },
    pageCount: { type: Number, min: 1, max: 5, default: 1 },
  },
  { _id: false },
);

const pageSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true, min: 1, max: 5 },
    file: { type: Number, required: true, min: 0 },
    pageInFile: { type: Number, min: 1, default: 1 },
    width: Number,
    height: Number,
    source: { type: String, enum: ["pdf_text", "ocr", "gemini"], required: true },
    confidence: { type: Number, min: 0, max: 100, default: null },
    lines: { type: [lineSchema], default: [] },
  },
  { _id: false },
);

function oneToFive(list) {
  return list.length >= 1 && list.length <= 5;
}

const documentSchema = new mongoose.Schema(
  {
    owner: { type: ObjectId, ref: "User", required: true },
    title: { type: String, required: [true, "title is required"], trim: true, minlength: 1, maxlength: 120 },
    type: { type: ObjectId, ref: "DocumentType", default: null },
    typeConfidence: { type: Number, min: 0, max: 1, default: null },
    typeNeedsConfirmation: { type: Boolean, default: false },
    language: { type: String, enum: ["ar", "en"], required: true },
    files: { type: [fileSchema], validate: [oneToFive, "a document has 1 to 5 files"] },
    pages: {
      type: [pageSchema],
      validate: [(list) => list.length <= 5, "a document has at most 5 pages"],
    },
    status: { type: String, enum: ["queued", "processing", "done", "failed"], default: "queued" },
    stage: {
      type: String,
      enum: ["ocr", "classify", "split", "score", "explain", "verify", "save", null],
      default: null,
    },
    percent: { type: Number, min: 0, max: 100, default: 0 },
    errorCode: {
      type: String,
      enum: ["OCR_FAILED", "AI_FAILED", "TIMEOUT", "FILE_MISSING", null],
      default: null,
    },
    summary: { type: String, maxlength: 3000, default: "" },
    obligations: [{ type: String, maxlength: 500 }],
    highestSeverity: { type: String, enum: ["high", "medium", "info", "none", null], default: null },
    consentAt: { type: Date, required: [true, "consent is required"] },
    retentionDays: { type: Number, enum: [30, 90, 365], required: true },
    deleteAt: { type: Date, required: true },
    startedAt: { type: Date, default: null },
    processingMs: { type: Number, default: null },
  },
  { timestamps: true },
);

documentSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model("Document", documentSchema);
