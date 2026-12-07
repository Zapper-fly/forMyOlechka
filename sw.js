const CACHE_NAME = 'love-app-v15';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './pages/chat.html',
  './pages/flower.html',
  './pages/snake.html',
  './img/flower.jfif',
  './img/heart.png'
];

// Скачиваем новую версию в фоновый кэш, но НЕ применяем её без нажатия кнопки
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Удаляем старый кэш только ПОСЛЕ того, как пользователь нажал «Обновить»
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
});

self.addEventListener('fetch', event => {
  if (event.request.url.includes('firebasedatabase.app')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then(networkResponse => {
        if (event.request.url.includes('https://googleapis.com') || event.request.url.includes('https://gstatic.com')) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
        }
        return networkResponse;
      }).catch(() => {
        return new Response('', { status: 408 });
      });
    })
  );
});

// Активируем новую версию строго по сигналу от кнопки «Обновить»
self.addEventListener('message', event => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});
