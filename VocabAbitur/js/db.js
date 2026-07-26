const DB = {
  name: 'VocabAbiturDB',
  version: 2,
  db: null,

  // Fields added to every progress record in schema v2 (Phase 1 mastery stages).
  // Kept in one place so migration, importVocabulary and resetAllProgress agree.
  STAGE_DEFAULTS: {
    stage: 1,                 // 1 = recognise, 2 = retrieve, 3 = use
    stageStreak: 0,           // consecutive correct answers at the current stage
    lastQuestionType: null,
    recentQuestionTypes: [],  // last 3 type ids, for variety
    personalSentence: null,   // the learner's own example (Phase 5)
    personalSentenceDate: null,
    sightings: 0,             // Phase 6
    lastSightingDate: null,
    missionUses: 0,           // Phase 6
    typedCorrect: 0,          // correct answers on productive (typed) types (Phase 3)
    typedTotal: 0,
    upgradeCorrect: 0,        // Phase 4
    upgradeTotal: 0
  },

  // Every setting the app relies on. getSettings() merges any missing keys into
  // an existing record so users upgraded from an older version never hit
  // undefined values as later phases add settings.
  DEFAULT_SETTINGS: {
    id: 'user',
    dailyNewWordCount: 10,
    showGermanHints: false,
    hasCompletedOnboarding: false,
    // Audio (Phase 2). autoSpeak reads the word aloud after each answer.
    autoSpeak: false,
    speechRate: 0.9,
    speechVoice: null, // voiceURI of the preferred voice, or null for the default
    // Writing tasks per session (Phase 5): 0 / 1 / 2 / 3.
    writingTasksPerSession: 2,
    // Backup (Phase 8). The token is stored locally and never leaves the device
    // except in the Authorization header of the user's own GitHub requests.
    githubToken: null,
    gistId: null,
    lastBackupDate: null,
    lastBackupStatus: null,
    // Optional AI feedback (Phase 10). Off by default; the app is fully usable
    // without it. Keys stay on this device, are sent only to the chosen API,
    // and are never included in a backup.
    aiEnabled: false,
    aiProvider: 'anthropic',   // key in AI.PROVIDERS: 'anthropic' | 'gemini'
    anthropicApiKey: null,
    geminiApiKey: null,
    aiModel: null              // optional override; null uses the provider default
  },

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.name, this.version);

      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        const tx = e.target.transaction; // the versionchange transaction
        const oldVersion = e.oldVersion;

        // --- v1 stores (also created fresh on a brand-new install) ---
        if (!db.objectStoreNames.contains('words')) {
          db.createObjectStore('words', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('progress')) {
          const progressStore = db.createObjectStore('progress', { keyPath: 'wordId' });
          progressStore.createIndex('nextReviewDate', 'nextReviewDate');
          progressStore.createIndex('isNew', 'isNew');
          progressStore.createIndex('categoryKey', 'categoryKey');
          progressStore.createIndex('isFavorite', 'isFavorite');
        }
        if (!db.objectStoreNames.contains('stats')) {
          db.createObjectStore('stats', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }

        // --- v2 additions ---
        if (!db.objectStoreNames.contains('writings')) {
          db.createObjectStore('writings', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('missions')) {
          db.createObjectStore('missions', { keyPath: 'date' });
        }

        // Migrate existing progress records 1 -> 2 WITHOUT data loss: add the
        // new stage fields to every record, never overwriting existing values.
        if (oldVersion >= 1 && oldVersion < 2) {
          const store = tx.objectStore('progress');
          store.openCursor().onsuccess = (ev) => {
            const cursor = ev.target.result;
            if (!cursor) return;
            const p = cursor.value;
            for (const [k, v] of Object.entries(DB.STAGE_DEFAULTS)) {
              if (p[k] === undefined) p[k] = Array.isArray(v) ? [] : v;
            }
            cursor.update(p);
            cursor.continue();
          };
        }
      };

      request.onsuccess = (e) => {
        this.db = e.target.result;
        resolve();
      };

      request.onerror = (e) => reject(e.target.error);
    });
  },

  // A brand-new progress record with all fields (v1 + v2 stage fields).
  _freshProgress(word) {
    return Object.assign({
      wordId: word.id,
      categoryKey: word.categoryKey,
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      nextReviewDate: new Date().toISOString(),
      isNew: true,
      isLearned: false,
      isFavorite: false,
      lastSeenDate: null,
      totalReviews: 0,
      correctReviews: 0
    }, JSON.parse(JSON.stringify(this.STAGE_DEFAULTS)));
  },

  _tx(storeName, mode = 'readonly') {
    const tx = this.db.transaction(storeName, mode);
    return tx.objectStore(storeName);
  },

  async get(storeName, key) {
    return new Promise((resolve, reject) => {
      const request = this._tx(storeName).get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    });
  },

  async getAll(storeName) {
    return new Promise((resolve, reject) => {
      const request = this._tx(storeName).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    });
  },

  async put(storeName, value) {
    return new Promise((resolve, reject) => {
      const request = this._tx(storeName, 'readwrite').put(value);
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    });
  },

  async putAll(storeName, values) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      values.forEach(v => store.put(v));
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => reject(e.target.error);
    });
  },

  async delete(storeName, key) {
    return new Promise((resolve, reject) => {
      const request = this._tx(storeName, 'readwrite').delete(key);
      request.onsuccess = () => resolve();
      request.onerror = (e) => reject(e.target.error);
    });
  },

  async clear(storeName) {
    return new Promise((resolve, reject) => {
      const request = this._tx(storeName, 'readwrite').clear();
      request.onsuccess = () => resolve();
      request.onerror = (e) => reject(e.target.error);
    });
  },

  async count(storeName) {
    return new Promise((resolve, reject) => {
      const request = this._tx(storeName).count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    });
  },

  async getByIndex(storeName, indexName, value) {
    return new Promise((resolve, reject) => {
      const store = this._tx(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);
      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e.target.error);
    });
  },

  async getSettings() {
    let settings = await this.get('settings', 'user');
    if (!settings) {
      settings = Object.assign({}, this.DEFAULT_SETTINGS);
      await this.put('settings', settings);
      return settings;
    }
    // Merge in any keys added by later app versions.
    let changed = false;
    for (const [k, v] of Object.entries(this.DEFAULT_SETTINGS)) {
      if (settings[k] === undefined) { settings[k] = v; changed = true; }
    }
    if (changed) await this.put('settings', settings);
    return settings;
  },

  // Weekly streak-freeze fields (Phase 6) are merged into older records here.
  DEFAULT_STATS: {
    id: 'user',
    currentStreak: 0,
    longestStreak: 0,
    lastSessionDate: null,
    totalSessionsCompleted: 0,
    totalWordsLearned: 0,
    totalReviewsDone: 0,
    freezesAvailable: 1,
    lastFreezeReset: null
  },

  async getStats() {
    let stats = await this.get('stats', 'user');
    if (!stats) {
      stats = Object.assign({}, this.DEFAULT_STATS, { firstLaunchDate: new Date().toISOString() });
      await this.put('stats', stats);
      return stats;
    }
    let changed = false;
    for (const [k, v] of Object.entries(this.DEFAULT_STATS)) {
      if (stats[k] === undefined) { stats[k] = v; changed = true; }
    }
    if (changed) await this.put('stats', stats);
    return stats;
  },

  // --- Missions (Phase 6) ---
  async getOpenMissions() {
    const all = await this.getAll('missions');
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 1); // include yesterday
    const cutoffKey = cutoff.toISOString().slice(0, 10);
    return all
      .filter(m => !m.completed && m.date >= cutoffKey)
      .sort((a, b) => a.date.localeCompare(b.date)); // oldest first
  },

  // Real use is the strongest possible review: bump the SM-2 interval by 1.3
  // (capped at a year) and record the mission use.
  async recordMissionUse(wordId) {
    const p = await this.get('progress', wordId);
    if (!p) return;
    const newInterval = Math.min(365, Math.max(1, Math.round((p.interval || 1) * 1.3)));
    const next = new Date();
    next.setDate(next.getDate() + newInterval);
    next.setHours(0, 0, 0, 0);
    Object.assign(p, {
      missionUses: (p.missionUses || 0) + 1,
      interval: newInterval,
      nextReviewDate: next.toISOString()
    });
    await this.put('progress', p);
    return p;
  },

  async importVocabulary() {
    const existing = await this.count('words');
    if (existing > 0) return;

    await this.putAll('words', VOCABULARY_DATA.words);

    const progressEntries = VOCABULARY_DATA.words.map(w => this._freshProgress(w));
    await this.putAll('progress', progressEntries);
  },

  async getDueReviews() {
    const all = await this.getAll('progress');
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    return all.filter(p => !p.isNew && new Date(p.nextReviewDate) <= now);
  },

  async getNewWords(count) {
    const all = await this.getAll('progress');
    const newWords = all.filter(p => p.isNew);
    const categories = [...new Set(newWords.map(w => w.categoryKey))];
    const perCat = Math.ceil(count / categories.length);

    const selected = [];
    for (const cat of categories) {
      const catWords = newWords.filter(w => w.categoryKey === cat);
      selected.push(...catWords.slice(0, perCat));
      if (selected.length >= count) break;
    }

    return selected.slice(0, count);
  },

  async getWordById(id) {
    return this.get('words', id);
  },

  async getProgressForWord(wordId) {
    return this.get('progress', wordId);
  },

  async updateProgress(wordId, updates) {
    const progress = await this.get('progress', wordId);
    if (!progress) return;
    Object.assign(progress, updates);
    await this.put('progress', progress);
    return progress;
  },

  async updateStats(updates) {
    const stats = await this.getStats();
    Object.assign(stats, updates);
    await this.put('stats', stats);
    return stats;
  },

  async updateSettings(updates) {
    const settings = await this.getSettings();
    Object.assign(settings, updates);
    await this.put('settings', settings);
    return settings;
  },

  async resetAllProgress() {
    const words = await this.getAll('words');
    const fresh = words.map(w => this._freshProgress(w));
    await this.putAll('progress', fresh);
    const stats = {
      id: 'user',
      currentStreak: 0,
      longestStreak: 0,
      lastSessionDate: null,
      totalSessionsCompleted: 0,
      totalWordsLearned: 0,
      totalReviewsDone: 0,
      firstLaunchDate: new Date().toISOString()
    };
    await this.put('stats', stats);
  }
};
