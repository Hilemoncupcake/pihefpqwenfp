// Throwaway audit script for js/data/vocabulary.js
// Run: node tools/audit.js
// Reports totals, duplicates, missing fields, broken example sentences,
// and difficulty / part-of-speech distributions. Changes nothing.

const fs = require('fs');
const path = require('path');

const vocabPath = path.join(__dirname, '..', 'js', 'data', 'vocabulary.js');
const raw = fs.readFileSync(vocabPath, 'utf8');

// The file is `const VOCABULARY_DATA = { ... };` — evaluate it in a sandbox.
const VOCABULARY_DATA = (function () {
  const module = {};
  // eslint-disable-next-line no-eval
  eval(raw.replace('const VOCABULARY_DATA', 'module.VOCABULARY_DATA'));
  return module.VOCABULARY_DATA;
})();

const words = VOCABULARY_DATA.words;
const REQUIRED = ['term', 'definition', 'exampleSentence', 'categoryKey', 'partOfSpeech'];

function bar(n, max, width = 30) {
  const len = max > 0 ? Math.round((n / max) * width) : 0;
  return '█'.repeat(len).padEnd(width, ' ');
}
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// Strict: does the sentence contain the term verbatim (word-boundary, case-insensitive)?
function containsStrict(term, sentence) {
  return new RegExp(`\\b${escapeRegex(term)}\\b`, 'i').test(sentence);
}

// Tolerant: strip a leading "to " (infinitive citation form), and allow the
// first/last content word to appear inflected (-s/-es/-ed/-ing/-d/-ies).
// This mirrors what a smart fill-in-the-blank matcher should accept.
function containsTolerant(term, sentence) {
  if (containsStrict(term, sentence)) return true;
  let t = term.trim().replace(/^to\s+/i, '');       // "to argue" -> "argue"
  if (containsStrict(t, sentence)) return true;

  const words = t.split(/\s+/);
  const infl = (w) => {
    const stem = escapeRegex(w);
    // common English inflections + a y->ies allowance
    const base = w.replace(/y$/i, '');
    return `(?:${stem}(?:s|es|ed|ing|d)?|${escapeRegex(base)}ies)`;
  };

  if (words.length === 1) {
    return new RegExp(`\\b${infl(words[0])}\\b`, 'i').test(sentence);
  }
  // Multi-word: inflect first and last word, keep the middle verbatim-ish.
  const parts = words.map((w, i) =>
    (i === 0 || i === words.length - 1) ? infl(w) : escapeRegex(w)
  );
  return new RegExp(`\\b${parts.join('\\s+')}\\b`, 'i').test(sentence);
}

console.log('\n=== VocabAbitur Vocabulary Audit ===\n');
console.log(`Total word entries: ${words.length}\n`);

// --- Count per categoryKey ---
const byCat = {};
for (const w of words) byCat[w.categoryKey] = (byCat[w.categoryKey] || 0) + 1;
const catMax = Math.max(...Object.values(byCat));
console.log('Words per category:');
Object.entries(byCat).sort((a, b) => b[1] - a[1]).forEach(([cat, n]) => {
  console.log(`  ${cat.padEnd(16)} ${String(n).padStart(4)}  ${bar(n, catMax)}`);
});
console.log(`  ${'CATEGORIES'.padEnd(16)} ${String(Object.keys(byCat).length).padStart(4)}\n`);

// --- Duplicate ids ---
const idCounts = {};
words.forEach(w => { idCounts[w.id] = (idCounts[w.id] || 0) + 1; });
const dupIds = Object.entries(idCounts).filter(([, n]) => n > 1);
console.log(`Duplicate ids: ${dupIds.length}`);
dupIds.forEach(([id, n]) => console.log(`  ${id} (${n}x)`));

// --- Duplicate terms (case-insensitive) ---
const termMap = {};
words.forEach(w => {
  const key = (w.term || '').trim().toLowerCase();
  (termMap[key] = termMap[key] || []).push(w.id);
});
const dupTerms = Object.entries(termMap).filter(([, ids]) => ids.length > 1);
console.log(`\nDuplicate terms: ${dupTerms.length}`);
dupTerms.forEach(([term, ids]) => console.log(`  "${term}" -> ${ids.join(', ')}`));

// --- Missing / empty required fields ---
const missing = [];
words.forEach(w => {
  const bad = REQUIRED.filter(f => w[f] === undefined || w[f] === null || String(w[f]).trim() === '');
  if (bad.length) missing.push({ id: w.id, term: w.term, bad });
});
console.log(`\nEntries with missing/empty required fields: ${missing.length}`);
missing.forEach(m => console.log(`  ${m.id} "${m.term}" -> missing: ${m.bad.join(', ')}`));

// --- exampleSentence must contain term ---
const strictFail = [];
const trulyBroken = [];
words.forEach(w => {
  if (!w.exampleSentence || !w.term) return;
  if (!containsStrict(w.term, w.exampleSentence)) {
    strictFail.push(w);
    if (!containsTolerant(w.term, w.exampleSentence)) trulyBroken.push(w);
  }
});
console.log(`\nexampleSentence checks:`);
console.log(`  fail STRICT (verbatim term) : ${strictFail.length}  (mostly harmless: "to "-infinitives + inflections)`);
console.log(`  fail TOLERANT (truly broken): ${trulyBroken.length}  <-- these need a real fix`);
trulyBroken.forEach(b => console.log(`    ${b.id} "${b.term}"\n        ex: ${b.exampleSentence}`));

// --- Difficulty distribution ---
const byDiff = {};
words.forEach(w => { byDiff[w.difficulty] = (byDiff[w.difficulty] || 0) + 1; });
console.log('\nDifficulty distribution:');
Object.entries(byDiff).sort().forEach(([d, n]) => {
  console.log(`  difficulty ${d}: ${String(n).padStart(4)}  ${bar(n, words.length)}`);
});

// --- Part of speech distribution ---
const byPos = {};
words.forEach(w => { byPos[w.partOfSpeech] = (byPos[w.partOfSpeech] || 0) + 1; });
console.log('\nPart of speech distribution:');
Object.entries(byPos).sort((a, b) => b[1] - a[1]).forEach(([p, n]) => {
  console.log(`  ${String(p).padEnd(14)} ${String(n).padStart(4)}  ${bar(n, words.length)}`);
});

// --- Optional-field coverage ---
const withSyn = words.filter(w => Array.isArray(w.synonyms) && w.synonyms.length > 0).length;
const withGerman = words.filter(w => w.germanHint && String(w.germanHint).trim()).length;
const withPlainAlt = words.filter(w => w.plainAlternative).length;
console.log('\nOptional-field coverage:');
console.log(`  synonyms (>=1):        ${withSyn}/${words.length}`);
console.log(`  germanHint:            ${withGerman}/${words.length}`);
console.log(`  plainAlternative:      ${withPlainAlt}/${words.length}`);

// --- Gap to target ---
const TARGET = 960;
console.log(`\nGap to target of ${TARGET}: ${TARGET - words.length} words, ` +
  `${12 - Object.keys(byCat).length} categories short of 12.\n`);
