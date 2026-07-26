const OnboardingUI = {
  container: null,
  selectedCount: 10,

  init(container) {
    this.container = container;
  },

  render(onComplete) {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="onboarding-title">VocabAbitur</div>
      <div class="onboarding-subtitle">
        Build an eloquent English vocabulary, one day at a time.
      </div>

      <div class="onboarding-options">
        <div>
          <div class="onboarding-label">How many new words per day?</div>
          <div class="word-count-picker">
            <button class="word-count-option ${this.selectedCount === 5 ? 'selected' : ''}" data-count="5">
              5
              <div class="wc-label">~5 min</div>
            </button>
            <button class="word-count-option ${this.selectedCount === 10 ? 'selected' : ''}" data-count="10">
              10
              <div class="wc-label">~10 min</div>
            </button>
            <button class="word-count-option ${this.selectedCount === 15 ? 'selected' : ''}" data-count="15">
              15
              <div class="wc-label">~15 min</div>
            </button>
          </div>
        </div>
      </div>

      <button class="btn-primary" id="onboarding-start" style="max-width:320px">
        Let's begin
      </button>
    `;

    this.container.querySelectorAll('.word-count-option').forEach(btn => {
      btn.addEventListener('click', () => {
        this.container.querySelectorAll('.word-count-option').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.selectedCount = parseInt(btn.dataset.count);
      });
    });

    document.getElementById('onboarding-start').addEventListener('click', async () => {
      await DB.updateSettings({
        dailyNewWordCount: this.selectedCount,
        hasCompletedOnboarding: true
      });
      this.container.classList.add('hidden');
      onComplete();
    });
  }
};
