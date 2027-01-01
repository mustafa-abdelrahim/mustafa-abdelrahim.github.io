/* Service worker for صدقة جارية.
   Pages are network-first, so a new deploy always wins and no visitor is
   ever locked to an old version. Pages are precached so an installed app
   can open any section offline. */
var CACHE = 'sadaqah-v4';

var PAGES = ['/', '/quran/', '/duas/', '/adhkar/', '/hadith/', '/khatma/', '/tasbih/', '/share/'];
var ASSETS = [
  '/assets/style.css?v=12',
  '/assets/app.js?v=12',
  '/assets/pwa.js?v=12',
  '/assets/fonts.css',
  '/manifest.json',
  '/assets/icons/icon-192.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    var c = await caches.open(CACHE);
    await Promise.all(PAGES.concat(ASSETS).map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith((async function () {
      try {
        var fresh = await fetch(req);
        if (fresh && fresh.ok) {
          var c = await caches.open(CACHE);
          c.put(req, fresh.clone());
        }
        return fresh;
      } catch (e) {
        var cached = await caches.match(req) || await caches.match(url.pathname) || await caches.match('/');
        if (cached) return cached;
        return new Response(
          '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
          '<meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<title>غير متصل</title><body style="font-family:sans-serif;padding:32px;text-align:center;color:#1f302a">' +
          '<p>لا يوجد اتصال بالإنترنت الآن. افتح الموقع مرة أخرى عندما يعود الاتصال.</p></body></html>',
          { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  event.respondWith((async function () {
    var cached = await caches.match(req);
    var network = fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        caches.open(CACHE).then(function (c) { c.put(req, res.clone()); });
      }
      return res;
    }).catch(function () { return null; });
    if (cached) { network; return cached; }
    var res = await network;
    return res || new Response('', { status: 504, statusText: 'offline' });
  })());
});
