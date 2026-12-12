/**
 * @jest-environment ./tests/onnxEnvironment.js
 */
const fs = require("fs");
const path = require("path");

// Parity: the int8 ONNX model in JS (Transformers.js) gives the same probabilities as Python did.
// The fixture comes from ml/notebooks/02_clause_model.ipynb. The model folder is large and not in git,
// so this test runs only where it exists (set CLAUSE_MODEL_ID, or the default local export path).
const modelDir = process.env.CLAUSE_MODEL_ID || path.join(__dirname, "../../../ml/models/clause-risk-onnx");
const haveModel = fs.existsSync(path.join(modelDir, "onnx", "model_quantized.onnx"));

process.env.CLAUSE_MODEL = "onnx";
process.env.CLAUSE_MODEL_ID = modelDir;
const { probabilities, prepare } = require("../../src/services/analysis/clauseModel");
const fixture = require("../fixtures/clause-parity.json");

describe("clauseModel", () => {
  test("prepare matches the notebook input", () => {
    expect(prepare("  يلتزم   المستأجر\nبالدفع ", "rental")).toBe("[rental] يلتزم المستأجر بالدفع");
    expect(prepare("نص", undefined)).toBe("[other] نص");
  });

  (haveModel ? test : test.skip)(
    "20 clauses: JS probabilities match Python within 1e-6",
    async () => {
      let largest = 0;
      for (const item of fixture.cases) {
        const [probs] = await probabilities([item.text]);
        probs.forEach((p, j) => (largest = Math.max(largest, Math.abs(p - item.probs[j]))));
      }
      console.log("largest difference:", largest);
      expect(largest).toBeLessThan(1e-6);
    },
    120000,
  );
});
