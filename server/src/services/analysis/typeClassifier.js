// Model A: document type from its text. TF-IDF on character 2–5 grams + logistic regression,
// trained in ml/notebooks/01_type_classifier.ipynb and exported to ml-models/type-classifier.json.
// This file repeats the same math as scikit-learn, so Python and JS give the same probabilities
// (checked by tests/unit/typeClassifier.test.js).
const fs = require("fs");
const path = require("path");

const MODEL_PATH = path.join(__dirname, "..", "..", "..", "ml-models", "type-classifier.json");
let model = null;

function loadModel() {
  if (!model) model = JSON.parse(fs.readFileSync(MODEL_PATH, "utf8"));
  return model;
}

// Every whitespace character Python's \s or JavaScript's \s knows, written out so both match.
const SPACES =
  /[\t\n\v\f\r \u001c-\u001f\u0085\u00a0\u1680\u2000-\u200f\u2028\u2029\u202f\u205f\u3000\ufeff]+/g;

// Same steps as prepare_text() in the notebook. maxChars counts Unicode code points.
function prepareText(text, maxChars) {
  const clean = String(text)
    .normalize("NFKC")
    .replace(/[\u064B-\u0652\u0670ـ]/g, "") // diacritics and tatweel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[0-9٠-٩\u06F0-\u06F9]/g, "0") // numbers say little about the type
    .replace(/[A-Z]/g, (c) => c.toLowerCase())
    .replace(SPACES, " ")
    .trim();
  return Array.from(clean).slice(0, maxChars).join("");
}

// Counts the character n-grams that are in the vocabulary: { featureIndex: count }.
function countNgrams(chars, [minN, maxN], vocabulary) {
  const counts = new Map();
  for (let n = minN; n <= Math.min(maxN, chars.length); n++) {
    for (let i = 0; i + n <= chars.length; i++) {
      const index = vocabulary[chars.slice(i, i + n).join("")];
      if (index !== undefined) counts.set(index, (counts.get(index) || 0) + 1);
    }
  }
  return counts;
}

// TF-IDF with sublinear tf (1 + ln count) and L2 normalization, as TfidfVectorizer does.
function tfidf(counts, idf) {
  const weights = new Map();
  let sumSquares = 0;
  for (const [index, count] of counts) {
    const weight = (1 + Math.log(count)) * idf[index];
    weights.set(index, weight);
    sumSquares += weight * weight;
  }
  const norm = Math.sqrt(sumSquares) || 1;
  for (const [index, weight] of weights) weights.set(index, weight / norm);
  return weights;
}

function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

// Returns { type, confidence, probabilities: { rental: 0.91, ... } }.
function classifyType(text) {
  const m = loadModel();
  const chars = Array.from(prepareText(text, m.maxChars));
  const features = tfidf(countNgrams(chars, m.ngramRange, m.vocabulary), m.idf);
  const scores = m.classes.map((_, k) => {
    let score = m.intercept[k];
    for (const [index, weight] of features) score += weight * m.coef[k][index];
    return score;
  });
  const probs = softmax(scores);
  const best = probs.indexOf(Math.max(...probs));
  const probabilities = Object.fromEntries(m.classes.map((c, k) => [c, probs[k]]));
  return { type: m.classes[best], confidence: probs[best], probabilities };
}

module.exports = { classifyType, prepareText };
