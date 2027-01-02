/* اقتراحات الزوار — بيل في الشريط العلوي، والرسالة بتتحفظ لصاحب الصفحة بس.
   التخزين: نفس قاعدة بيانات الختمة (Firestore REST) — document واحد
   khatma/suggestions جواه array الرسائل. الموقع مبيعملش أي قراءة للرسائل:
   مفيش أي شاشة بتعرضها لأي زائر. */
(function () {
  "use strict";

  var FS_KEY = "AIzaSyAabovYNjSzPKwuyxoRdLfHcvkdFVaijAo";
  var DOC = "projects/khatma-mustafa/databases/(default)/documents/khatma/suggestions";
  var COMMIT = "https://firestore.googleapis.com/v1/projects/khatma-mustafa" +
    "/databases/(default)/documents:commit?key=" + FS_KEY;
  var MAX_CHARS = 240;
  var GAP_MS = 60 * 1000;

  var openBtn = document.getElementById("suggest-open");
  if (!openBtn) return;

  var sheet = null, formEl = null, inputEl = null, statusEl = null,
      micEl = null, sendEl = null;
  var sending = false, closeTimer = 0;
  var recog = null, listening = false;

  function ar(s) {
    return String(s).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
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
          '<span class="sheet-sub">رسالتك بتوصل لصاحب الصفحة بس</span>' +
        '</div>' +
        '<button class="sheet-close" id="suggest-close" type="button" aria-label="إغلاق">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="sheet-body sg-body" id="suggest-list">' +
        '<p class="sg-empty">اكتب اقتراحك أو ملاحظتك.<br>الرسالة مش هتظهر لأي زائر تاني.</p>' +
      '</div>' +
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
    clearTimeout(closeTimer);
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
    openBtn.setAttribute("aria-expanded", "true");
    setStatus("");
    sendEl.disabled = false;
    try { sheet.querySelector("#suggest-close").focus({ preventScroll: true }); } catch (e) {}
  }

  function close() {
    if (!sheet) return;
    clearTimeout(closeTimer);
    stopMic();
    sheet.hidden = true;
    document.body.classList.remove("sheet-open");
    openBtn.setAttribute("aria-expanded", "false");
    openBtn.focus({ preventScroll: true });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && sheet && !sheet.hidden) close();
  });

  /* ---------------- الإرسال ---------------- */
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
      setStatus("تم الإرسال. شكرًا لك.");
      closeTimer = setTimeout(close, 1900);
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
      if (statusEl && statusEl.textContent === "بتسمع… اتكلم") setStatus("");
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
