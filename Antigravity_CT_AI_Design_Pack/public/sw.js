const CACHE_PREFIX = 'ct-quest-offline-';
const ACTIVE_CACHE = 'ct-quest-offline-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== ACTIVE_CACHE)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

async function precacheFromManifest() {
  const manifestUrl = new URL('./offline-manifest.json', self.location.href).href;
  const manifestRes = await fetch(manifestUrl, { cache: 'no-store' });
  if (!manifestRes.ok) {
    throw new Error('Could not read offline-manifest.json');
  }
  const manifest = await manifestRes.json();
  const urls = Array.isArray(manifest.assets) ? manifest.assets : ['./', './index.html'];
  const cache = await caches.open(ACTIVE_CACHE);
  let cachedCount = 0;
  for (const rel of urls) {
    try {
      const absUrl = new URL(rel, self.location.href).href;
      const res = await fetch(absUrl, { cache: 'reload' });
      if (res.ok) {
        await cache.put(absUrl, res.clone());
        cachedCount += 1;
      }
    } catch {
      // Skip optional missing file cleanly
    }
  }
  return { cachedCount, buildId: manifest.buildId || 'local' };
}

self.addEventListener('message', (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];

  if (data.type === 'PREPARE_OFFLINE') {
    event.waitUntil(
      precacheFromManifest()
        .then((res) => {
          if (port) port.postMessage({ ok: true, ...res });
        })
        .catch((err) => {
          if (port) port.postMessage({ ok: false, error: String(err && err.message ? err.message : err) });
        }),
    );
  } else if (data.type === 'CLEAR_OFFLINE_CACHE') {
    event.waitUntil(
      caches
        .keys()
        .then((keys) =>
          Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX)).map((k) => caches.delete(k))),
        )
        .then(() => {
          if (port) port.postMessage({ ok: true });
        }),
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Strictly same-origin only — never cache or proxy external hosts
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(ACTIVE_CACHE);
      const cached =
        (await cache.match(req, { ignoreSearch: true, ignoreVary: true })) ||
        (await cache.match(url.href, { ignoreSearch: true, ignoreVary: true }));
      if (cached) return cached;

      try {
        const net = await fetch(req);
        if (net.ok) {
          cache.put(url.href, net.clone());
        }
        return net;
      } catch {
        if (req.mode === 'navigate') {
          const indexUrl = new URL('./index.html', self.location.href).href;
          const rootUrl = new URL('./', self.location.href).href;
          const fallback =
            (await cache.match(indexUrl, { ignoreSearch: true, ignoreVary: true })) ||
            (await cache.match(rootUrl, { ignoreSearch: true, ignoreVary: true }));
          if (fallback) return fallback;
        }
        return new Response('Offline resource not cached yet.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
    })(),
  );
});
