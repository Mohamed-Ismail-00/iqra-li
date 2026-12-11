// Reads the environment once. A missing required variable stops the server with a clear message.
require("dotenv").config({ quiet: true });

const required = ["MONGO_URI", "SESSION_SECRET", "APP_URL"];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(", ")}. See server/.env.example.`);
  process.exit(1);
}

const isProduction = process.env.NODE_ENV === "production";

module.exports = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction,
  isTest: process.env.NODE_ENV === "test",
  port: Number(process.env.PORT) || 4000,
  appUrl: process.env.APP_URL,
  mongoUri: process.env.MONGO_URI,
  sessionSecret: process.env.SESSION_SECRET,
  sessionTtlDays: Number(process.env.SESSION_TTL_DAYS) || 7,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
    // gemini-2.5-flash is closed to new keys (checked 2026-12-08), so the default is 3.5.
    modelExplain: process.env.GEMINI_MODEL_EXPLAIN || "gemini-3.5-flash",
    modelOcr: process.env.GEMINI_MODEL_OCR || "gemini-3.5-flash",
  },
  ablyApiKey: process.env.ABLY_API_KEY,
  // "onnx" runs Model B; "off" lets Gemini decide the risks alone (PLAN.en.md 4.2 step 6).
  clauseModel: process.env.CLAUSE_MODEL === "onnx" ? "onnx" : "off",
  // Hugging Face repo id of the exported model, or a local folder in development.
  clauseModelId: process.env.CLAUSE_MODEL_ID || "",
  version: require("../../package.json").version,
};
