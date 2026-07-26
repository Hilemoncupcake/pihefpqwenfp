const QuizGenerator = {
  // The single extension point. Later phases only ADD entries here.
  // Each type: { id, stage, inputMode, canBuild(word, all), build(word, all) }.
  TYPE_REGISTRY: [
    {
      id: 'definition', stage: 1, inputMode: 'choice',
      canBuild: (w) => !!w.definition,
      build: (w, all) => QuizGenerator._definitionQuestion(w, all)
    },
    {
      id: 'word', stage: 1, inputMode: 'choice',
      canBuild: (w) => !!w.definition,
      build: (w, all) => QuizGenerator._wordQuestion(w, all)
    },
    {
      id: 'context', stage: 1, inputMode: 'choice',
      // Only build a fill-in-the-blank when the term can actually be located in
      // its example sentence (tolerating "to " infinitives and inflections).
      canBuild: (w) => !!w.exampleSentence && QuizGenerator._findBlank(w.term, w.exampleSentence) !== null,
      build: (w, all, ctx) => QuizGenerator._contextQuestion(w, all, ctx)
    },
    {
      id: 'odd-one-out', stage: 1, inputMode: 'choice',
      canBuild: (w) => Array.isArray(w.synonyms) && w.synonyms.length >= 2,
      build: (w, all) => QuizGenerator._oddOneOutQuestion(w, all)
    },
    {
      id: 'synonym', stage: 1, inputMode: 'choice',
      canBuild: (w) => Array.isArray(w.synonyms) && w.synonyms.length >= 1,
      build: (w, all) => QuizGenerator._synonymQuestion(w, all)
    },
    {
      id: 'de-en-choice', stage: 1, inputMode: 'choice',
      // Uses germanHint regardless of the "show German hints" flashcard setting.
      canBuild: (w) => !!w.germanHint,
      build: (w, all) => QuizGenerator._deEnChoiceQuestion(w, all)
    },
    // --- Stage 2: productive (typed) ---
    {
      id: 'cloze-type', stage: 2, inputMode: 'type',
      canBuild: (w) => !!w.exampleSentence && QuizGenerator._findBlank(w.term, w.exampleSentence) !== null,
      build: (w, all, ctx) => QuizGenerator._clozeTypeQuestion(w, all, ctx)
    },
    {
      id: 'de-en-type', stage: 2, inputMode: 'type',
      canBuild: (w) => !!w.germanHint,
      build: (w) => QuizGenerator._deEnTypeQuestion(w)
    },
    {
      id: 'word-form', stage: 2, inputMode: 'type',
      // Silently skipped until Phase 9 supplies wordForms.
      canBuild: (w) => w.wordForms && Object.keys(w.wordForms).length > 0,
      build: (w) => QuizGenerator._wordFormQuestion(w)
    },
    // --- Phase 4: the Upgrade Engine ---
    {
      id: 'upgrade-choice', stage: 1, inputMode: 'choice',
      canBuild: (w) => !!w.plainAlternative && !!w.exampleSentence &&
        QuizGenerator._findBlank(w.term, w.exampleSentence) !== null,
      build: (w, all) => QuizGenerator._upgradeChoiceQuestion(w, all)
    },
    {
      id: 'upgrade-type', stage: 2, inputMode: 'type',
      canBuild: (w) => !!w.plainAlternative && !!w.exampleSentence &&
        QuizGenerator._findBlank(w.term, w.exampleSentence) !== null,
      build: (w, all) => QuizGenerator._upgradeTypeQuestion(w, all)
    },
    {
      id: 'register-check', stage: 2, inputMode: 'choice',
      canBuild: (w, all) => QuizGenerator._canRegisterCheck(w, all),
      build: (w, all) => QuizGenerator._registerCheckQuestion(w, all)
    },
    {
      id: 'phrase-slot', stage: 2, inputMode: 'choice',
      canBuild: (w) => w.categoryKey === 'phrasing' && !!w.exampleSentence &&
        QuizGenerator._findBlank(w.term, w.exampleSentence) !== null,
      build: (w, all) => QuizGenerator._phraseSlotQuestion(w, all)
    },
    {
      id: 'collocation', stage: 2, inputMode: 'choice',
      canBuild: (w) => Array.isArray(w.collocations) && w.collocations.length >= 1,
      build: (w, all) => QuizGenerator._collocationQuestion(w, all)
    },
    // --- Phase 5: free written production (stage 3). Dosage-controlled, so
    // these are NOT emitted by generate(); the session adds them at the end. ---
    {
      id: 'produce-sentence', stage: 3, inputMode: 'write',
      canBuild: () => true,
      build: (w) => QuizGenerator._produceSentenceQuestion(w)
    },
    {
      id: 'paraphrase', stage: 3, inputMode: 'write',
      canBuild: (w) => !!w.plainAlternative && !!w.exampleSentence &&
        QuizGenerator._findBlank(w.term, w.exampleSentence) !== null,
      build: (w) => QuizGenerator._paraphraseQuestion(w)
    }
  ],

  // --- Upgrade clusters: words sharing a plainAlternative. Built once. ---
  _clusterMap: null,
  _ensureClusters(allWords) {
    if (this._clusterMap) return this._clusterMap;
    const m = {};
    for (const w of allWords) {
      if (w.plainAlternative) {
        (m[w.plainAlternative] = m[w.plainAlternative] || []).push(w);
      }
    }
    this._clusterMap = m;
    return m;
  },
  _clusterSiblings(word, allWords) {
    const arr = this._ensureClusters(allWords)[word.plainAlternative] || [];
    return arr.filter(w => w.id !== word.id);
  },

  // Distractors for upgrade questions: cluster siblings first (the best, because
  // they are all sophisticated upgrades of the SAME plain word — picking the
  // fanciest can never win), then same-register/same-POS words as a fallback.
  _upgradeDistractors(word, allWords, count) {
    const result = this._shuffle(this._clusterSiblings(word, allWords)).slice(0, count);
    if (result.length < count) {
      const pool = this._shuffle(allWords.filter(w =>
        w.id !== word.id && w.partOfSpeech === word.partOfSpeech &&
        w.register === word.register && w.plainAlternative !== word.plainAlternative &&
        !result.includes(w)));
      while (result.length < count && pool.length) result.push(pool.shift());
    }
    if (result.length < count) {
      const pool = this._shuffle(allWords.filter(w =>
        w.id !== word.id && w.partOfSpeech === word.partOfSpeech && !result.includes(w)));
      while (result.length < count && pool.length) result.push(pool.shift());
    }
    return result.slice(0, count);
  },

  // The example sentence with the target replaced by its plain word, marked.
  _flattenExample(word) {
    const matched = this._findBlank(word.term, word.exampleSentence);
    if (!matched) return null;
    return word.exampleSentence.replace(matched, `<mark>${word.plainAlternative}</mark>`);
  },

  _registerLabel(reg) {
    return ({
      'formal': 'formal', 'neutral-formal': 'neutral–formal',
      'neutral': 'neutral', 'informal': 'informal'
    })[reg] || reg || 'neutral';
  },

  // lower-case the first letter and drop a trailing period (for inline notes)
  _lc(s) {
    if (!s) return '';
    const g = s.trim().replace(/\.$/, '');
    return g.charAt(0).toLowerCase() + g.slice(1);
  },

  _upgradeChoiceQuestion(word, allWords) {
    const flat = this._flattenExample(word);
    const distractors = this._upgradeDistractors(word, allWords, 3);
    const options = this._shuffle([
      { text: word.term, correct: true },
      ...distractors.map(d => ({ text: d.term, correct: false }))
    ]);
    let explanation = `<b>${word.term}</b>${word.usageNote ? `: ${word.usageNote.replace(/\.$/, '')}` : ''}.`;
    const contrast = distractors.find(d => d.usageNote && d.usageNote !== word.usageNote);
    if (contrast) explanation += ` <b>${contrast.term}</b> instead suggests ${this._lc(contrast.usageNote)}.`;
    return {
      type: 'upgrade-choice', upgrade: true,
      questionHtml: 'Choose the most precise upgrade.',
      contextHtml: `"${flat}"`,
      options, correctAnswer: word.term, explanation, word
    };
  },

  _upgradeTypeQuestion(word, allWords) {
    const flat = this._flattenExample(word);
    const siblings = this._clusterSiblings(word, allWords);
    return {
      type: 'upgrade-type', upgrade: true,
      questionHtml: 'Type a more precise word:',
      contextHtml: `"${flat}"`,
      answer: word.term,
      // Any sibling that genuinely fits the same plain word is accepted.
      alternatives: siblings.map(s => s.term),
      acceptedAltMessage: `Also good. The entry we had in mind was <b>${word.term}</b>${word.usageNote ? `, because ${this._lc(word.usageNote)}` : ''}.`,
      word
    };
  },

  _canRegisterCheck(word, allWords) {
    if (!word.plainAlternative || !word.exampleSentence) return false;
    if (this._findBlank(word.term, word.exampleSentence) === null) return false;
    const cluster = this._ensureClusters(allWords)[word.plainAlternative] || [];
    if (cluster.length < 3) return false;
    const registers = new Set(cluster.map(m => m.register));
    const notes = new Set(cluster.map(m => m.usageNote));
    return registers.size >= 2 || notes.size >= 3;
  },

  _registerCheckQuestion(word, allWords) {
    const siblings = this._clusterSiblings(word, allWords);
    const differing = this._shuffle(siblings.filter(s => s.register !== word.register));
    const same = this._shuffle(siblings.filter(s => s.register === word.register));
    const distractors = [...differing, ...same].slice(0, 3);
    const options = this._shuffle([
      { text: word.term, correct: true },
      ...distractors.map(d => ({ text: d.term, correct: false }))
    ]);
    const matched = this._findBlank(word.term, word.exampleSentence);
    const frame = word.exampleSentence.replace(matched, '<span class="blank">&nbsp;</span>');
    const cue = this._registerLabel(word.register);
    return {
      type: 'register-check', upgrade: true,
      questionHtml: `Which word best fits a <span class="highlight">${cue}</span> context?`,
      contextHtml: `"${frame}"`,
      options, correctAnswer: word.term,
      explanation: `<b>${word.term}</b> is ${cue}${word.usageNote ? ` — ${this._lc(word.usageNote)}` : ''}.`,
      word
    };
  },

  _phraseSlotQuestion(word, allWords) {
    const matched = this._findBlank(word.term, word.exampleSentence);
    const blanked = word.exampleSentence.replace(matched, '<span class="blank">&nbsp;</span>');
    // Distractors are phrases with a DIFFERENT discourse function.
    let distractors = this._shuffle(allWords.filter(w =>
      w.categoryKey === 'phrasing' && w.id !== word.id && w.usageNote !== word.usageNote)).slice(0, 3);
    if (distractors.length < 3) {
      const more = this._shuffle(allWords.filter(w =>
        w.categoryKey === 'phrasing' && w.id !== word.id && !distractors.includes(w)));
      while (distractors.length < 3 && more.length) distractors.push(more.shift());
    }
    const options = this._shuffle([
      { text: word.term, correct: true },
      ...distractors.map(d => ({ text: d.term, correct: false }))
    ]);
    return {
      type: 'phrase-slot', upgrade: true,
      questionHtml: 'Which phrase fits?',
      contextHtml: `"${blanked}"`,
      options, correctAnswer: word.term,
      explanation: `This is a <b>${this._lc(word.usageNote || 'linking')}</b> phrase.`,
      word
    };
  },

  // progress may be undefined (e.g. a one-off practice) -> treated as stage 1.
  // constraints (Phase 7): { stages: [..], typeIds: [..] } restrict the pool.
  generate(targetWordId, allWords, progress, constraints = {}) {
    const word = allWords.find(w => w.id === targetWordId);
    if (!word) return null;

    const stage = (progress && progress.stage) || 1;
    const recent = (progress && progress.recentQuestionTypes) || [];

    let candidates;
    if (constraints.stages || constraints.typeIds) {
      // Format-constrained: never fall back to other stages/types.
      candidates = this.TYPE_REGISTRY.filter(t =>
        t.inputMode !== 'write' &&
        (!constraints.stages || constraints.stages.includes(t.stage)) &&
        (!constraints.typeIds || constraints.typeIds.includes(t.id)) &&
        t.canBuild(word, allWords));
      // If this word supports none of the constrained types, fall back to any
      // buildable non-write type rather than producing nothing.
      if (candidates.length === 0) {
        candidates = this.TYPE_REGISTRY.filter(t => t.inputMode !== 'write' && t.canBuild(word, allWords));
      }
    } else {
      // a) types at the current stage; b) fall back to lower stages
      candidates = this._candidatesForStage(word, allWords, stage);
      let s = stage;
      while (candidates.length === 0 && s > 1) {
        s--;
        candidates = this._candidatesForStage(word, allWords, s);
      }
      // last resort: any buildable, non-write type
      if (candidates.length === 0) {
        candidates = this.TYPE_REGISTRY.filter(t => t.inputMode !== 'write' && t.canBuild(word, allWords));
      }
    }
    if (candidates.length === 0) return null;

    // c) avoid the most recent types, unless that would leave nothing
    let pool = candidates.filter(t => !recent.includes(t.id));
    if (pool.length === 0) pool = candidates;

    // d) pick at random
    const type = pool[Math.floor(Math.random() * pool.length)];
    // If the learner saved their own example sentence, prefer it in cloze types.
    const ctx = { personalSentence: progress && progress.personalSentence };
    const q = type.build(word, allWords, ctx);
    if (!q) return null;
    q.typeId = type.id;
    q.stage = type.stage;
    q.inputMode = type.inputMode;
    return q;
  },

  // Write tasks are dosage-controlled, so the session builds them directly
  // rather than through generate().
  buildWriteTask(word, allWords) {
    const writeTypes = this.TYPE_REGISTRY.filter(t =>
      t.inputMode === 'write' && t.canBuild(word, allWords));
    if (!writeTypes.length) return null;
    const type = writeTypes[Math.floor(Math.random() * writeTypes.length)];
    const q = type.build(word, allWords);
    if (!q) return null;
    q.typeId = type.id;
    q.stage = type.stage;
    q.inputMode = type.inputMode;
    return q;
  },

  // Normal generation never emits write-mode types (dosage-controlled).
  _candidatesForStage(word, all, stage) {
    return this.TYPE_REGISTRY.filter(t =>
      t.stage === stage && t.inputMode !== 'write' && t.canBuild(word, all));
  },

  _definitionQuestion(word, all) {
    const distractors = this._getDistractors(word, all, 3);
    const options = this._shuffleOptions(
      { text: word.definition, correct: true },
      distractors.map(d => ({ text: d.definition, correct: false }))
    );
    return {
      type: 'definition',
      questionHtml: `What does <span class="highlight">${word.term}</span> mean?`,
      contextHtml: null,
      options,
      correctAnswer: word.definition,
      word
    };
  },

  _wordQuestion(word, all) {
    const distractors = this._getDistractors(word, all, 3);
    const options = this._shuffleOptions(
      { text: word.term, correct: true },
      distractors.map(d => ({ text: d.term, correct: false }))
    );
    return {
      type: 'word',
      questionHtml: 'Which word matches this definition?',
      contextHtml: `"${word.definition}"`,
      options,
      correctAnswer: word.term,
      word
    };
  },

  // Prefer the learner's own saved sentence for cloze prompts when it exists
  // and the term can be located in it (Phase 5).
  _clozeSource(word, ctx) {
    if (ctx && ctx.personalSentence && this._findBlank(word.term, ctx.personalSentence)) {
      return ctx.personalSentence;
    }
    return word.exampleSentence;
  },

  _contextQuestion(word, all, ctx) {
    const source = this._clozeSource(word, ctx);
    const matched = this._findBlank(word.term, source);
    const blanked = matched
      ? source.replace(matched, '<span class="blank">&nbsp;</span>')
      : source;

    const distractors = this._getDistractors(word, all, 3);
    const options = this._shuffleOptions(
      { text: word.term, correct: true },
      distractors.map(d => ({ text: d.term, correct: false }))
    );
    return {
      type: 'context',
      questionHtml: 'Fill in the blank:',
      contextHtml: blanked,
      options,
      correctAnswer: word.term,
      word
    };
  },

  // --- Stage 2 typed builders ---
  // These carry `answer` (the string to type) + `alternatives`, and no options.

  _clozeTypeQuestion(word, all, ctx) {
    const source = this._clozeSource(word, ctx);
    const matched = this._findBlank(word.term, source);
    const blanked = matched
      ? source.replace(matched, '<span class="blank">&nbsp;</span>')
      : source;
    return {
      type: 'cloze-type',
      questionHtml: 'Type the missing word:',
      contextHtml: blanked,
      answer: word.term,
      alternatives: [], // the blank expects this specific word
      word
    };
  },

  // "Which combination sounds natural?" (Phase 9). Correct = a real collocation
  // of the word; distractors keep the same structure but swap the partner word
  // for a mismatched one, so picking by familiarity of the head word never wins.
  _COLLOC_STOP: new Set(['of', 'the', 'a', 'an', 'to', 'in', 'for', 'on', 'with', 'and', 'its', 'by']),
  _GENERIC_PARTNERS: ['importance', 'impact', 'evidence', 'role', 'concern', 'effect', 'significance', 'change'],

  _collocPartner(term, colloc) {
    const t = term.toLowerCase();
    const toks = colloc.toLowerCase().split(/\s+/).filter(w => w !== t && !this._COLLOC_STOP.has(w));
    return toks.length ? toks[toks.length - 1] : null; // the noun partner
  },

  _collocationQuestion(word, all) {
    // Prefer a collocation that actually contains the term (so we can swap the partner).
    const containing = word.collocations.filter(c =>
      new RegExp(`\\b${this._escapeRegex(word.term)}\\b`, 'i').test(c));
    const correct = containing[0] || word.collocations[0];
    const partner = this._collocPartner(word.term, correct);

    // Collect mismatched partners from other words (same category first).
    const gather = (sameCat) => {
      const out = [];
      for (const w of all) {
        if (w.id === word.id || !Array.isArray(w.collocations)) continue;
        if (sameCat && w.categoryKey !== word.categoryKey) continue;
        if (!sameCat && w.categoryKey === word.categoryKey) continue;
        for (const c of w.collocations) {
          const p = this._collocPartner(w.term, c);
          if (p && p !== partner) out.push(p);
        }
      }
      return out;
    };
    let pool = [...new Set([...gather(true), ...gather(false), ...this._GENERIC_PARTNERS])]
      .filter(p => p !== partner);
    pool = this._shuffle(pool);

    const distractors = [];
    for (const p of pool) {
      if (distractors.length >= 3) break;
      const phrase = partner
        ? correct.replace(new RegExp(`\\b${this._escapeRegex(partner)}\\b`, 'i'), p)
        : `${word.term} ${p}`;
      // avoid accidentally recreating a real collocation of this word
      if (word.collocations.some(c => c.toLowerCase() === phrase.toLowerCase())) continue;
      if (!distractors.includes(phrase)) distractors.push(phrase);
    }

    const options = this._shuffle([
      { text: correct, correct: true },
      ...distractors.map(d => ({ text: d, correct: false }))
    ]);
    return {
      type: 'collocation',
      questionHtml: `Which combination sounds natural with <span class="highlight">${word.term}</span>?`,
      contextHtml: null,
      options,
      correctAnswer: correct,
      explanation: `“${correct}” is a common collocation.`,
      word
    };
  },

  // --- Stage 3 write builders (Phase 5) ---
  _produceSentenceQuestion(word) {
    const topic = (typeof randomTopic === 'function') ? randomTopic() : 'society';
    return {
      type: 'produce-sentence', writeMode: 'produce', topic,
      questionHtml: `Write one sentence using <b>${word.term}</b> — topic: <b>${topic}</b>.`,
      contextHtml: null,
      word
    };
  },

  _paraphraseQuestion(word) {
    const flat = this._flattenExample(word);
    return {
      type: 'paraphrase', writeMode: 'paraphrase',
      questionHtml: `Rewrite this using <b>${word.term}</b> — make a real change, don't just swap the word.`,
      contextHtml: `"${flat}"`,
      word
    };
  },

  _deEnTypeQuestion(word) {
    return {
      type: 'de-en-type',
      questionHtml: 'Type the English word:',
      contextHtml: `<span lang="de">${word.germanHint}</span>`,
      answer: word.term,
      // A synonymous translation is acceptable here.
      alternatives: Array.isArray(word.synonyms) ? word.synonyms.slice() : [],
      word
    };
  },

  _wordFormQuestion(word) {
    const forms = Object.keys(word.wordForms);
    const form = forms[Math.floor(Math.random() * forms.length)];
    return {
      type: 'word-form',
      questionHtml: `Give the <span class="highlight">${form}</span> form of <span class="highlight">${word.term}</span>:`,
      contextHtml: null,
      answer: word.wordForms[form],
      alternatives: [],
      word
    };
  },

  // "Which word does NOT belong?" — target + 2 of its synonyms group together;
  // one same-POS word from another category is the odd one out. The feedback
  // ALWAYS explains the grouping, otherwise the exercise teaches nothing.
  _oddOneOutQuestion(word, all) {
    const syns = this._shuffle(word.synonyms).slice(0, 2);
    const odd = this._getDistractors(word, all, 1)[0];
    const oddText = odd ? odd.term : 'unrelated';

    const groupWords = this._shuffle([word.term, ...syns]);
    const options = this._shuffle([
      ...groupWords.map(t => ({ text: t, correct: false })),
      { text: oddText, correct: true } // "correct" = the one that does NOT belong
    ]);

    const gloss = this._shortGloss(word.definition);
    const explanation = `${this._listWords([word.term, ...syns])} are close in meaning${gloss ? ` — ${gloss}` : ''}.`;

    return {
      type: 'odd-one-out',
      questionHtml: 'Which word does <span class="highlight">not</span> belong?',
      contextHtml: null,
      options,
      correctAnswer: oddText,
      explanation,
      word
    };
  },

  // "Which word is closest in meaning to <term>?" Correct = a synonym.
  _synonymQuestion(word, all) {
    const synonym = this._shuffle(word.synonyms)[0];
    const distractors = this._getDistractors(word, all, 3);
    const options = this._shuffle([
      { text: synonym, correct: true },
      ...distractors.map(d => ({ text: d.term, correct: false }))
    ]);
    return {
      type: 'synonym',
      questionHtml: `Which word is closest in meaning to <span class="highlight">${word.term}</span>?`,
      contextHtml: null,
      options,
      correctAnswer: synonym,
      explanation: `${word.term}: ${word.definition}`,
      word
    };
  },

  // German hint as the prompt, four English options — trains the productive
  // retrieval direction while still offering support.
  _deEnChoiceQuestion(word, all) {
    const distractors = this._getDistractors(word, all, 3);
    const options = this._shuffle([
      { text: word.term, correct: true },
      ...distractors.map(d => ({ text: d.term, correct: false }))
    ]);
    return {
      type: 'de-en-choice',
      questionHtml: 'Which English word fits?',
      contextHtml: `<span lang="de">${word.germanHint}</span>`,
      options,
      correctAnswer: word.term,
      explanation: `${word.term}: ${word.definition}`,
      word
    };
  },

  // Turn a definition into a short lower-case gloss for the odd-one-out feedback.
  _shortGloss(def) {
    if (!def) return '';
    let g = def.trim().replace(/\.$/, '');
    g = g.charAt(0).toLowerCase() + g.slice(1);
    if (g.length > 70) g = g.slice(0, 67).replace(/\s+\S*$/, '') + '…';
    return g;
  },

  // "a, b and c" from a list of words (bolded for the feedback line).
  _listWords(words) {
    const bold = words.map(w => `<b>${w}</b>`);
    if (bold.length === 1) return bold[0];
    return bold.slice(0, -1).join(', ') + ' and ' + bold[bold.length - 1];
  },

  // Locate the term inside a sentence, tolerating a leading "to " on the term
  // and common inflections of its first/last word. Returns the matched text
  // (so it can be blanked out) or null if the term is genuinely absent.
  _findBlank(term, sentence) {
    if (!term || !sentence) return null;
    const t = term.replace(/^to\s+/i, '');

    let m = new RegExp(`\\b${this._escapeRegex(t)}\\b`, 'i').exec(sentence);
    if (m) return m[0];

    const parts = t.split(/\s+/);
    const infl = (w) => {
      const base = w.replace(/y$/i, '');
      return `(?:${this._escapeRegex(w)}(?:s|es|ed|ing|d)?|${this._escapeRegex(base)}(?:ies|ied))`;
    };
    const pattern = parts.length === 1
      ? `\\b${infl(parts[0])}\\b`
      : `\\b${parts.map((w, i) => (i === 0 || i === parts.length - 1) ? infl(w) : this._escapeRegex(w)).join('\\s+')}\\b`;

    m = new RegExp(pattern, 'i').exec(sentence);
    return m ? m[0] : null;
  },

  // Distractors are always the same part of speech (mandatory at C1): ~2 from
  // the same category, 1 from another category, topped up from the rest — all
  // randomised so the same three never keep reappearing.
  _getDistractors(target, all, count) {
    const samePosSameCat = this._shuffle(all.filter(w =>
      w.id !== target.id && w.partOfSpeech === target.partOfSpeech && w.categoryKey === target.categoryKey));
    const samePosOtherCat = this._shuffle(all.filter(w =>
      w.id !== target.id && w.partOfSpeech === target.partOfSpeech && w.categoryKey !== target.categoryKey));

    const result = [];
    while (result.length < 2 && samePosSameCat.length) result.push(samePosSameCat.shift());
    if (samePosOtherCat.length) result.push(samePosOtherCat.shift());

    const remainingSamePos = this._shuffle([...samePosSameCat, ...samePosOtherCat]);
    while (result.length < count && remainingSamePos.length) result.push(remainingSamePos.shift());

    // Safety net only (never expected to trigger with 960 words): any other word.
    if (result.length < count) {
      const any = this._shuffle(all.filter(w => w.id !== target.id && !result.includes(w)));
      while (result.length < count && any.length) result.push(any.shift());
    }

    return this._shuffle(result).slice(0, count);
  },

  _shuffleOptions(correct, incorrects) {
    return this._shuffle([correct, ...incorrects]);
  },

  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  _escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
};
