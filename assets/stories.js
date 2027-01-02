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
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var s = Math.floor(sec), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    function p2(n) { return n < 10 ? "٠" + num(n) : num(n); }
    if (h) return num(h) + ":" + p2(m) + ":" + p2(r);
    return p2(m) + ":" + p2(r);
  }
  var POS_KEY = "sadaqah-story-pos";
  function readPositions() {
    try { return JSON.parse(localStorage.getItem(POS_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function getPosition(url) {
    var v = readPositions()[url];
    return v && v > 3 ? v : 0;
  }
  function savePosition(url, sec) {
    if (!url) return;
    var all = readPositions();
    if (!sec || sec < 3) delete all[url];
    else all[url] = Math.round(sec);
    try { localStorage.setItem(POS_KEY, JSON.stringify(all)); } catch (e) {}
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
  var currentSeek = null;

  function stopAll(finished) {
    if (currentSeek && currentSeek.url) {
      var t = audio.currentTime || 0;
      var url = currentSeek.url;
      if (finished) {
        savePosition(url, 0);
        if (currentSeek.resume) currentSeek.resume.hidden = true;
      } else if (t > 3) {
        savePosition(url, t);
        if (currentSeek.resume) {
          currentSeek.resume.textContent = "توقفت عند " + fmt(t);
          currentSeek.resume.hidden = false;
        }
        if (currentSeek.play) currentSeek.play.textContent = "متابعة";
      } else {
        var prev = getPosition(url);
        if (prev && currentSeek.resume) {
          currentSeek.resume.textContent = "توقفت عند " + fmt(prev);
          currentSeek.resume.hidden = false;
          if (currentSeek.play) currentSeek.play.textContent = "متابعة";
        }
      }
    }
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    if (currentBtn) {
      currentBtn.classList.remove("is-playing");
      currentBtn.textContent = getPosition(currentSeek && currentSeek.url) ? "متابعة" : "استمع";
      currentBtn = null;
    }
    if (currentSeek) {
      currentSeek.wrap.hidden = true;
      currentSeek.range.value = 0;
      currentSeek.range.style.setProperty("--p", "0%");
      currentSeek.cur.textContent = "٠:٠٠";
      currentSeek = null;
    }
  }
  var lastSaved = 0;
  function syncSeek() {
    if (!currentSeek || !audio.duration) return;
    if (currentSeek.url && Math.abs(audio.currentTime - lastSaved) > 5) {
      lastSaved = audio.currentTime;
      savePosition(currentSeek.url, audio.currentTime);
    }
    var p = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
    currentSeek.range.value = Math.round(p * 1000);
    currentSeek.range.style.setProperty("--p", (p * 100).toFixed(2) + "%");
    currentSeek.cur.textContent = fmt(audio.currentTime);
  }
  audio.addEventListener("timeupdate", syncSeek);
  audio.addEventListener("seeked", syncSeek);
  audio.addEventListener("loadedmetadata", function () {
    if (!currentSeek || !audio.duration) return;
    currentSeek.tot.textContent = fmt(audio.duration);
    syncSeek();
  });
  audio.addEventListener("ended", function () { stopAll(true); });
  audio.addEventListener("error", function () {
    if (!audio.getAttribute("src") && !audio.currentSrc) return;
    stopAll();
  });
  function saveNow() {
    if (currentSeek && currentSeek.url && audio.currentTime > 3) savePosition(currentSeek.url, audio.currentTime);
  }
  window.addEventListener("pagehide", saveNow);
  window.addEventListener("beforeunload", saveNow);
  document.addEventListener("visibilitychange", function () { if (document.hidden) saveNow(); });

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

  function card(item, i, kd) {
    var d = document.createElement("details");
    d.className = "story";
    d.id = "st-" + kd + "-" + (i + 1);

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
      currentSeek = ui;
      ui.wrap.hidden = false;
      ui.cur.textContent = "٠:٠٠";
      ui.range.value = 0;
      ui.range.style.setProperty("--p", "0%");
      audio.src = item.u;
      var from = getPosition(item.u);
      if (from) {
        var seekTo = function () {
          try { audio.currentTime = from; } catch (e) {}
          audio.removeEventListener("loadedmetadata", seekTo);
        };
        audio.addEventListener("loadedmetadata", seekTo);
        lastSaved = from;
      } else {
        lastSaved = 0;
      }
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

    var seekWrap = el("div", "story-seek");
    seekWrap.hidden = true;
    var range = document.createElement("input");
    range.type = "range";
    range.className = "seek-range";
    range.min = "0"; range.max = "1000"; range.step = "1"; range.value = "0";
    range.setAttribute("aria-label", "موضع الاستماع");
    var times = el("div", "seek-times");
    var cur = el("span", "seek-cur", "٠:٠٠");
    var tot = el("span", "seek-tot", item.m ? fmt(item.m * 60) : "٠:٠٠");
    times.appendChild(cur);
    times.appendChild(tot);
    seekWrap.appendChild(range);
    seekWrap.appendChild(times);
    b.appendChild(seekWrap);

    var resumeEl = el("p", "story-resume");
    resumeEl.hidden = true;
    var saved = getPosition(item.u);
    if (saved) {
      resumeEl.textContent = "توقفت عند " + fmt(saved);
      resumeEl.hidden = false;
      play.textContent = "متابعة";
    }
    b.appendChild(resumeEl);

    var ui = { wrap: seekWrap, range: range, cur: cur, tot: tot, url: item.u, resume: resumeEl, play: play };
    range.addEventListener("input", function () {
      if (currentSeek !== ui || !audio.duration) return;
      audio.currentTime = (+range.value / 1000) * audio.duration;
      cur.textContent = fmt(audio.currentTime);
      range.style.setProperty("--p", (+range.value / 10).toFixed(2) + "%");
    });

    d.appendChild(b);
    return d;
  }

  var SHEIKH = { prophets: "الشيخ نبيل العوضي", quran: "الشيخ نبيل العوضي", sahaba: "الشيخ نواف السالم" };
  var HASH0 = location.hash || "";
  var data = null;
  var kind = (location.hash.indexOf("quran") !== -1) ? "quran"
    : (location.hash.indexOf("sahaba") !== -1) ? "sahaba" : "prophets";

  function render() {
    if (!data) return;
    var list = data[kind] || [];
    body.textContent = "";
    var wrap = el("div", "story-list");
    list.forEach(function (item, i) { wrap.appendChild(card(item, i, kind)); });
    body.appendChild(wrap);
    openHashStory();
  }

  /* رابط من البحث: /stories/#prophets:3 يفتح القصة نفسها */
  function openHashStory() {
    var m = /^#(prophets|quran|sahaba):(\d+)$/.exec(HASH0);
    if (!m) return;
    var d = document.getElementById("st-" + m[1] + "-" + m[2]);
    if (!d) return;
    d.open = true;
    setTimeout(function () {
      var t = d.querySelector("summary") || d;
      var y = t.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top: y < 0 ? 0 : y, behavior: "instant" });
      d.classList.add("is-target");
      setTimeout(function () { d.classList.remove("is-target"); }, 2600);
    }, 140);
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
