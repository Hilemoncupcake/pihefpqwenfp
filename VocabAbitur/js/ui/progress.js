const ProgressUI = {
  container: null,
  filterWordId: null, // "My sentences" filter

  init(container) {
    this.container = container;
  },

  async render() {
    const stats = await DB.getStats();
    const allProgress = await DB.getAll('progress');
    const totalWords = allProgress.length;
    const learnedWords = allProgress.filter(p => !p.isNew).length;
    const overallPercent = totalWords > 0 ? (learnedWords / totalWords) * 100 : 0;

    const totalReviews = allProgress.reduce((s, p) => s + p.totalReviews, 0);
    const totalCorrect = allProgress.reduce((s, p) => s + p.correctReviews, 0);
    const overallAccuracy = totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 0;

    // Productive (typed) accuracy — the number that should diverge from the
    // recognition accuracy above; that gap is the point.
    const typedTotal = allProgress.reduce((s, p) => s + (p.typedTotal || 0), 0);
    const typedCorrect = allProgress.reduce((s, p) => s + (p.typedCorrect || 0), 0);
    const productiveAccuracy = typedTotal > 0 ? Math.round((typedCorrect / typedTotal) * 100) + '%' : '—';

    // Upgrade accuracy — the swap reflex (Phase 4).
    const upgradeTotal = allProgress.reduce((s, p) => s + (p.upgradeTotal || 0), 0);
    const upgradeCorrect = allProgress.reduce((s, p) => s + (p.upgradeCorrect || 0), 0);
    const upgradeAccuracy = upgradeTotal > 0 ? Math.round((upgradeCorrect / upgradeTotal) * 100) + '%' : '—';

    const categoryStats = {};
    for (const key of Object.keys(CATEGORIES)) {
      const catWords = allProgress.filter(p => p.categoryKey === key);
      const catLearned = catWords.filter(p => !p.isNew).length;
      categoryStats[key] = {
        total: catWords.length,
        learned: catLearned,
        percent: catWords.length > 0 ? (catLearned / catWords.length) * 100 : 0
      };
    }

    // Mastery: how many started words sit at each productive stage.
    const started = allProgress.filter(p => !p.isNew);
    const stageCounts = [
      started.filter(p => (p.stage || 1) === 1).length,
      started.filter(p => p.stage === 2).length,
      started.filter(p => p.stage === 3).length
    ];
    const stageMax = Math.max(1, ...stageCounts);
    const stageLabels = ['Recognise', 'Retrieve', 'Use'];

    // "My sentences" — the learner's own writings (Phase 5).
    const writings = (await DB.getAll('writings'))
      .filter(w => w.type === 'produce-sentence' || w.type === 'paraphrase' || w.type === 'workshop')
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    const words = await DB.getAll('words');
    const termById = {};
    words.forEach(w => { termById[w.id] = w.term; });
    const writtenWordIds = [...new Set(writings.map(w => w.wordId))];
    if (this.filterWordId && !writtenWordIds.includes(this.filterWordId)) this.filterWordId = null;
    const filteredWritings = this.filterWordId
      ? writings.filter(w => w.wordId === this.filterWordId) : writings;
    const ratingLabel = { 5: 'Nailed it', 3: 'Roughly right', 1: 'Not really' };

    const weeklyDots = this._getWeeklyDots(stats);

    this.container.innerHTML = `
      <h1 class="page-title">Progress</h1>

      <div class="card mb-24" style="text-align:center;padding:28px">
        ${Components.streakDisplay(stats.currentStreak)}
        <div style="font-size:13px;color:var(--text-secondary);margin-top:4px">
          Longest: ${stats.longestStreak} day${stats.longestStreak !== 1 ? 's' : ''}
        </div>
        <div style="font-size:12px;color:var(--text-tertiary);margin-top:8px">
          ${stats.freezesAvailable > 0 ? '❄️ Streak freeze ready — one missed day is forgiven this week' : 'Streak freeze used this week'}
        </div>
      </div>

      <button class="btn-secondary mb-24" id="export-week-btn">📋 Export this week's words</button>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value" style="color:var(--accent)">${learnedWords}</div>
          <div class="stat-label">Words Learned</div>
          <div style="font-size:12px;color:var(--text-tertiary);margin-top:2px">of ${totalWords}</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--coral)">${overallAccuracy}%</div>
          <div class="stat-label">Accuracy</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--accent)">${productiveAccuracy}</div>
          <div class="stat-label">Productive</div>
          <div style="font-size:12px;color:var(--text-tertiary);margin-top:2px">typed from memory</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--cat-eloquent)">${upgradeAccuracy}</div>
          <div class="stat-label">Upgrade</div>
          <div style="font-size:12px;color:var(--text-tertiary);margin-top:2px">the swap reflex</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.totalSessionsCompleted}</div>
          <div class="stat-label">Sessions</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.totalReviewsDone}</div>
          <div class="stat-label">Reviews Done</div>
        </div>
      </div>

      <div class="card mb-24" style="text-align:center">
        <div class="section-title" style="margin-bottom:16px">Overall Progress</div>
        ${Components.progressRing(overallPercent, 100, 8)}
        <div style="font-size:14px;color:var(--text-secondary);margin-top:8px">
          ${learnedWords} / ${totalWords} words
        </div>
      </div>

      <div class="section-title">Mastery</div>
      <div class="card mb-24">
        ${stageCounts.map((n, i) => `
          <div class="mastery-row">
            <div class="mastery-label">
              <span class="mastery-stage">${i + 1}</span> ${stageLabels[i]}
            </div>
            <div class="mastery-track">
              <div class="mastery-fill mastery-fill-${i + 1}" style="width:${Math.round((n / stageMax) * 100)}%"></div>
            </div>
            <div class="mastery-count">${n}</div>
          </div>
        `).join('')}
        <div class="mastery-hint">Words move from recognising to actively using them.</div>
      </div>

      <div class="section-title">This Week</div>
      <div class="card mb-24">
        <div class="weekly-dots">
          ${weeklyDots.map(d => `
            <div class="weekly-dot">
              <div class="dot ${d.active ? 'filled' : ''}"></div>
              <span class="day-label">${d.label}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="section-title">Categories</div>
      <div class="category-progress-grid">
        ${Object.entries(categoryStats).map(([key, s]) => {
          const cat = CATEGORIES[key];
          return `
            <div class="category-progress-item">
              ${Components.progressRing(s.percent, 48, 4, cat.color)}
              <div class="cat-name">${cat.name}</div>
            </div>
          `;
        }).join('')}
      </div>

      ${writings.length ? `
        <div class="section-title" style="margin-top:24px">My Sentences</div>
        ${writtenWordIds.length > 1 ? `
          <select id="writings-filter" class="writings-filter">
            <option value="">All words (${writings.length})</option>
            ${writtenWordIds.map(id => `<option value="${id}" ${this.filterWordId === id ? 'selected' : ''}>${termById[id] || id}</option>`).join('')}
          </select>` : ''}
        <div class="writings-list">
          ${filteredWritings.map(w => `
            <div class="writing-item">
              <div class="writing-head">
                <span class="writing-term">${termById[w.wordId] || w.wordId}</span>
                <span class="writing-rating rating-${w.selfRating}">${ratingLabel[w.selfRating] || ''}</span>
                <button class="writing-delete" data-id="${w.id}" aria-label="Delete">×</button>
              </div>
              <div class="writing-text">“${this._escape(w.text)}”</div>
              <div class="writing-meta">${w.topic ? w.topic + ' · ' : ''}${new Date(w.date).toLocaleDateString()}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;

    this._bindWritings();
  },

  _escape(s) {
    return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  },

  _bindWritings() {
    const filter = document.getElementById('writings-filter');
    if (filter) {
      filter.addEventListener('change', (e) => {
        this.filterWordId = e.target.value || null;
        this.render();
      });
    }
    this.container.querySelectorAll('.writing-delete').forEach(btn => {
      btn.addEventListener('click', async () => {
        await DB.delete('writings', btn.dataset.id);
        this.render();
      });
    });
    const exportBtn = document.getElementById('export-week-btn');
    if (exportBtn) exportBtn.addEventListener('click', () => this._exportWeek());
  },

  // Phase 6: a Markdown crib sheet of the last 7 days' words, to keep open
  // while writing an essay.
  async _exportWeek() {
    const cutoff = Date.now() - 7 * 86400000;
    const progressAll = await DB.getAll('progress');
    const words = await DB.getAll('words');
    const wById = {};
    words.forEach(w => { wById[w.id] = w; });

    const recent = progressAll
      .filter(p => p.lastSeenDate && new Date(p.lastSeenDate).getTime() >= cutoff)
      .sort((a, b) => new Date(b.lastSeenDate) - new Date(a.lastSeenDate));

    let md = `# VocabAbitur — words this week\n\n`;
    if (!recent.length) {
      md += '_No words practised in the last seven days._\n';
    }
    for (const p of recent) {
      const w = wById[p.wordId];
      if (!w) continue;
      md += `## ${w.term} _(${w.partOfSpeech})_\n`;
      md += `${w.definition}\n`;
      if (w.plainAlternative) md += `- upgrade for **${w.plainAlternative}**${w.usageNote ? ` — ${w.usageNote}` : ''}\n`;
      if (w.collocations && w.collocations.length) md += `- patterns: ${w.collocations.join(', ')}\n`;
      if (p.personalSentence) md += `- your sentence: “${p.personalSentence}”\n`;
      md += `\n`;
    }
    this._showExportModal(md);
  },

  _showExportModal(md) {
    const existing = document.getElementById('export-modal');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'export-modal';
    overlay.innerHTML = `
      <div class="modal-sheet">
        <div class="modal-handle"></div>
        <div class="section-title">This week's words</div>
        <textarea class="export-text" id="export-text" readonly rows="12">${this._escape(md)}</textarea>
        <button class="btn-primary" id="export-copy-btn" style="margin-top:12px">Copy to clipboard</button>
        <button class="btn-text" id="export-close-btn" style="width:100%;margin-top:8px">Close</button>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('active')));

    const close = () => { overlay.classList.remove('active'); setTimeout(() => overlay.remove(), 350); };
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    document.getElementById('export-close-btn').addEventListener('click', close);
    document.getElementById('export-copy-btn').addEventListener('click', async (e) => {
      const ok = await this._copyText(md);
      e.target.textContent = ok ? 'Copied ✓' : 'Select the text and copy manually';
    });
  },

  async _copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) { /* iOS often blocks this — fall back */ }
    try {
      const ta = document.getElementById('export-text');
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      return document.execCommand('copy');
    } catch (e) { return false; }
  },

  _getWeeklyDots(stats) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const dayOfWeek = (today.getDay() + 6) % 7;

    const dots = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - (dayOfWeek - i));
      const isActive = stats.lastSessionDate &&
        new Date(stats.lastSessionDate).toDateString() === date.toDateString();
      dots.push({
        label: days[i],
        active: i <= dayOfWeek && isActive,
        date
      });
    }

    if (stats.lastSessionDate) {
      const lastDate = new Date(stats.lastSessionDate);
      const streak = stats.currentStreak;
      for (let i = 0; i < streak && i < 7; i++) {
        const checkDate = new Date(lastDate);
        checkDate.setDate(checkDate.getDate() - i);
        const dotIndex = dots.findIndex(d => d.date.toDateString() === checkDate.toDateString());
        if (dotIndex >= 0) dots[dotIndex].active = true;
      }
    }

    return dots;
  }
};
