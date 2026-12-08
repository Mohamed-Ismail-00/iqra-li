// A failed analysis with one of the codes saved on Document.errorCode and sent in analysis:failed:
// OCR_FAILED, AI_FAILED, TIMEOUT, FILE_MISSING (docs/srs.md section 6).
class AnalysisError extends Error {
  constructor(code, message) {
    super(message || code);
    this.code = code;
    this.noRetry = true; // withRetry must not repeat a decided failure
  }
}

module.exports = AnalysisError;
