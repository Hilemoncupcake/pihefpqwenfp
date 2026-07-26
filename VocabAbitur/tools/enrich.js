// Phase 9 — merge tools/enrich-data.js into js/data/vocabulary.js.
// Matches by normalized term, adds only MISSING optional fields (never
// overwrites), and backs up the original file first.
//   node tools/enrich.js            # apply enrichment
//   node tools/enrich.js --emit 25  # emit a batch of 25 words needing collocations
const fs = require('fs');
const path = require('path');

const vocabPath = path.join(__dirname, '..', 'js', 'data', 'vocabulary.js');
const raw = fs.readFileSync(vocabPath, 'utf8');
const data = (function () { const m = {}; eval(raw.replace('const VOCABULARY_DATA', 'm.V')); return m.V; })();
const words = data.words;

const norm = s => (s || '').trim().toLowerCase().replace(/^to\s+/, '').replace(/^an?\s+/, '').replace(/^the\s+/, '');
const ENRICH_FIELDS = ['collocations', 'wordForms', 'antonyms', 'ipa', 'topics', 'secondExample'];

// --emit N: print a batch of words that still lack collocations, so an LLM can
// fill them (id, term, definition, partOfSpeech, exampleSentence only).
const emitIdx = process.argv.indexOf('--emit');
if (emitIdx !== -1) {
  const n = parseInt(process.argv[emitIdx + 1], 10) || 25;
  const batch = words
    .filter(w => !Array.isArray(w.collocations) || w.collocations.length === 0)
    .slice(0, n)
    .map(w => ({ id: w.id, term: w.term, definition: w.definition, partOfSpeech: w.partOfSpeech, exampleSentence: w.exampleSentence }));
  console.log(JSON.stringify(batch, null, 2));
  process.exit(0);
}

const additions = require('./enrich-data.js');
const byNorm = {};
words.forEach(w => { byNorm[norm(w.term)] = w; });

fs.writeFileSync(vocabPath + '.bak-' + new Date().toISOString().replace(/[:.]/g, '-'), raw);

let enriched = 0, skipped = 0, fieldsAdded = 0;
const notFound = [];
for (const add of additions) {
  const w = byNorm[norm(add.term)];
  if (!w) { notFound.push(add.term); skipped++; continue; }
  let touched = false;
  for (const f of ENRICH_FIELDS) {
    if (add[f] === undefined) continue;
    if (w[f] !== undefined) continue; // never overwrite an existing field
    w[f] = add[f];
    fieldsAdded++;
    touched = true;
  }
  if (touched) enriched++;
}

fs.writeFileSync(vocabPath, 'const VOCABULARY_DATA = ' + JSON.stringify(data, null, 2) + ';\n');

console.log(`\nEnrichment complete.`);
console.log(`  Enriched entries: ${enriched}`);
console.log(`  Fields added:     ${fieldsAdded}`);
if (notFound.length) console.log(`  Not found (skipped): ${notFound.join(', ')}`);
const withColl = words.filter(w => Array.isArray(w.collocations) && w.collocations.length).length;
const withForms = words.filter(w => w.wordForms && Object.keys(w.wordForms).length).length;
console.log(`  Words with collocations now: ${withColl}`);
console.log(`  Words with wordForms now:    ${withForms}\n`);
