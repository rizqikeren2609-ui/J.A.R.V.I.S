// Cache per direktori. Jangan menyimpan panggilan AI, rekaman, atau respons API.
const root = new URL(self.registration.scope);
const prefix = 'jarvis-shell-' + encodeURIComponent(root.pathname) + '-';
const cacheName = prefix + '3.3.0';
const modular = false;
const files = ['index.html', 'manifest.webmanifest', 'jarvis-192.png', 'jarvis-512.png'];
if (modular)
  files.push(
    'pintasan.js',
    'style.css',
    'licenses.txt',
    ...[
      'main',
      'voice',
      'clap-meter',
      'board',
      'webdesk',
      'web-route',
      'gesture',
      'hand-engine',
      'hand-visual',
      'coach',
      'motion',
      'globe',
      'logic',
      'tools',
      'chat',
      'companion',
      'core',
      'commands',
      'install',
      'conversation',
      'chat-memory',
      'chat-panels',
      'extra',
      'numbers',
      'catalog',
      'timeline',
      'feed'
    ].map((name) => 'app/' + name + '.js'),
    ...[
      'd3.js',
      'hls.js',
      'world.json',
      'logo.svg',
      'map.svg',
      'space.woff2',
      'orbit.woff2',
      'plex.woff2'
    ].map((name) => 'assets/' + name)
  );
const urls = files.map((file) => new URL(file, root).href);
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(urls.map((url) => new Request(url, { cache: 'reload' })));
      await self.skipWaiting();
    })()
  )
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
      await self.clients.claim();
    })()
  )
);
self.addEventListener('fetch', (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== root.origin || !url.pathname.startsWith(root.pathname))
    return;
  const page = url.pathname === root.pathname || url.pathname === root.pathname + 'index.html';
  if (!page && !urls.includes(url.href)) return;
  const key = page ? urls[0] : url.href;
  event.respondWith(
    (async () => {
      let response;
      try {
        response = await fetch(request);
      } catch {}
      if (response?.ok && !response.redirected) {
        if (!url.search)
          try {
            const cache = await caches.open(cacheName);
            await cache.put(key, response.clone());
          } catch {}
        return response;
      }
      if (response && response.status < 500) return response;
      const cache = await caches.open(cacheName);
      return (await cache.match(key)) || response || Response.error();
    })()
  );
});
