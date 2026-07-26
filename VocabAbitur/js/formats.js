// Session formats (Phase 7). Each format's build(ctx) returns a session config:
//   { newWords, reviewWords, quizConstraints, writeTasksOverride, special, specialWords }
// ctx = { allWords, byId, allProgress, settings, extra }.
// Varied practice is itself a retention mechanism, not decoration.
const Formats = {
  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  _words(ctx, progressList) {
    return progressList.map(p => ctx.byId[p.wordId]).filter(Boolean);
  },

  UPGRADE_TYPE_IDS: ['upgrade-choice', 'upgrade-type', 'register-check', 'phrase-slot'],

  LIST: [
    {
      id: 'standard', label: 'Standard', description: 'New words plus everything due, mixed exercises.',
      durationHint: '~10 min',
      async build(ctx) {
        const due = await DB.getDueReviews();
        const newP = await DB.getNewWords(ctx.settings.dailyNewWordCount);
        return {
          newWords: Formats._words(ctx, newP),
          reviewWords: Formats._words(ctx, due)
        };
      }
    },
    {
      id: 'speed', label: 'Speed', description: 'Fast recognition against the clock — words you already know.',
      durationHint: '~3 min',
      async build(ctx) {
        const known = ctx.allProgress.filter(p => !p.isNew && p.totalReviews >= 1);
        const words = Formats._shuffle(Formats._words(ctx, known)).slice(0, 30);
        return {
          newWords: [], reviewWords: words,
          quizConstraints: { stages: [1], timePerQuestionMs: 8000 },
          writeTasksOverride: 0
        };
      }
    },
    {
      id: 'deep', label: 'Deep', description: 'Five words, retrieval and production only.',
      durationHint: '~8 min',
      async build(ctx) {
        const pool = ctx.allProgress.filter(p => !p.isNew && (p.stage || 1) >= 2);
        const words = Formats._shuffle(Formats._words(ctx, pool)).slice(0, 5);
        return { newWords: [], reviewWords: words, quizConstraints: { stages: [2, 3] } };
      }
    },
    {
      id: 'upgrade', label: 'Upgrade drills', description: 'Only swap-the-plain-word exercises. Do this before an essay.',
      durationHint: '~6 min',
      async build(ctx) {
        const words = Formats._words(ctx, ctx.allProgress.filter(p => !p.isNew))
          .filter(w => w.plainAlternative || w.categoryKey === 'phrasing');
        return {
          newWords: [], reviewWords: Formats._shuffle(words).slice(0, 12),
          quizConstraints: { typeIds: Formats.UPGRADE_TYPE_IDS },
          writeTasksOverride: 0
        };
      }
    },
    {
      id: 'topic', label: 'By topic', description: 'Focus on a single category.',
      durationHint: '~8 min', needsTopic: true,
      async build(ctx) {
        const cat = ctx.extra && ctx.extra.categoryKey;
        const pool = ctx.allProgress.filter(p => p.categoryKey === cat);
        return { newWords: [], reviewWords: Formats._shuffle(Formats._words(ctx, pool)).slice(0, 15) };
      }
    },
    {
      id: 'weakspots', label: 'Weak spots', description: 'The words you get wrong most often.',
      durationHint: '~8 min',
      async build(ctx) {
        const pool = ctx.allProgress.filter(p =>
          p.totalReviews >= 3 && (p.correctReviews / p.totalReviews) < 0.6);
        return { newWords: [], reviewWords: Formats._shuffle(Formats._words(ctx, pool)).slice(0, 12) };
      }
    },
    {
      id: 'revisit', label: 'Revisit', description: 'Words you have not seen in over a month.',
      durationHint: '~8 min',
      async build(ctx) {
        const cutoff = Date.now() - 30 * 86400000;
        const pool = ctx.allProgress.filter(p =>
          !p.isNew && p.lastSeenDate && new Date(p.lastSeenDate).getTime() < cutoff);
        return { newWords: [], reviewWords: Formats._shuffle(Formats._words(ctx, pool)).slice(0, 12) };
      }
    },
    {
      id: 'workshop', label: 'Workshop', description: 'Five words of the week, then one Abitur-style paragraph.',
      durationHint: '~20 min', weekend: true,
      async build(ctx) {
        return { newWords: [], reviewWords: [], special: 'workshop', specialWords: Formats._recentKnown(ctx, 5) };
      }
    },
    {
      id: 'freespeech', label: 'Free speech', description: 'Answer an exam question out loud for a minute.',
      durationHint: '~15 min', weekend: true,
      async build(ctx) {
        return { newWords: [], reviewWords: [], special: 'freespeech', specialWords: Formats._recentKnown(ctx, 5) };
      }
    }
  ],

  _recentKnown(ctx, n) {
    const pool = ctx.allProgress
      .filter(p => !p.isNew && p.lastSeenDate)
      .sort((a, b) => new Date(b.lastSeenDate) - new Date(a.lastSeenDate))
      .slice(0, 25);
    return this._shuffle(this._words(ctx, pool)).slice(0, n);
  },

  get(id) {
    return this.LIST.find(f => f.id === id) || this.LIST[0];
  },

  isWeekend(d = new Date()) {
    const day = d.getDay();
    return day === 0 || day === 6;
  }
};
