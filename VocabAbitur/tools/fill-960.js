// Phase 0, step 5 — top up to 960 words across the thinnest Abitur categories.
// Dedup-aware (normalized term), backs up first, then appends. Run once:
//   node tools/fill-960.js
const fs = require('fs');
const path = require('path');

const vocabPath = path.join(__dirname, '..', 'js', 'data', 'vocabulary.js');
const raw = fs.readFileSync(vocabPath, 'utf8');
const data = (function () { const m = {}; eval(raw.replace('const VOCABULARY_DATA', 'm.V')); return m.V; })();
const words = data.words;
fs.writeFileSync(vocabPath + '.bak-' + new Date().toISOString().replace(/[:.]/g, '-'), raw);

const norm = s => s.trim().toLowerCase().replace(/^to\s+/, '').replace(/^an?\s+/, '').replace(/^the\s+/, '');
const byNorm = {}; words.forEach(w => { byNorm[norm(w.term)] = w; });

const prefixByCat = {}; const maxNum = {};
words.forEach(w => {
  const m = /^([a-z]+)_(\d+)$/.exec(w.id); if (!m) return;
  if (!prefixByCat[w.categoryKey]) prefixByCat[w.categoryKey] = m[1];
  maxNum[m[1]] = Math.max(maxNum[m[1]] || 0, parseInt(m[2], 10));
});
const nextId = cat => { const p = prefixByCat[cat]; maxNum[p] = (maxNum[p] || 0) + 1; return `${p}_${String(maxNum[p]).padStart(3, '0')}`; };

const FILL = [
  // --- Global Issues (+13) ---
  { t:'geopolitical', pos:'adjective', d:3, cat:'global', def:'Relating to politics as influenced by geography and power.', ex:'The pipeline carries major geopolitical implications for the region.', de:'geopolitisch', syn:['strategic','international'] },
  { t:'carbon footprint', pos:'noun', d:1, cat:'global', def:'The total greenhouse gas emissions caused by a person or activity.', ex:'Air travel dramatically increases an individual carbon footprint.', de:'CO₂-Fußabdruck', syn:['carbon emissions','environmental impact'] },
  { t:'biodiversity', pos:'noun', d:2, cat:'global', def:'The variety of plant and animal life in a habitat.', ex:'Deforestation poses a serious threat to global biodiversity.', de:'Artenvielfalt, Biodiversität', syn:['ecological variety','species richness'] },
  { t:'deforestation', pos:'noun', d:2, cat:'global', def:'The clearing of forests on a large scale.', ex:'Deforestation in the Amazon accelerates climate change.', de:'Abholzung, Entwaldung', syn:['forest clearance','logging'] },
  { t:'renewable', pos:'adjective', d:1, cat:'global', def:'Able to be replenished naturally; not depleted by use.', ex:'Governments are investing heavily in renewable energy.', de:'erneuerbar', syn:['sustainable','clean'] },
  { t:'emissions', pos:'noun', d:1, cat:'global', def:'Gases or pollutants released into the atmosphere.', ex:'The treaty commits nations to cutting greenhouse gas emissions.', de:'Emissionen, Ausstoß', syn:['discharge','output'] },
  { t:'humanitarian', pos:'adjective', d:2, cat:'global', def:'Concerned with reducing human suffering.', ex:'Aid agencies warned of a worsening humanitarian crisis.', de:'humanitär', syn:['charitable','philanthropic'] },
  { t:'famine', pos:'noun', d:2, cat:'global', def:'An extreme, widespread scarcity of food.', ex:'Prolonged drought pushed the region to the brink of famine.', de:'Hungersnot', syn:['starvation','food shortage'] },
  { t:'multilateral', pos:'adjective', d:3, cat:'global', def:'Involving several countries or parties.', ex:'The dispute was resolved through multilateral negotiations.', de:'multilateral, mehrseitig', syn:['international','cooperative'] },
  { t:'sovereignty', pos:'noun', d:3, cat:'global', def:"A nation's supreme authority to govern itself.", ex:'Membership of the union involves ceding some national sovereignty.', de:'Souveränität', syn:['autonomy','self-rule'] },
  { t:'mitigation', pos:'noun', d:3, cat:'global', def:'The act of making something less severe or harmful.', ex:'Climate mitigation requires a rapid shift away from fossil fuels.', de:'Minderung, Eindämmung', syn:['reduction','alleviation'] },
  { t:'greenwashing', pos:'noun', d:2, cat:'global', def:'Misleading claims about a product or firm being environmentally friendly.', ex:'Critics accused the company of greenwashing its polluting practices.', de:'Grünfärberei, Greenwashing', syn:['eco-deception','spin'] },
  { t:'interdependence', pos:'noun', d:3, cat:'global', def:'A state of mutual reliance between parties.', ex:'Globalisation has deepened the economic interdependence of nations.', de:'gegenseitige Abhängigkeit', syn:['mutual reliance','interconnection'] },

  // --- Society & Identity (+6) ---
  { t:'social mobility', pos:'noun', d:2, cat:'society', def:'The ability to move between social or economic classes.', ex:'Education is often seen as the key to social mobility.', de:'soziale Mobilität', syn:['upward mobility','class movement'] },
  { t:'gentrification', pos:'noun', d:3, cat:'society', def:'The transformation of a poor urban area by wealthier newcomers.', ex:'Gentrification has driven long-term residents out of the neighbourhood.', de:'Gentrifizierung', syn:['urban renewal','displacement'] },
  { t:'meritocracy', pos:'noun', d:3, cat:'society', def:'A system in which advancement is based on ability and effort.', ex:'Critics question whether society is truly a meritocracy.', de:'Leistungsgesellschaft, Meritokratie', syn:['merit-based system'] },
  { t:'demographic', pos:'noun', d:2, cat:'society', def:'A particular section of a population.', ex:'An ageing demographic puts pressure on the pension system.', de:'Bevölkerungsgruppe', syn:['population group','segment'] },
  { t:'cohesion', pos:'noun', d:2, cat:'society', def:'The state of forming a united, integrated whole.', ex:'Shared values are essential for social cohesion.', de:'Zusammenhalt, Kohäsion', syn:['unity','solidarity'] },
  { t:'stigma', pos:'noun', d:2, cat:'society', def:'A mark of social disgrace attached to something.', ex:'There is still a stigma attached to mental illness.', de:'Stigma, Makel', syn:['shame','disgrace'] },

  // --- Literature & Culture (+6) ---
  { t:'motif', pos:'noun', d:2, cat:'literature', def:'A recurring image, idea or symbol in a work.', ex:'The motif of light recurs throughout the novel.', de:'Motiv', syn:['recurring theme','element'] },
  { t:'foreshadowing', pos:'noun', d:2, cat:'literature', def:'A hint of what is to come later in a narrative.', ex:'The gathering storm is a clear example of foreshadowing.', de:'Vorausdeutung', syn:['anticipation','hinting'] },
  { t:'satire', pos:'noun', d:2, cat:'literature', def:'The use of humour or exaggeration to criticise.', ex:'The novel is a biting satire of consumer culture.', de:'Satire', syn:['parody','mockery'] },
  { t:'symbolism', pos:'noun', d:2, cat:'literature', def:'The use of symbols to represent ideas.', ex:'The use of symbolism enriches the poem meaning.', de:'Symbolik', syn:['imagery','representation'] },
  { t:'soliloquy', pos:'noun', d:3, cat:'literature', def:'A speech in which a character voices inner thoughts alone on stage.', ex:"Hamlet's soliloquy reveals his inner turmoil.", de:'Selbstgespräch, Monolog', syn:['monologue'] },
  { t:'unreliable narrator', pos:'noun', d:3, cat:'literature', def:'A narrator whose account cannot be fully trusted.', ex:'The twist depends on the use of an unreliable narrator.', de:'unzuverlässiger Erzähler', syn:['biased narrator'] },

  // --- Politics & Government (+6) ---
  { t:'filibuster', pos:'noun', d:3, cat:'politics', def:'A prolonged speech used to delay or block legislation.', ex:'Senators used a filibuster to block the vote.', de:'Filibuster, Dauerrede', syn:['obstruction','delaying tactic'] },
  { t:'referendum', pos:'noun', d:2, cat:'politics', def:'A direct popular vote on a single question.', ex:'The government called a referendum on the issue.', de:'Referendum, Volksabstimmung', syn:['plebiscite','popular vote'] },
  { t:'constituency', pos:'noun', d:2, cat:'politics', def:'A body of voters, or the district they live in.', ex:'The MP returned to her constituency at the weekend.', de:'Wahlkreis', syn:['electoral district','voters'] },
  { t:'incumbent', pos:'noun', d:3, cat:'politics', def:'The current holder of an office or position.', ex:'The incumbent narrowly won re-election.', de:'Amtsinhaber', syn:['officeholder','sitting member'] },
  { t:'coalition', pos:'noun', d:2, cat:'politics', def:'An alliance of parties forming a government.', ex:'Neither party won a majority, so they formed a coalition.', de:'Koalition', syn:['alliance','bloc'] },
  { t:'devolution', pos:'noun', d:3, cat:'politics', def:'The transfer of power to a lower or regional level.', ex:'Devolution granted Scotland its own parliament.', de:'Machtübertragung, Dezentralisierung', syn:['decentralisation','power transfer'] },
];

function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
let created = 0; const warn = [];
for (const f of FILL) {
  const key = norm(f.t);
  if (byNorm[key]) { warn.push(`dup skipped: ${f.t} (already ${byNorm[key].id})`); continue; }
  if (!new RegExp(`\\b${esc(f.t.replace(/^to\s+/i,''))}\\b`,'i').test(f.ex))
    warn.push(`example missing term: ${f.t}`);
  const entry = { id: nextId(f.cat), term: f.t, definition: f.def, exampleSentence: f.ex,
    categoryKey: f.cat, difficulty: f.d, partOfSpeech: f.pos, synonyms: f.syn || [], germanHint: f.de || '' };
  words.push(entry); byNorm[key] = entry; created++;
}

fs.writeFileSync(vocabPath, 'const VOCABULARY_DATA = ' + JSON.stringify(data, null, 2) + ';\n');
console.log(`\nFill complete. Created ${created}, new total ${words.length}.`);
if (warn.length) { console.log('Warnings:'); warn.forEach(w => console.log('  - ' + w)); }
console.log('');
