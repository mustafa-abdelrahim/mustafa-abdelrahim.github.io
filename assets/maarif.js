/* صدقة جارية — مصطفى أحمد موسى عبد الرحيم وشيرين محمد موسى عبد الرحيم
   معلومات دينية: كل النصوص من ملفات الموقع نفسها (الآيات والأحاديث والأذكار
   والقصص)، فالصفحة تفتح وتشتغل من غير نت بعد أول زيارة. */
(function () {
  "use strict";

  var AR = "٠١٢٣٤٥٦٧٨٩";

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; });
  }
  function $(sel) { return document.querySelector(sel); }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ملفات الموقع بتتحفظ في الجهاز كمان، فلو النت قطع النصوص تفضل موجودة */
  function loadJSON(url, key, done, fail) {
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
    if (cached) { try { done(cached); } catch (e) {} }
    fetch(url, { cache: "force-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      })
      .then(function (d) {
        try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) {}
        done(d);
      })
      .catch(function () {
        if (!cached && fail) fail();
      });
  }

  function row(summary, body, meta) {
    return '<details class="maarif-row">' +
      '<summary><span class="maarif-row-t">' + summary + '</span></summary>' +
      '<div class="maarif-row-body">' +
      '<p class="maarif-text">' + body + '</p>' +
      (meta ? '<p class="maarif-meta">' + meta + '</p>' : '') +
      '</div></details>';
  }

  function quiet(box, text) {
    box.innerHTML = '<p class="maarif-note">' + text + '</p>';
  }

  /* التشكيل والهمزات بيتشالوا عشان البحث في النص يبقى سليم */
  function norm(s) {
    return String(s)
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا");
  }

  /* ---------- معلومات عن الصلاة: أحاديث فيها ذكر الصلاة ---------- */
  loadJSON("/data/hadith.json", "maarif-hadith", function (d) {
    var box = $("#m-prayer-hadith");
    if (!box) return;
    var items = ((d && d.items) || []).filter(function (h) {
      var t = norm(h.text);
      return t.indexOf("الصلاة") !== -1 || t.indexOf("صلات") !== -1 || t.indexOf("الصلوات") !== -1;
    });
    if (!items.length) { quiet(box, "مفيش أحاديث فيها ذكر الصلاة في ملفات الموقع."); return; }
    box.innerHTML = items.map(function (h) {
      var meta = [];
      if (h.source) meta.push(esc(h.source));
      meta.push("الأربعون النووية " + ar(h.n));
      return row(esc(h.title), esc(h.text), meta.join(" · "));
    }).join("");
  }, function () {
    var box = $("#m-prayer-hadith");
    if (box) quiet(box, "تعذّر تحميل الأحاديث. جرّب تحديث الصفحة.");
  });

  /* ---------- معلومات عن الصلاة: أذكار بعد الصلاة ---------- */
  loadJSON("/data/adhkar.json", "maarif-adhkar", function (d) {
    var box = $("#m-prayer-adhkar");
    if (!box) return;
    var sec = null;
    ((d && d.sections) || []).forEach(function (s) {
      if (s && s.id === "prayer") sec = s;
    });
    if (!sec || !sec.items || !sec.items.length) {
      quiet(box, "مفيش أذكار بعد الصلاة في ملفات الموقع.");
      return;
    }
    box.innerHTML = sec.items.map(function (it) {
      var meta = [];
      if (it.count > 1) meta.push(ar(it.count) + " مرة");
      if (it.source) meta.push(esc(it.source));
      if (it.hisn) meta.push("حصن المسلم " + ar(it.hisn));
      if (it.link) {
        meta.push('<a href="' + esc(it.link) + '" target="_blank" rel="noopener">sunnah.com</a>');
      }
      return '<div class="maarif-item"><p class="maarif-text">' + esc(it.text) + "</p>" +
        '<p class="maarif-meta">' + meta.join(" · ") + "</p></div>";
    }).join("");
  }, function () {
    var box = $("#m-prayer-adhkar");
    if (box) quiet(box, "تعذّر تحميل الأذكار. جرّب تحديث الصفحة.");
  });

  /* ---------- معلومات الصحابة: السلسلة الصوتية اللي في ملفات الموقع ---------- */
  loadJSON("/data/stories.json", "maarif-stories", function (d) {
    var list = (d && d.sahaba) || [];
    var cnt = $("#m-sahaba-count");
    var box = $("#m-sahaba-list");
    if (!list.length) { if (cnt) cnt.textContent = ""; return; }
    if (cnt) cnt.textContent = ar(list.length) + " حلقة · بصوت الشيخ نواف السالم";
    if (!box) return;
    box.innerHTML = '<details class="maarif-row">' +
      '<summary><span class="maarif-row-t">حلقات السلسلة</span></summary>' +
      '<div class="maarif-row-body"><ol class="maarif-eps">' +
      list.map(function (it) {
        return "<li>" + esc(it.t) + (it.m ? ' <span class="maarif-ep-m">' + ar(it.m) + " دقيقة</span>" : "") + "</li>";
      }).join("") +
      "</ol></div></details>";
  }, function () {});

  /* ---------- معلومات دينية عامة: آيات مختارة ---------- */
  loadJSON("/data/verses.json", "maarif-verses", function (d) {
    var box = $("#m-general-verses");
    if (!box) return;
    var list = (d && d.verses) || [];
    if (!list.length) { quiet(box, "مفيش آيات في ملفات الموقع."); return; }
    box.innerHTML = list.map(function (v) {
      var ref = "سورة " + esc(v.surahName) + " · الآية " + ar(v.ayah);
      return row(ref, esc(v.text), "");
    }).join("");
  }, function () {
    var box = $("#m-general-verses");
    if (box) quiet(box, "تعذّر تحميل الآيات. جرّب تحديث الصفحة.");
  });
})();
