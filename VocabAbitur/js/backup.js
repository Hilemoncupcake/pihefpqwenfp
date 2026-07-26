// Backup & restore (Phase 8). This is BACKUP, not sync: one device, explicit
// restore, no conflict resolution beyond a simple "latest wins" merge.
// The words store is never backed up (it is regenerated from vocabulary.js),
// and the GitHub token is never included in any payload.
const Backup = {
  SCHEMA_VERSION: 1,
  APP_VERSION: 10,
  GIST_FILENAME: 'vocababitur-backup.json',
  MIN_INTERVAL_MS: 60 * 60 * 1000, // debounce auto-backup to at most 1/hour

  async export() {
    const settings = Object.assign({}, await DB.get('settings', 'user'));
    // Never back up any secret: the GitHub token or the AI API keys.
    delete settings.githubToken;
    delete settings.anthropicApiKey;
    delete settings.geminiApiKey;
    return {
      schemaVersion: this.SCHEMA_VERSION,
      appVersion: this.APP_VERSION,
      exportedAt: new Date().toISOString(),
      progress: await DB.getAll('progress'),
      stats: await DB.get('stats', 'user'),
      settings,
      writings: await DB.getAll('writings'),
      missions: await DB.getAll('missions')
    };
  },

  // Returns an error string, or null when the payload looks valid.
  validate(payload) {
    if (!payload || typeof payload !== 'object') return 'This is not a VocabAbitur backup file.';
    if (typeof payload.schemaVersion !== 'number') return 'The file is missing a schema version.';
    if (!Array.isArray(payload.progress)) return 'The file has no progress data.';
    if (payload.progress.some(p => !p || typeof p.wordId !== 'string')) return 'The progress data is corrupted.';
    return null;
  },

  summarize(payload) {
    return {
      exportedAt: payload.exportedAt || null,
      wordsLearned: (payload.progress || []).filter(p => !p.isNew).length,
      streak: payload.stats ? (payload.stats.currentStreak || 0) : 0,
      writings: (payload.writings || []).length
    };
  },

  async import(payload, mode = 'replace') {
    const err = this.validate(payload);
    if (err) throw new Error(err); // fail loudly, change nothing

    const current = (await DB.get('settings', 'user')) || {};

    if (mode === 'replace') {
      await DB.clear('progress');
      await DB.putAll('progress', payload.progress);
      if (payload.stats) await DB.put('stats', Object.assign(payload.stats, { id: 'user' }));
      if (payload.settings) {
        // Keep THIS device's secrets; they are never present in the payload.
        const merged = Object.assign({}, payload.settings, {
          id: 'user',
          githubToken: current.githubToken || null,
          anthropicApiKey: current.anthropicApiKey || null,
          geminiApiKey: current.geminiApiKey || null
        });
        await DB.put('settings', merged);
      }
      await DB.clear('writings');
      if (payload.writings) await DB.putAll('writings', payload.writings);
      await DB.clear('missions');
      if (payload.missions) await DB.putAll('missions', payload.missions);
    } else {
      // merge: per word, keep whichever record was seen more recently
      const existing = {};
      (await DB.getAll('progress')).forEach(p => { existing[p.wordId] = p; });
      for (const p of payload.progress) {
        const cur = existing[p.wordId];
        const curT = cur && cur.lastSeenDate ? new Date(cur.lastSeenDate).getTime() : 0;
        const newT = p.lastSeenDate ? new Date(p.lastSeenDate).getTime() : 0;
        if (!cur || newT > curT) await DB.put('progress', p);
      }
      const seenW = new Set((await DB.getAll('writings')).map(w => w.id));
      for (const w of (payload.writings || [])) if (!seenW.has(w.id)) await DB.put('writings', w);
    }
  },

  // --- Manual file export ---
  downloadFile() {
    return this.export().then(payload => {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vocababitur-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    });
  },

  // --- GitHub Gist ---
  _headers(token) {
    return {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
  },

  async uploadToGist(token, gistId) {
    const payload = await this.export();
    const body = JSON.stringify({
      description: 'VocabAbitur backup (private)',
      public: false,
      files: { [this.GIST_FILENAME]: { content: JSON.stringify(payload) } }
    });
    const url = gistId ? `https://api.github.com/gists/${gistId}` : 'https://api.github.com/gists';
    const res = await fetch(url, { method: gistId ? 'PATCH' : 'POST', headers: this._headers(token), body });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    const data = await res.json();
    return data.id;
  },

  async listRevisions(token, gistId) {
    const res = await fetch(`https://api.github.com/gists/${gistId}/commits`, { headers: this._headers(token) });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    return res.json(); // [{ version, committed_at, ... }]
  },

  async downloadFromGist(token, gistId, version) {
    const url = version
      ? `https://api.github.com/gists/${gistId}/${version}`
      : `https://api.github.com/gists/${gistId}`;
    const res = await fetch(url, { headers: this._headers(token) });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    const data = await res.json();
    const file = data.files && data.files[this.GIST_FILENAME];
    if (!file) throw new Error('No backup file in that gist.');
    let content = file.content;
    if (file.truncated && file.raw_url) content = await (await fetch(file.raw_url)).text();
    return JSON.parse(content);
  },

  // Fire-and-forget automatic backup at the end of a session. NEVER throws:
  // no network, no token, a rate limit or any error just records quietly.
  async maybeAutoBackup() {
    try {
      const settings = await DB.get('settings', 'user');
      if (!settings || !settings.githubToken) return;

      const last = settings.lastBackupDate ? new Date(settings.lastBackupDate).getTime() : 0;
      if (Date.now() - last < this.MIN_INTERVAL_MS) return; // debounce

      const newId = await this.uploadToGist(settings.githubToken, settings.gistId);
      await DB.updateSettings({
        gistId: newId,
        lastBackupDate: new Date().toISOString(),
        lastBackupStatus: 'ok'
      });
    } catch (e) {
      // Quiet failure — learning must never depend on the network.
      try { await DB.updateSettings({ lastBackupStatus: 'error' }); } catch (_) {}
    }
  },

  // Age -> a status the settings screen can colour.
  ageStatus(lastBackupDate) {
    if (!lastBackupDate) return { level: 'none', label: 'Never backed up' };
    const days = Math.floor((Date.now() - new Date(lastBackupDate).getTime()) / 86400000);
    const rel = days === 0 ? 'today' : (days === 1 ? 'yesterday' : `${days} days ago`);
    let level = 'ok';
    if (days >= 21) level = 'red';
    else if (days >= 7) level = 'amber';
    return { level, label: `Last backup: ${rel}` };
  }
};
