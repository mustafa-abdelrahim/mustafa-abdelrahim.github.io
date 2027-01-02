/* صدقة جارية — مصطفى أحمد موسى عبد الرحيم وشيرين محمد موسى عبد الرحيم */
(function () {
  "use strict";

  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ------------------------------------------------------------------ *
   *  الأدعية
   * ------------------------------------------------------------------ */
  var DUAS = [
    {
      t: "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ وَأَكْرِمْ نُزُلَهُ وَوَسِّعْ مُدْخَلَهُ وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ وَنَقِّهِ مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ وَأَبْدِلْهُ دَارًا خَيْرًا مِنْ دَارِهِ وَأَهْلًا خَيْرًا مِنْ أَهْلِهِ وَزَوْجًا خَيْرًا مِنْ زَوْجِهِ وَأَدْخِلْهُ الْجَنَّةَ وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ أَوْ مِنْ عَذَابِ النَّارِ",
      s: "رواه مسلم (٩٦٣) — دعاء النبي ﷺ في الصلاة على الميت"
    },
    {
      t: "اللَّهُمَّ اغْفِرْ لَهُ وَارْفَعْ دَرَجَتَهُ فِي الْمَهْدِيِّينَ وَاخْلُفْهُ فِي عَقِبِهِ فِي الْغَابِرِينَ وَاغْفِرْ لَنَا وَلَهُ يَا رَبَّ الْعَالَمِينَ وَافْسَحْ لَهُ فِي قَبْرِهِ وَنَوِّرْ لَهُ فِيهِ",
      s: "رواه مسلم (٩٢٠) — دعاءه ﷺ لأبي سلمة رضي الله عنه، ويُقال للميت مثله"
    },
    {
      t: "اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا وَصَغِيرِنَا وَكَبِيرِنَا وَذَكَرِنَا وَأُنْثَانَا وَشَاهِدِنَا وَغَائِبِنَا اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِيمَانِ وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِسْلَامِ اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تُضِلَّنَا بَعْدَهُ",
      s: "رواه أبو داود (٣٢٠١) وصححه الألباني"
    },
    {
      t: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
      s: "سورة إبراهيم — الآية ٤١"
    },
    {
      t: "رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَنْ دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ",
      s: "سورة نوح — الآية ٢٨"
    },
    {
      t: "رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِلَّذِينَ آمَنُوا رَبَّنَا إِنَّكَ رَءُوفٌ رَحِيمٌ",
      s: "سورة الحشر — الآية ١٠"
    }
  ];

  /* دعاء يتغيّر كل ساعة — الاختيار بالساعة الحقيقية، فيراه الجميع في اللحظة نفسها */
  var HOURLY = [
    { t: "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ وَأَكْرِمْ نُزُلَهُ وَوَسِّعْ مُدْخَلَهُ وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ وَنَقِّهِ مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الْأَبْيَضَ مِنَ الدَّنَسِ وَأَبْدِلْهُ دَارًا خَيْرًا مِنْ دَارِهِ وَأَهْلًا خَيْرًا مِنْ أَهْلِهِ وَأَدْخِلْهُ الْجَنَّةَ وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ وَمِنْ عَذَابِ النَّارِ", s: "رواه مسلم (٩٦٣)" },
    { t: "اللَّهُمَّ اغْفِرْ لَهُ وَارْفَعْ دَرَجَتَهُ فِي الْمَهْدِيِّينَ وَاخْلُفْهُ فِي عَقِبِهِ فِي الْغَابِرِينَ وَاغْفِرْ لَنَا وَلَهُ يَا رَبَّ الْعَالَمِينَ وَافْسَحْ لَهُ فِي قَبْرِهِ وَنَوِّرْ لَهُ فِيهِ", s: "رواه مسلم (٩٢٠)" },
    { t: "اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا وَشَاهِدِنَا وَغَائِبِنَا وَصَغِيرِنَا وَكَبِيرِنَا وَذَكَرِنَا وَأُنْثَانَا", s: "رواه أبو داود (٣٢٠١) والترمذي (١٠٢٤)" },
    { t: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ", s: "سورة إبراهيم ٤١" },
    { t: "رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَنْ دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ", s: "سورة نوح ٢٨" },
    { t: "رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِلَّذِينَ آمَنُوا", s: "سورة الحشر ١٠" },
    { t: "اللَّهُمَّ ارْحَمْهُ وَاغْفِرْ لَهُ وَعَافِهِ وَاعْفُ عَنْهُ وَأَكْرِمْ نُزُلَهُ وَوَسِّعْ مُدْخَلَهُ وَأَدْخِلْهُ الْجَنَّةَ", s: "من دعاء مسلم (٩٦٣)" },
    { t: "اللَّهُمَّ آنِسْ وَحْدَتَهُ وَارْحَمْ غُرْبَتَهُ وَاجْعَلْ قَبْرَهُ رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ وَافْسَحْ لَهُ فِيهِ وَنَوِّرْ لَهُ فِيهِ", s: "دعاء" }
  ];

  function renderHourlyDua() {
    if (!$("#hourly-dua")) return;
    var idx = Math.floor(Date.now() / 3600000) % HOURLY.length;
    var d = HOURLY[idx];
    $("#hourly-dua").textContent = d.t;
    $("#hourly-source").textContent = d.s;
    // يتغيّر عند رأس الساعة القادمة
    var msToNextHour = 3600000 - (Date.now() % 3600000);
    setTimeout(function () { renderHourlyDua(); }, msToNextHour + 1500);
  }

  function renderDuas() {
    var wrap = $("#duas-list");
    if (!wrap) return;
    DUAS.forEach(function (d, i) {
      var el = document.createElement("article");
      el.className = "dua-item";
      el.id = "dua-" + (i + 1);
      var p = document.createElement("p");
      p.className = "text";
      p.textContent = d.t;
      var s = document.createElement("p");
      s.className = "src";
      s.textContent = d.s;
      el.appendChild(p);
      el.appendChild(s);
      wrap.appendChild(el);
    });
    openTarget();
  }

  /* ------------------------------------------------------------------ *
   *  القرآن
   * ------------------------------------------------------------------ */
  var quranIndex = null;
  var quranIndexPromise = null;
  var surahMeta = {};
  var surahCache = {};
  var currentSurah = 36;
  var audio = new Audio();
  audio.preload = "none";
  audio.setAttribute("playsinline", "");
  audio.hidden = true;
  document.addEventListener("DOMContentLoaded", function () {
    if (!audio.parentNode) document.body.appendChild(audio);
  });
  var playing = { surah: null, n: 0, full: false };

  function pad3(n) { return ("00" + n).slice(-3); }

  function loadIndex() {
    if (quranIndexPromise) return quranIndexPromise;
    quranIndexPromise = fetch("/data/quran/index.json")
      .then(function (r) {
        if (!r.ok) throw new Error("index " + r.status);
        return r.json();
      })
      .then(function (d) {
        quranIndex = d;
        (d.surahs || []).forEach(function (s) { surahMeta[s.n] = s; });
        renderIndex();
        return d;
      });
    return quranIndexPromise;
  }

  /* أرقام صفحات مصحف المدينة (٦٠٤ صفحة) لكل آية — من بيانات تنزيل */
  var pagesData = null, pagesPromise = null;
  function loadPages() {
    if (pagesData) return Promise.resolve(pagesData);
    if (pagesPromise) return pagesPromise;
    pagesPromise = fetch("/data/pages.json", { cache: "force-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("pages " + r.status);
        return r.json();
      })
      .then(function (d) { pagesData = d; return d; })
      .catch(function () { pagesPromise = null; pagesData = null; return null; });
    return pagesPromise;
  }
  function pageOf(s, n) {
    var arr = pagesData && pagesData[String(s)];
    return (arr && arr[n - 1]) || 0;
  }

  function loadSurah(n) {
    if (surahCache[n]) return Promise.resolve(surahCache[n]);
    return fetch("/data/quran/" + pad3(n) + ".json")
      .then(function (r) {
        if (!r.ok) throw new Error("surah " + r.status);
        return r.json();
      })
      .then(function (d) { surahCache[n] = d; return d; });
  }

  /* القُرّاء: التلاوة الكاملة بتيجي من ملف السورة الواحد (متصل من غير سكتات بين الآيات)،
     وسماع آية واحدة من ملف الآية لو القارئ متاح له. */
  var reciters = null;
  var reciter = null;
  var K_RECITER = "sadaqah-reciter";

  function loadReciters() {
    return fetch("/data/reciters.json")
      .then(function (r) { if (!r.ok) throw new Error("reciters " + r.status); return r.json(); })
      .then(function (d) {
        reciters = d.reciters || [];
        var saved = null;
        try { saved = localStorage.getItem(K_RECITER); } catch (e) {}
        reciter = reciters.filter(function (x) { return x.id === saved; })[0] || reciters[0] || null;
        renderReciterSelect();
        return reciters;
      })
      .catch(function () { return []; });
  }

  function renderReciterSelect() {
    var sel = $("#reciter");
    if (!sel || !reciters || !reciters.length) return;
    sel.innerHTML = "";
    [["مرتل", "تلاوات مرتّلة"], ["مجود", "تلاوات مجوّدة"], ["معلم", "المصحف المعلّم"]].forEach(function (pair) {
      var list = reciters.filter(function (r) { return r.type === pair[0]; });
      if (!list.length) return;
      var og = document.createElement("optgroup");
      og.label = pair[1];
      list.forEach(function (r) {
        var o = document.createElement("option");
        o.value = r.id;
        o.textContent = r.name;
        og.appendChild(o);
      });
      sel.appendChild(og);
    });
    if (reciter) sel.value = reciter.id;
    updateReaderFoot();
  }

  function updateReaderFoot() {
    var f = $("#reader-foot");
    if (f && reciter) f.textContent = "التلاوة: " + reciter.name + " · النص: مصحف المدينة (الرسم العثماني)";
  }

  function surahAudioUrl(n) {
    if (!reciter) return "";
    return reciter.surah + pad3(n) + ".mp3";
  }

  function audioUrl(surah, n) {
    var s = surahMeta[surah];
    if (!s) return "";
    var ed = (reciter && reciter.ayah) || "ar.alafasy";
    return "https://cdn.islamic.network/quran/audio/128/" + ed + "/" + (s.start + n - 1) + ".mp3";
  }

  function normSurahName(v) {
    return String(v || "")
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/^ال/, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function renderIndex() {
    var grid = $("#index-grid");
    if (!grid || !quranIndex) return;
    var frag = document.createDocumentFragment();
    quranIndex.surahs.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "surah-chip";
      b.dataset.surah = s.n;
      b.dataset.name = normSurahName(s.name);
      var n = document.createElement("span");
      n.className = "chip-n";
      n.textContent = ar(s.n);
      var nm = document.createElement("span");
      nm.className = "chip-name";
      nm.textContent = s.name;
      var c = document.createElement("span");
      c.className = "chip-c";
      c.textContent = ar(s.count);
      b.appendChild(n);
      b.appendChild(nm);
      b.appendChild(c);
      b.setAttribute("aria-label", "سورة " + s.name + "، " + ar(s.count) + " آية");
      frag.appendChild(b);
    });
    grid.innerHTML = "";
    grid.appendChild(frag);
    var cnt = $("#index-count");
    if (cnt) cnt.textContent = ar(quranIndex.surahs.length) + " سورة";
    markIndexCurrent(currentSurah);
  }

  function markIndexCurrent(num) {
    $$(".surah-chip").forEach(function (el) {
      el.classList.toggle("is-current", +el.dataset.surah === num);
    });
    $$(".tab").forEach(function (t) {
      var on = +t.dataset.surah === num;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function setIndexOpen(open) {
    var panel = $("#surah-index");
    var btn = $("#index-toggle");
    if (!panel) return;
    panel.hidden = !open;
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      loadIndex().then(function () {
        var search = $("#index-search");
        if (search && !search.value) { /* leave focus to the reader on phones */ }
        markIndexCurrent(currentSurah);
      }).catch(function () {});
    }
  }


  /* ------------------------------------------------------------------ *
   * صفحات المصحف: تقسيم النص صفحات بحجم الشاشة وتنقّل بينها
   * ------------------------------------------------------------------ */
  var quranState = null, juzState = null;

  function pagerEl() {
    var bar = document.createElement("div");
    bar.className = "pager";
    bar.hidden = true;
    var prev = document.createElement("button");
    prev.type = "button"; prev.className = "pager-btn"; prev.textContent = "السابق";
    var num = document.createElement("span"); num.className = "pager-num";
    var next = document.createElement("button");
    next.type = "button"; next.className = "pager-btn"; next.textContent = "التالي";
    bar.appendChild(prev); bar.appendChild(num); bar.appendChild(next);
    return { bar: bar, prev: prev, num: num, next: next };
  }

  function unitsOf(mushaf) {
    var units = [], cur = null;
    Array.prototype.slice.call(mushaf.childNodes).forEach(function (nd) {
      var isUnit = nd.nodeType === 1 && (nd.classList.contains("m-ayah") ||
        nd.classList.contains("mushaf-basmala") || nd.classList.contains("surah-head"));
      if (isUnit) { cur = { nodes: [nd], el: nd, block: !nd.classList.contains("m-ayah") }; units.push(cur); }
      else if (cur) { cur.nodes.push(nd); }
      else { units.push({ nodes: [nd], el: null, block: false }); }
    });
    return units;
  }

  function layoutPages(st) {
    var mushaf = st.mushaf;
    Array.prototype.slice.call(mushaf.querySelectorAll(".mpages")).forEach(function (w) {
      Array.prototype.slice.call(w.childNodes).forEach(function (p) {
        Array.prototype.slice.call(p.childNodes).forEach(function (nd) { mushaf.appendChild(nd); });
      });
      w.remove();
    });
    var pages = [], page = [];

    /* لو كل آية معاها رقم صفحتها في مصحف المدينة، نقسّم على أرقام المصحف نفسها.
       الرؤوس (اسم السورة/البسملة) بتاخد رقم صفحة أول آية بعدها. */
    var keys = st.units.map(function (u) {
      return (u.el && u.el.getAttribute && u.el.getAttribute("data-page")) || null;
    });
    var carry = null, i;
    for (i = keys.length - 1; i >= 0; i--) { if (keys[i]) carry = keys[i]; else keys[i] = carry; }
    carry = null;
    for (i = 0; i < keys.length; i++) { if (keys[i]) carry = keys[i]; else keys[i] = carry; }

    if (keys.some(Boolean)) {
      var curKey = null;
      st.units.forEach(function (u, k) {
        if (page.length && keys[k] !== curKey) { pages.push(page); page = []; }
        curKey = keys[k];
        page.push(u);
      });
      if (page.length) pages.push(page);
    } else {
      var budget = Math.max(120, st.budget());
      var baseTop = mushaf.getBoundingClientRect().top;
      st.units.forEach(function (u) {
        u.top = null; u.bottom = null;
        if (!u.el) return;
        var rects = u.el.getClientRects(), t = Infinity, b = -Infinity;
        for (var i = 0; i < rects.length; i++) {
          if (!rects[i].height) continue;
          if (rects[i].top < t) t = rects[i].top;
          if (rects[i].bottom > b) b = rects[i].bottom;
        }
        if (!isFinite(t) || !isFinite(b)) return;
        u.top = t - baseTop; u.bottom = b - baseTop;
      });
      var pageTop = 0;
      st.units.forEach(function (u) {
        if (u.bottom == null) { page.push(u); return; }
        if (page.length && (u.bottom - pageTop) > budget) { pages.push(page); page = []; pageTop = u.top; }
        page.push(u);
      });
      if (page.length) pages.push(page);
    }

    var wrap = document.createElement("div");
    wrap.className = "mpages";
    st.pages = [];
    pages.forEach(function (units) {
      var p = document.createElement("div");
      p.className = "mpage";
      units.forEach(function (u) { u.nodes.forEach(function (nd) { p.appendChild(nd); }); });
      wrap.appendChild(p);
      st.pages.push(p);
    });
    mushaf.appendChild(wrap);
    if (st.cur > st.pages.length - 1) st.cur = Math.max(0, st.pages.length - 1);
    fitPages(st);
    showPage(st, st.cur, false);
  }

  function measurePagesMax(st) {
    var cur = st.pages.map(function (p) { return p.hidden; });
    st.pages.forEach(function (p) { p.hidden = false; });
    var max = 0;
    st.pages.forEach(function (p) {
      var h = p.getBoundingClientRect().height;
      if (h > max) max = h;
    });
    st.pages.forEach(function (p, i) { p.hidden = cur[i]; });
    return max;
  }

  /* صفحة المصحف ثابتة المحتوى، فب نصّغر الخط بالقدر اللي يخلي أطول صفحة تدخل الشاشة
     من غير سكرول — وباقي الصفحات تفضل بنفس المقاس وفراغها تحت زي المصحف. */
  function fitPages(st) {
    var m = st.mushaf;
    if (!m || !st.pages.length) return;
    if (!st.baseFont) {
      if (m.style.fontSize) m.style.fontSize = "";
      st.baseFont = parseFloat(window.getComputedStyle(m).fontSize) || 0;
    }
    if (!st.baseFont) return;
    var budget = Math.max(120, st.budget());
    function setK(k) { m.style.fontSize = k >= 0.999 ? "" : (st.baseFont * k).toFixed(2) + "px"; }
    setK(1);
    if (measurePagesMax(st) <= budget) { st.appliedK = 1; return; }
    var lo = 0.62, hi = 1, k = 1, i;
    for (i = 0; i < 4; i++) {
      k = (lo + hi) / 2;
      setK(k);
      if (measurePagesMax(st) > budget) hi = k; else lo = k;
    }
    st.appliedK = lo;
    setK(lo);
  }

  function showPage(st, i, byUser) {
    if (!st.pages.length) return;
    var n = st.pages.length;
    var idx = Math.max(0, Math.min(Math.round(Number(i) || 0), n - 1));
    var prev = st.cur;
    st.cur = idx;
    st.pages.forEach(function (p, k) { p.hidden = k !== idx; });
    var shown = st.pages[idx];
    if (shown && byUser) {
      shown.classList.remove("turn-next", "turn-prev");
      void shown.offsetWidth;
      shown.classList.add(idx >= prev ? "turn-next" : "turn-prev");
    }
    if (st.ui) {
      st.ui.bar.hidden = n < 2;
      st.ui.num.textContent = "صفحة " + ar(idx + 1) + " من " + ar(n);
      st.ui.prev.disabled = idx === 0;
      st.ui.next.disabled = idx === n - 1;
    }
    if (st.onShow) st.onShow(idx, !!byUser);
  }

  function setupSwipe(st, el) {
    if (!el) return;
    var x0 = 0, y0 = 0, t0 = 0, live = false, swipedAt = 0;
    el.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { live = false; return; }
      live = true;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now();
    }, { passive: true });
    el.addEventListener("touchcancel", function () { live = false; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (!live) return;
      live = false;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t || st.pages.length < 2) return;
      if (Date.now() - t0 > 900) return;
      var dx = t.clientX - x0, dy = t.clientY - y0;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      swipedAt = Date.now();
      showPage(st, st.cur + (dx > 0 ? 1 : -1), true);
    }, { passive: true });
    el.addEventListener("click", function (e) {
      if (Date.now() - swipedAt < 500) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  }

  function setupPages(mushaf, opts) {
    if (opts.scope) {
      Array.prototype.slice.call(document.querySelectorAll(opts.scope + " .pager")).forEach(function (el) { el.remove(); });
    }
    var ui = pagerEl();
    if (opts.anchor && opts.anchor.parentNode) opts.anchor.parentNode.insertBefore(ui.bar, opts.anchor.nextSibling);
    var st = { mushaf: mushaf, units: unitsOf(mushaf), pages: [], cur: 0,
               budget: opts.budget, onShow: opts.onShow, ui: ui };
    ui.prev.addEventListener("click", function () { showPage(st, st.cur - 1, true); });
    ui.next.addEventListener("click", function () { showPage(st, st.cur + 1, true); });
    setupSwipe(st, opts.swipeTarget || mushaf);
    layoutPages(st);
    return st;
  }

  function relayoutPages() {
    [quranState, juzState].forEach(function (st) {
      if (st && st.mushaf && st.mushaf.isConnected && st.units.length) layoutPages(st);
    });
  }
  var relayoutT = 0;
  window.addEventListener("resize", function () {
    clearTimeout(relayoutT);
    relayoutT = setTimeout(relayoutPages, 250);
  });

  function goToPageOfAyah(n) {
    var st = quranState;
    if (!st || st.pages.length < 2) return;
    for (var i = 0; i < st.pages.length; i++) {
      if (st.pages[i].querySelector('.m-ayah[data-n="' + n + '"]')) {
        if (i !== st.cur) showPage(st, i, false);
        return;
      }
    }
  }

  function quranBudget() {
    var h = 0;
    [".topbar", ".nav", ".reader-head", ".reciter-row", ".reader .pager"].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) h += el.offsetHeight + (sel === ".topbar" || sel === ".nav" ? 0 : 12);
    });
    return Math.max(300, window.innerHeight - h - 60);
  }

  function juzBudget() {
    var b = document.getElementById("sheet-body");
    return Math.max(240, (b ? b.clientHeight : window.innerHeight) - 140);
  }

  function renderSurah(num) {
    currentSurah = num;
    stopAudio();
    var wrap = $("#ayahs");
    if (!wrap) return;
    wrap.innerHTML = '<p class="loading">جارٍ تحميل السورة…</p>';
    return Promise.all([loadIndex(), loadSurah(num), loadPages()]).then(function (res) {
      if (currentSurah !== num) return;
      var s = res[1];
      $("#surah-title").textContent = "سورة " + s.name;
      $("#surah-sub").textContent = ar(s.count) + " آية";
      markIndexCurrent(num);
      var page = document.createElement("div");
      page.className = "mushaf";
      if (num !== 1 && num !== 9 && quranIndex && quranIndex.basmala) {
        var bs = document.createElement("p");
        bs.className = "mushaf-basmala";
        bs.textContent = quranIndex.basmala;
        page.appendChild(bs);
      }
      s.ayat.forEach(function (a) {
        var t = document.createElement("span");
        t.className = "m-ayah";
        t.dataset.n = a.n;
        t.dataset.page = pageOf(num, a.n) || "";
        t.setAttribute("role", "button");
        t.setAttribute("tabindex", "0");
        t.setAttribute("aria-label", "الآية " + ar(a.n));
        t.textContent = a.t;
        page.appendChild(t);
        var end = document.createElement("span");
        end.className = "m-end";
        end.setAttribute("aria-hidden", "true");
        end.textContent = ar(a.n);
        page.appendChild(end);
        page.appendChild(document.createTextNode(" "));
      });
      wrap.innerHTML = "";
      wrap.appendChild(page);
      quranState = setupPages(page, {
        scope: ".reader",
        swipeTarget: document.querySelector(".reader"),
        anchor: document.querySelector(".reciter-row") || document.querySelector(".reader-head"),
        budget: quranBudget,
        onShow: function (i, byUser) {
          if (!byUser) return;
          var r = document.querySelector(".reader");
          if (!r) return;
          var top = r.getBoundingClientRect().top + window.scrollY - 116;
          window.scrollTo(0, Math.max(0, top));
        }
      });
    }).catch(function () {
      if (currentSurah !== num) return;
      wrap.innerHTML = '<p class="loading">تعذّر تحميل السورة. تحقّق من الاتصال ثم أعد المحاولة.</p>';
    });
  }

  function highlight(n) {
    goToPageOfAyah(n);
    $$(".m-ayah").forEach(function (el) {
      el.classList.toggle("is-active", +el.dataset.n === n);
    });
    var active = $('.m-ayah[data-n="' + n + '"]');
    if (active) {
      var r = active.getBoundingClientRect();
      if (r.top < 90 || r.bottom > window.innerHeight - 40) {
        active.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }
  }

  function clearHighlight() {
    $$(".m-ayah").forEach(function (el) { el.classList.remove("is-active"); });
  }

  function setPlayAllState(on) {
    var btn = $("#play-all");
    if (!btn) return;
    btn.classList.toggle("is-playing", !!on);
    $("#play-all-label").textContent = on ? "إيقاف" : "تشغيل السورة";
  }

  function stopAudio() {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    playing = { surah: null, n: 0, full: false };
    clearHighlight();
    setPlayAllState(false);
  }

  function playAyah(surah, n) {
    var s = surahCache[surah];
    if (!s) return;
    var ayah = s.ayat[n - 1];
    var url = audioUrl(surah, n);
    if (!ayah || !url) return;
    playing = { surah: surah, n: n, full: false };
    audio.src = url;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { setPlayAllState(false); });
    highlight(n);
    setPlayAllState(false);
  }

  /* السورة كلها من ملف واحد: الصوت متصل من غير سكتة بين الآيات */
  function playSurah() {
    var url = surahAudioUrl(currentSurah);
    if (!url) return;
    playing = { surah: currentSurah, n: 0, full: true };
    clearHighlight();
    audio.src = url;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { setPlayAllState(false); playing.full = false; });
    setPlayAllState(true);
  }

  audio.addEventListener("ended", function () {
    stopAudio();
  });

  audio.addEventListener("error", function () {
    setPlayAllState(false);
  });

  function initQuran() {
    if (!$("#ayahs")) return;
    loadReciters();

    $$(".tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        renderSurah(+tab.dataset.surah);
      });
    });

    var toggle = $("#index-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        setIndexOpen($("#surah-index").hidden);
      });
    }

    var grid = $("#index-grid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        var el = e.target.closest(".surah-chip");
        if (!el) return;
        setIndexOpen(false);
        renderSurah(+el.dataset.surah);
        var sec = $("#quran");
        if (sec) window.scrollTo({ top: sec.offsetTop - 60, behavior: "instant" });
      });
    }

    var search = $("#index-search");
    if (search) {
      search.addEventListener("input", function () {
        var q = normSurahName(search.value);
        var shown = 0;
        $$(".surah-chip").forEach(function (el) {
          var hit = !q || el.dataset.name.indexOf(q) !== -1 || el.dataset.surah === search.value.trim();
          el.hidden = !hit;
          if (hit) shown++;
        });
        var cnt = $("#index-count");
        if (cnt) cnt.textContent = ar(shown) + " سورة";
      });
    }

    $("#ayahs").addEventListener("click", function (e) {
      var el = e.target.closest(".m-ayah");
      if (!el) return;
      var n = +el.dataset.n;
      if (playing.surah === currentSurah && playing.n === n && !audio.paused) {
        stopAudio();
        return;
      }
      playAyah(currentSurah, n);
    });

    $("#ayahs").addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var el = e.target.closest(".m-ayah");
      if (!el) return;
      e.preventDefault();
      playAyah(currentSurah, +el.dataset.n);
    });

    $("#play-all").addEventListener("click", function () {
      if (playing.full && !audio.paused) {
        stopAudio();
        return;
      }
      playSurah();
    });

    var sel = $("#reciter");
    if (sel) {
      sel.addEventListener("change", function () {
        var id = sel.value;
        reciter = reciters.filter(function (r) { return r.id === id; })[0] || reciter;
        try { localStorage.setItem(K_RECITER, id); } catch (e) {}
        updateReaderFoot();
        var wasPlaying = playing.full && !audio.paused;
        stopAudio();
        if (wasPlaying) playSurah();
      });
    }

    /* رابط من البحث: /quran/#s2:152 يفتح السورة على الآية نفسها */
    var hm = /^#s(\d{1,3})(?::(\d{1,3}))?$/.exec(location.hash || "");
    if (hm && +hm[1] >= 1 && +hm[1] <= 114) {
      var sn = +hm[1], an = hm[2] ? +hm[2] : 0;
      renderSurah(sn).then(function () {
        if (currentSurah !== sn) return;
        var qsec = $("#quran");
        if (qsec) window.scrollTo({ top: qsec.offsetTop - 60, behavior: "instant" });
        if (!an) return;
        highlight(an);
        var ay = $('.m-ayah[data-n="' + an + '"]');
        if (ay) {
          ay.scrollIntoView({ block: "center", behavior: "instant" });
          ay.classList.add("is-target");
          setTimeout(function () { ay.classList.remove("is-target"); }, 2600);
        }
      }).catch(function () {});
      return;
    }

    var section = $("#quran");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            io.disconnect();
            renderSurah(currentSurah);
          }
        });
      }, { rootMargin: "300px" });
      io.observe(section);
    } else {
      renderSurah(currentSurah);
    }
  }

  /* ------------------------------------------------------------------ *
   *  الختمة المشتركة — Firebase Firestore (REST)
   * ------------------------------------------------------------------ */
  var FS_PROJECT = "khatma-mustafa";
  var FS_KEY = "AIzaSyAabovYNjSzPKwuyxoRdLfHcvkdFVaijAo";
  var FS_BASE = "https://firestore.googleapis.com/v1/projects/" + FS_PROJECT +
    "/databases/(default)/documents/khatma";
  var TOTAL_JUZ = 30;

  var khatma = { state: {}, meta: { completed: 0, totals: {}, rounds: [] }, ok: false, lastLoad: 0, archiving: false, stale: false };
  var juzCache = {};
  var openJuz = 0;

  /* ---------- نسخة محلية من الختمة: الصفحة تفتح وتتحفظ من غير نت ---------- */
  var K_CACHE = "khatma-cache", K_PENDING = "khatma-pending";

  function saveCache() {
    try {
      localStorage.setItem(K_CACHE, JSON.stringify({ state: khatma.state, meta: khatma.meta, at: Date.now() }));
    } catch (e) {}
  }
  function loadCache() {
    try {
      var o = JSON.parse(localStorage.getItem(K_CACHE) || "null");
      if (o && o.state && typeof o.state === "object") {
        khatma.state = o.state;
        if (o.meta) khatma.meta = o.meta;
        khatma.ok = true;
        khatma.stale = true;
        return true;
      }
    } catch (e) {}
    return false;
  }
  function pendingList() {
    try { var l = JSON.parse(localStorage.getItem(K_PENDING) || "[]"); return Array.isArray(l) ? l : []; }
    catch (e) { return []; }
  }
  function setPending(l) { try { localStorage.setItem(K_PENDING, JSON.stringify(l)); } catch (e) {} }
  function queueOp(op) {
    op.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    var l = pendingList(); l.push(op); setPending(l);
  }
  function dropPending(id) {
    setPending(pendingList().filter(function (x) { return x.id !== id; }));
  }
  function flushPending() {
    var l = pendingList();
    if (!l.length) return Promise.resolve();
    return l.reduce(function (chain, op) {
      return chain.then(function () {
        var p;
        if (op.t === "done") p = fsWrite(op.juz, op.payload);
        else if (op.t === "del") p = fsDelete(op.juz);
        else if (op.t === "credit") p = creditReader(op.name);
        else p = Promise.resolve();
        return p.then(function () { dropPending(op.id); });
      });
    }, Promise.resolve()).catch(function () {});
  }
  function syncKhatma() {
    return flushPending().then(function () { return fsLoad(); });
  }

  var clientId = (function () {
    try {
      var id = localStorage.getItem("khatma-client");
      if (!id) {
        id = Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem("khatma-client", id);
      }
      return id;
    } catch (e) { return "anon"; }
  })();

  function mine() {
    try { return JSON.parse(localStorage.getItem("khatma-mine") || "{}"); }
    catch (e) { return {}; }
  }
  function setMine(map) {
    try { localStorage.setItem("khatma-mine", JSON.stringify(map)); } catch (e) {}
  }
  function docId(juz) { return ("0" + juz).slice(-2); }

  function parseDoc(d) {
    var f = d.fields || {};
    return {
      name: (f.name && f.name.stringValue) || "",
      done: !!(f.done && f.done.booleanValue),
      ts: Number((f.ts && f.ts.integerValue) || 0)
    };
  }

  function fsLoad() {
    return fetch(FS_BASE + "?key=" + FS_KEY + "&pageSize=100", { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("read " + r.status);
        return r.json();
      })
      .then(function (data) {
        var st = {};
        var meta = { completed: 0, totals: {}, rounds: [] };
        (data.documents || []).forEach(function (d) {
          var id = d.name.split("/").pop();
          var f = d.fields || {};
          var juz = parseInt(id, 10);
          if (juz >= 1 && juz <= TOTAL_JUZ) { st[juz] = parseDoc(d); return; }
          if (id === "counter") {
            meta.completed = Number((f.completed && f.completed.integerValue) || 0);
          } else if (id.indexOf("t-") === 0) {
            meta.totals[id.slice(2)] = {
              name: (f.n && f.n.stringValue) || id.slice(2),
              count: Number((f.c && f.c.integerValue) || 0)
            };
          } else if (id.indexOf("round-") === 0) {
            meta.rounds.push({
              n: Number((f.n && f.n.integerValue) || 0),
              at: Number((f.at && f.at.integerValue) || 0),
              readers: (f.readers && f.readers.stringValue) || ""
            });
          }
        });
        meta.rounds.sort(function (a, b) { return b.n - a.n; });
        khatma.state = st;
        khatma.meta = meta;
        khatma.ok = true;
        khatma.stale = false;
        khatma.lastLoad = Date.now();
        saveCache();
        renderKhatma();
        if (openJuz) updateSheetFoot();
      });
  }

  function fsWrite(juz, fields) {
    var id = docId(juz);
    var body = { fields: {} };
    var mask = [];
    Object.keys(fields).forEach(function (k) {
      var v = fields[k];
      mask.push("updateMask.fieldPaths=" + encodeURIComponent(k));
      if (typeof v === "boolean") body.fields[k] = { booleanValue: v };
      else if (typeof v === "number") body.fields[k] = { integerValue: String(v) };
      else body.fields[k] = { stringValue: String(v) };
    });
    return fetch(FS_BASE + "/" + id + "?key=" + FS_KEY + "&" + mask.join("&"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) throw new Error("write " + r.status);
      return r.json();
    }).then(function (d) {
      khatma.state[juz] = parseDoc(d);
      return d;
    });
  }

  function fsDelete(juz) {
    return fetch(FS_BASE + "/" + docId(juz) + "?key=" + FS_KEY, { method: "DELETE" })
      .then(function (r) {
        if (!r.ok) throw new Error("delete " + r.status);
        delete khatma.state[juz];
      });
  }

  /* ---------- أسماء وعدّ الختمات ---------- */
  var AR_DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g;
  function normName(v) {
    return String(v || "")
      .replace(AR_DIAC, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/\u0640/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function nameHash(v) {
    var h = 5381;
    for (var i = 0; i < v.length; i++) h = ((h << 5) + h + v.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  /* الاسم المطبَّع + بصمة قصيرة من الاسم الأصلي، عشان اسمين مختلفين ما يندمجوش في عدّاد واحد */
  function nameSlug(v) {
    var raw = String(v == null ? "" : v).trim();
    var n = normName(raw).replace(/[^\u0600-\u06FF\p{L}\p{N}]+/gu, "_").toLowerCase();
    return (n || "zaer") + "~" + nameHash(raw);
  }
  function pluralTimes(n) {
    if (n === 1) return "مرة واحدة";
    if (n === 2) return "مرتين";
    if (n >= 3 && n <= 10) return ar(n) + " مرات";
    return ar(n) + " مرة";
  }
  function pluralJuz(n) {
    if (n === 1) return "جزء واحد";
    if (n === 2) return "جزآن";
    if (n >= 3 && n <= 10) return ar(n) + " أجزاء";
    return ar(n) + " جزءًا";
  }

  var DOC_ROOT = "projects/" + FS_PROJECT + "/databases/(default)/documents/khatma";
  function fsCommit(writes) {
    return fetch("https://firestore.googleapis.com/v1/projects/" + FS_PROJECT +
      "/databases/(default)/documents:commit?key=" + FS_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ writes: writes })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.error) { var e = new Error(d.error.status || "commit"); e.status = d.error.status; throw e; }
      return d;
    });
  }

  function creditReader(name) {
    var slug = nameSlug(name);
    var doc = DOC_ROOT + "/t-" + slug;
    return fsCommit([
      { update: { name: doc, fields: { n: { stringValue: String(name).slice(0, 40) } } }, updateMask: { fieldPaths: ["n"] } },
      { transform: { document: doc, fieldTransforms: [{ fieldPath: "c", increment: { integerValue: "1" } }] } }
    ]).catch(function () { /* العدّ الإجمالي ليس حرجًا لإتمام الحفظ */ });
  }

  function archiveRoundIfComplete() {
    var st = khatma.state;
    var done = 0, readers = [];
    for (var j = 1; j <= TOTAL_JUZ; j++) {
      if (st[j] && st[j].done) { done++; if (st[j].name) readers.push(st[j].name); }
    }
    if (done < TOTAL_JUZ || khatma.archiving) return Promise.resolve(false);
    khatma.archiving = true;

    var next = (khatma.meta.completed || 0) + 1;
    var summary = [];
    var seen = {};
    readers.forEach(function (nm) {
      var s = nameSlug(nm);
      seen[s] = (seen[s] || 0) + 1;
    });
    Object.keys(seen).forEach(function (s) {
      summary.push((khatma.meta.totals[s] && khatma.meta.totals[s].name) || s + ":" + seen[s]);
    });
    var readersText = Object.keys(seen).map(function (s) {
      var nm = "";
      for (var j = 1; j <= TOTAL_JUZ; j++) {
        if (st[j] && st[j].done && nameSlug(st[j].name || "زائر") === s) { nm = st[j].name || "زائر"; break; }
      }
      return nm + " " + ar(seen[s]);
    }).join(" · ");

    return fsCommit([{
      update: {
        name: DOC_ROOT + "/round-" + next,
        fields: {
          n: { integerValue: String(next) },
          at: { integerValue: String(Date.now()) },
          readers: { stringValue: readersText }
        }
      },
      currentDocument: { exists: false }
    }]).then(function () {
      return fsCommit([{
        transform: {
          document: DOC_ROOT + "/counter",
          fieldTransforms: [{ fieldPath: "completed", increment: { integerValue: "1" } }]
        }
      }]);
    }).then(function () {
      var dels = [];
      for (var j2 = 1; j2 <= TOTAL_JUZ; j2++) {
        if (st[j2]) dels.push(fsDelete(j2).catch(function () {}));
      }
      return Promise.all(dels);
    }).then(function () {
      khatma.archiving = false;
      return true;
    }).catch(function (e) {
      khatma.archiving = false;
      if (e && e.status === "ALREADY_EXISTS") return false;
      throw e;
    });
  }

  var RESERVE_MS = 3 * 24 * 60 * 60 * 1000;
  function isExpired(s) {
    return !!(s && !s.done && s.ts && (Date.now() - s.ts > RESERVE_MS));
  }
  function cellLabel(juz) {
    var s = khatma.state[juz];
    var myMap = mine();
    if (!s) return { cls: "", text: "متاح" };
    if (s.done) return { cls: "done", text: "خلص" + (s.name ? " · " + s.name : "") };
    if (isExpired(s)) return { cls: "", text: "متاح" };
    if (myMap[juz]) return { cls: "claimed mine", text: "كمّل قراءتك" };
    return { cls: "claimed", text: "محجوز" + (s.name ? " · " + s.name : "") };
  }

  /* مقطع من سطر الإحصاء: التسمية عربية، والرقم معزول بـ LRI/PDI حتى لا ينفصل */
  function statSeg(label, value) {
    return '<span class="stat">' + label + ' <bdi>\u2066' + value + '\u2069</bdi></span>';
  }

  function completedSeg() {
    return statSeg("ختمات مكتملة", ar((khatma.meta && khatma.meta.completed) || 0));
  }

  function statsHTML(doneCount, claimedCount) {
    var dot = '<span class="dot" aria-hidden="true">\u00b7</span>';
    var out = [];
    if (doneCount !== null) {
      out.push('<span class="stat">خلص ' + ar(doneCount) + ' من ' + ar(TOTAL_JUZ) + '</span>');
      out.push(dot);
      out.push(statSeg("محجوز", ar(claimedCount)));
      out.push(dot);
      out.push(statSeg("متبقٍ", ar(TOTAL_JUZ - doneCount)));
      out.push(dot);
    }
    out.push(completedSeg());
    return out.join("");
  }

  function renderKhatma() {
    var grid = $("#juz-grid");
    var st = khatma.state;
    var doneCount = 0, claimedCount = 0;

    grid.innerHTML = "";
    grid.setAttribute("aria-busy", "false");

    if (!khatma.ok) {
      grid.innerHTML = '<p class="loading" style="grid-column:1/-1">الختمة تحتاج اتصالًا بالإنترنت لعرض الحجوزات.</p>';
      $("#khatma-stats").innerHTML = statsHTML(null) +
        '<span class="dot" aria-hidden="true">\u00b7</span><span class="stat">لا توجد بيانات مشتركة الآن</span>';
      renderExtras();
      $("#khatma-fill").style.width = "0%";
      return;
    }

    for (var j = 1; j <= TOTAL_JUZ; j++) {
      var s = st[j];
      var info = cellLabel(j);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "juz" + (info.cls ? " " + info.cls : "");
      b.dataset.juz = j;
      if (s && !isExpired(s)) {
        if (s.done) doneCount++; else claimedCount++;
      }
      var n = document.createElement("span");
      n.className = "n";
      n.textContent = ar(j);
      var w = document.createElement("span");
      w.className = "who";
      w.textContent = info.text;
      b.appendChild(n);
      b.appendChild(w);
      b.setAttribute("aria-label", "الجزء " + ar(j) + " — " + info.text + ". اضغط للقراءة");
      grid.appendChild(b);
    }

    var pct = Math.round((doneCount / TOTAL_JUZ) * 100);
    $("#khatma-fill").style.width = pct + "%";
    $("#khatma-bar").setAttribute("aria-valuenow", String(doneCount));
    $("#khatma-stats").innerHTML = statsHTML(doneCount, claimedCount);
    $("#khatma-updated").textContent = "آخر تحديث " + new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });

    renderExtras();
  }

  function renderExtras() {
    var meta = khatma.meta || { completed: 0, totals: {}, rounds: [] };

    var ms = $("#khatma-milestone");
    if (meta.completed > 0) {
      ms.hidden = false;
      ms.textContent = "اكتملت الختمة " + pluralTimes(meta.completed) + " — تقبّل الله";
    } else {
      ms.hidden = true;
    }

    var rows = Object.keys(meta.totals).map(function (k) { return meta.totals[k]; })
      .filter(function (e) { return e && e.count > 0; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, 5);

    var box = $("#most-read");
    var list = $("#most-read-list");
    box.hidden = false;
    list.innerHTML = "";
    if (rows.length) {
      rows.forEach(function (e) {
        var li = document.createElement("li");
        var nm = document.createElement("span");
        nm.textContent = e.name;
        var c = document.createElement("span");
        c.className = "c";
        c.textContent = pluralJuz(e.count);
        li.appendChild(nm);
        li.appendChild(c);
        list.appendChild(li);
      });
    } else {
      var e0 = document.createElement("li");
      e0.className = "empty";
      e0.textContent = "لسه محدش قرأ جزء";
      list.appendChild(e0);
    }

    var arch = $("#khatma-archive");
    var alist = $("#archive-list");
    arch.hidden = false;
    alist.innerHTML = "";
    if (meta.rounds.length) {
      meta.rounds.slice(0, 12).forEach(function (r) {
        var li = document.createElement("li");
        var d = new Date(r.at || Date.now());
        var dateTxt = d.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
        var b = document.createElement("b");
        b.textContent = "الختمة " + ar(r.n);
        li.appendChild(b);
        li.appendChild(document.createTextNode(" — " + dateTxt + (r.readers ? " — " + r.readers : "")));
        alist.appendChild(li);
      });
    } else {
      var a0 = document.createElement("li");
      a0.className = "empty";
      a0.textContent = "لسه مفيش ختمة مكتملة";
      alist.appendChild(a0);
    }
  }

  function setKhatmaStatus(msg, isError) {
    var el = $("#khatma-status");
    el.textContent = msg || "";
    el.classList.toggle("error", !!isError);
  }

  /* نافذة صغيرة لطلب الاسم */
  function modal(opts) {
    var back = document.createElement("div");
    back.className = "modal-back";
    var box = document.createElement("div");
    box.className = "modal";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");

    var h = document.createElement("p");
    h.className = "modal-title";
    h.textContent = opts.title;
    box.appendChild(h);

    if (opts.text) {
      var p = document.createElement("p");
      p.className = "modal-text";
      p.textContent = opts.text;
      box.appendChild(p);
    }

    var input = null;
    if (opts.input) {
      input = document.createElement("input");
      input.type = "text";
      input.maxLength = 40;
      input.className = "modal-input";
      input.placeholder = opts.input;
      input.setAttribute("aria-label", opts.input);
      box.appendChild(input);
    }

    var row = document.createElement("div");
    row.className = "modal-actions";
    opts.buttons.forEach(function (btn) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = btn.primary ? "primary" : "ghost";
      b.textContent = btn.label;
      b.addEventListener("click", function () {
        var val = input ? input.value.trim() : "";
        close();
        btn.onClick(val);
      });
      row.appendChild(b);
    });
    box.appendChild(row);

    function close() {
      if (back.parentNode) back.parentNode.removeChild(back);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    back.appendChild(box);
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(back);
    if (input) setTimeout(function () { input.focus(); }, 60);
    else setTimeout(function () { var f = box.querySelector("button"); if (f) f.focus(); }, 60);
  }

  /* ---------- قارئ الجزء ---------- */
  function loadJuz(n) {
    if (juzCache[n]) return Promise.resolve(juzCache[n]);
    return fetch("/data/juz/" + docId(n) + ".json", { cache: "force-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("juz " + r.status);
        return r.json();
      })
      .then(function (d) { juzCache[n] = d; return d; });
  }

  function renderJuzBody(data) {
    var body = $("#sheet-body");
    var page = document.createElement("div");
    page.className = "mushaf";
    data.items.forEach(function (it) {
      if (it.k === "s") {
        var h = document.createElement("div");
        h.className = "surah-head";
        h.textContent = "سورة " + it.name;
        page.appendChild(h);
        return;
      }
      var a = document.createElement("span");
      a.className = "m-ayah";
      a.setAttribute("data-s", it.s);
      a.setAttribute("data-n", it.n);
      a.setAttribute("data-page", pageOf(it.s, it.n) || "");
      a.textContent = it.t;
      page.appendChild(a);
      var end = document.createElement("span");
      end.className = "m-end";
      end.setAttribute("role", "img");
      end.setAttribute("aria-label", "آية " + ar(it.n));
      end.textContent = ar(it.n);
      page.appendChild(end);
      page.appendChild(document.createTextNode(" "));
    });
    body.innerHTML = "";
    body.appendChild(page);
    body.scrollTop = 0;
    var sheet = $("#juz-sheet");
    juzState = setupPages(page, {
      scope: "#juz-sheet",
      swipeTarget: body,
      anchor: sheet.querySelector(".sheet-head"),
      budget: juzBudget,
      onShow: function () { body.scrollTop = 0; }
    });
  }

  function sheetMsg(msg, isError) {
    var el = $("#sheet-status");
    el.textContent = msg || "";
    el.classList.toggle("error", !!isError);
  }

  function updateSheetFoot() {
    var juz = openJuz;
    if (!juz) return;
    var s = khatma.state[juz];
    var myMap = mine();
    var action = $("#sheet-action");
    var release = $("#sheet-release");
    var reserveBtn = $("#sheet-reserve");
    var stateEl = $("#sheet-state");

    release.hidden = !(s && (myMap[juz] || isExpired(s)));

    if (!khatma.ok) {
      stateEl.textContent = "لا اتصال بالخادم المشترك الآن";
      action.disabled = true;
      action.textContent = "خلصت القراءة";
      release.hidden = true;
      reserveBtn.hidden = true;
      return;
    }
    action.disabled = false;
    reserveBtn.hidden = true;

    if (s && s.done) {
      stateEl.textContent = "خلص" + (s.name ? " — " + s.name : "");
      action.textContent = "تمّت القراءة";
      action.disabled = true;
      release.hidden = !myMap[juz];
    } else if (s && !isExpired(s) && myMap[juz]) {
      stateEl.textContent = "محجوز باسمك — كمّل قراءتك";
      action.textContent = "كمّل قراءتك";
      release.hidden = false;
    } else if (s && !isExpired(s)) {
      stateEl.textContent = "محجوز" + (s.name ? " — " + s.name : "");
      action.textContent = "خلصت القراءة";
      action.disabled = true;
      release.hidden = true;
    } else {
      stateEl.textContent = s ? "الحجز اتفضّى — متاح" : "متاح";
      action.textContent = "خلصت القراءة";
      release.hidden = !s;
      reserveBtn.hidden = false;
    }
  }

  function openJuzReader(juz) {
    openJuz = juz;
    var sheet = $("#juz-sheet");
    $("#sheet-juz").textContent = "الجزء " + ar(juz);
    $("#sheet-body").innerHTML = '<p class="loading">جارٍ تحميل الجزء…</p>';
    sheetMsg("");
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
    updateSheetFoot();
    loadJuz(juz).then(function (d) {
      if (openJuz !== juz) return;
      return loadPages().then(function () {
        if (openJuz !== juz) return;
        renderJuzBody(d);
      });
    }).catch(function () {
      if (openJuz !== juz) return;
      $("#sheet-body").innerHTML = '<p class="loading">تعذّر تحميل نص الجزء. تحقّق من الاتصال وأعد المحاولة.</p>';
    });
  }

  function closeSheet() {
    openJuz = 0;
    $("#juz-sheet").hidden = true;
    document.body.classList.remove("sheet-open");
  }

  function markDone(juz, name) {
    var payload = { done: true, doneTs: Date.now() };
    if (name) payload.name = name;

    /* الحفظ على الجهاز الأول، عشان يشتغل من غير نت */
    var prev = khatma.state[juz] || {};
    khatma.state[juz] = { name: prev.name || name || "", done: true, ts: payload.doneTs };
    khatma.ok = true;
    if (name) { var m = mine(); m[juz] = name; setMine(m); }
    saveCache();
    renderKhatma();
    updateSheetFoot();
    closeSheet();
    var grid = $("#khatma");
    if (grid) window.scrollTo({ top: grid.offsetTop - 60, behavior: "smooth" });
    setKhatmaStatus("تمّ الجزء " + ar(juz) + ". تقبّل الله.");

    var who = prev.name || name || "زائر";
    return fsWrite(juz, payload).then(function () {
      creditReader(who).then(function () { fsLoad().catch(function () {}); });
      return archiveRoundIfComplete().then(function (archived) {
        if (archived) {
          fsLoad().catch(function () {});
          setKhatmaStatus("تمّت الختمة كاملة. تقبّل الله، وبدأت ختمة جديدة.");
        }
      }).catch(function () {});
    }).catch(function () {
      queueOp({ t: "done", juz: juz, payload: payload });
      queueOp({ t: "credit", name: who });
      setKhatmaStatus("تمّ الجزء " + ar(juz) + " على جهازك، وهيتزامن مع الختمة أول ما النت يرجع.");
    });
  }

  function reserve(juz, name) {
    var payload = { done: false, name: name || "زائر", ts: Date.now() };

    khatma.state[juz] = { name: payload.name, done: false, ts: payload.ts };
    khatma.ok = true;
    var m = mine(); m[juz] = payload.name; setMine(m);
    saveCache();
    renderKhatma();
    updateSheetFoot();
    setKhatmaStatus("الجزء " + ar(juz) + " محجوز باسمك. اقرأه وبعدين اضغط «خلصت القراءة».");

    return fsWrite(juz, payload).then(function () {
      closeSheet();
    }).catch(function () {
      queueOp({ t: "done", juz: juz, payload: payload });
      setKhatmaStatus("الحجز اتحفظ على جهازك، وهيتزامن أول ما النت يرجع.");
      closeSheet();
    });
  }

  function initKhatma() {
    var grid = $("#juz-grid");
    if (!grid) return;

    if (loadCache()) renderKhatma();
    grid.addEventListener("click", function (e) {
      var el = e.target.closest(".juz");
      if (!el) return;
      openJuzReader(+el.dataset.juz);
    });

    $("#sheet-close").addEventListener("click", closeSheet);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && openJuz) closeSheet();
    });

    $("#sheet-action").addEventListener("click", function () {
      var juz = openJuz;
      if (!juz) return;
      if (!khatma.ok) { sheetMsg("لا اتصال بالخادم المشترك الآن.", true); return; }
      var s = khatma.state[juz];
      if (s && s.done) return;
      if (s && !isExpired(s) && !mine()[juz]) {
        sheetMsg("الجزء ده محجوز" + (s.name ? " باسم " + s.name : "") + ". استنى لحد ما يتفضّى.", true);
        return;
      }
      var myMap = mine();
      if (s && (myMap[juz] || s.name)) {
        markDone(juz, null);
        return;
      }
      modal({
        title: "الجزء " + ar(juz),
        text: "اكتب اسمك ليظهر مع الجزء في الختمة، أو اتركه فارغًا.",
        input: "اسمك (اختياري)",
        buttons: [
          { label: "خلصت القراءة", primary: true, onClick: function (name) { markDone(juz, name || "زائر"); } },
          { label: "إلغاء", onClick: function () { sheetMsg(""); } }
        ]
      });
    });

    $("#sheet-release").addEventListener("click", function () {
      var juz = openJuz;
      if (!juz) return;
      delete khatma.state[juz];
      var m = mine(); delete m[juz]; setMine(m);
      saveCache();
      renderKhatma();
      updateSheetFoot();
      sheetMsg("أُلغي حجز الجزء " + ar(juz) + ".");
      fsDelete(juz).catch(function () { queueOp({ t: "del", juz: juz }); });
    });

    $("#sheet-reserve").addEventListener("click", function () {
      var juz = openJuz;
      if (!juz) return;
      if (!khatma.ok) { sheetMsg("لا اتصال بالخادم المشترك الآن.", true); return; }
      var s = khatma.state[juz];
      if (s && s.done) return;
      if (s && !isExpired(s) && !mine()[juz]) {
        sheetMsg("الجزء ده محجوز" + (s.name ? " باسم " + s.name : "") + ".", true);
        return;
      }
      modal({
        title: "حجز الجزء " + ar(juz),
        text: "اكتب اسمك، وبيظهر مع الجزء لحد ما تخلصه.",
        input: "اسمك (اختياري)",
        buttons: [
          { label: "احجزه", primary: true, onClick: function (name) { reserve(juz, name || "زائر"); } },
          { label: "إلغاء", onClick: function () { sheetMsg(""); } }
        ]
      });
    });

    $("#khatma-refresh").addEventListener("click", function () {
      setKhatmaStatus("جارٍ التحديث…");
      syncKhatma().then(function () { setKhatmaStatus(""); })
        .catch(function () {
          khatma.ok = false; renderKhatma();
          setKhatmaStatus("تعذّر الاتصال بخادم الختمة المشترك. الحجوزات محفوظة على الخادم، والمشكلة في الاتصال الآن.", true);
        });
    });

    syncKhatma().catch(function () {
      renderKhatma();
      if (khatma.ok) {
        setKhatmaStatus("بتشوف آخر نسخة محفوظة على جهازك. هتتحدّث أول ما النت يرجع.", true);
      } else {
        setKhatmaStatus("الختمة محتاجة نت أول مرة. بعد كده بتفتح من جهازك.", true);
      }
    });

    window.addEventListener("online", function () {
      syncKhatma().then(function () { setKhatmaStatus(""); }).catch(function () {});
    });

    var section = $("#khatma");
    var visible = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
      }, { threshold: 0.15 }).observe(section);
    } else { visible = true; }

    setInterval(function () {
      if (visible && !document.hidden && Date.now() - khatma.lastLoad > 90000) {
        fsLoad().catch(function () {});
      }
    }, 30000);

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && Date.now() - khatma.lastLoad > 60000) fsLoad().catch(function () {});
    });
  }

  /* ------------------------------------------------------------------ *
   *  السبحة
   * ------------------------------------------------------------------ */
  function initTasbih() {
    var countEl = $("#count");
    if (!countEl) return;
    var noteEl = $("#tasbih-note");
    var total = 0, session = 0, target = 33;
    try {
      total = +(localStorage.getItem("tasbih-total") || 0) || 0;
      target = +(localStorage.getItem("tasbih-target") || 33) || 33;
    } catch (e) {}

    function paint() {
      countEl.textContent = ar(session);
      noteEl.textContent = "هذه الجلسة: " + ar(session) + " · المجموع على هذا الجهاز: " + ar(total) +
        (target ? " · الهدف " + ar(target) : "");
      $$(".chip").forEach(function (c) {
        c.classList.toggle("is-active", +c.dataset.target === target);
      });
    }

    $("#counter").addEventListener("click", function () {
      session++; total++;
      try { localStorage.setItem("tasbih-total", String(total)); } catch (e) {}
      if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
      paint();
    });

    $$(".chip").forEach(function (c) {
      c.addEventListener("click", function () {
        target = +c.dataset.target;
        try { localStorage.setItem("tasbih-target", String(target)); } catch (e) {}
        paint();
      });
    });

    $("#reset-count").addEventListener("click", function () {
      session = 0;
      paint();
    });

    paint();
  }

  /* ------------------------------------------------------------------ *
   *  بطاقة المشاركة
   * ------------------------------------------------------------------ */
  var CARD_URL = "https://mustafa-abdelrahim.github.io";

  function drawCard() {
    var c = $("#card-canvas");
    var ctx = c.getContext("2d");
    var W = c.width, H = c.height;

    return Promise.all([
      document.fonts.load('400 60px "Amiri Quran"'),
      document.fonts.load('700 30px "Tajawal"'),
      document.fonts.load('400 30px "Tajawal"')
    ]).catch(function () {}).then(function () {
      ctx.direction = "rtl";
      ctx.textAlign = "center";

      // خلفية
      ctx.fillStyle = "#faf7f0";
      ctx.fillRect(0, 0, W, H);

      // إطار مزدوج
      ctx.strokeStyle = "#b8912f";
      ctx.lineWidth = 3;
      ctx.strokeRect(46, 46, W - 92, H - 92);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(184,145,47,.5)";
      ctx.strokeRect(62, 62, W - 124, H - 124);

      // زخرفة علوية
      ctx.save();
      ctx.translate(W / 2, 168);
      ctx.strokeStyle = "#b8912f";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = (Math.PI / 4) * i;
        var r = i % 2 === 0 ? 34 : 15;
        var x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // الاسم
      ctx.fillStyle = "#0f3d2e";
      ctx.font = '400 76px "Amiri Quran", serif';
      ctx.font = '400 58px "Amiri Quran", serif';
      ctx.fillText("مصطفى أحمد موسى عبد الرحيم", W / 2, 330);
      ctx.fillText("وشيرين محمد موسى عبد الرحيم", W / 2, 415);

      // السطر
      ctx.fillStyle = "#b8912f";
      ctx.font = '500 40px "Tajawal", sans-serif';
      ctx.fillText("صدقة جارية على روحهما", W / 2, 532);

      // فاصل
      ctx.strokeStyle = "rgba(184,145,47,.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 110, 584);
      ctx.lineTo(W / 2 + 110, 584);
      ctx.stroke();

      // الآية
      ctx.fillStyle = "#1a5540";
      ctx.font = '400 54px "Amiri Quran", serif';
      var lines = [
        "يَا أَيَّتُهَا النَّفْسُ الْمُطْمَئِنَّةُ",
        "ارْجِعِي إِلَىٰ رَبِّكِ رَاضِيَةً مَرْضِيَّةً",
        "فَادْخُلِي فِي عِبَادِي وَادْخُلِي جَنَّتِي"
      ];
      lines.forEach(function (ln, i) {
        ctx.fillText(ln, W / 2, 690 + i * 104);
      });

      ctx.fillStyle = "#6d7b73";
      ctx.font = '400 30px "Tajawal", sans-serif';
      ctx.fillText("سورة الفجر من ٢٧ إلى ٣٠", W / 2, 1010);

      // دعاء
      ctx.fillStyle = "#b8912f";
      ctx.font = '400 46px "Amiri Quran", serif';
      ctx.fillText("اللَّهُمَّ اغْفِرْ لَهُمَا وَارْحَمْهُمَا", W / 2, 1128);

      // الرابط
      ctx.fillStyle = "#0f3d2e";
      ctx.font = '500 32px "Tajawal", sans-serif';
      ctx.direction = "ltr";
      ctx.fillText(CARD_URL.replace("https://", ""), W / 2, 1234);
      ctx.direction = "rtl";
    });
  }

  function initShare() {
    var statusEl = $("#share-status");
    if (!$("#card-canvas")) return;

    drawCard();

    $("#download-card").addEventListener("click", function () {
      var c = $("#card-canvas");
      c.toBlob(function (blob) {
        if (!blob) { statusEl.textContent = "تعذّر إنشاء الصورة على هذا المتصفح."; return; }
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "صدقة-جارية-مصطفى-عبد-الرحيم.png";
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          URL.revokeObjectURL(a.href);
          a.remove();
        }, 1500);
        statusEl.textContent = "حُفظت الصورة في جهازك.";
      }, "image/png");
    });

    $("#share-card").addEventListener("click", function () {
      var c = $("#card-canvas");
      c.toBlob(function (blob) {
        if (!blob) { statusEl.textContent = "تعذّر إنشاء الصورة."; return; }
        var file = new File([blob], "sadaqah.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({
            files: [file],
            title: "صدقة جارية على روح مصطفى أحمد موسى عبد الرحيم وشيرين محمد موسى عبد الرحيم",
            text: "اللهم اغفر لهما وارحمهما — " + CARD_URL
          }).catch(function () {});
        } else if (navigator.share) {
          navigator.share({
            title: "صدقة جارية على روح مصطفى أحمد موسى عبد الرحيم وشيرين محمد موسى عبد الرحيم",
            text: "اللهم اغفر لهما وارحمهما — " + CARD_URL,
            url: CARD_URL
          }).catch(function () {});
        } else {
          window.open("https://wa.me/?text=" + encodeURIComponent("اللهم اغفر لهما وارحمهما — " + CARD_URL), "_blank");
        }
      }, "image/png");
    });

    $("#copy-link").addEventListener("click", function () {
      var link = location.href.split("#")[0];
      function done() { statusEl.textContent = "نُسخ الرابط."; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(done).catch(function () {
          statusEl.textContent = link;
        });
      } else {
        statusEl.textContent = link;
      }
    });
  }


  /* ------------------------------------------------------------------ *
   *  الأذكار والأحاديث — تُحمَّل عند الوصول إليها فقط
   * ------------------------------------------------------------------ */
  var lazyLoaded = {};

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function loadJSON(url, done, fail) {
    fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    }).then(done).catch(fail);
  }

  /* الانتقال لهدف من رابط البحث (#h5، #zk-wake-2، #dua-3…) */
  function openTarget() {
    var id = String(location.hash || "").replace(/^#/, "");
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    var d = el.closest ? el.closest("details") : null;
    if (d) d.open = true;
    setTimeout(function () {
      var t = (el.tagName === "DETAILS" && el.querySelector("summary")) || el;
      var y = t.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top: y < 0 ? 0 : y, behavior: "instant" });
      el.classList.add("is-target");
      setTimeout(function () { el.classList.remove("is-target"); }, 2600);
    }, 90);
  }

  function timesLabel(n) {
    if (n === 1) return "مرة واحدة";
    if (n === 2) return "مرتين";
    return ar(n) + " مرات";
  }

  function renderAdhkar(data) {
    var box = $("#adhkar-body");
    if (!box) return;
    var html = "";
    data.sections.forEach(function (sec) {
      html += '<div class="adhkar-group" id="zk-' + esc(sec.id) + '"><h3 class="adhkar-group-title">' + esc(sec.title) + '</h3><div class="dhikr-list">';
      sec.items.forEach(function (it, i) {
        var src = (it.source ? esc(it.source) + " · " : "") + "حصن المسلم " + ar(it.hisn);
        html += '<div class="dhikr" id="zk-' + esc(sec.id) + '-' + i + '" data-target="' + it.count + '" data-done="0" tabindex="0" role="button" ' +
          'aria-label="اضغط لعدّ الذكر">' +
          '<p class="dhikr-text">' + esc(it.text) + '</p>' +
          '<div class="dhikr-foot">' +
          '<span class="dhikr-times">' + timesLabel(it.count) + '</span>' +
          '<span class="dhikr-src">' + src + '</span>' +
          '<span class="dhikr-tap" aria-live="polite" title="عدد المرات">' +
          '<span class="c-done">٠</span><span class="c-sep">من</span><span class="c-total">' + ar(it.count) + '</span></span>' +
          '</div></div>';
      });
      html += "</div></div>";
    });
    box.innerHTML = html;
    openTarget();
  }

  function tapDhikr(card) {
    var target = Number(card.getAttribute("data-target")) || 1;
    var n = Number(card.getAttribute("data-done")) || 0;
    if (n >= target) { n = 0; card.classList.remove("done"); }
    else {
      n++;
      if (n >= target) card.classList.add("done");
    }
    card.setAttribute("data-done", String(n));
    var el = card.querySelector(".dhikr-tap");
    if (!el) return;
    if (n >= target) {
      el.innerHTML = '<span class="c-done">تم</span><span class="tick">✓</span>';
    } else {
      var d = el.querySelector(".c-done");
      if (d) d.textContent = ar(n);
      var tk = el.querySelector(".tick");
      if (tk) tk.remove();
    }
  }

  function renderHadith(data) {
    var box = $("#hadith-body");
    if (!box) return;
    var html = "";
    data.items.forEach(function (h) {
      var meta = [];
      if (h.narrator) meta.push("عن " + esc(h.narrator));
      if (h.source) meta.push(esc(h.source));
      meta.push("الأربعون النووية " + ar(h.n));
      html += '<details class="h-item" id="h' + h.n + '">' +
        '<summary><span class="h-n">' + ar(h.n) + '</span><span class="h-t">' + esc(h.title) + '</span></summary>' +
        '<div class="h-body"><p class="h-text">' + esc(h.text) + '</p>' +
        '<p class="h-meta">' + meta.join(" · ") + '</p></div></details>';
    });
    box.innerHTML = html;
    openTarget();
  }

  function loadLazy(name) {
    if (lazyLoaded[name]) return;
    lazyLoaded[name] = true;
    var conf = {
      adhkar: { url: "/data/adhkar.json", box: "#adhkar-body", render: renderAdhkar, label: "الأذكار" },
      hadith: { url: "/data/hadith.json", box: "#hadith-body", render: renderHadith, label: "الأحاديث" }
    }[name];
    loadJSON(conf.url, function (data) { conf.render(data); }, function () {
      var box = $(conf.box);
      if (box) box.innerHTML = '<p class="loading">تعذّر تحميل ' + conf.label + '. حاول تحديث الصفحة.</p>';
      lazyLoaded[name] = false;
    });
  }

  function initLazy() {
    var targets = ["adhkar", "hadith"].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!targets.length) return;

    var adBox = $("#adhkar-body");
    if (adBox) {
      adBox.addEventListener("click", function (e) {
        var card = e.target.closest ? e.target.closest(".dhikr") : null;
        if (card) tapDhikr(card);
      });
      adBox.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        var card = e.target.closest ? e.target.closest(".dhikr") : null;
        if (card) { e.preventDefault(); tapDhikr(card); }
      });
    }

    targets.forEach(function (t) { loadLazy(t.id); });
  }

  /* ------------------------------------------------------------------ */
  var PAGE_BY_HASH = {
    "#quran": "/quran/", "#duas": "/duas/", "#adhkar": "/adhkar/",
    "#hadith": "/hadith/", "#khatma": "/khatma/", "#tasbih": "/tasbih/",
    "#share": "/share/"
  };

  /* ------------------------------------------------------------------ *
   *  قائمة ☰
   * ------------------------------------------------------------------ */
  function initMenu() {
    var btn = $("#menu-btn"), panel = $("#menu-panel"), scrim = $("#menu-scrim"), closeBtn = $("#menu-close");
    if (!btn || !panel || !scrim) return;
    var isOpen = false, lastFocus = null, hideTimer = null;

    function focusables() {
      return Array.prototype.slice.call(panel.querySelectorAll("a[href],button:not([disabled])"))
        .filter(function (el) { return el.offsetParent !== null; });
    }
    function setOpen(state) {
      if (state === isOpen) return;
      isOpen = state;
      btn.setAttribute("aria-expanded", state ? "true" : "false");
      document.body.classList.toggle("menu-open", state);
      if (state) {
        clearTimeout(hideTimer);
        lastFocus = document.activeElement;
        panel.hidden = false;
        scrim.hidden = false;
        void panel.offsetWidth;
        panel.classList.add("is-open");
        scrim.classList.add("is-open");
        try { panel.focus({ preventScroll: true }); } catch (e) { panel.focus(); }
      } else {
        panel.classList.remove("is-open");
        scrim.classList.remove("is-open");
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () { panel.hidden = true; scrim.hidden = true; }, 260);
        if (lastFocus && lastFocus.focus) {
          try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
        } else { try { btn.focus({ preventScroll: true }); } catch (e) {} }
      }
    }

    btn.addEventListener("click", function () { setOpen(true); });
    closeBtn.addEventListener("click", function () { setOpen(false); });
    scrim.addEventListener("click", function () { setOpen(false); });
    $$(".drawer-nav a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (!isOpen) return;
      if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); setOpen(false); return; }
      if (e.key !== "Tab") return;
      var f = focusables();
      if (!f.length) { e.preventDefault(); panel.focus(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ------------------------------------------------------------------ *
   *  الإعدادات: الوضع الليلي، حجم الخط، تنبيه الأذكار
   * ------------------------------------------------------------------ */
  var K_THEME = "sadaqah-theme", K_FS = "sadaqah-fs", K_REM = "sadaqah-reminder";
  var REM_HOURS = [[6, "٦ صباحًا"], [9, "٩ صباحًا"], [12, "١٢ ظهرًا"], [15, "٣ عصرًا"], [18, "٦ مساءً"], [21, "٩ مساءً"]];

  function storeGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function applyTheme(dark) {
    if (dark) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", "#232429");
  }
  function applyFs(size) {
    if (size === "s" || size === "l") document.documentElement.setAttribute("data-fs", size);
    else document.documentElement.removeAttribute("data-fs");
  }
  function reminderState() {
    try { var o = JSON.parse(storeGet(K_REM, "{}")); return (o && typeof o === "object") ? o : {}; }
    catch (e) { return {}; }
  }
  function saveReminder(o) { storeSet(K_REM, JSON.stringify(o)); }
  function todayKey() {
    var n = new Date();
    return n.getFullYear() + "-" + (n.getMonth() + 1) + "-" + n.getDate();
  }
  function partOfDay() { return new Date().getHours() < 12 ? "الصباح" : "المساء"; }

  function reminderBar() {
    var bar = document.getElementById("reminder-bar");
    if (bar) return bar;
    bar = document.createElement("div");
    bar.className = "reminder-bar";
    bar.id = "reminder-bar";
    bar.setAttribute("role", "status");
    bar.hidden = true;
    bar.innerHTML =
      '<span class="reminder-text"></span>' +
      '<a class="reminder-link" href="/adhkar/">افتح الأذكار</a>' +
      '<button class="reminder-x" type="button" aria-label="إغلاق التنبيه">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    document.body.appendChild(bar);
    bar.querySelector(".reminder-x").addEventListener("click", function () {
      bar.classList.remove("on");
      setTimeout(function () { bar.hidden = true; }, 300);
    });
    return bar;
  }

  function showReminderBar() {
    var bar = reminderBar();
    bar.querySelector(".reminder-text").textContent = "حان وقت أذكار " + partOfDay() + ".";
    bar.hidden = false;
    requestAnimationFrame(function () { bar.classList.add("on"); });
  }

  function checkReminder() {
    var st = reminderState();
    if (!st.on) return;
    var hour = +st.hour;
    if (!(hour >= 0 && hour <= 23)) hour = 18;
    if (new Date().getHours() < hour) return;
    if (st.last === todayKey()) return;
    st.last = todayKey();
    saveReminder(st);
    showReminderBar();
  }

  var SETTINGS_HTML =
    '<div class="set-row">' +
      '<span class="set-label">الوضع الليلي</span>' +
      '<button class="set-switch set-theme" type="button" role="switch" aria-checked="false" aria-label="الوضع الليلي"><span class="set-knob"></span></button>' +
    '</div>' +
    '<div class="set-row">' +
      '<span class="set-label">حجم الخط</span>' +
      '<div class="set-seg" role="group" aria-label="حجم الخط">' +
        '<button type="button" data-fs="s" aria-pressed="false">صغير</button>' +
        '<button type="button" data-fs="m" aria-pressed="true">عادي</button>' +
        '<button type="button" data-fs="l" aria-pressed="false">كبير</button>' +
      '</div>' +
    '</div>' +
    '<div class="set-row">' +
      '<span class="set-label">تنبيه الأذكار يوميًا</span>' +
      '<button class="set-switch set-rem" type="button" role="switch" aria-checked="false" aria-label="تنبيه الأذكار يوميًا"><span class="set-knob"></span></button>' +
    '</div>' +
    '<div class="set-row set-row-time set-rem-time-row" hidden>' +
      '<span class="set-label">وقت التنبيه</span>' +
      '<select class="set-time set-rem-time" aria-label="وقت التنبيه"></select>' +
    '</div>' +
    '<p class="set-note set-rem-note" hidden></p>';

  /* الإعدادات بتتبني في أي مكان فيه data-settings: الدرج، والصفحة الرئيسية */
  function initSettings() {
    var bodies = Array.prototype.slice.call(document.querySelectorAll("[data-settings]"));
    if (!bodies.length) return;
    var drawerSection = document.getElementById("drawer-settings");
    if (drawerSection) drawerSection.hidden = false;

    var parts = [];

    function paintAll() {
      parts.forEach(function (p) { p.theme(); p.fs(); p.reminder(); });
    }

    bodies.forEach(function (body) {
      body.innerHTML = SETTINGS_HTML;
      var themeBtn = body.querySelector(".set-theme");
      var fsWrap = body.querySelector(".set-seg");
      var remBtn = body.querySelector(".set-rem");
      var timeRow = body.querySelector(".set-rem-time-row");
      var timeSel = body.querySelector(".set-rem-time");
      var note = body.querySelector(".set-rem-note");

      REM_HOURS.forEach(function (h) {
        var o = document.createElement("option");
        o.value = String(h[0]);
        o.textContent = h[1];
        timeSel.appendChild(o);
      });

      function paintTheme() { themeBtn.setAttribute("aria-checked", storeGet(K_THEME, "light") === "dark" ? "true" : "false"); }
      function paintFs() {
        var cur = storeGet(K_FS, "m");
        Array.prototype.forEach.call(fsWrap.querySelectorAll("button"), function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-fs") === cur ? "true" : "false");
        });
      }
      function paintReminder() {
        var st = reminderState();
        remBtn.setAttribute("aria-checked", st.on ? "true" : "false");
        timeRow.hidden = !st.on;
        if (st.on) {
          var hour = +st.hour;
          timeSel.value = String(REM_HOURS.some(function (h) { return h[0] === hour; }) ? hour : 18);
          note.textContent = "التنبيه يظهر جوه الموقع أول ما تفتحه بعد الوقت اللي اخترته. مفيش إشعارات من المتصفح ولا سيرفر.";
          note.hidden = false;
        } else {
          note.hidden = true;
        }
      }

      themeBtn.addEventListener("click", function () {
        var dark = storeGet(K_THEME, "light") !== "dark";
        storeSet(K_THEME, dark ? "dark" : "light");
        applyTheme(dark);
        paintAll();
      });

      fsWrap.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("button[data-fs]") : null;
        if (!b) return;
        var size = b.getAttribute("data-fs");
        storeSet(K_FS, size);
        applyFs(size);
        paintAll();
      });

      remBtn.addEventListener("click", function () {
        var st = reminderState();
        if (st.on) {
          st.on = false;
          saveReminder(st);
          paintAll();
          return;
        }
        st.on = true;
        st.hour = +timeSel.value || 18;
        saveReminder(st);
        paintAll();
      });

      timeSel.addEventListener("change", function () {
        var st = reminderState();
        if (!st.on) return;
        st.hour = +timeSel.value || 18;
        saveReminder(st);
      });

      parts.push({ theme: paintTheme, fs: paintFs, reminder: paintReminder });
    });

    paintAll();
    checkReminder();
    setInterval(checkReminder, 60000);
  }

  /* القسم الحالي: بيتحدد من عنوان الصفحة نفسها، ولو الصفحة مش من الأقسام مفيش قسم بيتظلل */
  function navKey(p) {
    p = String(p || "/").split("#")[0].split("?")[0];
    if (p.slice(-11) === "/index.html") p = p.slice(0, -11);
    if (p.slice(-1) !== "/") p += "/";
    return p.toLowerCase();
  }

  function markNav() {
    var here = navKey(location.pathname);
    var links = $$(".nav a");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute("href") || "";
      var key;
      try { key = navKey(new URL(href, location.href).pathname); } catch (e) { key = navKey(href); }
      if (key === here) {
        a.classList.add("is-current");
        a.setAttribute("aria-current", "page");
      } else {
        a.classList.remove("is-current");
        a.removeAttribute("aria-current");
      }
    }
  }

  /* القسم الحالي يفضل ظاهر في شريط الأقسام، حتى بعد ما الخطوط تتحمّل */
  function centerNav() {
    var current = $(".nav a.is-current");
    var navEl = $(".nav");
    if (!current || !current.scrollIntoView) return;
    try {
      if (navEl) navEl.style.scrollBehavior = "auto";
      current.scrollIntoView({ inline: "center", block: "nearest" });
      if (navEl) navEl.style.scrollBehavior = "";
    } catch (e) {}
  }

  function init() {
    if (document.body.getAttribute("data-page") === "home") {
      var target = PAGE_BY_HASH[location.hash];
      if (target) { location.replace(target); return; }
    }
    markNav();
    centerNav();
    if (window.addEventListener) {
      window.addEventListener("load", centerNav);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(centerNav).catch(function () {});
      }
    }
    initMenu();
    /* زر الرئيسية في الشريط: في الرئيسية نفسها يرجّع لأول الصفحة */
    var homeBtn = document.querySelector('.topbar a[href="/"]');
    if (homeBtn && document.body.getAttribute("data-page") === "home") {
      homeBtn.addEventListener("click", function (e) {
        e.preventDefault();
        try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (err) { window.scrollTo(0, 0); }
      });
    }
    initSettings();
    renderHourlyDua();
    renderDuas();
    initQuran();
    initKhatma();
    initTasbih();
    initShare();
    initLazy();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ------------------------------------------------------------------ *
 *  معلومات اليوم في الرئيسية: التاريخ الهجري وآية وذكر
 *  كلها من ملفات الموقع المحفوظة، فتشتغل من غير نت.
 * ------------------------------------------------------------------ */
(function () {
  var box = document.getElementById("home-deen");
  if (!box) return;

  var dateEl = document.getElementById("deen-date");
  var ayahEl = document.getElementById("deen-ayah");
  var ayahSrc = document.getElementById("deen-ayah-src");
  var dhikrEl = document.getElementById("deen-dhikr");
  var dhikrSrc = document.getElementById("deen-dhikr-src");

  function arabicNum(v) {
    return String(v).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }

  var now = new Date();
  var dayNo = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000) + now.getFullYear() * 400;

  try {
    var hij = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",
      { day: "numeric", month: "long", year: "numeric" }).format(now);
    dateEl.textContent = hij.replace(/\s*هـ\s*$/, "") + " هـ";
  } catch (e) {
    dateEl.textContent = "";
  }

  function loadJSON(url, key, cb) {
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
    if (cached) { try { cb(cached); } catch (e) {} }
    fetch(url, { cache: "force-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) {}
        cb(d);
      })
      .catch(function () {});
  }

  loadJSON("/data/verses.json", "deen-verses", function (d) {
    var list = (d && d.verses) || [];
    if (!list.length) return;
    var v = list[dayNo % list.length];
    ayahEl.textContent = "﴿ " + v.text + " ﴾";
    ayahSrc.textContent = "سورة " + v.surahName + " · الآية " + arabicNum(v.ayah);
  });

  loadJSON("/data/adhkar.json", "deen-adhkar", function (d) {
    var items = [];
    ((d && d.sections) || []).forEach(function (s) {
      (s.items || []).forEach(function (it) {
        if (it && it.text && it.source && it.text.length <= 110) items.push(it);
      });
    });
    if (!items.length) return;
    var pick = items[(dayNo * 7 + 3) % items.length];
    dhikrEl.textContent = pick.text;
    dhikrSrc.textContent = pick.source;
  });
})();
