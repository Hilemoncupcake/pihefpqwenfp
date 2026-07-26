// Phase 0, step 5 (round 2) — 26 genuinely-new words to reach 960.
// node tools/fill-960b.js
const fs = require('fs');
const path = require('path');
const vocabPath = path.join(__dirname, '..', 'js', 'data', 'vocabulary.js');
const raw = fs.readFileSync(vocabPath, 'utf8');
const data = (function(){const m={};eval(raw.replace('const VOCABULARY_DATA','m.V'));return m.V;})();
const words = data.words;
fs.writeFileSync(vocabPath + '.bak-' + new Date().toISOString().replace(/[:.]/g,'-'), raw);
const norm = s => s.trim().toLowerCase().replace(/^to\s+/,'').replace(/^an?\s+/,'').replace(/^the\s+/,'');
const byNorm = {}; words.forEach(w => { byNorm[norm(w.term)] = w; });
const prefixByCat = {}; const maxNum = {};
words.forEach(w => { const m=/^([a-z]+)_(\d+)$/.exec(w.id); if(!m)return; if(!prefixByCat[w.categoryKey])prefixByCat[w.categoryKey]=m[1]; maxNum[m[1]]=Math.max(maxNum[m[1]]||0,parseInt(m[2],10)); });
const nextId = cat => { const p=prefixByCat[cat]; maxNum[p]=(maxNum[p]||0)+1; return `${p}_${String(maxNum[p]).padStart(3,'0')}`; };

const FILL = [
  // Global (+15)
  { t:'urbanisation', pos:'noun', d:2, cat:'global', def:'The increasing concentration of people in cities.', ex:"Rapid urbanisation has strained the city's infrastructure.", de:'Verstädterung', syn:['city growth'] },
  { t:'drought', pos:'noun', d:1, cat:'global', def:'A prolonged period of abnormally low rainfall.', ex:"The prolonged drought devastated the region's crops.", de:'Dürre', syn:['dry spell','water shortage'] },
  { t:'desertification', pos:'noun', d:3, cat:'global', def:'The process by which fertile land becomes desert.', ex:'Overgrazing accelerates desertification across the Sahel.', de:'Wüstenbildung', syn:['land degradation'] },
  { t:'fossil fuel', pos:'noun', d:1, cat:'global', def:'A natural fuel such as coal or oil formed from ancient organisms.', ex:'The economy still depends heavily on fossil fuel.', de:'fossiler Brennstoff', syn:['coal','oil'] },
  { t:'carbon neutral', pos:'adjective', d:2, cat:'global', def:'Producing no net release of carbon dioxide.', ex:'The company pledged to become carbon neutral by 2030.', de:'klimaneutral', syn:['net zero'] },
  { t:'depletion', pos:'noun', d:2, cat:'global', def:'The reduction of a resource to a critically low level.', ex:'The depletion of natural resources threatens future generations.', de:'Erschöpfung, Aufzehrung', syn:['exhaustion','drain'] },
  { t:'extinction', pos:'noun', d:2, cat:'global', def:'The dying out of a species entirely.', ex:'Habitat loss is driving many species to extinction.', de:'Aussterben', syn:['dying out','eradication'] },
  { t:'habitat', pos:'noun', d:1, cat:'global', def:'The natural environment in which a species lives.', ex:'Pollution is destroying the natural habitat of countless species.', de:'Lebensraum, Habitat', syn:['environment','home'] },
  { t:'poaching', pos:'noun', d:2, cat:'global', def:'The illegal hunting or capture of wild animals.', ex:'Illegal poaching has decimated elephant populations.', de:'Wilderei', syn:['illegal hunting'] },
  { t:'overfishing', pos:'noun', d:2, cat:'global', def:'Catching fish faster than stocks can replenish.', ex:'Overfishing has collapsed several major fish stocks.', de:'Überfischung', syn:['stock depletion'] },
  { t:'pollutant', pos:'noun', d:2, cat:'global', def:'A substance that contaminates the environment.', ex:'Factories release harmful pollutants into the river.', de:'Schadstoff', syn:['contaminant','toxin'] },
  { t:'pandemic', pos:'noun', d:2, cat:'global', def:'A disease outbreak spread across many countries.', ex:'The pandemic exposed deep inequalities in healthcare.', de:'Pandemie', syn:['outbreak','epidemic'] },
  { t:'contagion', pos:'noun', d:3, cat:'global', def:'The spread of disease, or of an idea, from one to another.', ex:'Emergency measures were introduced to slow the contagion.', de:'Ansteckung, Übertragung', syn:['spread','transmission'] },
  { t:'sanitation', pos:'noun', d:2, cat:'global', def:'Systems for keeping conditions hygienic, especially waste disposal.', ex:'Millions still lack access to basic sanitation.', de:'sanitäre Einrichtungen, Hygiene', syn:['hygiene','cleanliness'] },
  { t:'malnutrition', pos:'noun', d:2, cat:'global', def:'A lack of proper nutrition.', ex:'Child malnutrition remains widespread in conflict zones.', de:'Mangelernährung, Unterernährung', syn:['undernourishment'] },

  // Society (+5)
  { t:'patriarchy', pos:'noun', d:3, cat:'society', def:'A social system in which men hold most power.', ex:'Feminist critics trace inequality back to patriarchy.', de:'Patriarchat', syn:['male dominance'] },
  { t:'glass ceiling', pos:'noun', d:2, cat:'society', def:'An unseen barrier that blocks advancement, especially for women.', ex:'Many women still hit a glass ceiling in senior roles.', de:'gläserne Decke', syn:['invisible barrier'] },
  { t:'wage gap', pos:'noun', d:2, cat:'society', def:'The difference in earnings between groups.', ex:'The gender wage gap persists across most industries.', de:'Lohngefälle, Lohnlücke', syn:['pay gap'] },
  { t:'consumerism', pos:'noun', d:2, cat:'society', def:'A preoccupation with the acquisition of goods.', ex:'Modern consumerism equates buying with happiness.', de:'Konsumdenken, Konsumismus', syn:['materialism'] },
  { t:'secular', pos:'adjective', d:2, cat:'society', def:'Not connected with religious or spiritual matters.', ex:'France maintains a strictly secular education system.', de:'weltlich, säkular', syn:['non-religious','worldly'] },

  // Literature (+3)
  { t:'epiphany', pos:'noun', d:3, cat:'literature', def:'A sudden moment of insight or realisation.', ex:'The protagonist experiences an epiphany in the final chapter.', de:'Epiphanie, plötzliche Erkenntnis', syn:['revelation','insight'] },
  { t:'sonnet', pos:'noun', d:2, cat:'literature', def:'A fourteen-line poem in a fixed rhyme scheme.', ex:"Shakespeare's sonnet explores the nature of enduring love.", de:'Sonett', syn:['poem','verse'] },
  { t:'foil', pos:'noun', d:3, cat:'literature', def:'A character who contrasts with another to highlight qualities.', ex:'The cynical friend serves as a foil to the idealistic hero.', de:'Kontrastfigur', syn:['contrast character'] },

  // Politics (+3)
  { t:'populism', pos:'noun', d:2, cat:'politics', def:'A political approach appealing to ordinary people against elites.', ex:'The rise of populism has reshaped European politics.', de:'Populismus', syn:['demagoguery'] },
  { t:'incarceration', pos:'noun', d:3, cat:'politics', def:'The state of being imprisoned.', ex:'The country has one of the highest rates of incarceration.', de:'Inhaftierung, Freiheitsentzug', syn:['imprisonment'] },
  { t:'propaganda', pos:'noun', d:2, cat:'politics', def:'Biased information used to promote a political cause.', ex:'The regime used state propaganda to control public opinion.', de:'Propaganda', syn:['disinformation','indoctrination'] },
];

function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
let created=0; const warn=[];
for (const f of FILL) {
  const key=norm(f.t);
  if (byNorm[key]) { warn.push(`dup skipped: ${f.t} (already ${byNorm[key].id})`); continue; }
  if (!new RegExp(`\\b${esc(f.t)}\\b`,'i').test(f.ex)) warn.push(`example missing term: ${f.t} -> ${f.ex}`);
  const entry={ id:nextId(f.cat), term:f.t, definition:f.def, exampleSentence:f.ex, categoryKey:f.cat, difficulty:f.d, partOfSpeech:f.pos, synonyms:f.syn||[], germanHint:f.de||'' };
  words.push(entry); byNorm[key]=entry; created++;
}
fs.writeFileSync(vocabPath, 'const VOCABULARY_DATA = ' + JSON.stringify(data, null, 2) + ';\n');
console.log(`\nFill-b complete. Created ${created}, new total ${words.length}.`);
if (warn.length){ console.log('Warnings:'); warn.forEach(w=>console.log('  - '+w)); }
console.log('');
