// Geode Gobbler's service worker, so the game installs as an app and opens with no connection.
// A template: build.mjs writes it to dist/sw.js with BUILD (this build's id) and FILES filled in.
//
// - Installing keeps a copy of the game (one page, its manifest and icons, about 800 KB). It only keeps the page if
//   the server is already handing out this build's page.
// - Opening the game asks the server for the newest page first, so a new version is what starts. With no answer in
//   NAV_WAIT_MS (no signal, a crawling one) it starts the kept copy instead.
// - The Google fonts are kept the first time they load, so the Western lettering works offline too.
// - FlashGames runs (?flash=…) are left alone: they always come straight from the server.
/* global self, caches, clients */
const BUILD = "1.8.0-mx74w47a";
const FILES = ["manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable.png","apple-touch-icon.png"];
const PREFIX = 'geodegobbler-';
const CACHE = PREFIX + BUILD;
const FONTS = 'geodegobbler-fonts';
const NAV_WAIT_MS = 2500;
const SCOPE = new URL('./', self.location.href);
const INDEX = new URL('index.html', SCOPE).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // right after a deploy a cache in between can still hand out the last page: then this install fails, the old
    // worker stays, and the browser tries again on a later visit
    const page = await fetch(`${INDEX}?gg-build=${BUILD}`, { cache: 'no-store' });
    if (!page.ok || !(await page.clone().text()).includes(BUILD)) throw new Error(`index.html is not build ${BUILD} yet`);
    await cache.put(INDEX, page);
    await Promise.all(FILES.map(async (f) => {
      const url = new URL(f, SCOPE).href;
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`${f}: ${res.status}`);
      await cache.put(url, res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE && k !== FONTS);
    await Promise.all(old.map((k) => caches.delete(k)));
    await clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { event.respondWith(font(req)); return; }
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  if (url.searchParams.has('flash')) return; // FlashGames: never from the copy
  const path = url.pathname.slice(SCOPE.pathname.length);
  if (req.mode === 'navigate') { if (path === '' || path === 'index.html') event.respondWith(openPage()); return; }
  if (FILES.includes(path)) event.respondWith(fresh(req));
});

/** the newest page from the server, or the kept copy if the server is slow or away */
function openPage() {
  const net = fetch(`${INDEX}?gg-open=${Date.now()}`, { cache: 'no-store' }).then(okOrThrow);
  return firstOf(net, caches.open(CACHE).then((c) => c.match(INDEX)), NAV_WAIT_MS);
}
/** the manifest and icons: the server's if it answers in time, else the copy */
function fresh(req) {
  return firstOf(fetch(req).then(okOrThrow), caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })), 4000);
}
/** Google fonts: kept the first time, then served from the copy (they never change at the same address) */
async function font(req) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone()).catch(() => {});
  return res;
}
function okOrThrow(res) { if (!res.ok) throw new Error(`${res.url}: ${res.status}`); return res; }
/** the network's answer if it comes within `wait` ms, otherwise the copy (or, with no copy, whatever the network does) */
function firstOf(net, copy, wait) {
  return new Promise((resolve, reject) => {
    let done = false;
    const useCopy = async () => { const c = await copy.catch(() => undefined); if (c && !done) { done = true; resolve(c); } return !!c; };
    const timer = setTimeout(() => void useCopy(), wait);
    net.then((res) => { clearTimeout(timer); if (!done) { done = true; resolve(res); } },
      async (err) => { clearTimeout(timer); if (!(await useCopy()) && !done) { done = true; reject(err); } });
  });
}
