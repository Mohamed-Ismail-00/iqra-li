// An error we expect, with the HTTP status and the code the client translates (PLAN.en.md 5.2).
class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

module.exports = ApiError;
