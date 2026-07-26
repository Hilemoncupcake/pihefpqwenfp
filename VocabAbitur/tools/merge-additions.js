// Phase 0, step 4 — merge tools/additions-data.js into js/data/vocabulary.js.
// - Backs up the original file first.
// - Existing entries (matched by normalized term) are ENRICHED with
//   plainAlternative/register/usageNote only; nothing else is overwritten.
// - New cluster words and all essay phrases are appended as full entries.
// Run: node tools/merge-additions.js

const fs = require('fs');
const path = require('path');
const { CLUSTERS, PHRASES } = require('./additions-data.js');

const vocabPath = path.join(__dirname, '..', 'js', 'data', 'vocabulary.js');
const raw = fs.readFileSync(vocabPath, 'utf8');
const data = (function () {
  const m = {};
  eval(raw.replace('const VOCABULARY_DATA', 'm.V'));
  return m.V;
})();
const words = data.words;

// Backup
const backupPath = vocabPath + '.bak-' + new Date().toISOString().replace(/[:.]/g, '-');
fs.writeFileSync(backupPath, raw);

const norm = s => s.trim().toLowerCase()
  .replace(/^to\s+/, '').replace(/^an?\s+/, '').replace(/^the\s+/, '');

const byNorm = {};
words.forEach(w => { byNorm[norm(w.term)] = w; });

// category -> id prefix, learned from existing ids
const prefixByCat = {};
const maxNumByPrefix = {};
words.forEach(w => {
  const m = /^([a-z]+)_(\d+)$/.exec(w.id);
  if (!m) return;
  const [, pre, num] = m;
  if (!prefixByCat[w.categoryKey]) prefixByCat[w.categoryKey] = pre;
  maxNumByPrefix[pre] = Math.max(maxNumByPrefix[pre] || 0, parseInt(num, 10));
});
// phrasing is brand new
prefixByCat['phrasing'] = prefixByCat['phrasing'] || 'phr';
maxNumByPrefix['phr'] = maxNumByPrefix['phr'] || 0;

function nextId(cat) {
  const pre = prefixByCat[cat] || cat.slice(0, 3);
  maxNumByPrefix[pre] = (maxNumByPrefix[pre] || 0) + 1;
  return `${pre}_${String(maxNumByPrefix[pre]).padStart(3, '0')}`;
}

function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function exampleContainsTerm(term, ex) {
  const t = term.replace(/^to\s+/i, '');
  return new RegExp(`\\b${escapeRegex(t)}\\b`, 'i').test(ex);
}

let enriched = 0, created = 0;
const warnings = [];

// --- Part A: clusters ---
for (const cluster of CLUSTERS) {
  const siblingTerms = cluster.members.map(m => m.t);
  for (const mem of cluster.members) {
    const key = norm(mem.t);
    const existing = byNorm[key];
    if (existing) {
      // enrich only — never overwrite an existing field
      if (existing.plainAlternative === undefined) existing.plainAlternative = cluster.plain;
      if (existing.register === undefined && mem.reg) existing.register = mem.reg;
      if (existing.usageNote === undefined && mem.note) existing.usageNote = mem.note;
      enriched++;
    } else {
      if (!mem.def || !mem.ex || !mem.cat) {
        warnings.push(`SKIP new "${mem.t}" — missing def/ex/cat in additions-data`);
        continue;
      }
      if (!exampleContainsTerm(mem.t, mem.ex)) {
        warnings.push(`example for new "${mem.t}" does not contain the term: ${mem.ex}`);
      }
      const synonyms = siblingTerms.filter(s => s !== mem.t).slice(0, 3);
      const entry = {
        id: nextId(mem.cat),
        term: mem.t,
        definition: mem.def,
        exampleSentence: mem.ex,
        categoryKey: mem.cat,
        difficulty: mem.d || 2,
        partOfSpeech: mem.pos || 'phrase',
        synonyms,
        germanHint: mem.de || '',
        plainAlternative: cluster.plain,
        register: mem.reg || 'neutral',
        usageNote: mem.note || ''
      };
      words.push(entry);
      byNorm[key] = entry;
      created++;
    }
  }
}

// --- Part B: essay phrases ---
for (const group of PHRASES) {
  for (const item of group.items) {
    const key = norm(item.t);
    if (byNorm[key]) { enriched++; continue; }
    const entry = {
      id: nextId('phrasing'),
      term: item.t,
      definition: `An essay phrase used for ${group.fn.toLowerCase()}.`,
      exampleSentence: item.ex,
      categoryKey: 'phrasing',
      difficulty: 2,
      partOfSpeech: 'phrase',
      synonyms: [],
      germanHint: item.de || '',
      usageNote: group.fn
    };
    words.push(entry);
    byNorm[key] = entry;
    created++;
  }
}

// --- Write back ---
const out = 'const VOCABULARY_DATA = ' + JSON.stringify(data, null, 2) + ';\n';
fs.writeFileSync(vocabPath, out);

console.log(`\nMerge complete.`);
console.log(`  Backup written: ${path.basename(backupPath)}`);
console.log(`  Enriched existing entries: ${enriched}`);
console.log(`  Created new entries:       ${created}`);
console.log(`  New total:                 ${words.length}`);
if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  warnings.forEach(w => console.log('  - ' + w));
}
console.log('');
