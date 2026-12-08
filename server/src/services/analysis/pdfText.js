// Reads the text layer of each PDF page and decides whether it can be trusted.
// Many official Arabic PDFs have broken text layers (found in P0-08), so a page
// that is not "sound" goes to OCR instead.

const MIN_ARABIC_LETTERS = 30;
const MAX_GARBLED_RATIO = 0.05;

const ARABIC_LETTER = /[ء-يٱ-ۓ]/g;
// Anything that is not Arabic, Latin, a digit, punctuation, a symbol or a space.
const GARBLED = /[^\u0600-\u06FF\u0750-\u077FA-Za-zÀ-ɏ\p{Nd}\p{P}\p{S}\s]/gu;
// The font stored the lam-alef ligature reversed: «الأ» became «األ», «الا» became «اال».
const SWAPPED_LAM_ALEF = /(^|\s)ا[اأإآ]ل/;

function count(text, pattern) {
  return (text.match(pattern) || []).length;
}

// Returns { sound, arabicLetters, garbledRatio, swappedLamAlef } for one page.
function checkPageText(rawText) {
  const text = String(rawText || "").normalize("NFKC");
  const visible = text.replace(/\s/g, "").length;
  const arabicLetters = count(text, ARABIC_LETTER);
  const garbledRatio = visible ? count(text, GARBLED) / visible : 0;
  const swappedLamAlef = SWAPPED_LAM_ALEF.test(text);
  const sound = arabicLetters >= MIN_ARABIC_LETTERS && garbledRatio < MAX_GARBLED_RATIO && !swappedLamAlef;
  return { sound, arabicLetters, garbledRatio, swappedLamAlef };
}

// Returns one text string per page. unpdf is an ES module, so it is loaded with import().
async function readPdfPages(buffer) {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractText(pdf, { mergePages: false });
  return text;
}

module.exports = { checkPageText, readPdfPages };
