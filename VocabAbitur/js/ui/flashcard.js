const FlashcardUI = {
  render(container, words, currentIndex, settings) {
    const word = words[currentIndex];
    const dots = words.map((_, i) => {
      const cls = i === currentIndex ? 'active' : (i < currentIndex ? 'seen' : '');
      return `<div class="flashcard-dot ${cls}"></div>`;
    }).join('');

    const canSpeak = typeof Speech !== 'undefined' && Speech.supported();
    const termSpeaker = canSpeak ? Speech.button(word.term) : '';
    const exampleSpeaker = (canSpeak && word.exampleSentence)
      ? Speech.button(word.exampleSentence, { rate: 0.8 }) : '';

    container.innerHTML = `
      <div class="session-phase-label">New Words (${currentIndex + 1} of ${words.length})</div>
      <div class="flashcard-container">
        <div class="flashcard" id="active-flashcard">
          <div class="flashcard-face flashcard-front">
            ${Components.categoryBadge(word.categoryKey)}
            <div class="word-term-row">
              <div class="word-term">${word.term}</div>
              ${termSpeaker}
            </div>
            <div class="part-of-speech">${word.partOfSpeech}</div>
          </div>
          <div class="flashcard-face flashcard-back">
            ${Components.categoryBadge(word.categoryKey)}
            <div class="word-term-sm" style="margin-top:8px">${word.term}</div>
            <div class="definition">${word.definition}</div>
            ${word.exampleSentence ? `
              <div class="example">
                <span>${word.exampleSentence.replace(
                  new RegExp(`\\b${word.term}\\b`, 'gi'),
                  '<strong>$&</strong>'
                )}</span>
                ${exampleSpeaker}
              </div>
            ` : ''}
            ${word.synonyms && word.synonyms.length ? `
              <div class="synonyms">Synonyms: <span>${word.synonyms.join(', ')}</span></div>
            ` : ''}
            ${settings.showGermanHints && word.germanHint ? `
              <div class="german-hint">🇩🇪 ${word.germanHint}</div>
            ` : ''}
          </div>
        </div>
      </div>
      <div class="flashcard-tap-hint" id="tap-hint">Tap card to flip</div>
      <div class="flashcard-progress">${dots}</div>
      <div class="flashcard-nav">
        <button class="btn-next" id="flashcard-next-btn">
          ${currentIndex < words.length - 1 ? 'Next Word' : 'Start Quiz'}
        </button>
      </div>
    `;

    const card = document.getElementById('active-flashcard');
    const hint = document.getElementById('tap-hint');

    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
      hint.textContent = card.classList.contains('flipped') ? 'Tap to see front' : 'Tap card to flip';
    });

    if (canSpeak) Speech.bind(container);
  }
};
