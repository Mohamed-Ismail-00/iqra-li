// Step 6: Model B (fine-tuned AraBERT, ONNX) scores each clause for the 12 risks.
// Switched by CLAUSE_MODEL. It stays "off" until Model B is trained and exported (P3-12, P3-13);
// then Gemini alone decides the risks and no clause is marked uncertain by disagreement.
const { clauseModel } = require("../../config/env");

let warned = false;

// Returns { c1: ["late_fee"], ... } when the model runs, or null when it is off.
async function scoreClauses() {
  if (clauseModel === "off") return null;
  if (!warned) {
    console.warn("CLAUSE_MODEL=onnx is set, but Model B is not built yet (P3-13); skipping step 6.");
    warned = true;
  }
  return null;
}

module.exports = { scoreClauses };
