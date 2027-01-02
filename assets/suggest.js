/* اقتراحات الزوار — شريط في الشريط العلوي، وشيت فيه رسائل مشتركة بين كل الزوار.
   التخزين: نفس قاعدة بيانات الختمة (Firestore REST) — document واحد
   khatma/suggestions جواه array الرسائل، وكل رسالة بتتضاف بشكل atomic. */
(function () {
  "use strict";

  var FS_KEY = "AIzaSyAabovYNjSzPKwuyxoRdLfHcvkdFVaijAo";
  var DOC = "projects/khatma-mustafa/databases/(default)/documents/khatma/suggestions";
  var HOST = "https://firestore.googleapis.com/v1/";
  var MAX_CHARS = 240;
  var GAP_MS = 120 * 1000;
  var SHOW = 40;

  var openBtn = document.getElementById("suggest-open");
  if (!openBtn) return;

  var sheet = null, listEl = null, formEl = null, inputEl = null, statusEl = null,
      micEl = null, sendEl = null;
  var loaded = false, loading = false, sending = false;
  var recog = null, listening = false;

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
          '<span class="sheet-sub">رسائل الزوار — بتظهر للجميع</span>' +
        '</div>' +
        '<button class="sheet-close" id="suggest-close" type="button" aria-label="إغلاق">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="sheet-body sg-body" id="suggest-list"><p class="loading">بيتم التحميل…</p></div>' +
      '<form class="sheet-foot sg-foot" id="suggest-form" autocomplete="off">' +
        '<div class="sg-box">' +
          '<button class="sg-mic" id="suggest-mic" type="button" aria-label="إدخال صوتي" hidden>' +
            '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5a2.6 2.6 0 0 1 2.6 2.6v4.3a2.6 2.6 0 0 1-5.2 0V7.1A2.6 2.6 0 0 1 12 4.5z"/><path d="M6.8 11.2v.5a5.2 5.2 0 0 0 10.4 0v-.5"/><path d="M12 16.9V20"/></svg>' +
          '</button>' +
          '<textarea class="sg-input" id="suggest-text" rows="1" maxlength="' + MAX_CHARS + '" placeholder="اكتب اقتراحك…" aria-label="اقتراحك"></textarea>' +
          '<button class="sg-send" id="suggest-send" type="submit" aria-label="إرسال">' +
            '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>' +
          '</button>' +
        '</div>' +
        '<p class="sg-status" id="suggest-status" role="status"></p>' +
      '</form>';

    document.body.appendChild(sheet);

    listEl = sheet.querySelector("#suggest-list");
    formEl = sheet.querySelector("#suggest-form");
    inputEl = sheet.querySelector("#suggest-text");
    statusEl = sheet.querySelector("#suggest-status");
    micEl = sheet.querySelector("#suggest-mic");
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

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      micEl.hidden = false;
      micEl.addEventListener("click", function () { listening ? stopMic() : startMic(SR); });
    }
  }

  function setStatus(msg) { if (statusEl) statusEl.textContent = msg || ""; }

  function open() {
    if (!sheet) build();
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
    openBtn.setAttribute("aria-expanded", "true");
    setStatus("");
    load();
    try { sheet.querySelector("#suggest-close").focus({ preventScroll: true }); } catch (e) {}
  }
  function close() {
    if (!sheet) return;
    stopMic();
    sheet.hidden = true;
    document.body.classList.remove("sheet-open");
    openBtn.setAttribute("aria-expanded", "false");
    openBtn.focus({ preventScroll: true });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && sheet && !sheet.hidden) close();
  });

  /* ---------------- القراءة ---------------- */
  function render() {
    if (!listEl) return;
    if (!loaded) return;
    if (!msgs.length) {
      listEl.innerHTML = '<p class="sg-empty">لسه مفيش اقتراحات.<br>كن أول واحد يكتب.</p>';
      return;
    }
    var out = "";
    msgs.slice(0, SHOW).forEach(function (m) {
      out += '<article class="sg-item">' +
        '<p class="sg-text">' + esc(m.t) + '</p>' +
        '<p class="sg-time">' + rel(m.ts) + '</p>' +
        '</article>';
    });
    if (msgs.length > SHOW) {
      out += '<p class="sg-empty">بيتم عرض آخر ' + ar(SHOW) + ' رسالة.</p>';
    }
    listEl.innerHTML = out;
  }

  var msgs = [];

  function load() {
    if (loading) return;
    loading = true;
    if (!loaded) listEl.innerHTML = '<p class="loading">بيتم التحميل…</p>';
    fetch(HOST + DOC + "?key=" + FS_KEY, { cache: "no-store" })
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
          return {
            t: (f.t && f.t.stringValue) || "",
            ts: Number((f.ts && f.ts.integerValue) || 0)
          };
        }).filter(function (m) { return m.t; })
          .sort(function (a, b) { return b.ts - a.ts; });
        loaded = true;
        loading = false;
        render();
      })
      .catch(function () {
        loading = false;
        if (!loaded) {
          listEl.innerHTML = '<p class="sg-empty">مش قادر أحمّل الاقتراحات دلوقتي.<br>جرّب تاني بعد شوية.</p>';
        }
      });
  }

  /* ---------------- الإرسال ---------------- */
  function send() {
    if (sending) return;
    var text = String(inputEl.value || "").replace(/\s+/g, " ").trim();
    if (!text) { setStatus("اكتب حاجة الأول"); inputEl.focus(); return; }
    if (text.length > MAX_CHARS) { setStatus("أقصى طول " + ar(MAX_CHARS) + " حرف"); return; }
    if (/(https?:\/\/|www\.|\bt\.me\b)/i.test(text)) {
      setStatus("معلش، اللينكات مش مسموحة هنا");
      return;
    }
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
          document: DOC,
          fieldTransforms: [{
            fieldPath: "m",
            appendMissingElements: {
              values: [{ mapValue: { fields: {
                t: { stringValue: text },
                ts: { integerValue: String(now) }
              } } }]
            }
          }]
        }
      }]
    };

    fetch(HOST + "documents:commit?key=" + FS_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); }).then(function (d) {
      sending = false;
      sendEl.disabled = false;
      if (d && d.error) throw new Error(d.error.status || "commit");
      try { localStorage.setItem("suggest-last", String(now)); } catch (e) {}
      msgs.unshift({ t: text, ts: now });
      loaded = true;
      render();
      inputEl.value = "";
      inputEl.style.height = "auto";
      setStatus("تم الإرسال. شكرًا لك.");
      if (listEl) listEl.scrollTop = 0;
    }).catch(function () {
      sending = false;
      sendEl.disabled = false;
      setStatus("مش قادر أبعت دلوقتي. جرّب تاني.");
    });
  }

  /* ---------------- الإدخال الصوتي ---------------- */
  function startMic(SR) {
    try {
      recog = new SR();
    } catch (e) { return; }
    recog.lang = "ar-EG";
    recog.interimResults = true;
    recog.continuous = false;
    recog.onstart = function () {
      listening = true;
      micEl.classList.add("on");
      setStatus("بتسمع… اتكلم");
    };
    recog.onresult = function (ev) {
      var txt = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
      inputEl.value = txt.slice(0, MAX_CHARS);
    };
    recog.onerror = function () { setStatus("مش سامع. جرّب تاني."); };
    recog.onend = function () {
      listening = false;
      micEl.classList.remove("on");
      setStatus("");
      inputEl.focus();
    };
    try { recog.start(); } catch (e) { listening = false; }
  }
  function stopMic() {
    if (recog && listening) { try { recog.stop(); } catch (e) {} }
    listening = false;
    if (micEl) micEl.classList.remove("on");
  }

  openBtn.addEventListener("click", open);
})();
