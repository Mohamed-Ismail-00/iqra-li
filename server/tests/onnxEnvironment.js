// Jest runs each test file in its own context with its own typed arrays, but onnxruntime-node checks
// tensors against Node's real ones ("A float32 tensor's data must be type of Float32Array").
// This environment gives the test context Node's typed arrays, so Transformers.js can run the model.
const { TestEnvironment } = require("jest-environment-node");

class OnnxEnvironment extends TestEnvironment {
  constructor(config, context) {
    super(config, context);
    for (const name of [
      "Float32Array",
      "Float64Array",
      "Int8Array",
      "Uint8Array",
      "Int16Array",
      "Uint16Array",
      "Int32Array",
      "Uint32Array",
      "BigInt64Array",
      "BigUint64Array",
      "ArrayBuffer",
    ]) {
      this.global[name] = globalThis[name];
    }
  }
}

module.exports = OnnxEnvironment;
