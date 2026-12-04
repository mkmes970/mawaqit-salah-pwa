'use strict';

// These release-specific values are inserted by scripts/pwa/build.py.
const CACHE_PREFIX = 'mwaqit-offline-';
const CACHE_NAME = 'mwaqit-offline-cba6f8a6e7ef89d0';
const PRECACHE_URLS = ["assets/AssetManifest.bin","assets/AssetManifest.bin.json","assets/AssetManifest.json","assets/FontManifest.json","assets/NOTICES","assets/assets/data/abu-hurayra-50-hadiths.json","assets/assets/data/adhan-explanations.json","assets/assets/data/adhan-hadiths.json","assets/assets/data/al-abbasi-prayer-times.json","assets/assets/data/alam-prayer-times.json","assets/assets/data/baggara-prayer-times.json","assets/assets/data/daily-hadiths-from-images.json","assets/assets/data/dashboard-hadiths.json","assets/assets/data/dhirban-prayer-times.json","assets/assets/data/dhuwaib-prayer-times.json","assets/assets/data/dua-ticker.json","assets/assets/data/evening-adhkar.txt","assets/assets/data/hawd6-prayer-times.json","assets/assets/data/hawija-prayer-times.json","assets/assets/data/morning-adhkar.txt","assets/assets/data/numaysa-prayer-times.json","assets/assets/data/pdf-hadiths-100.json","assets/assets/data/pdf-hadiths-600.json","assets/assets/data/post-prayer-adhkar.json","assets/assets/data/prayer-times-template.json","assets/assets/data/ramadan-hadiths.json","assets/assets/data/shajara-prayer-times.json","assets/assets/data/sharqat-prayer-times.json","assets/assets/data/tal-al-dhahab-prayer-times.json","assets/assets/data/tal-ali-prayer-times.json","assets/assets/data/tikrit-prayer-times.json","assets/assets/data/zab-prayer-times.json","assets/assets/fonts/Amiri-Bold.ttf","assets/assets/fonts/Amiri-Regular.ttf","assets/assets/fonts/NotoNaskhArabic-Bold.ttf","assets/assets/fonts/UthmanicHafs.otf","assets/assets/images/no-phone.png","assets/assets/themes/asr-01.webp","assets/assets/themes/asr-02.webp","assets/assets/themes/asr-03.webp","assets/assets/themes/asr-04.webp","assets/assets/themes/asr-05.webp","assets/assets/themes/dhuhr-01.webp","assets/assets/themes/dhuhr-02.webp","assets/assets/themes/dhuhr-03.webp","assets/assets/themes/dhuhr-04.webp","assets/assets/themes/dhuhr-05.webp","assets/assets/themes/fajr-01.webp","assets/assets/themes/fajr-02.webp","assets/assets/themes/fajr-03.webp","assets/assets/themes/fajr-04.webp","assets/assets/themes/fajr-05.webp","assets/assets/themes/isha-01.webp","assets/assets/themes/isha-02.webp","assets/assets/themes/isha-03.webp","assets/assets/themes/isha-04.webp","assets/assets/themes/isha-05.webp","assets/assets/themes/maghrib-01.webp","assets/assets/themes/maghrib-02.webp","assets/assets/themes/maghrib-03.webp","assets/assets/themes/maghrib-04.webp","assets/assets/themes/maghrib-05.webp","assets/assets/themes/sunrise-01.webp","assets/assets/themes/sunrise-02.webp","assets/assets/themes/sunrise-03.webp","assets/assets/themes/sunrise-04.webp","assets/assets/themes/sunrise-05.webp","assets/fonts/MaterialIcons-Regular.otf","assets/packages/wakelock_plus/assets/no_sleep.js","assets/shaders/ink_sparkle.frag","audio/adhan.mp3","canvaskit/canvaskit.js","canvaskit/canvaskit.wasm","canvaskit/chromium/canvaskit.js","canvaskit/chromium/canvaskit.wasm","canvaskit/skwasm.js","canvaskit/skwasm.wasm","fallback-fonts/notosansarabic/v28/nwpxtLGrOAZMl5nJ_wfgRg3DrWFZWsnVBJ_sS6tlqHHFlhQ5l3sQWIHPqzCfyGyvvnCBFQLaig.woff2","fallback-fonts/notosansarabic-OFL.txt","fallback-fonts/notosanssymbols/v43/rP2up3q65FkAtHfwd-eIS2brbDN6gxP34F9jRRCe4W3gfQ8gb_VFRkzrbQ.woff2","fallback-fonts/notosanssymbols-OFL.txt","fallback-fonts/roboto/v32/KFOmCnqEu92Fr1Me4GZLCzYlKw.woff2","fallback-fonts/roboto-LICENSE.txt","favicon.png","flutter.js","flutter_bootstrap.js","icons/Icon-192.png","icons/Icon-512.png","icons/Icon-maskable-192.png","icons/Icon-maskable-512.png","icons/apple-touch-icon.png","index.html","install-app.css","install-app.js","main.dart.js","manifest.json","offline-setup.js","update-app.html","update-app.js","version.json"];
const LEGACY_CACHES = [
  'flutter-app-cache',
  'flutter-temp-cache',
  'flutter-app-manifest',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const requests = PRECACHE_URLS.map(path =>
        new Request(new URL(path, self.registration.scope), { cache: 'reload' })
      );
      await cache.addAll(requests);
    } catch (error) {
      await caches.delete(CACHE_NAME);
      await notifyClients({ type: 'OFFLINE_PRECACHE_FAILED' });
      throw error;
    }
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
    return;
  }
  if (event.data?.type === 'CHECK_OFFLINE_CACHE') {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE_NAME);
      const results = await Promise.all(PRECACHE_URLS.map(path =>
        cache.match(new URL(path, self.registration.scope))
      ));
      event.source?.postMessage({
        type: 'OFFLINE_CACHE_STATUS',
        ready: results.every(Boolean),
      });
    })());
  }
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name =>
      (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) ||
      LEGACY_CACHES.includes(name)
    ).map(name => caches.delete(name)));
    await self.clients.claim();
    await notifyClients({ type: 'OFFLINE_READY' });
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const scope = new URL(self.registration.scope);
  const url = new URL(request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok && response.type !== 'opaque') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (_) {
      if (request.mode === 'navigate') {
        const appShell = await cache.match(new URL('index.html', scope));
        if (appShell) return appShell;
      }
      return new Response('This resource is not available offline.', {
        status: 503,
        statusText: 'Offline',
      });
    }
  })());
});

async function notifyClients(message) {
  const clients = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });
  for (const client of clients) client.postMessage(message);
}
