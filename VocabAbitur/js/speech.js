// Text-to-speech (Phase 2). A small convenience for checking pronunciation —
// deliberately not an organising principle. Built to survive iOS Safari's many
// speechSynthesis quirks; degrades silently when unsupported.
const Speech = {
  _voices: [],
  _voicesReadyCbs: [],
  _settings: { speechRate: 0.9, speechVoice: null },
  _unlocked: false,
  _watchdog: null,
  _initDone: false,

  supported() {
    return typeof window !== 'undefined' &&
      'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  },

  init(settings) {
    if (!this.supported() || this._initDone) return;
    this._initDone = true;
    if (settings) this.applySettings(settings);

    this._loadVoices();
    // (a) getVoices() is often empty on the first call — listen + poll.
    window.speechSynthesis.onvoiceschanged = () => this._loadVoices();
    let tries = 0;
    const poll = setInterval(() => {
      this._loadVoices();
      if (this._voices.length || ++tries > 10) clearInterval(poll);
    }, 250);

    // (b) The first utterance must come from a real user gesture. Unlock the
    // engine with a silent utterance on the first tap; never speak on load.
    const unlock = () => {
      if (this._unlocked) return;
      this._unlocked = true;
      try {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        window.speechSynthesis.speak(u);
      } catch (e) { /* ignore */ }
    };
    document.addEventListener('pointerdown', unlock, { once: true });
    document.addEventListener('touchend', unlock, { once: true });

    // (c) iOS leaves the engine dead if backgrounded mid-utterance — cancel.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.cancel();
    });
    window.addEventListener('pagehide', () => this.cancel());
  },

  applySettings(settings) {
    if (!settings) return;
    if (typeof settings.speechRate === 'number') this._settings.speechRate = settings.speechRate;
    if ('speechVoice' in settings) this._settings.speechVoice = settings.speechVoice;
  },

  _loadVoices() {
    if (!this.supported()) return;
    const v = window.speechSynthesis.getVoices();
    if (v && v.length) {
      this._voices = v;
      const cbs = this._voicesReadyCbs;
      this._voicesReadyCbs = [];
      cbs.forEach(cb => { try { cb(this.getEnglishVoices()); } catch (e) {} });
    }
  },

  getEnglishVoices() {
    return this._voices.filter(v => /^en(-|_|$)/i.test(v.lang || ''));
  },

  onVoicesReady(cb) {
    if (this._voices.length) cb(this.getEnglishVoices());
    else this._voicesReadyCbs.push(cb);
  },

  _pickVoice() {
    const en = this.getEnglishVoices();
    if (!en.length) return null; // never assume a specific voice exists
    if (this._settings.speechVoice) {
      const chosen = en.find(v => v.voiceURI === this._settings.speechVoice);
      if (chosen) return chosen;
    }
    return en.find(v => /en-GB/i.test(v.lang)) || en[0];
  },

  speak(text, opts = {}) {
    if (!this.supported() || !text) return;
    this.cancel(); // (d) always cancel before a new utterance

    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'en-GB';
    const voice = this._pickVoice();
    if (voice) u.voice = voice; // otherwise let the device choose
    u.rate = typeof opts.rate === 'number' ? opts.rate : this._settings.speechRate;

    u.onend = u.onerror = () => {
      this._stopWatchdog();
      if (typeof opts.onend === 'function') opts.onend();
    };

    window.speechSynthesis.speak(u);

    // (e) Watchdog: long utterances can stall — nudge the engine to resume.
    this._startWatchdog();
  },

  _startWatchdog() {
    this._stopWatchdog();
    this._watchdog = setInterval(() => {
      const ss = window.speechSynthesis;
      if (!ss.speaking && !ss.pending) { this._stopWatchdog(); return; }
      if (ss.paused) ss.resume();
    }, 3000);
  },

  _stopWatchdog() {
    if (this._watchdog) { clearInterval(this._watchdog); this._watchdog = null; }
  },

  cancel() {
    if (!this.supported()) return;
    this._stopWatchdog();
    try { window.speechSynthesis.cancel(); } catch (e) {}
  },

  isSpeaking() {
    return this.supported() && window.speechSynthesis.speaking;
  },

  // Returns HTML for a speaker button. Bind with Speech.bind(root) afterwards.
  button(text, opts = {}) {
    const rate = typeof opts.rate === 'number' ? opts.rate : this._settings.speechRate;
    const size = opts.size ? ` style="--speak-size:${opts.size}px"` : '';
    const safe = this._escapeAttr(String(text));
    return `<button type="button" class="speak-btn" data-speak="${safe}" data-rate="${rate}" aria-label="Read aloud"${size}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
      </svg>
    </button>`;
  },

  // Wire every [data-speak] button inside root (idempotent).
  bind(root) {
    if (!root || !this.supported()) return;
    root.querySelectorAll('.speak-btn[data-speak]').forEach(btn => {
      if (btn.dataset.speakBound) return;
      btn.dataset.speakBound = '1';
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // e.g. so a flashcard doesn't flip
        e.preventDefault();
        const text = btn.dataset.speak;
        const rate = parseFloat(btn.dataset.rate);
        btn.classList.add('speaking');
        this.speak(text, {
          rate: isNaN(rate) ? undefined : rate,
          onend: () => btn.classList.remove('speaking')
        });
      });
    });
  },

  _escapeAttr(s) {
    return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
};
