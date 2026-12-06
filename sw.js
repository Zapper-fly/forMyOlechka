// Меняйте эту цифру каждый раз, когда хотите отправить девушке обновление!
// Например: 'love-app-v2', 'love-app-v3' и так далее.
const CACHE_NAME = 'love-app-v1';

// Список всех файлов, которые сохраняются в память iPhone
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './img/flower.jfif',
  './img/heart.png'
];

// Установка и сохранение файлов в память телефона
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Удаление старого кэша при активации новой версии
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Стратегия Cache First: сначала берем из памяти iPhone (работает даже при выключенном сервере)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then(networkResponse => {
        // Если подгрузился шрифт с Google Fonts — тоже сохраняем его в кэш
        if (event.request.url.includes('https://googleapis.com') || event.request.url.includes('https://gstatic.com')) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
        }
        return networkResponse;
      }).catch(() => {
        // Если интернета нет и файла нет в кэше — молча возвращаем пустой ответ без зависания
        return new Response('', { status: 408 });
      });
    })
  );
});

// Слушаем нажатие кнопки "Обновить"
self.addEventListener('message', event => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});
