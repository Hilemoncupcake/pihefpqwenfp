const TodayUI = {
  container: null,

  init(container) {
    this.container = container;
  },

  async render() {
    const state = await SessionManager.prepare();
    const stats = await DB.getStats();

    if (state.sessionDoneToday) {
      this._renderDone(stats, state);
    } else {
      this._renderReady(stats, state);
    }

    await this._renderMissionCard();
  },

  // Phase 6: a check-in card at the top of Today for any still-open mission.
  async _renderMissionCard() {
    const missions = await DB.getOpenMissions();
    if (!missions.length) return;
    const mission = missions[0];
    const pending = mission.wordIds.filter(id => !mission.usedIds.includes(id));
    if (!pending.length) return;

    const allWords = await DB.getAll('words');
    const wordById = {};
    allWords.forEach(w => { wordById[w.id] = w; });

    const rows = mission.wordIds.map(id => {
      const w = wordById[id];
      if (!w) return '';
      const used = mission.usedIds.includes(id);
      return `<div class="mission-row">
        <span class="mission-word">${w.term}</span>
        <button class="mission-use-btn ${used ? 'done' : ''}" data-id="${id}" ${used ? 'disabled' : ''}>${used ? 'used ✓' : 'I used it'}</button>
      </div>`;
    }).join('');

    const card = document.createElement('div');
    card.className = 'card mission-card';
    card.innerHTML = `
      <div class="mission-head">
        <div class="mission-title">Did you use these?</div>
        <button class="mission-dismiss" aria-label="Dismiss">×</button>
      </div>
      <div class="mission-sub">Use them in a homework text, an email, or a class discussion.</div>
      <div class="mission-rows">${rows}</div>`;
    this.container.insertBefore(card, this.container.firstChild);

    card.querySelectorAll('.mission-use-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        await DB.recordMissionUse(id);
        mission.usedIds.push(id);
        if (mission.usedIds.length >= mission.wordIds.length) mission.completed = true;
        await DB.put('missions', mission);
        btn.classList.add('done');
        btn.disabled = true;
        btn.textContent = 'used ✓';
        if (mission.completed) setTimeout(() => card.remove(), 500);
      });
    });
    card.querySelector('.mission-dismiss').addEventListener('click', async () => {
      mission.completed = true;
      await DB.put('missions', mission);
      card.remove();
    });
  },

  _renderReady(stats, state) {
    const hour = new Date().getHours();
    let greeting = 'Good morning';
    if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
    else if (hour >= 17) greeting = 'Good evening';

    const newCount = state.newWords.length;
    const reviewCount = state.reviewWords.length;

    this.container.innerHTML = `
      <div class="today-header">
        <div class="today-greeting">${greeting}</div>
        <h1 class="page-title">Today's Session</h1>
        ${Components.streakDisplay(stats.currentStreak)}
      </div>

      <div class="card">
        <div class="today-summary">
          <div class="summary-item">
            <span class="summary-number">${newCount}</span> new words
          </div>
          <div class="summary-item">
            <span class="summary-number">${reviewCount}</span> reviews due
          </div>
        </div>
      </div>

      ${this._formatPickerHtml(state, stats)}
    `;

    this._bindFormatPicker();
  },

  // Recommend a format, then show it large with the others as a small row.
  // Weekend surfaces the two long formats as an explicit either/or.
  _formatPickerHtml(state, stats) {
    const weekend = Formats.isWeekend();
    const rec = this._recommendFormat(state);
    const recFmt = Formats.get(rec);

    const quickIds = ['standard', 'speed', 'deep', 'upgrade', 'topic', 'weakspots', 'revisit'];

    if (weekend) {
      const workshop = Formats.get('workshop');
      const free = Formats.get('freespeech');
      const chips = quickIds.map(id => this._formatChip(Formats.get(id))).join('');
      return `
        <div class="format-picker">
          <div class="format-weekend-label">Weekend — pick one:</div>
          <div class="format-weekend">
            <button class="format-big" data-format="workshop">
              <div class="format-big-label">${workshop.label}</div>
              <div class="format-big-desc">${workshop.description}</div>
              <div class="format-dur">${workshop.durationHint}</div>
            </button>
            <button class="format-big" data-format="freespeech">
              <div class="format-big-label">${free.label}</div>
              <div class="format-big-desc">${free.description}</div>
              <div class="format-dur">${free.durationHint}</div>
            </button>
          </div>
          <div class="format-or">or a quick session</div>
          <div class="format-chips">${chips}</div>
        </div>`;
    }

    const others = quickIds.filter(id => id !== rec);
    return `
      <div class="format-picker">
        <button class="btn-primary format-primary" data-format="${rec}" ${recFmt.needsTopic ? 'data-needs-topic="1"' : ''}>
          Start ${recFmt.label} <span class="format-dur">${recFmt.durationHint}</span>
        </button>
        <div class="format-rec-desc">${recFmt.description}</div>
        <div class="format-chips">${others.map(id => this._formatChip(Formats.get(id))).join('')}</div>
      </div>`;
  },

  _formatChip(f) {
    return `<button class="format-chip" data-format="${f.id}" ${f.needsTopic ? 'data-needs-topic="1"' : ''}>${f.label}</button>`;
  },

  _recommendFormat(state) {
    if (Formats.isWeekend()) return 'workshop';
    if (state.reviewWords.length > 20) return 'standard';
    if (state.sessionDoneToday) return Math.random() < 0.5 ? 'speed' : 'weakspots';
    // Otherwise rotate so the same format is not suggested three days running.
    const rotation = ['standard', 'deep', 'upgrade', 'revisit', 'topic'];
    let recent = [];
    try { recent = JSON.parse(localStorage.getItem('va_recentFormats') || '[]'); } catch (e) {}
    return rotation.find(f => !recent.includes(f)) || 'standard';
  },

  _bindFormatPicker() {
    this.container.querySelectorAll('[data-format]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.format;
        if (btn.dataset.needsTopic) this._chooseTopic(id);
        else this._startFormat(id);
      });
    });
  },

  _chooseTopic(formatId) {
    const existing = document.getElementById('topic-picker');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'topic-picker';
    overlay.innerHTML = `
      <div class="modal-sheet">
        <div class="modal-handle"></div>
        <div class="section-title">Choose a category</div>
        <div class="topic-list">
          ${Object.entries(CATEGORIES).map(([key, c]) =>
            `<button class="topic-option" data-cat="${key}" style="border-color:${c.color}">${c.name}</button>`).join('')}
        </div>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('active')));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    overlay.querySelectorAll('.topic-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const cat = opt.dataset.cat;
        overlay.remove();
        this._startFormat(formatId, { categoryKey: cat });
      });
    });
  },

  async _startFormat(formatId, extra = {}) {
    // Remember the last two formats so the recommender can rotate.
    try {
      const recent = JSON.parse(localStorage.getItem('va_recentFormats') || '[]');
      recent.unshift(formatId);
      localStorage.setItem('va_recentFormats', JSON.stringify(recent.slice(0, 2)));
    } catch (e) {}

    await SessionManager.prepare(formatId, extra);
    const state = SessionManager.state;

    if (state.special === 'workshop') { this._renderWorkshop(); return; }
    if (state.special === 'freespeech') { this._renderFreeSpeech(); return; }

    if (state.newWords.length === 0 && state.reviewWords.length === 0) {
      this._toast('No words available for this format right now.');
      return;
    }
    this._startSession();
  },

  _toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2200);
  },

  _renderDone(stats, state) {
    this.container.innerHTML = `
      <div class="today-header">
        <h1 class="page-title">Today</h1>
        ${Components.streakDisplay(stats.currentStreak)}
      </div>

      <div class="empty-state">
        <div class="empty-icon">✅</div>
        <h3>All done for today!</h3>
        <p>Great work! Come back tomorrow to keep your streak going.</p>
      </div>

      <div class="mt-24">
        <button class="btn-secondary" id="extra-review-btn">Extra Review</button>
      </div>
    `;

    document.getElementById('extra-review-btn').addEventListener('click', async () => {
      const state = SessionManager.state;
      state.sessionDoneToday = false;
      state.newWords = [];
      const allProgress = await DB.getAll('progress');
      const learnedIds = allProgress.filter(p => !p.isNew).map(p => p.wordId);
      const allWords = await DB.getAll('words');
      const shuffled = learnedIds.sort(() => Math.random() - 0.5).slice(0, 10);
      state.reviewWords = shuffled.map(id => allWords.find(w => w.id === id)).filter(Boolean);
      await this._startReviewOnly();
    });
  },

  async _startSession() {
    await SessionManager.startSession();
    this._renderFlashcards();
  },

  async _startReviewOnly() {
    SessionManager.state.phase = 'flashcards';
    SessionManager.state.newWords = [];
    await SessionManager.startReviewPhase();
    this._renderQuiz();
  },

  _renderFlashcards() {
    const state = SessionManager.state;
    if (state.newWords.length === 0) {
      this._onFlashcardsDone();
      return;
    }

    FlashcardUI.render(this.container, state.newWords, state.currentIndex, state.settings);

    document.getElementById('flashcard-next-btn').addEventListener('click', () => {
      const result = SessionManager.nextCard();
      if (result.done) {
        this._onFlashcardsDone();
      } else {
        this._renderFlashcards();
      }
    });
  },

  async _onFlashcardsDone() {
    await SessionManager.startReviewPhase();
    if (SessionManager.state.phase === 'complete') {
      await SessionManager.completeSession();
      this._renderComplete();
      return;
    }
    this._renderQuiz();
  },

  _renderQuiz() {
    const state = SessionManager.state;
    const question = SessionManager.getCurrentQuestion();
    if (!question) {
      this._onQuizPhaseDone();
      return;
    }

    const phaseLabel = state.phase === 'write' ? 'Write it'
      : (state.phase === 'review-quiz' ? 'Review' : 'Quick Quiz');
    QuizQuestionUI.render(
      this.container,
      question,
      state.currentQuizIndex,
      state.quizQuestions.length,
      phaseLabel
    );

    if (question.inputMode === 'type') {
      this._bindTypeQuestion(question, state);
    } else if (question.inputMode === 'write') {
      this._bindWriteQuestion(question, state);
    } else {
      this._bindChoiceQuestion(question, state);
    }
  },

  _speakAfterAnswer(question, state) {
    if (state.settings.autoSpeak && typeof Speech !== 'undefined' && Speech.supported()) {
      Speech.speak(question.word.term, { rate: state.settings.speechRate });
    }
  },

  _advanceAfterQuiz(result) {
    if (result && result.done) this._onQuizPhaseDone();
    else this._renderQuiz();
  },

  _bindChoiceQuestion(question, state) {
    const optionsEl = document.getElementById('quiz-options');
    let answered = false;
    const timeMs = state.quizConstraints && state.quizConstraints.timePerQuestionMs;

    // Speed format: a per-question countdown. A timeout is "too slow" — skip
    // the word without any SM-2 damage.
    const cancelTimer = timeMs ? this._startSpeedTimer(timeMs, () => {
      if (answered) return;
      answered = true;
      optionsEl.querySelectorAll('.quiz-option').forEach(o => o.classList.add('disabled'));
      const fb = document.getElementById('quiz-feedback');
      if (fb) { fb.innerHTML = 'Too slow — moving on'; fb.style.color = 'var(--text-secondary)'; }
      const result = SessionManager.skipQuestion();
      setTimeout(() => this._advanceAfterQuiz(result), 700);
    }) : null;

    optionsEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('.quiz-option');
      if (!btn || btn.classList.contains('disabled') || answered) return;
      answered = true;
      if (cancelTimer) cancelTimer();

      const correct = btn.dataset.correct === 'true';
      const responseTime = QuizQuestionUI.getResponseTime();

      QuizQuestionUI.showResult(btn, correct, question.correctAnswer, question.explanation);
      this._speakAfterAnswer(question, state);

      const result = await SessionManager.answerQuestion(correct, responseTime);
      const delay = timeMs ? (correct ? 700 : 1200) : (correct ? 1000 : 2200);
      setTimeout(() => this._advanceAfterQuiz(result), delay);
    });
  },

  _startSpeedTimer(ms, onExpire) {
    const bar = document.getElementById('speed-timer');
    if (bar) {
      bar.innerHTML = '<div class="speed-timer-fill"></div>';
      const fill = bar.querySelector('.speed-timer-fill');
      requestAnimationFrame(() => {
        fill.style.transition = `width ${ms}ms linear`;
        fill.style.width = '0%';
      });
    }
    const t = setTimeout(onExpire, ms);
    return () => { clearTimeout(t); if (bar) bar.innerHTML = ''; };
  },

  _bindTypeQuestion(question, state) {
    const input = document.getElementById('quiz-input');
    const checkBtn = document.getElementById('quiz-check-btn');
    const hintBtn = document.getElementById('quiz-hint-btn');

    let mode = 'answering'; // 'answering' -> 'retype' -> 'done'
    let pendingResult = null;

    const submit = async () => {
      if (mode === 'done') return;

      if (mode === 'retype') {
        // A wrong answer must be typed correctly once before continuing.
        const v = AnswerCheck.check(input.value, question.answer, question.alternatives);
        if (v.verdict === 'exact' || v.verdict === 'typo') {
          mode = 'done';
          this._advanceAfterQuiz(pendingResult);
        } else {
          input.classList.remove('shake');
          void input.offsetWidth; // restart animation
          input.classList.add('shake');
          input.focus();
        }
        return;
      }

      if (!input.value.trim()) { input.focus(); return; }
      mode = 'grading';

      const rt = QuizQuestionUI.getResponseTime();
      const hintsUsed = QuizQuestionUI.getHintsUsed();
      const res = AnswerCheck.check(input.value, question.answer, question.alternatives);
      const verdict = res.verdict;
      const correct = verdict === 'exact' || verdict === 'typo';

      this._speakAfterAnswer(question, state);

      let extraHtml = '';
      if (verdict === 'wrong') {
        extraHtml = question.word.exampleSentence ? this._highlightExample(question.word) : '';
      } else if (question.acceptedAltMessage && res.matched &&
                 AnswerCheck.normalise(res.matched) !== AnswerCheck.normalise(question.answer)) {
        // An accepted cluster sibling (not the exact target) was typed.
        extraHtml = question.acceptedAltMessage;
      }
      QuizQuestionUI.showTypedResult(verdict, question.answer, extraHtml);

      const result = await SessionManager.answerQuestion(correct, rt, { verdict, hintsUsed, productive: true });

      if (verdict === 'wrong') {
        pendingResult = result;
        setTimeout(() => { mode = 'retype'; QuizQuestionUI.enterRetypeMode(); }, 1400);
      } else {
        mode = 'done';
        setTimeout(() => this._advanceAfterQuiz(result), verdict === 'typo' ? 1500 : 1000);
      }
    };

    checkBtn.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
    });
    hintBtn.addEventListener('click', () => {
      QuizQuestionUI.revealHint(QuizQuestionUI.getHintsUsed() + 1);
      input.focus();
    });
  },

  _highlightExample(word) {
    const esc = word.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return word.exampleSentence.replace(new RegExp(`\\b${esc}\\b`, 'gi'), '<strong>$&</strong>');
  },

  // --- Phase 5: free-writing task ---
  _bindWriteQuestion(question, state) {
    const input = document.getElementById('write-input');
    const submitBtn = document.getElementById('write-submit-btn');
    const hints = document.getElementById('write-hints');

    const runCheck = () => {
      const res = WriteCheck.check(input.value, question.word);
      hints.innerHTML = res.issues
        .map(i => `<div class="write-hint ${i.blocking ? 'blocking' : ''}">${i.text}</div>`).join('');
      submitBtn.disabled = !res.ok;
    };
    input.addEventListener('input', runCheck);
    runCheck();

    submitBtn.addEventListener('click', () => {
      const res = WriteCheck.check(input.value, question.word);
      if (!res.ok) return;
      const text = input.value.trim();
      input.disabled = true;
      submitBtn.style.display = 'none';
      hints.innerHTML = '';

      // Order of operations (Phase 10): write first, then optional AI feedback,
      // then self-rate anyway. The self-rating is always available immediately
      // and stays the sole input to SM-2 — learning never waits on the network.
      const aiOn = typeof AI !== 'undefined' && AI.isEnabled();
      QuizQuestionUI.showWriteResult(question, { aiPending: aiOn });
      this._speakAfterAnswer(question, state);
      this._bindRating(question, state, text);
      if (aiOn) this._runAiFeedback(question, text);
    }, { once: true });
  },

  // Populate the AI feedback slot in the background. Any failure (no key, no
  // network, timeout, bad response) just removes the slot silently.
  async _runAiFeedback(question, text) {
    const slot = document.getElementById('ai-feedback');
    if (!slot) return;
    let result = null;
    try {
      result = await AI.evaluateSentence(question.word, text, question.topic || null);
    } catch (e) { result = null; }

    // The slot may be gone if the user already rated and moved on.
    const el = document.getElementById('ai-feedback');
    if (!el) return;
    if (!result) {
      el.className = 'ai-feedback unavailable';
      el.textContent = 'AI feedback unavailable.';
      return;
    }

    const esc = (s) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const label = { good: 'Idiomatic', ok: 'Acceptable', off: 'Off' }[result.verdict] || 'Feedback';
    const better = result.betterVersion
      ? `<div class="ai-better"><span class="model-sublabel">Sharper:</span> ${esc(result.betterVersion)}</div>` : '';
    const reg = result.registerFit
      ? `<div class="ai-meta">Register: ${esc(result.registerFit)}</div>` : '';
    el.className = `ai-feedback verdict-${result.verdict}`;
    el.innerHTML = `
      <div class="ai-head"><span class="ai-badge">AI</span><span class="ai-verdict">${label}</span></div>
      ${result.comment ? `<div class="ai-comment">${esc(result.comment)}</div>` : ''}
      ${reg}${better}`;
  },

  _bindRating(question, state, text) {
    document.querySelectorAll('.rating-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const quality = parseInt(btn.dataset.rating, 10);
        const correct = quality >= 3;

        // Persist the writing for later revision.
        await DB.put('writings', {
          id: `w_${Date.now()}_${question.word.id}`,
          wordId: question.word.id,
          type: question.type,
          topic: question.topic || null,
          text,
          selfRating: quality,
          date: new Date().toISOString()
        });

        // Self-rating drives SM-2 directly (quality 5 / 3 / 1).
        const result = await SessionManager.answerQuestion(correct, 0, { quality });

        if (quality === 5) {
          this._offerSavePersonal(question, text, () => this._advanceAfterQuiz(result));
        } else {
          setTimeout(() => this._advanceAfterQuiz(result), 500);
        }
      }, { once: true });
    });
  },

  _offerSavePersonal(question, text, done) {
    const el = document.getElementById('write-result');
    el.innerHTML = `
      <div class="save-personal">
        <div class="save-prompt">Save this as your example for <b>${question.word.term}</b>?</div>
        <div class="save-actions">
          <button class="btn-secondary" id="save-personal-yes">Save it</button>
          <button class="btn-text" id="save-personal-no">No thanks</button>
        </div>
      </div>`;
    document.getElementById('save-personal-yes').addEventListener('click', async () => {
      await DB.updateProgress(question.word.id, {
        personalSentence: text,
        personalSentenceDate: new Date().toISOString()
      });
      done();
    }, { once: true });
    document.getElementById('save-personal-no').addEventListener('click', done, { once: true });
  },

  // --- Phase 7: weekend Workshop (written) ---
  _renderWorkshop() {
    const words = SessionManager.state.specialWords;
    if (!words.length) { this._toast('Not enough known words yet for a workshop.'); this.render(); return; }
    this.container.innerHTML = `
      <div class="session-phase-label">Workshop</div>
      <div class="workshop">
        <h2 class="workshop-title">Study these five words</h2>
        <div class="workshop-words">
          ${words.map(w => `<div class="workshop-word"><span class="ww-term">${w.term}</span><span class="ww-def">${w.definition}</span></div>`).join('')}
        </div>
        <button class="btn-primary" id="workshop-continue">Continue to writing</button>
      </div>`;
    document.getElementById('workshop-continue').addEventListener('click', () => this._renderWorkshopWrite());
  },

  _renderWorkshopWrite() {
    const words = SessionManager.state.specialWords;
    const prompt = randomExamQuestion();
    this.container.innerHTML = `
      <div class="session-phase-label">Workshop</div>
      <div class="quiz-container">
        <div class="quiz-question">${prompt}</div>
        <div class="workshop-instruction">Answer in 80–120 words, using all five:</div>
        <div class="workshop-checklist">
          ${words.map(w => `<span class="wc-chip" data-term="${w.id}">${w.term}</span>`).join('')}
        </div>
        <textarea id="workshop-input" class="write-input" rows="8" placeholder="Write your paragraph…"
          autocapitalize="sentences" autocorrect="on" spellcheck="true"></textarea>
        <div class="workshop-count" id="workshop-count">0 words</div>
        <button class="btn-primary" id="workshop-submit" disabled>Submit</button>
      </div>
      <div id="write-result" class="write-result"></div>`;

    const input = document.getElementById('workshop-input');
    const countEl = document.getElementById('workshop-count');
    const submit = document.getElementById('workshop-submit');
    const update = () => {
      const text = input.value.trim();
      const wc = text ? text.split(/\s+/).length : 0;
      countEl.textContent = `${wc} words`;
      countEl.className = 'workshop-count' + (wc >= 80 && wc <= 120 ? ' good' : '');
      words.forEach(w => {
        const chip = this.container.querySelector(`.wc-chip[data-term="${w.id}"]`);
        if (chip) chip.classList.toggle('used', WriteCheck._appears(w.term, text));
      });
      submit.disabled = wc < 6;
    };
    input.addEventListener('input', update);
    update();
    submit.addEventListener('click', () => {
      const text = input.value.trim();
      input.disabled = true;
      submit.style.display = 'none';
      this._specialRating(words, text, prompt, 'workshop',
        `${words.filter(w => WriteCheck._appears(w.term, text)).length} of ${words.length} target words appeared.`);
    }, { once: true });
  },

  // --- Phase 7: weekend Free-speech (spoken, nothing recorded) ---
  _renderFreeSpeech() {
    const words = SessionManager.state.specialWords;
    if (!words.length) { this._toast('Not enough known words yet.'); this.render(); return; }
    const prompt = randomExamQuestion();
    this.container.innerHTML = `
      <div class="session-phase-label">Free speech</div>
      <div class="quiz-container">
        <div class="quiz-question">${prompt}</div>
        <div class="workshop-instruction">Speak for about a minute out loud, using:</div>
        <div class="workshop-checklist">${words.map(w => `<span class="wc-chip">${w.term}</span>`).join('')}</div>
        <div class="freespeech-timer" id="fs-timer">1:00</div>
        <button class="btn-primary" id="fs-start">Start speaking</button>
        <button class="btn-secondary hidden" id="fs-done">Done</button>
      </div>
      <div id="write-result" class="write-result"></div>`;

    const timerEl = document.getElementById('fs-timer');
    const startBtn = document.getElementById('fs-start');
    const doneBtn = document.getElementById('fs-done');
    let interval;
    startBtn.addEventListener('click', () => {
      startBtn.classList.add('hidden');
      doneBtn.classList.remove('hidden');
      let remaining = 60;
      interval = setInterval(() => {
        remaining--;
        timerEl.textContent = `0:${String(Math.max(0, remaining)).padStart(2, '0')}`;
        if (remaining <= 0) { clearInterval(interval); timerEl.textContent = 'Time!'; }
      }, 1000);
    });
    doneBtn.addEventListener('click', () => {
      clearInterval(interval);
      this._specialRating(words, '(spoken)', prompt, 'freespeech', 'How fluent did that feel?');
    }, { once: true });
  },

  // Shared self-rating for the two weekend formats.
  _specialRating(words, text, prompt, type, summaryLine) {
    const el = document.getElementById('write-result');
    const labels = type === 'freespeech'
      ? { 5: 'Fluent', 3: 'Okay', 1: 'Struggled' }
      : { 5: 'Nailed it', 3: 'Roughly right', 1: 'Not really' };
    el.innerHTML = `
      ${summaryLine ? `<div class="model-answer"><div class="model-sentence">${summaryLine}</div></div>` : ''}
      <div class="rating-label">How did it go?</div>
      <div class="rating-buttons">
        <button class="rating-btn rating-good" data-rating="5">${labels[5]}</button>
        <button class="rating-btn rating-ok" data-rating="3">${labels[3]}</button>
        <button class="rating-btn rating-bad" data-rating="1">${labels[1]}</button>
      </div>`;
    document.querySelectorAll('.rating-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const quality = parseInt(btn.dataset.rating, 10);
        await DB.put('writings', {
          id: `${type}_${Date.now()}`, wordId: words[0].id, type,
          topic: prompt, text, selfRating: quality, date: new Date().toISOString()
        });
        await SessionManager.recordSpecialUse(words.map(w => w.id), quality);
        await SessionManager.completeSession();
        this._renderComplete();
      }, { once: true });
    });
  },

  async _onQuizPhaseDone() {
    const state = SessionManager.state;
    if (state.phase === 'review-quiz') {
      await SessionManager.startNewWordsQuiz();
    } else if (state.phase === 'new-quiz') {
      await SessionManager.startWritePhase();
    } else {
      await SessionManager.completeSession();
    }

    if (SessionManager.state.phase === 'complete') {
      await SessionManager.completeSession(); // idempotent
      this._renderComplete();
    } else {
      this._renderQuiz();
    }
  },

  async _renderComplete() {
    const r = SessionManager.state.results;
    const stats = await DB.getStats();
    const accuracy = r.total > 0 ? Math.round((r.correct / r.total) * 100) : 0;

    this.container.innerHTML = `
      <div class="session-complete">
        <div class="checkmark">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <h2>Session Complete!</h2>
        ${Components.streakDisplay(stats.currentStreak)}
        <div class="session-stats">
          <div class="session-stat">
            <div class="stat-value">${r.newLearned}</div>
            <div class="stat-label">New Words</div>
          </div>
          <div class="session-stat">
            <div class="stat-value">${r.reviewed}</div>
            <div class="stat-label">Reviewed</div>
          </div>
          <div class="session-stat">
            <div class="stat-value">${accuracy}%</div>
            <div class="stat-label">Accuracy</div>
          </div>
        </div>
        <button class="btn-primary" id="session-done-btn" style="max-width:300px">Done</button>
      </div>
    `;

    document.getElementById('session-done-btn').addEventListener('click', () => this.render());
  }
};
