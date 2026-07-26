const SettingsUI = {
  container: null,

  init(container) {
    this.container = container;
  },

  async render() {
    const settings = await DB.getSettings();
    const stats = await DB.getStats();
    const allProgress = await DB.getAll('progress');
    const totalWords = allProgress.length;
    const learnedWords = allProgress.filter(p => !p.isNew).length;

    this.container.innerHTML = `
      <h1 class="page-title">Settings</h1>

      <div class="settings-section">
        <div class="settings-section-title">Daily Session</div>
        <div class="settings-group">
          <div class="settings-row">
            <label>New words per day</label>
            <select id="setting-word-count">
              <option value="5" ${settings.dailyNewWordCount === 5 ? 'selected' : ''}>5 words</option>
              <option value="10" ${settings.dailyNewWordCount === 10 ? 'selected' : ''}>10 words</option>
              <option value="15" ${settings.dailyNewWordCount === 15 ? 'selected' : ''}>15 words</option>
            </select>
          </div>
          <div class="settings-row">
            <div>
              <label>Writing tasks per session</label>
              <div style="font-size:12px;color:var(--text-tertiary);margin-top:2px">Short sentence-writing at the end, for well-known words.</div>
            </div>
            <select id="setting-writing-count">
              ${[0, 1, 2, 3].map(n => `<option value="${n}" ${settings.writingTasksPerSession === n ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-section-title">Display</div>
        <div class="settings-group">
          <div class="settings-row">
            <div>
              <label>Show German hints on flashcards</label>
              <div style="font-size:12px;color:var(--text-tertiary);margin-top:2px">German→English quiz questions still appear either way.</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="setting-german" ${settings.showGermanHints ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>

      ${this._audioSectionHtml(settings)}

      <div class="settings-section">
        <div class="settings-section-title">Daily Reminder</div>
        <div class="settings-group">
          <div class="settings-row" style="flex-direction:column;align-items:flex-start;gap:12px">
            <label>Set up a daily reminder using iOS Shortcuts:</label>
            <ol style="font-size:14px;color:var(--text-secondary);line-height:1.8;padding-left:20px">
              <li>Open the <strong>Shortcuts</strong> app</li>
              <li>Go to the <strong>Automation</strong> tab</li>
              <li>Tap <strong>+</strong> → <strong>Create Personal Automation</strong></li>
              <li>Select <strong>Time of Day</strong>, set your time & <strong>Daily</strong></li>
              <li>Choose <strong>Run Immediately</strong>, tap Next</li>
              <li>Add action <strong>Open URLs</strong> → paste this app's address</li>
              <li>Tap <strong>Done</strong></li>
            </ol>
            <div style="font-size:13px;color:var(--text-tertiary)">Your phone will open the app each day at that time.</div>
          </div>
        </div>
      </div>

      ${this._backupSectionHtml(settings)}

      ${this._aiSectionHtml(settings)}

      <div class="settings-section">
        <div class="settings-section-title">Data</div>
        <div class="settings-group">
          <div class="settings-row" style="flex-direction:column;align-items:flex-start;gap:8px">
            <label>Progress</label>
            <div style="font-size:14px;color:var(--text-secondary)">
              ${learnedWords} of ${totalWords} words learned · ${stats.totalSessionsCompleted} sessions completed
            </div>
          </div>
        </div>
        <div class="mt-16">
          <button class="btn-danger" id="reset-progress-btn">Reset All Progress</button>
        </div>
      </div>

      <div style="text-align:center;padding:24px 0;color:var(--text-tertiary);font-size:13px">
        VocabAbitur · Made for Abitur 2027
      </div>
    `;

    this._bindEvents(settings);
  },

  _backupSectionHtml(settings) {
    const status = Backup.ageStatus(settings.lastBackupDate);
    const tokenSet = !!settings.githubToken;
    const errorNote = settings.lastBackupStatus === 'error'
      ? `<div style="font-size:12px;color:var(--red);margin-top:4px">Last automatic backup failed — check your token or connection.</div>` : '';
    const nudge = (status.level === 'amber' || status.level === 'red')
      ? `<div style="font-size:12px;color:var(--${status.level === 'red' ? 'red' : 'yellow'});margin-top:4px">It's been a while — back up now to be safe.</div>` : '';

    return `
      <div class="settings-section">
        <div class="settings-section-title">Backup</div>
        <div class="settings-group">
          <div class="settings-row" style="flex-direction:column;align-items:flex-start;gap:6px">
            <div style="display:flex;align-items:center;gap:8px">
              <span class="backup-dot backup-${status.level}"></span>
              <span>${status.label}</span>
            </div>
            ${errorNote}${nudge}
          </div>

          <div class="settings-row" style="flex-direction:column;align-items:stretch;gap:8px">
            <label>Automatic backup to a private GitHub Gist</label>
            <div style="font-size:12px;color:var(--text-tertiary)">
              Create a fine-grained personal access token with <b>only the “Gists” read+write</b> permission, then paste it here. It stays on this device and is used only to reach your own private gist. Backups run automatically after a session, at most once an hour.
            </div>
            <input type="password" id="setting-gh-token" class="quiz-input" placeholder="${tokenSet ? '•••••••• (saved) — paste to replace' : 'ghp_… paste token'}"
              autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
            <button class="btn-secondary" id="gh-token-save">${tokenSet ? 'Update token' : 'Save token'}</button>
          </div>

          <div class="settings-row" style="gap:8px">
            <button class="btn-secondary" id="backup-now-btn" style="flex:1">Back up now</button>
            <button class="btn-secondary" id="restore-gh-btn" style="flex:1">Restore from GitHub</button>
          </div>
          <div class="settings-row"><div id="backup-msg" style="font-size:13px;color:var(--text-secondary)"></div></div>
        </div>

        <div class="settings-section-title" style="margin-top:20px">Manual backup file</div>
        <div class="settings-group">
          <div class="settings-row" style="gap:8px">
            <button class="btn-secondary" id="export-file-btn" style="flex:1">Export file</button>
            <button class="btn-secondary" id="restore-file-btn" style="flex:1">Restore from file</button>
          </div>
          <input type="file" id="restore-file-input" accept="application/json,.json" class="hidden">
        </div>
      </div>`;
  },

  // Optional AI feedback on writing tasks (Phase 10). Off by default; costs
  // money per use. The provider dropdown is built from AI.PROVIDERS so adding
  // an API there surfaces it here automatically.
  _aiSectionHtml(settings) {
    if (typeof AI === 'undefined') return '';
    const providers = Object.values(AI.PROVIDERS);
    const current = AI.PROVIDERS[settings.aiProvider] ? settings.aiProvider : 'anthropic';
    const prov = AI.PROVIDERS[current];
    const keySet = current === 'gemini' ? !!settings.geminiApiKey : !!settings.anthropicApiKey;

    return `
      <div class="settings-section">
        <div class="settings-section-title">AI Feedback (optional)</div>
        <div class="settings-group">
          <div class="settings-row" style="flex-direction:column;align-items:flex-start;gap:6px">
            <div style="font-size:12px;color:var(--text-tertiary)">
              Get feedback on your writing sentences from an AI — is it idiomatic, does the register fit. This is the only paid feature: it makes API calls that cost money per use, so it is off by default and the app works fully without it. Your key stays on this device, is sent only to the API you choose, and is never included in a backup.
            </div>
          </div>

          <div class="settings-row">
            <label>Use AI feedback for writing tasks</label>
            <label class="toggle">
              <input type="checkbox" id="setting-ai-enabled" ${settings.aiEnabled ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </label>
          </div>

          <div class="settings-row">
            <label>Provider</label>
            <select id="setting-ai-provider">
              ${providers.map(p => `<option value="${p.id}" ${p.id === current ? 'selected' : ''}>${p.label}</option>`).join('')}
            </select>
          </div>

          <div class="settings-row" style="flex-direction:column;align-items:stretch;gap:8px">
            <label>API key</label>
            <div id="ai-key-hint" style="font-size:12px;color:var(--text-tertiary)">${prov.keyHint}</div>
            <input type="password" id="setting-ai-key" class="quiz-input"
              placeholder="${keySet ? '•••••••• (saved) — paste to replace' : prov.keyPlaceholder}"
              autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
            <div class="settings-row" style="gap:8px">
              <button class="btn-secondary" id="ai-key-save" style="flex:1">${keySet ? 'Update key' : 'Save key'}</button>
              <button class="btn-secondary" id="ai-test" style="flex:1">Test key</button>
            </div>
            <div id="ai-msg" style="font-size:13px;color:var(--text-secondary)"></div>
          </div>
        </div>
      </div>`;
  },

  // Whole section is hidden when speechSynthesis is unavailable.
  _audioSectionHtml(settings) {
    if (typeof Speech === 'undefined' || !Speech.supported()) return '';

    const voices = Speech.getEnglishVoices();
    const rate = settings.speechRate;
    const rateOpt = (v, label) => `<option value="${v}" ${rate === v ? 'selected' : ''}>${label}</option>`;

    // iOS often reports no voices — hide the select and show help instead.
    const voiceRow = voices.length ? `
      <div class="settings-row">
        <label>Voice</label>
        <select id="setting-voice">
          <option value="" ${!settings.speechVoice ? 'selected' : ''}>Device default</option>
          ${voices.map(v => `<option value="${v.voiceURI}" ${settings.speechVoice === v.voiceURI ? 'selected' : ''}>${v.name}</option>`).join('')}
        </select>
      </div>` : `
      <div class="settings-row" style="flex-direction:column;align-items:flex-start;gap:4px">
        <label>Voice</label>
        <div style="font-size:12px;color:var(--text-tertiary)">Your device chooses the voice. For a better one, install an Enhanced English voice under Settings → Accessibility → Spoken Content → Voices.</div>
      </div>`;

    return `
      <div class="settings-section">
        <div class="settings-section-title">Audio</div>
        <div class="settings-group">
          <div class="settings-row">
            <label>Read the word aloud after each answer</label>
            <label class="toggle">
              <input type="checkbox" id="setting-autospeak" ${settings.autoSpeak ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="settings-row">
            <label>Speed</label>
            <select id="setting-speed">
              ${rateOpt(0.7, 'Slow')}
              ${rateOpt(0.9, 'Normal')}
              ${rateOpt(1.05, 'Natural')}
            </select>
          </div>
          ${voiceRow}
          <div class="settings-row">
            <label>Test voice</label>
            <button class="btn-text" id="setting-test-voice">▶ Play</button>
          </div>
        </div>
      </div>`;
  },

  _bindEvents(settings) {
    document.getElementById('setting-word-count').addEventListener('change', async (e) => {
      await DB.updateSettings({ dailyNewWordCount: parseInt(e.target.value) });
    });

    document.getElementById('setting-writing-count').addEventListener('change', async (e) => {
      await DB.updateSettings({ writingTasksPerSession: parseInt(e.target.value) });
    });

    document.getElementById('setting-german').addEventListener('change', async (e) => {
      await DB.updateSettings({ showGermanHints: e.target.checked });
    });

    // Audio settings (only present when speech is supported).
    const autoSpeak = document.getElementById('setting-autospeak');
    if (autoSpeak) {
      autoSpeak.addEventListener('change', async (e) => {
        await DB.updateSettings({ autoSpeak: e.target.checked });
      });
    }
    const speed = document.getElementById('setting-speed');
    if (speed) {
      speed.addEventListener('change', async (e) => {
        const rate = parseFloat(e.target.value);
        await DB.updateSettings({ speechRate: rate });
        Speech.applySettings({ speechRate: rate });
      });
    }
    const voiceSel = document.getElementById('setting-voice');
    if (voiceSel) {
      voiceSel.addEventListener('change', async (e) => {
        const voice = e.target.value || null;
        await DB.updateSettings({ speechVoice: voice });
        Speech.applySettings({ speechVoice: voice });
      });
    }
    const testBtn = document.getElementById('setting-test-voice');
    if (testBtn) {
      testBtn.addEventListener('click', () => {
        Speech.speak('The quest for personal autonomy is central to many novels.', { rate: settings.speechRate });
      });
    }

    document.getElementById('reset-progress-btn').addEventListener('click', async () => {
      if (confirm('Reset all progress? This will mark all words as unlearned and reset your streak. This cannot be undone.')) {
        await DB.resetAllProgress();
        this.render();
      }
    });

    this._bindBackup();
    this._bindAi();
  },

  _bindAi() {
    if (typeof AI === 'undefined') return;
    const msg = document.getElementById('ai-msg');
    const setMsg = (t, c) => { if (msg) { msg.textContent = t; msg.style.color = c || 'var(--text-secondary)'; } };

    const enabled = document.getElementById('setting-ai-enabled');
    if (enabled) enabled.addEventListener('change', async (e) => {
      await AI.applySettings(await DB.updateSettings({ aiEnabled: e.target.checked }));
    });

    const providerSel = document.getElementById('setting-ai-provider');
    const keyInput = document.getElementById('setting-ai-key');
    const keyHint = document.getElementById('ai-key-hint');
    const saveBtn = document.getElementById('ai-key-save');

    const currentProvider = () => (providerSel ? providerSel.value : 'anthropic');

    if (providerSel) providerSel.addEventListener('change', async (e) => {
      const id = e.target.value;
      const prov = AI.PROVIDERS[id];
      const settings = await DB.updateSettings({ aiProvider: id });
      AI.applySettings(settings);
      // Refresh the key field to reflect the newly selected provider.
      const keySet = id === 'gemini' ? !!settings.geminiApiKey : !!settings.anthropicApiKey;
      if (keyHint) keyHint.textContent = prov.keyHint;
      if (keyInput) { keyInput.value = ''; keyInput.placeholder = keySet ? '•••••••• (saved) — paste to replace' : prov.keyPlaceholder; }
      if (saveBtn) saveBtn.textContent = keySet ? 'Update key' : 'Save key';
      setMsg('');
    });

    if (saveBtn) saveBtn.addEventListener('click', async () => {
      const key = keyInput ? keyInput.value.trim() : '';
      if (!key) { setMsg('Enter a key first.', 'var(--red)'); return; }
      const field = currentProvider() === 'gemini' ? 'geminiApiKey' : 'anthropicApiKey';
      AI.applySettings(await DB.updateSettings({ [field]: key }));
      if (keyInput) keyInput.value = '';
      if (saveBtn) saveBtn.textContent = 'Update key';
      setMsg('Key saved on this device.', 'var(--green)');
    });

    const testBtn = document.getElementById('ai-test');
    if (testBtn) testBtn.addEventListener('click', async () => {
      const id = currentProvider();
      // Prefer a freshly typed key, else the stored one.
      const typed = keyInput ? keyInput.value.trim() : '';
      const settings = await DB.getSettings();
      const key = typed || (id === 'gemini' ? settings.geminiApiKey : settings.anthropicApiKey);
      if (!key) { setMsg('Save or paste a key first.', 'var(--red)'); return; }
      setMsg('Testing…');
      const res = await AI.test(id, key, settings.aiModel);
      if (res.ok) setMsg('Key works ✓', 'var(--green)');
      else setMsg('Test failed: ' + res.error, 'var(--red)');
    });
  },

  _bindBackup() {
    const msg = document.getElementById('backup-msg');
    const setMsg = (text, color) => { if (msg) { msg.textContent = text; msg.style.color = color || 'var(--text-secondary)'; } };

    document.getElementById('gh-token-save').addEventListener('click', async () => {
      const input = document.getElementById('setting-gh-token');
      const token = input.value.trim();
      if (!token) { setMsg('Enter a token first.', 'var(--red)'); return; }
      await DB.updateSettings({ githubToken: token });
      input.value = '';
      setMsg('Token saved. Backups will run automatically after sessions.', 'var(--green)');
    });

    document.getElementById('backup-now-btn').addEventListener('click', async () => {
      const settings = await DB.getSettings();
      if (!settings.githubToken) { setMsg('Save a GitHub token first, or use the manual file export below.', 'var(--red)'); return; }
      setMsg('Backing up…');
      try {
        const id = await Backup.uploadToGist(settings.githubToken, settings.gistId);
        await DB.updateSettings({ gistId: id, lastBackupDate: new Date().toISOString(), lastBackupStatus: 'ok' });
        setMsg('Backed up ✓', 'var(--green)');
        setTimeout(() => this.render(), 900);
      } catch (e) {
        await DB.updateSettings({ lastBackupStatus: 'error' });
        setMsg('Backup failed: ' + e.message, 'var(--red)');
      }
    });

    document.getElementById('restore-gh-btn').addEventListener('click', async () => {
      const settings = await DB.getSettings();
      if (!settings.githubToken || !settings.gistId) { setMsg('Nothing to restore yet — no gist backup found.', 'var(--red)'); return; }
      setMsg('Loading revisions…');
      try {
        const revisions = await Backup.listRevisions(settings.githubToken, settings.gistId);
        this._showRestoreGithub(settings, revisions);
        setMsg('');
      } catch (e) {
        setMsg('Could not load backups: ' + e.message, 'var(--red)');
      }
    });

    document.getElementById('export-file-btn').addEventListener('click', () => Backup.downloadFile());

    const fileInput = document.getElementById('restore-file-input');
    document.getElementById('restore-file-btn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        let payload;
        try { payload = JSON.parse(reader.result); } catch (e) { setMsg('That file is not valid JSON.', 'var(--red)'); return; }
        const err = Backup.validate(payload);
        if (err) { setMsg(err, 'var(--red)'); return; }
        this._confirmRestore(payload, 'this file');
      };
      reader.readAsText(file);
      fileInput.value = '';
    });
  },

  _showRestoreGithub(settings, revisions) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'restore-modal';
    overlay.innerHTML = `
      <div class="modal-sheet">
        <div class="modal-handle"></div>
        <div class="section-title">Restore from GitHub</div>
        <div style="font-size:13px;color:var(--text-secondary);margin-bottom:12px">Choose a backup to restore. This replaces your current progress on this device.</div>
        <div class="revision-list">
          ${revisions.slice(0, 20).map(r => `
            <button class="revision-item" data-version="${r.version}">
              ${new Date(r.committed_at).toLocaleString()}
            </button>`).join('')}
        </div>
        <button class="btn-text" id="restore-cancel" style="width:100%;margin-top:8px">Cancel</button>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('active')));
    const close = () => { overlay.classList.remove('active'); setTimeout(() => overlay.remove(), 350); };
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    document.getElementById('restore-cancel').addEventListener('click', close);
    overlay.querySelectorAll('.revision-item').forEach(btn => {
      btn.addEventListener('click', async () => {
        close();
        try {
          const payload = await Backup.downloadFromGist(settings.githubToken, settings.gistId, btn.dataset.version);
          this._confirmRestore(payload, 'this GitHub backup');
        } catch (e) {
          document.getElementById('backup-msg').textContent = 'Could not download: ' + e.message;
        }
      });
    });
  },

  _confirmRestore(payload, sourceLabel) {
    const s = Backup.summarize(payload);
    const when = s.exportedAt ? new Date(s.exportedAt).toLocaleString() : 'unknown date';
    const ok = confirm(
      `Restore from ${sourceLabel}?\n\n` +
      `Backup date: ${when}\n` +
      `Words learned: ${s.wordsLearned}\n` +
      `Streak: ${s.streak} days\n` +
      `Saved sentences: ${s.writings}\n\n` +
      `This will REPLACE the progress currently on this device.`);
    if (!ok) return;
    Backup.import(payload, 'replace')
      .then(() => { alert('Restore complete.'); location.reload(); })
      .catch(e => { document.getElementById('backup-msg').textContent = 'Restore failed: ' + e.message; });
  }
};
