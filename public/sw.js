// Offline shell for the travel planner.
// Bump CACHE_VERSION whenever the shell changes so old caches are dropped.
const CACHE_NAME = 'travel-h5-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './favicon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/** Replace a cached entry with a fresh copy without blocking the response. */
function revalidate(request) {
  return fetch(request)
    .then((response) => {
      if (response && response.ok && response.type === 'basic') {
        return caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()));
      }
      return undefined;
    })
    .catch(() => undefined);
}

async function respond(event) {
  const { request } = event;

  // Navigations go to the network first: a cache-first shell keeps serving the
  // old bundle after every deploy, which looks exactly like a broken app.
  if (request.mode === 'navigate') {
    try {
      const fresh = await fetch(request);
      const cache = await caches.open(CACHE_NAME);
      cache.put('./index.html', fresh.clone());
      return fresh;
    } catch (error) {
      const cached = await caches.match('./index.html');
      return cached || Response.error();
    }
  }

  const cached = await caches.match(request);
  if (cached) {
    event.waitUntil(revalidate(request));
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === 'basic') {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(respond(event));
});
