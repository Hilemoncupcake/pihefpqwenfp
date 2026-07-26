const QuizQuestionUI = {
  startTime: null,
  _hintTimers: [],
  _hintsUsed: 0,
  _answer: '',

  render(container, question, questionIndex, totalQuestions, phaseLabel) {
    const progress = ((questionIndex) / totalQuestions) * 100;
    this.startTime = Date.now();
    this._clearHintTimers();
    this._hintsUsed = 0;
    this._answer = question.answer || question.correctAnswer || '';

    const header = `
      <div class="session-phase-label">${question.bonus ? '⭐ Bonus round' : phaseLabel}</div>
      <div class="quiz-container ${question.bonus ? 'bonus' : ''}">
        <div class="quiz-counter">Question ${questionIndex + 1} of ${totalQuestions}</div>
        <div class="quiz-progress-bar">
          <div class="quiz-progress-fill" style="width:${progress}%"></div>
        </div>
        <div class="speed-timer" id="speed-timer"></div>
        <div class="quiz-question">${question.questionHtml}</div>
        ${question.contextHtml ? `<div class="quiz-context">${question.contextHtml}</div>` : '<div style="height:12px"></div>'}`;

    if (question.inputMode === 'type') {
      container.innerHTML = header + `
        <div class="quiz-type">
          <input type="text" id="quiz-input" class="quiz-input"
            autocapitalize="off" autocorrect="off" spellcheck="false"
            autocomplete="off" inputmode="text" enterkeyhint="done"
            placeholder="Type your answer…" aria-label="Type your answer">
          <div class="quiz-hint" id="quiz-hint"></div>
          <div class="quiz-type-actions">
            <button class="btn-text" id="quiz-hint-btn">Show hint</button>
            <button class="btn-primary quiz-check-btn" id="quiz-check-btn">Check</button>
          </div>
        </div>
        <div class="quiz-feedback" id="quiz-feedback"></div>
      </div>`;
      this._startHintTimers();
    } else if (question.inputMode === 'write') {
      container.innerHTML = header + `
        <div class="quiz-write">
          <textarea id="write-input" class="write-input" rows="4"
            placeholder="Write your sentence…"
            autocapitalize="sentences" autocorrect="on" spellcheck="true"></textarea>
          <div class="write-hints" id="write-hints"></div>
          <button class="btn-primary" id="write-submit-btn">Submit</button>
        </div>
        <div id="write-result" class="write-result"></div>
      </div>`;
    } else {
      container.innerHTML = header + `
        <div class="quiz-options" id="quiz-options">
          ${question.options.map((opt, i) => `
            <button class="quiz-option" data-index="${i}" data-correct="${opt.correct}">
              ${opt.text}
            </button>
          `).join('')}
        </div>
        <div class="quiz-feedback" id="quiz-feedback"></div>
      </div>`;
    }
  },

  // After a write submission: reveal the model answer + self-rating buttons.
  // When AI feedback is active, an extra slot is rendered above the model
  // answer; today.js fills it in asynchronously and never blocks the rating.
  showWriteResult(question, opts = {}) {
    const el = document.getElementById('write-result');
    const word = question.word;
    const collocs = (word.collocations && word.collocations.length)
      ? `<div class="model-collocs"><span class="model-sublabel">Common patterns:</span> ${word.collocations.join(' · ')}</div>`
      : '';
    const aiSlot = opts.aiPending
      ? `<div class="ai-feedback pending" id="ai-feedback"><span class="ai-spinner"></span>Getting AI feedback…</div>`
      : '';
    el.innerHTML = `
      ${aiSlot}
      <div class="model-answer">
        <div class="model-label">Model answer</div>
        <div class="model-sentence">${word.exampleSentence || ''}</div>
        ${collocs}
      </div>
      <div class="rating-label">How did yours compare?</div>
      <div class="rating-buttons">
        <button class="rating-btn rating-good" data-rating="5">Nailed it</button>
        <button class="rating-btn rating-ok" data-rating="3">Roughly right</button>
        <button class="rating-btn rating-bad" data-rating="1">Not really</button>
      </div>`;
  },

  getResponseTime() {
    return Date.now() - this.startTime;
  },

  getHintsUsed() {
    return this._hintsUsed;
  },

  // --- Graded hints (typed questions) ---
  // 10s -> first letter, 20s -> first two, 35s -> first three + word length.
  _startHintTimers() {
    this._hintTimers.push(setTimeout(() => this.revealHint(1), 10000));
    this._hintTimers.push(setTimeout(() => this.revealHint(2), 20000));
    this._hintTimers.push(setTimeout(() => this.revealHint(3), 35000));
  },

  _clearHintTimers() {
    this._hintTimers.forEach(clearTimeout);
    this._hintTimers = [];
  },

  // Advance to at least `level`; used by both the timers and the Show-hint button.
  revealHint(level) {
    if (level <= this._hintsUsed) return;
    this._hintsUsed = Math.min(3, level);
    const el = document.getElementById('quiz-hint');
    if (el) el.innerHTML = this._hintMarkup(this._answer, this._hintsUsed);
    if (this._hintsUsed >= 3) {
      const btn = document.getElementById('quiz-hint-btn');
      if (btn) { btn.disabled = true; btn.textContent = 'No more hints'; }
    }
  },

  _hintMarkup(answer, level) {
    const chars = [...answer];
    if (level >= 3) {
      // reveal first three letters + underscores for the rest, showing length
      const parts = chars.map((ch, i) => {
        if (ch === ' ') return '&nbsp;&nbsp;';
        return i < 3 ? ch : '_';
      });
      return `<span class="hint-letters">${parts.join(' ')}</span>`;
    }
    const shown = chars.slice(0, level).join('');
    return `<span class="hint-letters">${shown}…</span>`;
  },

  focusInput() {
    const input = document.getElementById('quiz-input');
    if (input) input.focus();
  },

  // --- Feedback: multiple choice ---
  showResult(optionEl, correct, correctText, explanation) {
    document.querySelectorAll('.quiz-option').forEach(opt => {
      opt.classList.add('disabled');
      if (opt.dataset.correct === 'true') opt.classList.add('show-correct');
    });
    optionEl.classList.add(correct ? 'correct' : 'incorrect');

    const feedback = document.getElementById('quiz-feedback');
    const note = explanation ? `<div class="quiz-explain">${explanation}</div>` : '';
    if (correct) {
      feedback.innerHTML = `✓ Correct!${note}`;
      feedback.style.color = 'var(--green)';
      if (navigator.vibrate) navigator.vibrate(50);
    } else {
      feedback.innerHTML = `✗ The answer was: <strong>${correctText}</strong>${note}`;
      feedback.style.color = 'var(--red)';
      if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
    }
  },

  // --- Feedback: typed answers ---
  // verdict: 'exact' | 'typo' | 'wrong'. exampleHtml shown under a wrong answer.
  // extraHtml: shown under the feedback — the example sentence on a wrong
  // answer, or an "Also good" note when an accepted alternative was typed.
  showTypedResult(verdict, correctText, extraHtml) {
    this._clearHintTimers();
    const input = document.getElementById('quiz-input');
    const feedback = document.getElementById('quiz-feedback');
    if (input) input.blur();
    const note = extraHtml ? `<div class="quiz-explain">${extraHtml}</div>` : '';

    if (verdict === 'exact') {
      feedback.innerHTML = `✓ Correct${note}`;
      feedback.style.color = 'var(--green)';
      if (navigator.vibrate) navigator.vibrate(50);
    } else if (verdict === 'typo') {
      feedback.innerHTML = `≈ Almost — watch the spelling: <strong>${correctText}</strong>${note}`;
      feedback.style.color = 'var(--yellow)';
      if (navigator.vibrate) navigator.vibrate(50);
    } else {
      feedback.innerHTML = `✗ The answer was: <strong class="typed-answer">${correctText}</strong>${note}`;
      feedback.style.color = 'var(--red)';
      if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
    }
  },

  // Switch the input into "type it once to continue" mode after a wrong answer.
  enterRetypeMode() {
    const input = document.getElementById('quiz-input');
    const hintBtn = document.getElementById('quiz-hint-btn');
    const checkBtn = document.getElementById('quiz-check-btn');
    if (hintBtn) hintBtn.style.display = 'none';
    if (checkBtn) checkBtn.textContent = 'Continue';
    if (input) {
      input.value = '';
      input.disabled = false;
      input.placeholder = 'Type it once to continue…';
      input.focus();
    }
  }
};
