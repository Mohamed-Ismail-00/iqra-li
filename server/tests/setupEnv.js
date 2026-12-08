// Runs before each test file, before the app is required. Test values only.
process.env.NODE_ENV = "test";
process.env.MONGO_URI = process.env.TEST_MONGO_URI;
process.env.SESSION_SECRET = "test-session-secret";
process.env.APP_URL = "http://localhost:5173";
