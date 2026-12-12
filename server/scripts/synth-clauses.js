// P3-07: write realistic clauses for the risks that are rare in the dataset, for training only.
// Each written clause is labeled again by a second call with the labeling guide; a clause is kept
// only when that label agrees with the intended one, so the written examples stay clean.
// Usage (from server/): node scripts/synth-clauses.js [per code, default 160]
// Writes ../ml/data/synthetic.jsonl: { text, labels, type, intended }.
const fs = require("fs");
const path = require("path");
const { GoogleGenAI, Type } = require("@google/genai");
const { gemini } = require("../src/config/env");
const { systemPrompt, labelBatch, withRetry } = require("./prelabel-gemini");

const OUT = path.resolve(__dirname, "../../ml/data/synthetic.jsonl");
const WRITER = process.env.WRITER || "gemini-3.1-flash-lite";
const CHECKER = process.env.CHECKER || "gemini-3.1-flash-lite";

// Each rare risk, the document types it appears in, and a near miss that must stay unlabeled.
const TARGETS = {
  annual_increase: {
    types: ["rental", "employment", "other"],
    nearMiss: "a clause that states the rent or salary once with no yearly increase",
  },
  non_compete: {
    types: ["employment", "other"],
    nearMiss: "a confidentiality clause that does not forbid working for competitors",
  },
  penalty_clause: {
    types: ["rental", "employment", "ownership", "other"],
    nearMiss:
      "a clause that says the breaching party pays damages decided by the court, with no fixed amount",
  },
  auto_renewal: {
    types: ["rental", "bank", "employment", "other"],
    nearMiss: "a clause with a fixed end date that ends without renewal",
  },
  variable_interest: { types: ["bank"], nearMiss: "a clause with a fixed interest rate for the whole loan" },
  guarantor: {
    types: ["rental", "bank", "ownership"],
    nearMiss: "a clause that names the parties or a witness, with nobody guaranteeing another's debt",
  },
  late_fee: {
    types: ["rental", "bank", "ownership"],
    nearMiss: "a clause that only states the payment due date with no charge for delay",
  },
};

const SCHEMA = {
  type: Type.OBJECT,
  required: ["clauses"],
  properties: { clauses: { type: Type.ARRAY, items: { type: Type.STRING } } },
};

function writerPrompt(code, type, nearMiss, positive) {
  const what = positive
    ? `Each clause must clearly contain the risk "${code}" as defined in the guide. Vary the amount, period, wording and party (landlord/tenant, employer/employee, bank/customer, seller/buyer). Some clauses may also contain a second risk when natural.`
    : `Each clause must be a near miss that must NOT be labeled "${code}": ${nearMiss}.`;
  return [
    `Write 10 different clauses in formal Egyptian contract Arabic, the way they appear in real ${type} documents in Egypt.`,
    "Use the style of the dataset: «البند ...» headings or numbered items, blanks written as dots (……) for names, dates and amounts in about half of them, and real-looking numbers in the others.",
    what,
    "Each clause 1 to 4 sentences. Do not copy the guide's examples. Return only the clauses.",
  ].join("\n");
}

async function writeClauses(ai, code, type, positive) {
  const response = await ai.models.generateContent({
    model: WRITER,
    contents: writerPrompt(code, type, TARGETS[code].nearMiss, positive),
    config: { responseMimeType: "application/json", responseSchema: SCHEMA, temperature: 1 },
  });
  return JSON.parse(response.text)
    .clauses.map((text) => text.trim())
    .filter((text) => text.length > 30);
}

// Keep a positive when the checker finds the code; keep a near miss when it does not.
async function checkClauses(ai, system, code, texts, positive) {
  const batch = texts.map((text, i) => ({ key: `s${i}`, text }));
  const labeled = await withRetry(() => labelBatch(ai, CHECKER, system, batch));
  return labeled
    .map((row, i) => row && { text: texts[i], labels: row.labels, uncertain: row.uncertain })
    .filter((row) => row && !row.uncertain && row.labels.includes(code) === positive);
}

async function fillCode(ai, system, code, perCode, out, existing) {
  const { types } = TARGETS[code];
  let positives = existing[code] || 0;
  let negatives = 0;
  for (let round = 0; positives < perCode && round < 40; round++) {
    const type = types[round % types.length];
    const positive = round % 4 !== 3; // one round in four writes near misses
    try {
      const texts = await withRetry(() => writeClauses(ai, code, type, positive));
      const kept = await checkClauses(ai, system, code, texts, positive);
      for (const row of kept)
        out.write(JSON.stringify({ text: row.text, labels: row.labels, type, intended: code }) + "\n");
      if (positive) positives += kept.length;
      else negatives += kept.length;
    } catch (error) {
      console.log(`${code}: round failed (${String(error.message).slice(0, 80)})`);
    }
  }
  console.log(`${code}: kept ${positives} positives and ${negatives} near misses`);
}

async function main() {
  const perCode = Number(process.argv[2] || 160);
  const ai = new GoogleGenAI({ apiKey: gemini.apiKey, httpOptions: { timeout: 90000 } });
  const system = systemPrompt();
  // Earlier runs are kept: count their positives per code and only write what is missing.
  const existing = {};
  if (fs.existsSync(OUT)) {
    for (const line of fs.readFileSync(OUT, "utf8").split("\n").filter(Boolean)) {
      const row = JSON.parse(line);
      if (row.labels.includes(row.intended)) existing[row.intended] = (existing[row.intended] || 0) + 1;
    }
  }
  const out = fs.createWriteStream(OUT, { flags: "a" });
  await Promise.all(Object.keys(TARGETS).map((code) => fillCode(ai, system, code, perCode, out, existing)));
  out.end();
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
