const CATEGORIES = {
  eloquent: { name: 'Sophisticated Alternatives', color: 'var(--cat-eloquent)' },
  argumentation: { name: 'Argumentation & Rhetoric', color: 'var(--cat-argumentation)' },
  academic: { name: 'Academic & Analytical', color: 'var(--cat-academic)' },
  descriptive: { name: 'Descriptive & Expressive', color: 'var(--cat-descriptive)' },
  idiomatic: { name: 'Idiomatic & Figurative', color: 'var(--cat-idiomatic)' },
  abstract: { name: 'Abstract & Conceptual', color: 'var(--cat-abstract)' },
  conversational: { name: 'Conversational Elevators', color: 'var(--cat-conversational)' },
  politics: { name: 'Politics & Government', color: 'var(--cat-politics)' },
  society: { name: 'Society & Identity', color: 'var(--cat-society)' },
  global: { name: 'Global Issues', color: 'var(--cat-global)' },
  literature: { name: 'Literature & Culture', color: 'var(--cat-literature)' },
  phrasing: { name: 'Essay Craft & Phrasing', color: 'var(--cat-phrasing)' }
};

const Components = {
  categoryBadge(categoryKey) {
    const cat = CATEGORIES[categoryKey] || { name: categoryKey, color: 'var(--text-tertiary)' };
    return `<span class="category-badge" style="background: ${cat.color}15; color: ${cat.color}">${cat.name}</span>`;
  },

  progressRing(percentage, size = 60, strokeWidth = 5, color = 'var(--accent)') {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return `
      <div class="progress-ring" style="width:${size}px;height:${size}px">
        <svg width="${size}" height="${size}">
          <circle class="progress-ring-bg" cx="${size/2}" cy="${size/2}" r="${radius}" stroke-width="${strokeWidth}"/>
          <circle class="progress-ring-fill" cx="${size/2}" cy="${size/2}" r="${radius}" stroke-width="${strokeWidth}"
            stroke="${color}" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
        </svg>
        <span class="progress-ring-text">${Math.round(percentage)}%</span>
      </div>
    `;
  },

  streakDisplay(count) {
    return `
      <div class="streak-display">
        <span class="streak-flame">${count > 0 ? '🔥' : '💤'}</span>
        <span>${count} day${count !== 1 ? 's' : ''}</span>
      </div>
    `;
  },

  wordRow(word, progress) {
    const isLearned = progress && !progress.isNew;
    const isFav = progress && progress.isFavorite;
    const seen = progress && progress.sightings > 0;
    return `
      <div class="word-row" data-word-id="${word.id}">
        <span class="status-dot ${isLearned ? 'learned' : ''}"></span>
        <div class="word-row-content">
          <div class="word-row-term">${word.term}${seen ? ' <span class="sighting-badge" title="Seen in the wild">👁</span>' : ''}</div>
          <div class="word-row-def">${word.definition}</div>
        </div>
        <button class="favorite-btn ${isFav ? 'active' : ''}" data-word-id="${word.id}">★</button>
      </div>
    `;
  },

  modal(contentHtml) {
    return `
      <div class="modal-overlay" id="word-modal">
        <div class="modal-sheet">
          <div class="modal-handle"></div>
          ${contentHtml}
        </div>
      </div>
    `;
  },

  wordDetail(word, progress, showGerman) {
    const accuracy = progress.totalReviews > 0
      ? Math.round((progress.correctReviews / progress.totalReviews) * 100) + '%'
      : 'No reviews yet';

    const nextReview = progress.isNew
      ? 'Not started'
      : new Date(progress.nextReviewDate).toLocaleDateString();

    return `
      <div style="text-align:center;margin-bottom:20px">
        ${this.categoryBadge(word.categoryKey)}
      </div>
      <div class="word-term-row" style="justify-content:center;margin-bottom:4px">
        <div class="word-term">${word.term}</div>
        ${(typeof Speech !== 'undefined' && Speech.supported()) ? Speech.button(word.term) : ''}
      </div>
      <div style="text-align:center;color:var(--text-secondary);font-style:italic;margin-bottom:20px">${word.partOfSpeech}</div>

      <div style="margin-bottom:16px">
        <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">DEFINITION</div>
        <div style="font-size:16px;line-height:1.5">${word.definition}</div>
      </div>

      ${word.exampleSentence ? `
        <div style="margin-bottom:16px">
          <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">EXAMPLE</div>
          <div style="font-size:15px;line-height:1.5;color:var(--text-secondary);font-style:italic;padding:12px;background:var(--bg-secondary);border-radius:var(--radius-sm)">
            ${word.exampleSentence.replace(new RegExp(`\\b${word.term}\\b`, 'gi'), `<strong style="color:var(--accent);font-style:normal">$&</strong>`)}
          </div>
        </div>
      ` : ''}

      ${word.synonyms && word.synonyms.length ? `
        <div style="margin-bottom:16px">
          <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">SYNONYMS</div>
          <div style="font-size:15px;color:var(--text-primary)">${word.synonyms.join(', ')}</div>
        </div>
      ` : ''}

      ${word.collocations && word.collocations.length ? `
        <div style="margin-bottom:16px">
          <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">COMMON PATTERNS</div>
          <div style="font-size:15px;color:var(--text-primary)">${word.collocations.join(' · ')}</div>
        </div>
      ` : ''}

      ${word.wordForms && Object.keys(word.wordForms).length ? `
        <div style="margin-bottom:16px">
          <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">WORD FORMS</div>
          <div style="font-size:15px;color:var(--text-primary)">${Object.entries(word.wordForms).map(([k, v]) => `${v} <span style="color:var(--text-tertiary);font-size:13px">(${k})</span>`).join(' · ')}</div>
        </div>
      ` : ''}

      ${showGerman && word.germanHint ? `
        <div style="margin-bottom:16px;padding-top:12px;border-top:0.5px solid var(--border)">
          <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:6px">DEUTSCH</div>
          <div style="font-size:15px;color:var(--text-tertiary)">${word.germanHint}</div>
        </div>
      ` : ''}

      <div style="display:flex;gap:16px;margin-top:20px;padding-top:16px;border-top:0.5px solid var(--border)">
        <div style="flex:1;text-align:center">
          <div style="font-size:13px;color:var(--text-secondary)">Accuracy</div>
          <div style="font-size:16px;font-weight:600;margin-top:2px">${accuracy}</div>
        </div>
        <div style="flex:1;text-align:center">
          <div style="font-size:13px;color:var(--text-secondary)">Next Review</div>
          <div style="font-size:16px;font-weight:600;margin-top:2px">${nextReview}</div>
        </div>
      </div>

      <div class="sighting-block">
        <button class="btn-secondary sighting-btn" id="sighting-btn">👁 I saw this in the wild${progress.sightings ? ` · ${progress.sightings}` : ''}</button>
        <div class="sighting-form hidden" id="sighting-form">
          <input type="text" id="sighting-where" class="quiz-input" placeholder="Where? (optional) — e.g. Guardian article"
            autocapitalize="sentences" autocomplete="off">
          <button class="btn-primary" id="sighting-save">Save sighting</button>
        </div>
      </div>
    `;
  }
};
