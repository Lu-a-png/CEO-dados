// Service worker da PWA CEO Style Barber.
//
// Estratégia: rede primeiro para sempre pegar a versão nova quando
// houver internet; cache como reserva para abrir a casca do app
// offline depois do primeiro acesso. Só guarda arquivos do próprio
// endereço da PWA. Chamadas ao Supabase e outros domínios passam
// direto, sem cache, para não guardar dado de conta no service worker.
const CACHE_NAME = 'ceo-style-barber-pwa-v0.3.9';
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
