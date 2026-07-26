// Lightweight pre-check for free-writing tasks (Phase 5). Issues are shown as
// hints and never block, EXCEPT copying the example sentence verbatim.
// Depends on AnswerCheck (loaded first) for normalise/levenshtein.
const WriteCheck = {
  check(text, word) {
    const t = (text || '').trim();
    const wordCount = t ? t.split(/\s+/).length : 0;
    const issues = [];

    // Does the target word (or a word form / simple inflection) appear?
    const forms = [word.term];
    if (word.wordForms) forms.push(...Object.values(word.wordForms));
    const present = t && forms.some(f => this._appears(f, t));
    if (t && !present) {
      issues.push({ type: 'missing-term', blocking: false, text: `Use “${word.term}” in your sentence.` });
    }

    if (t && wordCount < 6) {
      issues.push({ type: 'too-short', blocking: false, text: 'Write at least six words.' });
    }

    // Near-identical to the example sentence -> the one blocking issue.
    if (t && word.exampleSentence && this._similarity(t, word.exampleSentence) > 0.85) {
      issues.push({ type: 'copied-example', blocking: true, text: 'That’s the example sentence — write your own.' });
    }

    // Style hints only.
    if (t && !/^[A-Z]/.test(t)) {
      issues.push({ type: 'capital', blocking: false, text: 'Start with a capital letter.' });
    }
    if (t && !/[.!?]["')\]]?$/.test(t)) {
      issues.push({ type: 'punctuation', blocking: false, text: 'End with punctuation.' });
    }

    const blocking = issues.some(i => i.blocking);
    return { ok: t.length > 0 && !blocking, issues, blocking, present, wordCount };
  },

  _appears(form, text) {
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const base = form.replace(/^to\s+/i, '');
    const infl = w => `(?:${esc(w)}(?:s|es|ed|ing|ly|ness|d)?)`;
    const words = base.split(/\s+/);
    const pattern = words.length === 1
      ? `\\b${infl(words[0])}\\b`
      : `\\b${words.map((w, i) => (i === 0 || i === words.length - 1) ? infl(w) : esc(w)).join('\\s+')}\\b`;
    return new RegExp(pattern, 'i').test(text);
  },

  _similarity(a, b) {
    const na = AnswerCheck.normalise(a);
    const nb = AnswerCheck.normalise(b);
    if (!na || !nb) return 0;
    return 1 - AnswerCheck.levenshtein(na, nb) / Math.max(na.length, nb.length);
  }
};
