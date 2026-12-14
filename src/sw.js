/* Service worker Vocabulary Reflex
 * New builds receive a unique cache version from build.js.
 * A waiting version never replaces the active version until the user sends SKIP_WAITING. */
const VERSION = 'vocabulary-__BUILD__';
const ASSETS = /*__ASSETS__*/ [
  './', 'index.html', 'style.css', 'data.js', 'sched.js', 'store.js', 'app.js', 'manifest.json',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'
];

async function cleanRes(res) {
  if (!res || !res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

function assetUrl(asset) {
  return new URL(asset, self.registration.scope).href;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    try {
      await Promise.all(ASSETS.map(async (asset) => {
        const url = assetUrl(asset);
        const response = await fetch(new Request(url, { cache: 'reload' }));
        if (!response.ok) throw new Error('Không tải được ' + asset);
        await cache.put(url, await cleanRes(response));
      }));
    } catch (error) {
      await caches.delete(VERSION);
      throw error;
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith('vocabulary-') && key !== VERSION)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(VERSION);
  try {
    const cached = await cache.match(request);
    const network = fetch(request, { cache: 'no-store' });
    const response = cached
      ? await Promise.race([network, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 4000))])
      : await network;
    if (response && response.ok) cache.put(request, await cleanRes(response.clone()));
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

async function staleWhileRevalidate(request, cacheKey) {
  const cache = await caches.open(VERSION);
  const key = cacheKey || request;
  const cached = await cache.match(key);
  const network = fetch(request)
    .then(async (response) => {
      if (response && response.ok) await cache.put(key, await cleanRes(response.clone()));
      return response;
    })
    .catch(() => null);
  if (cached) return cleanRes(cached);
  const response = await network;
  return response ? cleanRes(response) : Response.error();
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/lessons/')) {
    event.respondWith(networkFirst(request));
  } else if (request.mode === 'navigate') {
    const indexUrl = new URL('index.html', self.registration.scope).href;
    event.respondWith(staleWhileRevalidate(request, indexUrl));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
