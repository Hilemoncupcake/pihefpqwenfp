const App = {
  async init() {
    await DB.init();
    await DB.importVocabulary();

    const settings = await DB.getSettings();
    if (typeof Speech !== 'undefined') Speech.init(settings);
    if (typeof AI !== 'undefined') AI.init(settings);

    TodayUI.init(document.getElementById('today-screen'));
    LibraryUI.init(document.getElementById('library-screen'));
    RadarUI.init(document.getElementById('radar-screen'));
    ProgressUI.init(document.getElementById('progress-screen'));
    SettingsUI.init(document.getElementById('settings-screen'));

    if (!settings.hasCompletedOnboarding) {
      OnboardingUI.init(document.getElementById('onboarding-screen'));
      OnboardingUI.render(() => this._showMainApp());
    } else {
      this._showMainApp();
    }

    this._setupTabBar();
  },

  _showMainApp() {
    document.getElementById('onboarding-screen').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
    TodayUI.render();
  },

  _setupTabBar() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;

        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        document.querySelectorAll('#screen-container .screen').forEach(s => s.classList.add('hidden'));
        document.getElementById(`${target}-screen`).classList.remove('hidden');

        switch (target) {
          case 'today': TodayUI.render(); break;
          case 'library': LibraryUI.render(); break;
          case 'radar': RadarUI.render(); break;
          case 'progress': ProgressUI.render(); break;
          case 'settings': SettingsUI.render(); break;
        }
      });
    });
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
