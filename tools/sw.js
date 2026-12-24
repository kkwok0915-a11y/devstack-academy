// The service worker: keeps a copy of the site, so that lessons also open without a connection.
// tools/offline-plugin.js fills in the two values below when the site is built.
const VERSION = '__VERSION__';
const FILES = '__FILES__';

const CACHE = `devstack-${VERSION}`;
const PATIENCE = 4000; // milliseconds to wait for a slow network before the copy is used

self.addEventListener('install', (event) => {
  const requests = FILES.map((file) => new Request(file, { cache: 'no-cache' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

// This runs when no page of an older version is open any more, so its copy can go.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((name) => name.startsWith('devstack-') && name !== CACHE).map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function fromNetwork(request, key = request) {
  const response = await fetch(request);
  if (response.ok && response.type === 'basic') {
    const cache = await caches.open(CACHE);
    await cache.put(key, response.clone());
  }
  return response;
}

// The page itself: the newest version if there is a connection, and the copy if not.
async function openPage(request) {
  const copy = () => caches.match('/');
  const slow = new Promise((resolve) => setTimeout(() => resolve(copy()), PATIENCE));
  const fresh = fromNetwork(request, '/').catch(copy);
  return (await Promise.race([fresh, slow])) ?? fresh.then((response) => response ?? Response.error());
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    if (pathname === '/') event.respondWith(openPage(request));
  } else if (pathname.startsWith('/assets/') || FILES.includes(pathname)) {
    // These files never change under the same name.
    event.respondWith(caches.match(request).then((copy) => copy ?? fromNetwork(request)));
  }
});
