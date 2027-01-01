/* قصص الأنبياء وقصص القرآن بصوت الشيخ نبيل العوضي.
   كل قصة حلقة كاملة من أرشيف الإنترنت، ومعاها ملخص مكتوب للأطفال لو موجود. */
(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var DL_LIMIT = 120 * 1024 * 1024;
  var body = document.getElementById("stories-body");
  if (!body) return;

  function num(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function dur(m) {
    if (!m) return "";
    var h = Math.floor(m / 60), r = m % 60;
    if (h && r) return num(h) + " س " + num(r) + " د";
    if (h) return num(h) + " س " + "تقريبًا";
    return num(r) + " د";
  }
  function fileName(t) { return String(t || "قصة").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() + ".mp3"; }

  var audio = new Audio();
  audio.preload = "none";
  audio.setAttribute("playsinline", "");
  audio.hidden = true;
  document.addEventListener("DOMContentLoaded", function () {
    if (!audio.parentNode) document.body.appendChild(audio);
  });
  var currentBtn = null;

  function stopAll() {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    if (currentBtn) {
      currentBtn.classList.remove("is-playing");
      currentBtn.textContent = "استمع";
      currentBtn = null;
    }
  }
  audio.addEventListener("ended", stopAll);
  audio.addEventListener("error", stopAll);

  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name; a.rel = "noopener"; a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 60000);
  }

  function download(item, btn) {
    if (btn.disabled) return;
    var name = fileName(item.t);
    if (item.b && item.b > DL_LIMIT) { window.open(item.u, "_blank", "noopener"); return; }
    btn.disabled = true;
    var old = btn.textContent;
    btn.textContent = "…";
    fetch(item.u, { mode: "cors", cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        var total = +r.headers.get("content-length") || item.b || 0;
        if (!r.body || !r.body.getReader) return r.blob().then(function (b) { saveBlob(b, name); });
        var reader = r.body.getReader(), chunks = [], got = 0;
        return (function pump() {
          return reader.read().then(function (res) {
            if (res.done) { saveBlob(new Blob(chunks, { type: "audio/mpeg" }), name); return; }
            chunks.push(res.value); got += res.value.length;
            if (total) btn.textContent = num(Math.floor(got / total * 100)) + "٪";
            return pump();
          });
        })();
      })
      .then(function () { btn.textContent = "تم"; setTimeout(function () { btn.disabled = false; btn.textContent = old; }, 2200); })
      .catch(function () { btn.textContent = "تعذّر"; setTimeout(function () { btn.disabled = false; btn.textContent = old; }, 2600); });
  }

  function card(item, i) {
    var d = document.createElement("details");
    d.className = "story";

    var s = document.createElement("summary");
    s.appendChild(el("span", "story-n", num(i + 1)));
    s.appendChild(el("span", "story-t", item.t));
    if (item.m) s.appendChild(el("span", "story-dur", dur(item.m)));
    d.appendChild(s);

    var b = el("div", "story-body");
    if (item.x) {
      b.appendChild(el("p", "story-text", item.x));
      if (item.r) b.appendChild(el("p", "story-ref", item.r));
      if (item.l) {
        var lesson = el("p", "story-lesson");
        lesson.appendChild(el("span", "story-lesson-label", "العبرة: "));
        lesson.appendChild(document.createTextNode(item.l));
        b.appendChild(lesson);
      }
    }

    var row = el("div", "story-actions");
    var play = el("button", "story-play", "استمع");
    play.type = "button";
    play.addEventListener("click", function () {
      if (currentBtn === play && !audio.paused) { stopAll(); return; }
      stopAll();
      currentBtn = play;
      play.classList.add("is-playing");
      play.textContent = "إيقاف";
      audio.src = item.u;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { stopAll(); });
    });
    row.appendChild(play);

    var dl = el("button", "story-dl", "تحميل");
    dl.type = "button";
    dl.title = "تحميل القصة على التليفون";
    dl.addEventListener("click", function () { download(item, dl); });
    row.appendChild(dl);

    b.appendChild(row);
    d.appendChild(b);
    return d;
  }

  var SHEIKH = { prophets: "الشيخ نبيل العوضي", quran: "الشيخ نبيل العوضي", sahaba: "الشيخ نواف السالم" };
  var data = null;
  var kind = (location.hash.indexOf("quran") !== -1) ? "quran"
    : (location.hash.indexOf("sahaba") !== -1) ? "sahaba" : "prophets";

  function render() {
    if (!data) return;
    var list = data[kind] || [];
    body.textContent = "";
    var wrap = el("div", "story-list");
    list.forEach(function (item, i) { wrap.appendChild(card(item, i)); });
    body.appendChild(wrap);
  }

  function setKind(k) {
    if (k !== kind) stopAll();
    kind = k;
    try { history.replaceState(null, "", "#" + k); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll(".story-tabs .tab"), function (b) {
      var on = b.getAttribute("data-kind") === k;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var sh = document.getElementById("stories-sheikh");
    if (sh) sh.textContent = "بصوت " + (SHEIKH[k] || "");
    render();
  }

  Array.prototype.forEach.call(document.querySelectorAll(".story-tabs .tab"), function (b) {
    b.addEventListener("click", function () { setKind(b.getAttribute("data-kind")); });
  });

  fetch("/data/stories.json", { cache: "force-cache" })
    .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
    .then(function (d) { data = d; setKind(kind); })
    .catch(function () {
      body.textContent = "";
      body.appendChild(el("p", "loading", "تعذّر تحميل القصص. جرّب تحديث الصفحة."));
    });
})();
