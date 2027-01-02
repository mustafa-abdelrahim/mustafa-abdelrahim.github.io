/* Service worker for صدقة جارية.
   Pages are network-first, so a new deploy always wins and no visitor is
   ever locked to an old version. Everything else is precached on install:
   every page, every surah, every juz, every data file, the fonts and the
   styles, so the whole text of the site opens with no connection after one
   visit. NOTE: the ?v= numbers below must match the ones in the HTML. */
var CACHE = 'sadaqah-v99';

var PAGES = [
  '/', '/adhkar/', '/duas/', '/duas/audio/', '/fatiha/', '/hadith/', '/khatma/', '/khawatir/',
  '/lessons/', '/occasions/', '/prayer/', '/quran/', '/share/', '/stories/', '/tasbih/',
  '/wird/'
];

var ASSETS = [
  '/assets/app.js?v=99', '/assets/suggest.js?v=99', '/assets/duas-audio.js?v=99', '/assets/fatiha.js?v=99',
  '/assets/khawatir.js?v=99', '/assets/lessons.js?v=99', '/assets/occasions.js?v=99',
  '/assets/prayer.js?v=99', '/assets/pwa.js?v=99', '/assets/stories.js?v=99',
  '/assets/style.css?v=99', '/assets/wird.js?v=99', '/assets/search.js?v=99',
  '/assets/fonts.css', '/assets/fonts/IBMPlexSansArabic-400-arabic.woff2', '/assets/fonts/IBMPlexSansArabic-500-arabic.woff2', '/assets/fonts/IBMPlexSansArabic-600-arabic.woff2', '/assets/fonts/IBMPlexSansArabic-700-arabic.woff2', '/manifest.json',
  '/assets/icons/icon-192.png', '/assets/icons/icon-512.png',
  '/assets/icons/apple-touch-icon.png', '/assets/icons/maskable-512.png'
];

var DATA = [
  '/data/search.json', '/data/adhkar.json', '/data/duas-audio.json', '/data/hadith.json', '/data/khawatir.json',
  '/data/lessons.json', '/data/quran.json', '/data/reciters.json', '/data/stories.json',
  '/data/verses.json', '/data/pages.json', '/data/quran/001.json', '/data/quran/002.json', '/data/quran/003.json',
  '/data/quran/004.json', '/data/quran/005.json', '/data/quran/006.json',
  '/data/quran/007.json', '/data/quran/008.json', '/data/quran/009.json',
  '/data/quran/010.json', '/data/quran/011.json', '/data/quran/012.json',
  '/data/quran/013.json', '/data/quran/014.json', '/data/quran/015.json',
  '/data/quran/016.json', '/data/quran/017.json', '/data/quran/018.json',
  '/data/quran/019.json', '/data/quran/020.json', '/data/quran/021.json',
  '/data/quran/022.json', '/data/quran/023.json', '/data/quran/024.json',
  '/data/quran/025.json', '/data/quran/026.json', '/data/quran/027.json',
  '/data/quran/028.json', '/data/quran/029.json', '/data/quran/030.json',
  '/data/quran/031.json', '/data/quran/032.json', '/data/quran/033.json',
  '/data/quran/034.json', '/data/quran/035.json', '/data/quran/036.json',
  '/data/quran/037.json', '/data/quran/038.json', '/data/quran/039.json',
  '/data/quran/040.json', '/data/quran/041.json', '/data/quran/042.json',
  '/data/quran/043.json', '/data/quran/044.json', '/data/quran/045.json',
  '/data/quran/046.json', '/data/quran/047.json', '/data/quran/048.json',
  '/data/quran/049.json', '/data/quran/050.json', '/data/quran/051.json',
  '/data/quran/052.json', '/data/quran/053.json', '/data/quran/054.json',
  '/data/quran/055.json', '/data/quran/056.json', '/data/quran/057.json',
  '/data/quran/058.json', '/data/quran/059.json', '/data/quran/060.json',
  '/data/quran/061.json', '/data/quran/062.json', '/data/quran/063.json',
  '/data/quran/064.json', '/data/quran/065.json', '/data/quran/066.json',
  '/data/quran/067.json', '/data/quran/068.json', '/data/quran/069.json',
  '/data/quran/070.json', '/data/quran/071.json', '/data/quran/072.json',
  '/data/quran/073.json', '/data/quran/074.json', '/data/quran/075.json',
  '/data/quran/076.json', '/data/quran/077.json', '/data/quran/078.json',
  '/data/quran/079.json', '/data/quran/080.json', '/data/quran/081.json',
  '/data/quran/082.json', '/data/quran/083.json', '/data/quran/084.json',
  '/data/quran/085.json', '/data/quran/086.json', '/data/quran/087.json',
  '/data/quran/088.json', '/data/quran/089.json', '/data/quran/090.json',
  '/data/quran/091.json', '/data/quran/092.json', '/data/quran/093.json',
  '/data/quran/094.json', '/data/quran/095.json', '/data/quran/096.json',
  '/data/quran/097.json', '/data/quran/098.json', '/data/quran/099.json',
  '/data/quran/100.json', '/data/quran/101.json', '/data/quran/102.json',
  '/data/quran/103.json', '/data/quran/104.json', '/data/quran/105.json',
  '/data/quran/106.json', '/data/quran/107.json', '/data/quran/108.json',
  '/data/quran/109.json', '/data/quran/110.json', '/data/quran/111.json',
  '/data/quran/112.json', '/data/quran/113.json', '/data/quran/114.json',
  '/data/quran/index.json', '/data/juz/01.json', '/data/juz/02.json', '/data/juz/03.json',
  '/data/juz/04.json', '/data/juz/05.json', '/data/juz/06.json', '/data/juz/07.json',
  '/data/juz/08.json', '/data/juz/09.json', '/data/juz/10.json', '/data/juz/11.json',
  '/data/juz/12.json', '/data/juz/13.json', '/data/juz/14.json', '/data/juz/15.json',
  '/data/juz/16.json', '/data/juz/17.json', '/data/juz/18.json', '/data/juz/19.json',
  '/data/juz/20.json', '/data/juz/21.json', '/data/juz/22.json', '/data/juz/23.json',
  '/data/juz/24.json', '/data/juz/25.json', '/data/juz/26.json', '/data/juz/27.json',
  '/data/juz/28.json', '/data/juz/29.json', '/data/juz/30.json',
  '/assets/fonts/Amiri-400-arabic.woff2', '/assets/fonts/Amiri-400-latin.woff2',
  '/assets/fonts/Tajawal-400-arabic.woff2', '/assets/fonts/Tajawal-400-latin.woff2',
  '/assets/fonts/Tajawal-500-arabic.woff2', '/assets/fonts/Tajawal-500-latin.woff2',
  '/assets/fonts/Tajawal-700-arabic.woff2', '/assets/fonts/Tajawal-700-latin.woff2'
];

var ALL = PAGES.concat(ASSETS, DATA);

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    var c = await caches.open(CACHE);
    /* بنحمّل على دفعات عشان الراوتر والموبايل ما يتخنقوش */
    for (var i = 0; i < ALL.length; i += 8) {
      await Promise.all(ALL.slice(i, i + 8).map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }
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
  if (url.pathname.indexOf('/app/') === 0) return; /* ملف التطبيق: من الشبكة على طول، مش للكاش */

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
        var cached = await caches.match(req) || await caches.match(url.pathname) ||
          await caches.match(url.pathname + '/') || await caches.match('/');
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
    if (cached) {
      fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          return caches.open(CACHE).then(function (c) { return c.put(req, res.clone()); });
        }
      }).catch(function () {});
      return cached;
    }
    try {
      var res = await fetch(req);
      if (res && res.ok && res.type === 'basic') {
        try {
          var c = await caches.open(CACHE);
          await c.put(req, res.clone());
        } catch (e) {}
      }
      return res;
    } catch (e) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
