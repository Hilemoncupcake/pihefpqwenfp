// Upgrade Radar (Phase 4) — a tool, not an exercise. Paste your own writing;
// it highlights overused plain words and lists the precise upgrades available,
// with usage notes. Purely local string matching: no AI, no network.
const RadarUI = {
  container: null,
  words: null,
  plainMap: null, // lowercased plain word -> { plain, upgrades: [word] }

  init(container) {
    this.container = container;
  },

  async render() {
    if (!this.words) {
      this.words = await DB.getAll('words');
      this._buildMap();
    }
    this.container.innerHTML = `
      <h1 class="page-title">Upgrade Radar</h1>
      <p class="radar-intro">Paste a paragraph of your own writing. Radar points out the plain, overused words and the precise upgrades you could reach for instead.</p>
      <textarea id="radar-input" class="radar-input" rows="6"
        placeholder="Paste your text here…"
        autocapitalize="sentences" autocorrect="on" spellcheck="true"></textarea>
      <button class="btn-primary" id="radar-scan-btn">Scan for upgrades</button>
      <div id="radar-results" class="radar-results"></div>
    `;
    document.getElementById('radar-scan-btn').addEventListener('click', () => this._scanAndRender());
  },

  _buildMap() {
    this.plainMap = {};
    for (const w of this.words) {
      if (!w.plainAlternative) continue;
      const key = w.plainAlternative.toLowerCase();
      if (!this.plainMap[key]) this.plainMap[key] = { plain: w.plainAlternative, upgrades: [] };
      this.plainMap[key].upgrades.push(w);
    }
  },

  _escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); },

  _keyPattern(k) {
    // Multi-word plain phrases keep their words; single words tolerate simple
    // inflections (show/shows/showed/showing).
    if (/\s/.test(k)) return this._escapeRegex(k).replace(/\s+/g, '\\s+');
    return this._escapeRegex(k) + '(?:s|es|ed|ing|d)?';
  },

  _escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  },

  _scan(text) {
    const keys = Object.keys(this.plainMap).sort((a, b) => b.length - a.length);
    const found = keys.filter(k => new RegExp(`\\b${this._keyPattern(k)}\\b`, 'i').test(text));
    const combined = new RegExp(`\\b(${keys.map(k => this._keyPattern(k)).join('|')})\\b`, 'gi');
    const highlighted = this._escapeHtml(text).replace(combined, m => `<mark class="radar-hit">${m}</mark>`);
    return { found, highlighted };
  },

  _scanAndRender() {
    const text = document.getElementById('radar-input').value.trim();
    const results = document.getElementById('radar-results');
    if (!text) { results.innerHTML = ''; return; }

    const { found, highlighted } = this._scan(text);

    if (!found.length) {
      results.innerHTML = `
        <div class="radar-highlighted">${highlighted}</div>
        <div class="empty-state" style="padding:24px 0">
          <div class="empty-icon">✨</div>
          <p>No overused words spotted. Either your prose is already sharp, or paste a longer passage.</p>
        </div>`;
      return;
    }

    const cards = found.map(key => {
      const entry = this.plainMap[key];
      const chips = entry.upgrades.map(w => `
        <div class="radar-upgrade" data-word-id="${w.id}">
          <div class="radar-upgrade-head">
            <span class="radar-term">${w.term}</span>
            <span class="radar-register">${w.register || ''}</span>
            <button class="radar-used-btn" data-word-id="${w.id}" title="Mark as used">used ✓</button>
          </div>
          ${w.usageNote ? `<div class="radar-note">${w.usageNote}</div>` : ''}
        </div>`).join('');
      return `
        <div class="card radar-card">
          <div class="radar-plain">Instead of “<b>${entry.plain}</b>” consider:</div>
          ${chips}
        </div>`;
    }).join('');

    results.innerHTML = `
      <div class="radar-highlighted">${highlighted}</div>
      <div class="section-title" style="margin-top:20px">${found.length} word${found.length !== 1 ? 's' : ''} to sharpen</div>
      ${cards}`;

    results.querySelectorAll('.radar-used-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.wordId;
        const p = await DB.getProgressForWord(id);
        if (p) await DB.updateProgress(id, { missionUses: (p.missionUses || 0) + 1 });
        btn.classList.add('done');
        btn.textContent = 'used ✓';
        btn.disabled = true;
      });
    });
  }
};
