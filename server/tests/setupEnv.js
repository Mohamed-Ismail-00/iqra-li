// Runs before each test file, before the app is required. Test values only.
process.env.NODE_ENV = "test";
process.env.MONGO_URI = process.env.TEST_MONGO_URI;
process.env.SESSION_SECRET = "test-session-secret";
process.env.APP_URL = "http://localhost:5173";
// Fake service settings: tests mock every network call, and real keys from .env are never used.
process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
process.env.CLOUDINARY_API_KEY = "123456789012345";
process.env.CLOUDINARY_API_SECRET = "test-cloudinary-secret";
process.env.GEMINI_API_KEY = "test-gemini-key";
process.env.ABLY_API_KEY = "";
process.env.CLAUSE_MODEL = "off";
