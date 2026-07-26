const CACHE_NAME = 'vocababitur-v12';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/db.js',
  './js/sm2.js',
  './js/stages.js',
  './js/speech.js',
  './js/answerCheck.js',
  './js/writeCheck.js',
  './js/quiz.js',
  './js/formats.js',
  './js/backup.js',
  './js/ai.js',
  './js/session.js',
  './js/ui/components.js',
  './js/ui/flashcard.js',
  './js/ui/quizQuestion.js',
  './js/ui/onboarding.js',
  './js/ui/today.js',
  './js/ui/library.js',
  './js/ui/radar.js',
  './js/ui/progress.js',
  './js/ui/settings.js',
  './js/data/vocabulary.js',
  './js/data/topics.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Never cache or intercept network APIs — always go straight to the network.
  // GitHub (backup, Phase 8) and the AI providers (Phase 10).
  const url = event.request.url;
  if (url.indexOf('api.github.com') !== -1 ||
      url.indexOf('api.anthropic.com') !== -1 ||
      url.indexOf('generativelanguage.googleapis.com') !== -1) return;
  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request))
  );
});
