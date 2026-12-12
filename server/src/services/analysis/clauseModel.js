// Step 6: Model B (fine-tuned AraBERT, ONNX int8) scores each clause for the 12 risks.
// Switched by CLAUSE_MODEL. When it is "off", Gemini alone decides the risks.
// The input is the same as in training (ml/notebooks/02_clause_model.ipynb): "[<type>] <clause>".
const { clauseModel, clauseModelId } = require("../../config/env");
const settings = require("../../../ml-models/thresholds.json");

let loading = null;

// Loads the tokenizer and the model once per function instance.
// clauseModelId is a Hugging Face repo id, or a local folder (absolute path) in development.
function loadModel() {
  if (!loading) {
    loading = (async () => {
      // Required here, not at the top, so the server starts fast when Model B is off.
      const { env, AutoTokenizer, AutoModelForSequenceClassification } = require("@huggingface/transformers");
      env.cacheDir = process.env.VERCEL ? "/tmp/hf-cache" : env.cacheDir;
      const local = /^([a-zA-Z]:|\/|\.)/.test(clauseModelId);
      env.allowLocalModels = local;
      env.localModelPath = "";
      const tokenizer = await AutoTokenizer.from_pretrained(clauseModelId);
      const model = await AutoModelForSequenceClassification.from_pretrained(clauseModelId, {
        dtype: "q8",
      });
      return { tokenizer, model };
    })();
    loading.catch(() => (loading = null)); // a failed load is tried again next time
  }
  return loading;
}

// Same text preparation as prepare() in the notebook.
function prepare(text, docType) {
  return `[${docType || "other"}] ${String(text).split(/\s+/).filter(Boolean).join(" ").slice(0, 2000)}`;
}

// Transformers.js cuts a long clause without its closing [SEP] token; Python keeps it.
// A full-length row whose last token is neither [SEP] nor padding was cut, so put [SEP] back.
function keepEndToken(inputs, tokenizer) {
  const [rows, cols] = inputs.input_ids.dims;
  if (cols < settings.maxLength) return;
  const ids = inputs.input_ids.data;
  const sep = BigInt(tokenizer.sep_token_id);
  const pad = BigInt(tokenizer.pad_token_id);
  for (let r = 0; r < rows; r += 1) {
    const last = r * cols + cols - 1;
    if (ids[last] !== sep && ids[last] !== pad) ids[last] = sep;
  }
}

// Probabilities for each label (sigmoid of the logits), one array per text.
async function probabilities(texts) {
  const { tokenizer, model } = await loadModel();
  const inputs = await tokenizer(texts, {
    padding: true,
    truncation: true,
    max_length: settings.maxLength,
  });
  keepEndToken(inputs, tokenizer);
  const { logits } = await model(inputs);
  return logits.tolist().map((row) => row.map((x) => 1 / (1 + Math.exp(-x))));
}

// Returns { c1: ["late_fee"], ... } when the model runs, or null when it is off or fails to load
// (then Gemini alone decides, as with CLAUSE_MODEL=off).
async function scoreClauses(clauses, docType) {
  if (clauseModel === "off" || !clauseModelId || clauses.length === 0) return null;
  try {
    return await scoreAll(clauses, docType);
  } catch (err) {
    console.error("Model B failed, Gemini decides alone:", err.message);
    return null;
  }
}

async function scoreAll(clauses, docType) {
  const result = {};
  for (let i = 0; i < clauses.length; i += 16) {
    const batch = clauses.slice(i, i + 16);
    const probs = await probabilities(batch.map((c) => prepare(c.text, docType)));
    batch.forEach((clause, k) => {
      result[clause.clauseId] = settings.labels.filter(
        (label, j) => label !== "none" && probs[k][j] >= settings.thresholds[label],
      );
    });
  }
  return result;
}

module.exports = { scoreClauses, probabilities, prepare };
