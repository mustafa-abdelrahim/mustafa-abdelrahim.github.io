/* صدقة جارية — مواقيت الصلاة
   المواقيت تُحسب على جهاز الزائر نفسه، بدون أي طلب لخدمة خارجية:
   لا يُرسل موقع أحد لأي مكان. الطريقة: الهيئة المصرية العامة للمساحة
   (الفجر ١٩.٥°، العشاء ١٧.٥°، العصر بمذهب الشافعي). */
(function () {
  "use strict";

  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  var FAJR_ANGLE = 19.5, ISHA_ANGLE = 17.5, RISE_ANGLE = 0.833, ASR_FACTOR = 1;
  var FALLBACK = { lat: 30.0444, lng: 31.2357, tz: "Africa/Cairo", label: "القاهرة" };
  var K_POS = "sadaqah-pos";
  var K_CACHE = "sadaqah-prayer-cache";

  function $(s, r) { return (r || document).querySelector(s); }
  function sin(d) { return Math.sin(d * D2R); }
  function cos(d) { return Math.cos(d * D2R); }
  function tan(d) { return Math.tan(d * D2R); }
  function arcsin(x) { return R2D * Math.asin(x); }
  function arccos(x) { return R2D * Math.acos(x); }
  function arctan2(y, x) { return R2D * Math.atan2(y, x); }
  function fixAngle(a) { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }
  function fixHour(a) { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = fixHour(arctan2(cos(e) * sin(L), cos(L)) / 15);
    return { decl: arcsin(sin(e) * sin(L)), eqt: q / 15 - RA };
  }

  /* فرق التوقيت بالساعات لمنطقة زمنية معيّنة في لحظة معيّنة */
  function tzOffset(tz, date) {
    try {
      var dtf = new Intl.DateTimeFormat("en-US", {
        timeZone: tz, hourCycle: "h23",
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      });
      var p = {};
      dtf.formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
      var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
      return (asUTC - (date.getTime() - date.getMilliseconds())) / 3600000;
    } catch (e) { return 2; }
  }

  /* مواقيت يوم واحد. ترجع ساعات محلية (٠–٢٤) أو null لو تعذّر الحساب */
  function timesFor(lat, lng, tz, y, m, d) {
    var jd = julian(y, m, d);
    var sun = sunPosition(jd);
    var noon = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    var off = tzOffset(tz, noon);
    var dhuhr = 12 + off - lng / 15 - sun.eqt;

    function T(angle) {
      var c = (-sin(angle) - sin(sun.decl) * sin(lat)) / (cos(sun.decl) * cos(lat));
      if (c > 1 || c < -1) return null;
      return arccos(c) / 15;
    }
    function asrT() {
      var a = Math.abs(lat - sun.decl);
      var angle = -arctan2(1, ASR_FACTOR + tan(a));
      var c = (-sin(angle) - sin(sun.decl) * sin(lat)) / (cos(sun.decl) * cos(lat));
      if (c > 1 || c < -1) return null;
      return arccos(c) / 15;
    }

    var tFajr = T(FAJR_ANGLE), tRise = T(RISE_ANGLE), tAsr = asrT(), tIsha = T(ISHA_ANGLE);
    function h(t) { return t == null ? null : fixHour(t); }

    return {
      fajr: h(tFajr == null ? null : dhuhr - tFajr),
      sunrise: h(tRise == null ? null : dhuhr - tRise),
      dhuhr: h(dhuhr),
      asr: h(tAsr == null ? null : dhuhr + tAsr),
      maghrib: h(tRise == null ? null : dhuhr + tRise),
      isha: h(tIsha == null ? null : dhuhr + tIsha)
    };
  }

  var NAMES = [
    ["fajr", "الفجر"], ["sunrise", "الشروق"], ["dhuhr", "الظهر"],
    ["asr", "العصر"], ["maghrib", "المغرب"], ["isha", "العشاء"]
  ];
  var PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function to12(h) {
    if (h == null) return "—";
    var total = Math.round(h * 60);
    var hh = Math.floor(total / 60) % 24, mm = total % 60;
    var suffix = hh < 12 ? "ص" : "م";
    var h12 = hh % 12; if (h12 === 0) h12 = 12;
    return h12 + ":" + pad(mm) + " " + suffix;
  }

  function minutesOf(h) { return h == null ? null : Math.round(h * 60); }

  function nextPrayer(times, nowMinutes) {
    for (var i = 0; i < PRAYERS.length; i++) {
      var mm = minutesOf(times[PRAYERS[i]]);
      if (mm != null && mm > nowMinutes) return { key: PRAYERS[i], at: mm };
    }
    return null;
  }

  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  function leftText(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    var out = [];
    if (h > 0) out.push(h === 1 ? "ساعة" : h === 2 ? "ساعتين" : arNum(h) + (h <= 10 ? " ساعات" : " ساعة"));
    if (m > 0 || h === 0) out.push(m === 1 ? "دقيقة" : m === 2 ? "دقيقتين" : arNum(m) + (m <= 10 ? " دقايق" : " دقيقة"));
    return out.join(" و");
  }

  function hijriToday() {
    try {
      return new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura", {
        day: "numeric", month: "long", year: "numeric"
      }).format(new Date());
    } catch (e) { return ""; }
  }

  function gregorianToday() {
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
      }).format(new Date());
    } catch (e) { return ""; }
  }

  function readPos() {
    try {
      var raw = localStorage.getItem(K_POS);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (typeof p.lat !== "number" || typeof p.lng !== "number") return null;
      return p;
    } catch (e) { return null; }
  }

  function savePos(p) {
    try { localStorage.setItem(K_POS, JSON.stringify(p)); } catch (e) {}
  }

  function cacheKey(lat, lng, y, m, d) {
    return [lat.toFixed(3), lng.toFixed(3), y, m, d].join("|");
  }

  function readCache(k) {
    try {
      var raw = localStorage.getItem(K_CACHE);
      if (!raw) return null;
      var o = JSON.parse(raw);
      return o && o.k === k ? o.v : null;
    } catch (e) { return null; }
  }

  function writeCache(k, v) {
    try { localStorage.setItem(K_CACHE, JSON.stringify({ k: k, v: v })); } catch (e) {}
  }

  function init() {
    var root = $("#prayer-card");
    if (!root) return;

    var listEl = $("#prayer-list"), dateEl = $("#prayer-date"), placeEl = $("#prayer-place");
    var nextEl = $("#prayer-next"), statusEl = $("#prayer-status"), btn = $("#prayer-locate");

    var pos = readPos() || FALLBACK;
    var auto = !readPos();

    function placeLine() {
      if (auto) {
        placeEl.textContent = "المواقيت محسوبة على القاهرة. حدّد موقعك تطلعلك مواقيت مكانك.";
      } else if (pos.label) {
        placeEl.textContent = pos.label;
      } else {
        placeEl.textContent = "موقعك الحالي";
      }
    }

    function render() {
      var now = new Date();
      var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
      var key = cacheKey(pos.lat, pos.lng, y, m, d);
      var times = readCache(key);
      if (!times) {
        times = timesFor(pos.lat, pos.lng, pos.tz || "Africa/Cairo", y, m, d);
        writeCache(key, times);
      }

      dateEl.textContent = gregorianToday();
      var hij = hijriToday();
      var hijEl = $("#prayer-hijri");
      if (hijEl) hijEl.textContent = hij ? hij + " هـ" : "";

      var nowMin = now.getHours() * 60 + now.getMinutes();
      var nx = nextPrayer(times, nowMin);

      listEl.innerHTML = "";
      NAMES.forEach(function (pair) {
        var k = pair[0], label = pair[1];
        var row = document.createElement("div");
        row.className = "prayer-row";
        if (k === "sunrise") row.className += " is-sunrise";
        if (nx && nx.key === k) row.className += " is-next";
        var name = document.createElement("span");
        name.className = "prayer-name";
        name.textContent = label;
        var time = document.createElement("span");
        time.className = "prayer-time";
        time.textContent = to12(times[k]);
        row.appendChild(name);
        row.appendChild(time);
        if (nx && nx.key === k) {
          var badge = document.createElement("span");
          badge.className = "prayer-badge";
          badge.textContent = "القادمة";
          row.appendChild(badge);
        }
        listEl.appendChild(row);
      });

      if (nx) {
        var mins = nx.at - nowMin;
        var label = "";
        NAMES.forEach(function (p) { if (p[0] === nx.key) label = p[1]; });
        nextEl.innerHTML = "";
        var t1 = document.createElement("p");
        t1.className = "prayer-next-line";
        t1.textContent = "باقي " + leftText(mins) + " على " + label;
        var t2 = document.createElement("p");
        t2.className = "prayer-next-time";
        t2.textContent = to12(times[nx.key]);
        nextEl.appendChild(t1);
        nextEl.appendChild(t2);
      } else {
        var tm = new Date(now.getTime() + 86400000);
        var tk = cacheKey(pos.lat, pos.lng, tm.getFullYear(), tm.getMonth() + 1, tm.getDate());
        var tt = readCache(tk);
        if (!tt) {
          tt = timesFor(pos.lat, pos.lng, pos.tz || "Africa/Cairo", tm.getFullYear(), tm.getMonth() + 1, tm.getDate());
          writeCache(tk, tt);
        }
        var fajrMin = minutesOf(tt.fajr);
        nextEl.innerHTML = "";
        var t = document.createElement("p");
        t.className = "prayer-next-line";
        if (fajrMin != null) {
          t.textContent = "باقي " + leftText(1440 - nowMin + fajrMin) + " على فجر بكرة";
          var t2b = document.createElement("p");
          t2b.className = "prayer-next-time";
          t2b.textContent = to12(tt.fajr);
          nextEl.appendChild(t);
          nextEl.appendChild(t2b);
        } else {
          t.textContent = "خلصت مواقيت النهاردة. مواقيت بكرة تظهر بعد منتصف الليل.";
          nextEl.appendChild(t);
        }
      }

      placeLine();
      statusEl.textContent = "";
    }

    function askLocation() {
      if (!navigator.geolocation) {
        statusEl.textContent = "متصفحك ما بيدعمش تحديد الموقع. المواقيت على القاهرة.";
        return;
      }
      statusEl.textContent = "بندوّر على موقعك…";
      btn.disabled = true;
      navigator.geolocation.getCurrentPosition(function (p) {
        btn.disabled = false;
        pos = {
          lat: p.coords.latitude,
          lng: p.coords.longitude,
          tz: (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return "Africa/Cairo"; } })(),
          label: "موقعك الحالي"
        };
        auto = false;
        savePos(pos);
        render();
        statusEl.textContent = "تم. المواقيت بقت على موقعك، وبتتحفظ على جهازك.";
      }, function () {
        btn.disabled = false;
        statusEl.textContent = "مقدرناش نعرف موقعك. المواقيت على القاهرة، وتقدر تجرب تاني.";
      }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
    }

    btn.addEventListener("click", askLocation);
    render();
    setInterval(render, 30000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) render();
    });
  }

  /* للاختبار من غير متصفح */
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { timesFor: timesFor, to12: to12, tzOffset: tzOffset };
    return;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
