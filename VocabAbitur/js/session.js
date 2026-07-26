const SessionManager = {
  state: null,

  // formatId (Phase 7) selects how the word list is built. Default 'standard'
  // mirrors the original behaviour.
  async prepare(formatId = 'standard', extra = {}) {
    const settings = await DB.getSettings();
    const allWords = await DB.getAll('words');
    const byId = {};
    allWords.forEach(w => { byId[w.id] = w; });
    const allProgress = await DB.getAll('progress');
    const progressMap = {};
    allProgress.forEach(p => { progressMap[p.wordId] = p; });

    const format = Formats.get(formatId);
    const cfg = await format.build({ allWords, byId, allProgress, settings, extra });

    const stats = await DB.getStats();
    const today = new Date().toDateString();
    const sessionDoneToday = stats.lastSessionDate &&
      new Date(stats.lastSessionDate).toDateString() === today;

    this.state = {
      phase: 'ready',
      format: formatId,
      newWords: cfg.newWords || [],
      reviewWords: cfg.reviewWords || [],
      allWords,
      currentIndex: 0,
      quizQuestions: [],
      currentQuizIndex: 0,
      results: { newLearned: 0, reviewed: 0, correct: 0, total: 0 },
      sessionDoneToday,
      settings,
      progressMap,
      quizConstraints: cfg.quizConstraints || {},
      writeTasksOverride: cfg.writeTasksOverride, // undefined -> use the setting
      special: cfg.special || null,
      specialWords: cfg.specialWords || []
    };

    return this.state;
  },

  // Build a question for a word, honouring format constraints and occasionally
  // (~1 in 7) inserting a "bonus round" one stage above the word's current
  // stage. Bonus rounds are only used in unconstrained formats.
  _buildQuestion(word) {
    const p = this.state.progressMap[word.id];
    const constraints = this.state.quizConstraints || {};
    const stage = (p && p.stage) || 1;

    const canBonus = stage < 3 && !constraints.stages && !constraints.typeIds;
    if (canBonus && Math.random() < 1 / 7) {
      const bonusQ = QuizGenerator.generate(
        word.id, this.state.allWords,
        Object.assign({}, p, { stage: stage + 1 }),
        { stages: [stage + 1] });
      if (bonusQ) {
        bonusQ.bonus = true;
        bonusQ.bonusFromStage = stage;
        return bonusQ;
      }
    }
    return QuizGenerator.generate(word.id, this.state.allWords, p, constraints);
  },

  // Reorder a word list so two words of the same category are never adjacent
  // where avoidable. Interleaving is a documented desirable difficulty and it
  // also stops sessions feeling repetitive.
  _interleave(words) {
    const remaining = [...words];
    const result = [];
    let lastCat = null;
    while (remaining.length) {
      let idx = remaining.findIndex(w => w.categoryKey !== lastCat);
      if (idx === -1) idx = 0; // everything left shares lastCat — unavoidable
      const [w] = remaining.splice(idx, 1);
      result.push(w);
      lastCat = w.categoryKey;
    }
    return result;
  },

  async startSession() {
    this.state.phase = 'flashcards';
    this.state.currentIndex = 0;
    if (this.state.newWords.length === 0) {
      return this.startReviewPhase();
    }
    return this.state;
  },

  nextCard() {
    if (this.state.currentIndex < this.state.newWords.length - 1) {
      this.state.currentIndex++;
      return { done: false, index: this.state.currentIndex };
    }
    return { done: true };
  },

  async startReviewPhase() {
    this.state.phase = 'review-quiz';
    this.state.quizQuestions = [];
    this.state.currentQuizIndex = 0;

    for (const word of this._interleave(this.state.reviewWords)) {
      const q = this._buildQuestion(word);
      if (q) this.state.quizQuestions.push(q);
    }

    if (this.state.quizQuestions.length === 0) {
      return this.startNewWordsQuiz();
    }

    return this.state;
  },

  async startNewWordsQuiz() {
    this.state.phase = 'new-quiz';
    this.state.quizQuestions = [];
    this.state.currentQuizIndex = 0;

    for (const word of this._interleave(this.state.newWords)) {
      const q = this._buildQuestion(word);
      if (q) this.state.quizQuestions.push(q);
    }

    if (this.state.quizQuestions.length === 0) {
      return this.startWritePhase();
    }

    return this.state;
  },

  // Phase 5: at the END of a session, up to N free-writing tasks on words that
  // have reached stage 3 ("use"). Dosage-controlled so daily practice stays short.
  async startWritePhase() {
    this.state.phase = 'write';
    this.state.quizQuestions = [];
    this.state.currentQuizIndex = 0;

    const n = (this.state.writeTasksOverride !== undefined)
      ? this.state.writeTasksOverride
      : (this.state.settings.writingTasksPerSession || 0);
    if (n < 1) return this.completeSession();

    // Words from this session that are now at stage 3.
    const seen = new Set();
    const eligible = [];
    for (const w of [...this.state.reviewWords, ...this.state.newWords]) {
      if (seen.has(w.id)) continue;
      seen.add(w.id);
      const p = this.state.progressMap[w.id];
      if (p && p.stage === 3) eligible.push(w);
    }

    const chosen = this._interleave(eligible).slice(0, n);
    for (const w of chosen) {
      const q = QuizGenerator.buildWriteTask(w, this.state.allWords);
      if (q) this.state.quizQuestions.push(q);
    }

    if (this.state.quizQuestions.length === 0) {
      return this.completeSession();
    }
    return this.state;
  },

  getCurrentQuestion() {
    if (this.state.currentQuizIndex >= this.state.quizQuestions.length) return null;
    return this.state.quizQuestions[this.state.currentQuizIndex];
  },

  async answerQuestion(correct, responseTimeMs, opts = {}) {
    const question = this.getCurrentQuestion();
    if (!question) return null;

    // Bonus round (Phase 7): a question one stage above the word's current
    // stage. Correct -> jump a stage immediately. Wrong -> no penalty, no SM-2
    // damage at all.
    if (question.bonus) {
      if (correct) {
        const p = await DB.getProgressForWord(question.word.id);
        const newStage = Math.min(3, (question.bonusFromStage || 1) + 1);
        const r = SM2.review(5, p.repetitions, p.easeFactor, p.interval);
        await DB.updateProgress(question.word.id, {
          ...r, isNew: false, isLearned: true,
          lastSeenDate: new Date().toISOString(),
          totalReviews: p.totalReviews + 1,
          correctReviews: p.correctReviews + 1,
          stage: newStage, stageStreak: 0
        });
        if (this.state.progressMap[question.word.id]) {
          Object.assign(this.state.progressMap[question.word.id], { isNew: false, stage: newStage, stageStreak: 0 });
        }
        this.state.results.correct++;
        this.state.results.total++;
        if (this.state.phase === 'review-quiz') this.state.results.reviewed++;
        else this.state.results.newLearned++;
      }
      return this._advanceIndex();
    }

    // Write tasks (Phase 5) pass an explicit self-rating quality; everything
    // else derives quality from correctness/time.
    const quality = (typeof opts.quality === 'number')
      ? opts.quality
      : SM2.qualityFromAnswer(correct, responseTimeMs, opts);
    const productive = !!opts.productive;
    const isUpgrade = !!question.upgrade; // Phase 4 upgrade-engine questions
    const progress = await DB.getProgressForWord(question.word.id);

    const result = SM2.review(
      quality,
      progress.repetitions,
      progress.easeFactor,
      progress.interval
    );

    // Mastery staging: advance/demote the word's productive stage.
    const staged = Stages.update(
      { stage: progress.stage || 1, stageStreak: progress.stageStreak || 0, isNew: progress.isNew },
      correct,
      question.stage || 1
    );

    // Track the last few question types for this word (variety), cap at 3.
    const recentTypes = Array.isArray(progress.recentQuestionTypes)
      ? progress.recentQuestionTypes.slice() : [];
    recentTypes.push(question.typeId || question.type);
    while (recentTypes.length > 3) recentTypes.shift();

    await DB.updateProgress(question.word.id, {
      ...result,
      isNew: false,
      isLearned: true,
      lastSeenDate: new Date().toISOString(),
      totalReviews: progress.totalReviews + 1,
      correctReviews: progress.correctReviews + (correct ? 1 : 0),
      typedTotal: progress.typedTotal + (productive ? 1 : 0),
      typedCorrect: progress.typedCorrect + (productive && correct ? 1 : 0),
      upgradeTotal: progress.upgradeTotal + (isUpgrade ? 1 : 0),
      upgradeCorrect: progress.upgradeCorrect + (isUpgrade && correct ? 1 : 0),
      stage: staged.stage,
      stageStreak: staged.stageStreak,
      lastQuestionType: question.typeId || question.type,
      recentQuestionTypes: recentTypes
    });

    // Keep the in-memory map in sync so later questions this session see the
    // updated stage (e.g. the same word appearing in review then reinforcement).
    if (this.state.progressMap && this.state.progressMap[question.word.id]) {
      Object.assign(this.state.progressMap[question.word.id], {
        isNew: false,
        stage: staged.stage,
        stageStreak: staged.stageStreak,
        recentQuestionTypes: recentTypes
      });
    }

    this.state.results.total++;
    if (correct) this.state.results.correct++;

    if (this.state.phase === 'review-quiz') {
      this.state.results.reviewed++;
    } else {
      this.state.results.newLearned++;
    }

    return this._advanceIndex();
  },

  _advanceIndex() {
    this.state.currentQuizIndex++;
    if (this.state.currentQuizIndex >= this.state.quizQuestions.length) {
      return { done: true };
    }
    return { done: false };
  },

  // Speed format: a timed-out question is "too slow", not an error — advance
  // without touching the SM-2 record.
  skipQuestion() {
    return this._advanceIndex();
  },

  // Workshop / Free-speech (Phase 7): a self-rating applied to the words that
  // were actively used. Real productive use is a strong review.
  async recordSpecialUse(wordIds, quality) {
    const correct = quality >= 3;
    for (const id of wordIds) {
      const p = await DB.getProgressForWord(id);
      if (!p) continue;
      const r = SM2.review(quality, p.repetitions, p.easeFactor, p.interval);
      const staged = Stages.update(
        { stage: p.stage || 1, stageStreak: p.stageStreak || 0, isNew: p.isNew },
        correct, 3);
      await DB.updateProgress(id, {
        ...r, isNew: false, isLearned: true,
        lastSeenDate: new Date().toISOString(),
        totalReviews: p.totalReviews + 1,
        correctReviews: p.correctReviews + (correct ? 1 : 0),
        stage: staged.stage, stageStreak: staged.stageStreak
      });
      this.state.results.total++;
      this.state.results.reviewed++;
      if (correct) this.state.results.correct++;
    }
  },

  async completeSession() {
    // Idempotent: the phase-delegation chain can reach here, and the UI may
    // also call it — the streak/stats side effects must run exactly once.
    if (this.state._completed) { this.state.phase = 'complete'; return this.state; }
    this.state._completed = true;
    this.state.phase = 'complete';

    const stats = await DB.getStats();
    const today = new Date();

    // One streak "freeze" per week bridges a single missed day, so one slip
    // does not wipe weeks of progress (the top reason people quit an app like this).
    const weekKey = this._weekKey(today);
    let freezesAvailable = stats.freezesAvailable;
    let lastFreezeReset = stats.lastFreezeReset;
    if (lastFreezeReset !== weekKey) { freezesAvailable = 1; lastFreezeReset = weekKey; }

    let newStreak = stats.currentStreak;
    if (stats.lastSessionDate) {
      const daysMissed = this._dayDiff(new Date(stats.lastSessionDate), today);
      if (daysMissed === 0) {
        // already practised today — no change
      } else if (daysMissed === 1) {
        newStreak++;
      } else if (daysMissed === 2 && freezesAvailable > 0) {
        newStreak++;             // freeze bridges the one missed day
        freezesAvailable--;
      } else {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    await DB.updateStats({
      currentStreak: newStreak,
      longestStreak: Math.max(stats.longestStreak, newStreak),
      lastSessionDate: today.toISOString(),
      totalSessionsCompleted: stats.totalSessionsCompleted + 1,
      totalWordsLearned: stats.totalWordsLearned + this.state.results.newLearned,
      totalReviewsDone: stats.totalReviewsDone + this.state.results.reviewed,
      freezesAvailable,
      lastFreezeReset
    });

    await this._createDailyMission();

    // Phase 8: automatic backup (fire-and-forget; never blocks or throws).
    if (typeof Backup !== 'undefined') Backup.maybeAutoBackup();

    for (const word of this.state.newWords) {
      const progress = await DB.getProgressForWord(word.id);
      if (progress && progress.isNew) {
        await DB.updateProgress(word.id, {
          isNew: false,
          lastSeenDate: new Date().toISOString()
        });
      }
    }

    this.state.sessionDoneToday = true;
    return this.state;
  },

  // Whole days between two dates (ignoring the time of day).
  _dayDiff(a, b) {
    const da = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    const db = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((db - da) / 86400000);
  },

  // ISO-ish year+week key, used to reset the weekly freeze.
  _weekKey(d) {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    const week = Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
    return `${date.getUTCFullYear()}-W${week}`;
  },

  // Phase 6: a "use these in the wild" mission of 3 already-known words.
  async _createDailyMission() {
    const dateKey = new Date().toISOString().slice(0, 10);
    const existing = await DB.get('missions', dateKey);
    if (existing) return;

    const all = await DB.getAll('progress');
    const eligible = all.filter(p =>
      !p.isNew && (p.stage || 1) >= 2 &&
      p.totalReviews >= 1 && (p.correctReviews / p.totalReviews) >= 0.6);
    // Prefer higher stages (words most ready to be actively used).
    eligible.sort((a, b) => (b.stage || 1) - (a.stage || 1) || Math.random() - 0.5);
    const wordIds = this._shuffle(eligible.slice(0, 12)).slice(0, 3).map(p => p.wordId);
    if (!wordIds.length) return;

    await DB.put('missions', { date: dateKey, wordIds, usedIds: [], completed: false });
  },

  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
};
