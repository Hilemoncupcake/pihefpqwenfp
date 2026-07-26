const LibraryUI = {
  container: null,
  activeCategory: null,
  searchQuery: '',

  init(container) {
    this.container = container;
  },

  async render() {
    const allWords = await DB.getAll('words');
    const allProgress = await DB.getAll('progress');
    const progressMap = {};
    allProgress.forEach(p => { progressMap[p.wordId] = p; });

    const filtered = this._filterWords(allWords, progressMap);

    const categoryKeys = Object.keys(CATEGORIES);
    const chips = categoryKeys.map(key => {
      const cat = CATEGORIES[key];
      const isActive = this.activeCategory === key;
      return `<button class="category-chip ${isActive ? 'active' : ''}" data-cat="${key}" style="${isActive ? `border-color:${cat.color};background:${cat.color}15;color:${cat.color}` : ''}">${cat.name}</button>`;
    });

    this.container.innerHTML = `
      <h1 class="page-title">Library</h1>
      <div class="search-bar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" placeholder="Search words..." id="library-search" value="${this.searchQuery}">
      </div>
      <div class="category-chips">
        <button class="category-chip ${!this.activeCategory ? 'active' : ''}" data-cat="">All</button>
        ${chips.join('')}
      </div>
      <div class="word-list" id="word-list">
        ${filtered.length > 0
          ? filtered.map(w => Components.wordRow(w, progressMap[w.id])).join('')
          : `<div class="empty-state"><div class="empty-icon">🔍</div><h3>No words found</h3><p>Try a different search or category.</p></div>`
        }
      </div>
    `;

    this._bindEvents(allWords, allProgress, progressMap);
  },

  _filterWords(words, progressMap) {
    let filtered = words;

    if (this.activeCategory) {
      filtered = filtered.filter(w => w.categoryKey === this.activeCategory);
    }

    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(w =>
        w.term.toLowerCase().includes(q) ||
        w.definition.toLowerCase().includes(q) ||
        (w.synonyms && w.synonyms.some(s => s.toLowerCase().includes(q)))
      );
    }

    filtered.sort((a, b) => a.term.localeCompare(b.term));
    return filtered;
  },

  _bindEvents(allWords, allProgress, progressMap) {
    const searchInput = document.getElementById('library-search');
    let debounce;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        this.searchQuery = e.target.value;
        this.render();
      }, 200);
    });

    this.container.querySelectorAll('.category-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const cat = chip.dataset.cat;
        this.activeCategory = cat || null;
        this.render();
      });
    });

    this.container.querySelectorAll('.word-row').forEach(row => {
      row.addEventListener('click', async (e) => {
        if (e.target.closest('.favorite-btn')) return;
        const wordId = row.dataset.wordId;
        const word = allWords.find(w => w.id === wordId);
        const progress = progressMap[wordId];
        if (word && progress) this._showWordDetail(word, progress);
      });
    });

    this.container.querySelectorAll('.favorite-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const wordId = btn.dataset.wordId;
        const progress = progressMap[wordId];
        if (progress) {
          progress.isFavorite = !progress.isFavorite;
          await DB.updateProgress(wordId, { isFavorite: progress.isFavorite });
          btn.classList.toggle('active');
        }
      });
    });
  },

  async _showWordDetail(word, progress) {
    const settings = await DB.getSettings();
    const existing = document.getElementById('word-modal');
    if (existing) existing.remove();

    const modalHtml = Components.modal(Components.wordDetail(word, progress, settings.showGermanHints));
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const modal = document.getElementById('word-modal');
    if (typeof Speech !== 'undefined' && Speech.supported()) Speech.bind(modal);
    this._bindSighting(modal, word, progress);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => modal.classList.add('active'));
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 350);
      }
    });
  },

  // Phase 6: "I saw this in the wild" — bumps sightings + logs an optional note.
  _bindSighting(modal, word, progress) {
    const btn = modal.querySelector('#sighting-btn');
    const form = modal.querySelector('#sighting-form');
    const saveBtn = modal.querySelector('#sighting-save');
    const whereInput = modal.querySelector('#sighting-where');
    if (!btn) return;

    btn.addEventListener('click', () => {
      form.classList.toggle('hidden');
      if (!form.classList.contains('hidden')) whereInput.focus();
    });

    saveBtn.addEventListener('click', async () => {
      const where = whereInput.value.trim();
      const count = (progress.sightings || 0) + 1;
      await DB.updateProgress(word.id, {
        sightings: count,
        lastSightingDate: new Date().toISOString()
      });
      await DB.put('writings', {
        id: `s_${Date.now()}_${word.id}`,
        wordId: word.id,
        type: 'sighting',
        text: where,
        date: new Date().toISOString()
      });
      progress.sightings = count;
      form.classList.add('hidden');
      whereInput.value = '';
      btn.textContent = `👁 Seen · ${count}`;
      btn.classList.add('done');
    });
  }
};
