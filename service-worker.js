const CACHE_NAME = 'tira-afloja-v3';
const ASSETS = [
    './',
    './index.html',
    './css/styles.css',
    './js/protection.js',
    './js/questions.js',
    './js/audio.js',
    './js/touch.js',
    './js/ui.js',
    './js/game.js',
    './js/app.js',
    './manifest.json',
    'https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800;900&family=Space+Mono:wght@700&display=swap'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ASSETS);
        })
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(keys
                .filter(key => key !== CACHE_NAME)
                .map(key => caches.delete(key))
            );
        })
    );
});
