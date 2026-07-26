// Answer checking for typed (productive) questions (Phase 3).
// Tolerant of case, accents, spacing, common UK/US spelling variants, and
// single-character typos on longer words.
const AnswerCheck = {
  normalise(s) {
    return (s == null ? '' : String(s))
      .trim()
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '') // strip accents
      .replace(/\s+/g, ' ');
  },

  levenshtein(a, b) {
    a = a || ''; b = b || '';
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = new Array(n + 1);
    let curr = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      [prev, curr] = [curr, prev];
    }
    return prev[n];
  },

  // Generate common UK/US spelling variants of a normalised word so either
  // spelling is accepted without the caller having to supply both.
  _spellingVariants(norm) {
    const out = new Set([norm]);
    const swaps = [
      [/ise\b/g, 'ize'], [/ize\b/g, 'ise'],
      [/isation\b/g, 'ization'], [/ization\b/g, 'isation'],
      [/our\b/g, 'or'], [/or\b/g, 'our'],
      [/ogue\b/g, 'og'],
      [/lling/g, 'ling'], [/lled\b/g, 'led'], [/ller\b/g, 'ler']
    ];
    for (const [re, rep] of swaps) {
      if (re.test(norm)) out.add(norm.replace(re, rep));
    }
    return [...out];
  },

  // input: what the learner typed. expected: the canonical answer.
  // alternatives: extra acceptable answers (synonyms, given variants).
  // -> { verdict: 'exact' | 'typo' | 'wrong', matched }
  check(input, expected, alternatives = []) {
    const ni = this.normalise(input);
    if (!ni) return { verdict: 'wrong', matched: null };

    // Build the candidate set: expected + alternatives + spelling variants.
    const originals = [expected, ...alternatives].filter(Boolean);
    const candidates = [];
    for (const o of originals) {
      const no = this.normalise(o);
      for (const v of this._spellingVariants(no)) candidates.push({ orig: o, norm: v });
    }

    // Exact (after normalisation / accepted alternative / spelling variant).
    for (const c of candidates) {
      if (c.norm === ni) return { verdict: 'exact', matched: c.orig };
    }
    // Single-character typo on words of 5+ characters.
    for (const c of candidates) {
      if (c.norm.length >= 5 && this.levenshtein(ni, c.norm) === 1) {
        return { verdict: 'typo', matched: c.orig };
      }
    }
    return { verdict: 'wrong', matched: null };
  }
};
