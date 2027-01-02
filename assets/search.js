/* بحث في كل محتوى الموقع.
   الفهرس ملف واحد (data/search.json) محفوظ مع كاش الموقع، فالبحث يشتغل من غير نت. */
(function () {
  "use strict";

  var form = document.getElementById("search-form");
  var input = document.getElementById("search-input");
  if (!form || !input) return;

  var clearBtn = document.getElementById("search-clear");
  var sec = document.getElementById("search-results-sec");
  var listEl = document.getElementById("search-list");
  var countEl = document.getElementById("search-count");

  var AR = "٠١٢٣٤٥٦٧٨٩";
  var KIND = { p: "صفحة", s: "سورة", q: "آية", h: "حديث", z: "ذكر", d: "دعاء", l: "درس", k: "خاطرة", st: "قصة" };
  var ORDER = { p: 0, s: 1, q: 2, h: 3, z: 4, d: 5, l: 6, k: 7, st: 8 };
  var MAX = 40;
  var MIN = 2;

  var items = null;
  var loading = false;
  var afterLoad = null;
  var lastQuery = "";

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&quot;";
    });
  }

  /* ---------- تطبيع النص العربي: بلا تشكيل، وحدات الحروف، أرقام عربية ---------- */
  var TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    return String(s)
      .replace(TASHKEEL, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ئ/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ة/g, "ه")
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  /* ---------- البحث عن موضع الكلمة في النص الأصلي (للتظليل) ---------- */
  var CLASS = {
    "ا": "[اأإآٱ]", "ي": "[يىئ]", "و": "[وؤ]", "ه": "[هة]", "ء": "[ءأإآئؤ]"
  };
  var BETWEEN = "[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*";

  function makeRe(q) {
    var s = norm(q);
    if (!s) return null;
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === " ") { out += "[\\s" + BETWEEN.slice(1); continue; }
      var cls = CLASS[c] || c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out += "(?:" + cls + ")" + BETWEEN;
    }
    try { return new RegExp(out, "i"); } catch (e) { return null; }
  }

  function snippet(text, re) {
    text = String(text || "");
    if (!text) return "";
    var m = re ? re.exec(text) : null;
    var start = 0;
    var end = Math.min(text.length, 120);
    if (m) {
      var a = m.index, b = a + m[0].length;
      if (a > 40) start = a - 40;
      end = Math.min(text.length, Math.max(b + 70, start + 120));
      var head = text.slice(start, end);
      var s = a - start, e = s + m[0].length;
      if (s >= 0 && e <= head.length) {
        return (start > 0 ? "… " : "") +
          esc(head.slice(0, s)) + "<mark>" + esc(head.slice(s, e)) + "</mark>" + esc(head.slice(e)) +
          (end < text.length ? " …" : "");
      }
    }
    return esc(text.slice(start, end)) + (end < text.length ? " …" : "");
  }

  /* ---------- تحميل الفهرس ---------- */
  function load(cb) {
    if (items) { cb(); return; }
    if (loading) { afterLoad = cb; return; }
    loading = true;
    setCount("جارٍ تجهيز البحث…");
    fetch("/data/search.json", { cache: "force-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (d) {
        var arr = (d && d.items) || [];
        items = [];
        for (var i = 0; i < arr.length; i++) {
          var it = arr[i];
          var body = it[3] || "";
          items.push({
            k: it[0], t: it[1], u: it[2], x: body,
            ti: norm(it[1]), tx: norm(it[1] + " " + body), xt: norm(body)
          });
        }
        loading = false;
        cb();
        if (afterLoad) { var f = afterLoad; afterLoad = null; f(); }
      })
      .catch(function () {
        loading = false;
        afterLoad = null;
        setCount("تعذّر تجهيز البحث. افتح الموقع مرة وهو متصل ثم جرّب.");
      });
  }

  /* ---------- الترتيب ---------- */
  function score(it, nq, words) {
    var s = 0;
    if (it.ti.indexOf(nq) === 0) s += 400;
    else if (it.ti.indexOf(nq) !== -1) s += 300;
    if (it.tx.indexOf(nq) !== -1) s += 120;
    if (it.k === "q" && it.xt.indexOf(nq) === -1) s -= 60;
    s += (9 - (ORDER[it.k] || 9)) * 6;
    s -= Math.min(it.x.length, 400) / 100;
    for (var i = 0; i < words.length; i++) {
      if (it.ti.indexOf(words[i]) !== -1) s += 15;
    }
    return s;
  }

  /* آيات القرآن بتتطابق مع نص الآية نفسها، مش مع اسم السورة في العنوان */
  function hit(it, w) {
    var src = it.k === "q" ? it.xt : it.tx;
    var ww = w.charAt(0) === "ا" && w.charAt(1) === "ل" ? w.slice(2) : "";
    return src.indexOf(w) !== -1 || (ww && src.indexOf(ww) !== -1);
  }

  /* ---------- العرض ---------- */
  function setCount(txt) {
    if (countEl) countEl.textContent = txt || "";
  }

  function render(q) {
    var nq = norm(q);
    var words = nq.split(" ").filter(Boolean);
    if (!items || nq.length < MIN || !words.length) { hide(); return; }

    var hits = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var ok = true;
      for (var w = 0; w < words.length; w++) {
        if (!hit(it, words[w])) { ok = false; break; }
      }
      if (ok) hits.push(it);
    }

    if (!hits.length) {
      listEl.innerHTML = "";
      sec.hidden = false;
      document.body.classList.add("is-searching");
      setCount("لا يوجد شيء بهذا البحث. جرّب كلمة أقصر أو كلمة واحدة.");
      return;
    }

    hits.sort(function (a, b) { return score(b, nq, words) - score(a, nq, words); });
    var shown = hits.slice(0, MAX);
    var re = makeRe(q);

    var html = "";
    for (var j = 0; j < shown.length; j++) {
      var h = shown[j];
      html += '<li class="s-hit">' +
        '<a href="' + h.u + '">' +
        '<span class="s-head"><span class="s-kind s-k-' + h.k + '">' + (KIND[h.k] || "") + "</span>" +
        '<span class="s-title">' + esc(h.t) + "</span></span>" +
        (h.x ? '<span class="s-text">' + snippet(h.x, re) + "</span>" : "") +
        "</a></li>";
    }
    listEl.innerHTML = html;
    sec.hidden = false;
    document.body.classList.add("is-searching");
    setCount(shown.length === hits.length
      ? (hits.length === 1 ? "نتيجة واحدة" : ar(hits.length) + " نتيجة")
      : "أول " + ar(shown.length) + " نتيجة من " + ar(hits.length));
  }

  function hide() {
    if (sec) sec.hidden = true;
    document.body.classList.remove("is-searching");
    if (listEl) listEl.innerHTML = "";
    setCount("");
  }

  /* ---------- الأحداث ---------- */
  var timer = null;
  function schedule() {
    var q = input.value.trim();
    if (clearBtn) clearBtn.hidden = !q;
    if (q === lastQuery) return;
    lastQuery = q;
    if (timer) clearTimeout(timer);
    if (q.length < MIN) { hide(); return; }
    timer = setTimeout(function () {
      load(function () { render(input.value.trim()); });
      if (!items) setCount("جارٍ تجهيز البحث…");
    }, 120);
  }

  input.addEventListener("input", schedule);
  input.addEventListener("search", schedule);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { input.value = ""; schedule(); input.blur(); }
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); schedule(); });
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      input.value = "";
      lastQuery = "";
      hide();
      input.focus();
    });
  }

  /* الفهرس يتحمّل في الخلفية أول ما الصفحة تفتح، فالنتيجة تظهر فورًا */
  if ("requestIdleCallback" in window) {
    requestIdleCallback(function () { load(function () {}); }, { timeout: 4000 });
  } else {
    setTimeout(function () { load(function () {}); }, 2500);
  }
})();
