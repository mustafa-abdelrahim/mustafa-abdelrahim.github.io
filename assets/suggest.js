/* اقتراحات الزوار — بيل في الشريط العلوي، والرسالة بتوصل لصاحب الصفحة الأول،
   ومبتظهرش لأي زائر غير لما يعتمدها.
   التخزين: نفس قاعدة بيانات الختمة (Firestore REST).
     khatma/suggestions  ← الرسائل الجديدة (الموقع بيكتب بس، ومبيقرهاش)
     khatma/approved     ← الرسائل المعتمدة اللي بتتعرض في الشيت */
(function () {
  "use strict";

  var FS_KEY = "AIzaSyAabovYNjSzPKwuyxoRdLfHcvkdFVaijAo";
  var ROOT = "https://firestore.googleapis.com/v1/projects/khatma-mustafa/databases/(default)/documents/khatma/";
  var PENDING = "projects/khatma-mustafa/databases/(default)/documents/khatma/suggestions";
  var COMMIT = "https://firestore.googleapis.com/v1/projects/khatma-mustafa" +
    "/databases/(default)/documents:commit?key=" + FS_KEY;
  var MAX_CHARS = 240;
  var GAP_MS = 60 * 1000;
  var SHOW = 40;

  var openBtn = document.getElementById("suggest-open");
  if (!openBtn) return;

  var sheet = null, listEl = null, formEl = null, inputEl = null, statusEl = null, sendEl = null;
  var sending = false, loading = false, loaded = false, closeTimer = 0;
  var msgs = [];

  function ar(s) {
    return String(s).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو",
    "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  function rel(ts) {
    var d = Math.floor((Date.now() - ts) / 1000);
    if (d < 90) return "الآن";
    if (d < 3600) {
      var m = Math.floor(d / 60);
      return "قبل " + (m === 1 ? "دقيقة" : m === 2 ? "دقيقتين" : ar(m) + " دقايق");
    }
    if (d < 86400) {
      var h = Math.floor(d / 3600);
      return "قبل " + (h === 1 ? "ساعة" : h === 2 ? "ساعتين" : ar(h) + " ساعات");
    }
    if (d < 7 * 86400) {
      var dd = Math.floor(d / 86400);
      return "قبل " + (dd === 1 ? "يوم" : dd === 2 ? "يومين" : ar(dd) + " أيام");
    }
    var dt = new Date(ts);
    return ar(dt.getDate()) + " " + MONTHS[dt.getMonth()] + " " + ar(dt.getFullYear());
  }

  /* ---------------- الشيت ---------------- */
  function build() {
    sheet = document.createElement("div");
    sheet.className = "sheet sg-sheet";
    sheet.id = "suggest-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "suggest-title");
    sheet.hidden = true;
    sheet.innerHTML =
      '<div class="sheet-head">' +
        '<div class="sheet-title">' +
          '<span id="suggest-title">اقتراحات</span>' +
          '<span class="sheet-sub">رسالتك بتوصل لصاحب الصفحة الأول، وتظهر بعد ما يعتمدها</span>' +
        '</div>' +
        '<button class="sheet-close" id="suggest-close" type="button" aria-label="إغلاق">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="sheet-body sg-body" id="suggest-list"><p class="loading">بيتم التحميل…</p></div>' +
      '<form class="sheet-foot sg-foot" id="suggest-form" autocomplete="off">' +
        '<div class="sg-box">' +
          '<textarea class="sg-input" id="suggest-text" rows="1" maxlength="' + MAX_CHARS + '" placeholder="اكتب اقتراحك…" aria-label="اقتراحك"></textarea>' +
          '<button class="primary sg-send" id="suggest-send" type="submit">إرسال</button>' +
        '</div>' +
        '<p class="sg-status" id="suggest-status" role="status"></p>' +
      '</form>';

    document.body.appendChild(sheet);

    listEl = sheet.querySelector("#suggest-list");
    formEl = sheet.querySelector("#suggest-form");
    inputEl = sheet.querySelector("#suggest-text");
    statusEl = sheet.querySelector("#suggest-status");
    sendEl = sheet.querySelector("#suggest-send");

    sheet.querySelector("#suggest-close").addEventListener("click", close);
    formEl.addEventListener("submit", function (e) { e.preventDefault(); send(); });
    inputEl.addEventListener("input", function () {
      inputEl.style.height = "auto";
      inputEl.style.height = Math.min(96, inputEl.scrollHeight) + "px";
    });
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
    });
  }

  function setStatus(msg) { if (statusEl) statusEl.textContent = msg || ""; }

  function open() {
    if (!sheet) build();
    clearTimeout(closeTimer);
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
    openBtn.setAttribute("aria-expanded", "true");
    setStatus("");
    sendEl.disabled = false;
    load();
    try { sheet.querySelector("#suggest-close").focus({ preventScroll: true }); } catch (e) {}
  }

  function close() {
    if (!sheet) return;
    clearTimeout(closeTimer);
    sheet.hidden = true;
    document.body.classList.remove("sheet-open");
    openBtn.setAttribute("aria-expanded", "false");
    openBtn.focus({ preventScroll: true });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && sheet && !sheet.hidden) close();
  });

  /* ---------------- عرض الاقتراحات المعتمدة ---------------- */
  function render() {
    if (!listEl) return;
    if (!msgs.length) {
      listEl.innerHTML = '<p class="sg-empty">لسه مفيش اقتراحات منشورة.<br>اكتب اقتراحك تحت، وهيوصل لصاحب الصفحة.</p>';
      return;
    }
    var out = "";
    msgs.slice(0, SHOW).forEach(function (m) {
      out += '<article class="sg-item">' +
        '<p class="sg-text">' + esc(m.t) + '</p>' +
        '<p class="sg-time">' + rel(m.ts) + '</p>' +
        '</article>';
    });
    listEl.innerHTML = out;
  }

  function load() {
    if (loading) return;
    loading = true;
    if (!loaded && listEl) listEl.innerHTML = '<p class="loading">بيتم التحميل…</p>';
    fetch(ROOT + "approved?key=" + FS_KEY, { cache: "no-store" })
      .then(function (r) {
        if (r.status === 404) return { fields: {} };
        if (!r.ok) throw new Error("read " + r.status);
        return r.json();
      })
      .then(function (d) {
        var arr = (d && d.fields && d.fields.m && d.fields.m.arrayValue &&
                   d.fields.m.arrayValue.values) || [];
        msgs = arr.map(function (v) {
          var f = (v.mapValue && v.mapValue.fields) || {};
          return { t: (f.t && f.t.stringValue) || "", ts: Number((f.ts && f.ts.integerValue) || 0) };
        }).filter(function (m) { return m.t; })
          .sort(function (a, b) { return b.ts - a.ts; });
        loaded = true;
        loading = false;
        render();
      })
      .catch(function () {
        loading = false;
        if (!loaded && listEl) {
          listEl.innerHTML = '<p class="sg-empty">مش قادر أحمّل الاقتراحات دلوقتي.<br>جرّب تاني بعد شوية.</p>';
        }
      });
  }

  /* ---------------- الإرسال ---------------- */
  function newId() {
    return "s" + Math.random().toString(36).slice(2, 7);
  }

  function send() {
    if (sending) return;
    var text = String(inputEl.value || "").replace(/\s+/g, " ").trim();
    if (!text) { setStatus("اكتب حاجة الأول"); inputEl.focus(); return; }
    if (text.length > MAX_CHARS) { setStatus("أقصى طول " + ar(MAX_CHARS) + " حرف"); return; }

    var now = Date.now();
    var last = 0;
    try { last = Number(localStorage.getItem("suggest-last") || 0); } catch (e) {}
    if (now - last < GAP_MS) {
      var wait = Math.ceil((GAP_MS - (now - last)) / 1000);
      setStatus("استنى " + ar(wait) + " ثانية قبل ما تبعت تاني");
      return;
    }

    sending = true;
    sendEl.disabled = true;
    setStatus("بيتم الإرسال…");

    var body = {
      writes: [{
        transform: {
          document: PENDING,
          fieldTransforms: [{
            fieldPath: "m",
            appendMissingElements: {
              values: [{ mapValue: { fields: {
                id: { stringValue: newId() },
                t: { stringValue: text },
                ts: { integerValue: String(now) }
              } } }]
            }
          }]
        }
      }]
    };

    fetch(COMMIT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); }).then(function (d) {
      sending = false;
      if (d && d.error) throw new Error(d.error.status || "commit");
      try { localStorage.setItem("suggest-last", String(now)); } catch (e) {}
      inputEl.value = "";
      inputEl.style.height = "auto";
      setStatus("تم الإرسال. هيظهر بعد المراجعة.");
      closeTimer = setTimeout(close, 2400);
    }).catch(function () {
      sending = false;
      sendEl.disabled = false;
      setStatus("مش قادر أبعت دلوقتي. جرّب تاني.");
    });
  }

  openBtn.addEventListener("click", open);
})();
