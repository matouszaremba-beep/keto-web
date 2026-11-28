// Service worker for the installable web app (PWA). Generated into dist/sw.js at build time
// by the keto-pwa plugin in vite.config.ts, which fills in VERSION and FILES.
// Offline first: every file of the build is cached on install and served from the cache.
// Same origin only; it never contacts anything else (CLAUDE.md rule 4).
// A new version installs in the background and takes over the next time the app is opened
// after all its windows were closed (no skipWaiting), so a running app never mixes versions.
const VERSION = '521998066488';
const FILES = ["./","assets/DejaVuSans-Bold-B0GHu5bo.js","assets/DejaVuSans-Bold-D3XZ3B4H.ttf","assets/DejaVuSans-CHjR2eXl.ttf","assets/DejaVuSans-ZTIJVrBl.js","assets/export-csv-Dr02AhBT.js","assets/export-pdf-Cpf9rTpY.js","assets/index-C_7UmOdQ.js","assets/index-cUDip7C7.css","assets/sqlite3-k2cTanUO.wasm","assets/sqlite3-opfs-async-proxy-DeAec6oc.js","assets/sqlite3-worker1-BnPkHvZV.js","assets/test_cases_v1-B4VceQ7M.js","assets/web-worker-CuZDsroA.js","icons/apple-touch-icon.png","icons/favicon-48.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-192.png","icons/icon-maskable-512.png","manifest.webmanifest"];
const CACHE = 'keto-' + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('keto-') && k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (c) => {
      // ignoreVary: servers send "Vary: Origin", and module scripts are requested with an
      // Origin header the precache request didn't have; everything here is same origin anyway.
      const hit = await c.match(req, { ignoreVary: true });
      if (hit) return hit;
      // SQLite loads its helper worker as ...js?vfs=opfs. Built files are content hashed, so the
      // query never changes the file. Return a fresh Response (it has no URL of its own), so the
      // worker keeps the requested URL with ?vfs=..., which it reads.
      if (new URL(req.url).search) {
        const same = await c.match(req, { ignoreVary: true, ignoreSearch: true });
        if (same) return new Response(same.body, { status: same.status, statusText: same.statusText, headers: same.headers });
      }
      if (req.mode === 'navigate') {
        const index = await c.match('./', { ignoreVary: true });
        if (index) return index;
      }
      return fetch(req);
    }),
  );
});
