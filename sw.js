const cacheName = 'playjam-public-preview-1';
const versionedFiles = [
  './css/app.css?v=desktop-p1',
  './js/icons.js?v=d12-type-first',
  './assets/audio/bank.js?v=d12-type-first',
  './js/audio.js?v=desktop-p1',
  './js/candidates.js?v=d12-type-first',
  './js/harmony.js?v=d12-type-first',
  './js/model.js?v=desktop-p1',
  './js/diverse.js?v=desktop-p1',
  './js/themes.js?v=d12-type-first',
  './js/app.js?v=public-preview-1',
  './js/jelly.js?v=d12-type-first',
  './js/experience.js?v=d17-start-practice',
  './js/easter.js?v=desktop-p1',
  './js/save.js?v=desktop-p1',
  './js/tutorial.js?v=desktop-p1',
  './js/staff-sparkles.js?v=d13-start-snow',
  './js/language.js?v=desktop-p1',
];
const files = ['./', './index.html', ...versionedFiles, './js/install.js',
  './manifest.webmanifest', './app-icon.png', './app-icon-192.png'];
const versionedUrls = new Set(versionedFiles.map(file => new URL(file, self.location).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});

self.addEventListener('fetch', event => {
  const {request} = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (versionedUrls.has(url.href)) {
      const installed = await cache.match(request);
      if (installed) return installed;
    }
    try {
      return await fetch(request);
    } catch {
      // A different revision must never be served from a matching pathname.
      const exact = await cache.match(request);
      if (exact) return exact;
      const shell = new URL('./index.html', self.location);
      const entry = new URL('./', self.location);
      if (request.mode === 'navigate' && (url.pathname === entry.pathname || url.pathname === shell.pathname)) {
        const installedShell = await cache.match(shell.href);
        if (installedShell) return installedShell;
      }
      return Response.error();
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('mobile12-playjam-') && key !== cacheName)
      .map(key => caches.delete(key))
  )));
});
