// Service worker da PWA CEO Style Barber.
//
// Estratégia: rede primeiro para sempre pegar a versão nova quando
// houver internet; cache como reserva para abrir a casca do app
// offline depois do primeiro acesso. Só guarda arquivos do próprio
// endereço da PWA. Chamadas ao Supabase e outros domínios passam
// direto, sem cache, para não guardar dado de conta no service worker.
const CACHE_NAME = 'ceo-style-barber-pwa-v0.4.6';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './flutter_bootstrap.js',
  './main.dart.js',
  './assets/assets/icone-app-1024.png',
  './assets/assets/logo-ceo-style-barber.jpg',
  './assets/assets/logo-faixa.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('ceo-style-barber-pwa-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL('./', self.location.href).pathname)) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
        }
        throw new Error('Sem conexão e sem cópia local deste arquivo.');
      })
  );
});

// Push da PWA (preparado; só recebe quando o app Web do Firebase +
// VAPID estiverem configurados — ver docs/PUSH-FIREBASE.md).
// Este é o MESMO service worker do cache offline de propósito:
// dois SWs no mesmo escopo se substituiriam. O Flutter registra
// este arquivo como serviceWorkerScriptPath do FCM web.
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {
    payload = {};
  }
  const notification = payload.notification || {};
  const data = payload.data || {};
  const title = notification.title || 'CEO Style Barber';
  const body = notification.body || '';
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: './assets/assets/icone-app-1024.png',
      data,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = new URL('./', self.location.href);
  if (data.type) target.searchParams.set('push_type', data.type);
  if (data.id) target.searchParams.set('push_id', data.id);
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if ('focus' in client) {
            client.navigate(target.href).catch(() => undefined);
            return client.focus();
          }
        }
        return self.clients.openWindow(target.href);
      })
  );
});
