/* صدقة جارية — الورد اليومي
   آية + ذكر + حديث بيتغيّروا كل يوم بالتاريخ.
   علامة «خلصت» بتتحفظ على جهاز الزائر بس. */
(function () {
  "use strict";

  var K_DONE = "sadaqah-wird-done";
  var state = { verse: null, dhikr: null, hadith: null, section: "" };

  function $(s, r) { return (r || document).querySelector(s); }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function dayIndex() { return Math.floor(Date.now() / 86400000); }
  function isoDate(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  function fetchJson(u) {
    return fetch(u, { cache: "force-cache" }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }

  function readDone() {
    try {
      var raw = localStorage.getItem(K_DONE);
      if (!raw) return { last: "", streak: 0 };
      var o = JSON.parse(raw);
      if (!o || typeof o.last !== "string") return { last: "", streak: 0 };
      return { last: o.last, streak: +o.streak || 0 };
    } catch (e) { return { last: "", streak: 0 }; }
  }

  function writeDone(o) {
    try { localStorage.setItem(K_DONE, JSON.stringify(o)); } catch (e) {}
  }

  function yesterdayIso() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return isoDate(d);
  }

  function init() {
    var root = $("#wird");
    if (!root) return;

    var dateEl = $("#wird-date"), hijEl = $("#wird-hijri");
    var verseEl = $("#wird-verse"), verseMeta = $("#wird-verse-meta");
    var dhikrEl = $("#wird-dhikr"), dhikrMeta = $("#wird-dhikr-meta"), dhikrLink = $("#wird-dhikr-link");
    var hadithEl = $("#wird-hadith"), hadithMeta = $("#wird-hadith-meta"), hadithLink = $("#wird-hadith-link");
    var doneBtn = $("#wird-done"), statusEl = $("#wird-status");

    try {
      dateEl.textContent = new Intl.DateTimeFormat("ar-EG", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
      }).format(new Date());
    } catch (e) {}
    try {
      hijEl.textContent = new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura", {
        day: "numeric", month: "long", year: "numeric"
      }).format(new Date()) + " هـ";
    } catch (e) {}

    Promise.all([
      fetchJson("/data/verses.json"),
      fetchJson("/data/adhkar.json"),
      fetchJson("/data/hadith.json")
    ]).then(function (res) {
      var verses = (res[0] && res[0].verses) || [];
      var adhkar = (res[1] && res[1].sections) || [];
      var hadiths = (res[2] && res[2].items) || [];

      var flat = [];
      adhkar.forEach(function (sec) {
        (sec.items || []).forEach(function (it) {
          flat.push({ text: it.text, count: it.count, source: it.source, link: it.link, section: sec.title });
        });
      });

      var i = dayIndex();
      state.verse = verses.length ? verses[i % verses.length] : null;
      state.dhikr = flat.length ? flat[i % flat.length] : null;
      state.hadith = hadiths.length ? hadiths[i % hadiths.length] : null;

      if (state.verse) {
        verseEl.textContent = state.verse.text;
        verseMeta.textContent = "سورة " + state.verse.surahName + " · الآية " + arNum(String(state.verse.ayah));
      }
      if (state.dhikr) {
        dhikrEl.textContent = state.dhikr.text;
        var bits = [state.dhikr.section];
        if (state.dhikr.count && state.dhikr.count > 1) bits.push("تُقال " + arNum(state.dhikr.count) + " مرات");
        if (state.dhikr.source) bits.push(state.dhikr.source);
        dhikrMeta.textContent = bits.filter(Boolean).join(" · ");
        if (state.dhikr.link) { dhikrLink.href = state.dhikr.link; dhikrLink.hidden = false; }
      }
      if (state.hadith) {
        hadithEl.textContent = state.hadith.text;
        hadithMeta.textContent = [state.hadith.title, state.hadith.source].filter(Boolean).join(" · ");
        if (state.hadith.link) { hadithLink.href = state.hadith.link; hadithLink.hidden = false; }
      }

      paintDone();
    }).catch(function () {
      statusEl.textContent = "تعذّر تحميل ورد النهاردة. تأكد من الاتصال وجرّب تاني.";
    });

    function paintDone() {
      var today = isoDate(new Date());
      var st = readDone();
      var done = st.last === today;
      doneBtn.classList.toggle("is-done", done);
      doneBtn.setAttribute("aria-pressed", done ? "true" : "false");
      doneBtn.textContent = done ? "خلصت ورد النهاردة" : "خلصت الورد";
      var line = $("#wird-streak");
      if (line) {
        if (done && st.streak > 1) {
          line.textContent = "ده الورد " + arNum(st.streak) + " يوم على التوالي.";
          line.hidden = false;
        } else if (done) {
          line.textContent = "ربنا يتقبل.";
          line.hidden = false;
        } else {
          line.hidden = true;
        }
      }
    }

    doneBtn.addEventListener("click", function () {
      var today = isoDate(new Date());
      var st = readDone();
      if (st.last === today) {
        writeDone({ last: "", streak: 0 });
        statusEl.textContent = "اتشالت العلامة. تقدر ترجع تقرا تاني.";
      } else {
        var streak = st.last === yesterdayIso() ? st.streak + 1 : 1;
        writeDone({ last: today, streak: streak });
        statusEl.textContent = "ربنا يتقبل.";
      }
      paintDone();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
