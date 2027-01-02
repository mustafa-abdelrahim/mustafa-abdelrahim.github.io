/* الدروس الصوتية: السلسلة بتتفتح لما تتطلب، والتسجيل بيتحمّل لما يتشغّل.
   الصوت نفسه مستضاف على أرشيف الإنترنت، فمفيش ملفات صوت في الموقع.
   زرار التحميل بينزّل الملف على التليفون باسم الدرس، وبعدها يتسمع من غير نت. */
(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var DL_LIMIT = 120 * 1024 * 1024; /* أكبر من كده بنفتح الملف في تاب جديد بدل ما نحمّله في الذاكرة */
  var body = document.getElementById("lessons-body");
  if (!body) return;

  function num(n) {
    return String(n).replace(/\d/g, function (d) { return AR[+d]; });
  }

  function dur(m) {
    if (!m) return "";
    var h = Math.floor(m / 60), r = m % 60;
    if (h && r) return num(h) + " س " + num(r) + " د";
    if (h) return num(h) + " س";
    return num(r) + " د";
  }

  function size(b) {
    if (!b) return "";
    var mb = b / 1048576;
    return num(Math.round(mb)) + " ميجا";
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var CHEV = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>';
  var DL_ICON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/></svg>';

  var playing = null; /* الـ audio اللي شغّال دلوقتي */

  function stopPlaying() {
    if (!playing) return;
    try { playing.pause(); } catch (e) {}
    var box = playing.parentNode;
    var btn = box && box.parentNode && box.parentNode.querySelector(".lesson-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
    playing.removeAttribute("src");
    playing.load();
    box.hidden = true;
    playing = null;
  }

  function fileName(t) {
    var name = String(t || "درس").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim();
    return name + ".mp3";
  }

  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 60000);
  }

  function download(lesson, btn) {
    if (btn.disabled) return;
    var name = fileName(lesson.t);

    /* الملفات الكبيرة: بنفتحها في تاب جديد، والمتصفح بيحفظها من غير ما نحمّلها في ذاكرة الصفحة */
    if (lesson.b && lesson.b > DL_LIMIT) {
      window.open(lesson.u, "_blank", "noopener");
      return;
    }

    btn.disabled = true;
    btn.classList.add("is-busy");
    btn.textContent = "…";

    fetch(lesson.u, { mode: "cors", cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        var total = +r.headers.get("content-length") || lesson.b || 0;
        if (!r.body || !r.body.getReader) {
          return r.blob().then(function (b) { saveBlob(b, name); });
        }
        var reader = r.body.getReader(), chunks = [], got = 0;
        return (function pump() {
          return reader.read().then(function (res) {
            if (res.done) {
              saveBlob(new Blob(chunks, { type: "audio/mpeg" }), name);
              return;
            }
            chunks.push(res.value);
            got += res.value.length;
            if (total) btn.textContent = num(Math.floor(got / total * 100)) + "٪";
            return pump();
          });
        })();
      })
      .then(function () {
        btn.classList.remove("is-busy");
        btn.textContent = "تم";
        setTimeout(function () {
          btn.disabled = false;
          btn.innerHTML = DL_ICON;
        }, 2200);
      })
      .catch(function () {
        btn.classList.remove("is-busy");
        btn.textContent = "تعذّر";
        setTimeout(function () {
          btn.disabled = false;
          btn.innerHTML = DL_ICON;
        }, 2600);
      });
  }

  function lessonRow(lesson, index, sid) {
    var li = el("li", "lesson");
    if (sid) li.id = sid + "-" + (index + 1);
    var row = el("div", "lesson-row");

    var btn = el("button", "lesson-btn");
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.appendChild(el("span", "lesson-name", lesson.t || ("الدرس " + num(index + 1))));
    var d = dur(lesson.m);
    if (d) btn.appendChild(el("span", "lesson-dur", d));

    var dl = el("button", "lesson-dl");
    dl.type = "button";
    dl.innerHTML = DL_ICON;
    dl.setAttribute("aria-label", "تحميل الدرس");
    dl.title = "تحميل الدرس" + (lesson.b ? " (" + size(lesson.b) + ")" : "");

    var box = el("div", "lesson-audio");
    box.hidden = true;
    var audio = document.createElement("audio");
    audio.controls = true;
    audio.preload = "none";
    audio.setAttribute("playsinline", "");
    box.appendChild(audio);

    btn.addEventListener("click", function () {
      var isOpen = btn.getAttribute("aria-expanded") === "true";
      if (playing && playing !== audio) stopPlaying();
      if (isOpen) {
        if (playing === audio) stopPlaying();
        else { btn.setAttribute("aria-expanded", "false"); box.hidden = true; }
        return;
      }
      btn.setAttribute("aria-expanded", "true");
      box.hidden = false;
      if (!audio.getAttribute("src")) audio.setAttribute("src", lesson.u);
      playing = audio;
      var p = audio.play();
      if (p && p.catch) {
        p.catch(function () {
          var old = box.querySelector(".lesson-err");
          if (old) return;
          var err = el("p", "lesson-err", "تعذّر تشغيل التسجيل. تأكد من الاتصال وجرّب تاني.");
          box.insertBefore(err, audio);
        });
      }
    });

    dl.addEventListener("click", function () { download(lesson, dl); });

    row.appendChild(btn);
    row.appendChild(dl);
    li.appendChild(row);
    li.appendChild(box);
    return li;
  }

  function seriesBlock(ser, sheikhId) {
    var wrap = el("div", "series");
    wrap.id = "ls-" + sheikhId + "-" + ser.id;
    var btn = el("button", "series-btn");
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.appendChild(el("span", "series-title", ser.title));
    btn.appendChild(el("span", "series-meta", num(ser.count) + " · " + dur(ser.minutes)));
    var chev = el("span", "series-chev");
    chev.innerHTML = CHEV;
    btn.appendChild(chev);

    var panel = el("div", "series-body");
    panel.hidden = true;
    var built = false;

    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      panel.hidden = open;
      if (!open && !built) {
        built = true;
        var ol = el("ol", "lesson-list");
        ser.lessons.forEach(function (l, i) { ol.appendChild(lessonRow(l, i, wrap.id)); });
        panel.appendChild(ol);
        var src = el("a", "series-src", "المصدر على أرشيف الإنترنت");
        src.href = ser.source;
        src.target = "_blank";
        src.rel = "noopener";
        panel.appendChild(src);
      }
    });

    wrap.appendChild(btn);
    wrap.appendChild(panel);
    return wrap;
  }

  function render(data) {
    body.textContent = "";
    (data.sheikhs || []).forEach(function (s) {
      var sec = el("section", "sheikh");
      var head = el("div", "sheikh-head");
      head.appendChild(el("h3", "sheikh-name", s.name));
      head.appendChild(el("p", "sheikh-meta", num(s.count) + " درسًا · " + dur(s.minutes)));
      sec.appendChild(head);
      var list = el("div", "series-list");
      (s.series || []).forEach(function (ser) { list.appendChild(seriesBlock(ser, s.id)); });
      sec.appendChild(list);
      body.appendChild(sec);
    });
    openHashSeries();
  }

  /* رابط من البحث: /lessons/#ls-samir-seerah-12 يفتح السلسلة على الدرس */
  function openHashSeries() {
    var m = /^#ls-([A-Za-z0-9]+)-([A-Za-z0-9]+)(?:-(\d+))?$/.exec(location.hash || "");
    if (!m) return;
    var wrap = document.getElementById("ls-" + m[1] + "-" + m[2]);
    if (!wrap) return;
    var btn = wrap.querySelector(".series-btn");
    if (btn && btn.getAttribute("aria-expanded") !== "true") btn.click();
    setTimeout(function () {
      var row = m[3] && document.getElementById(wrap.id + "-" + m[3]);
      var target = row || wrap;
      var head = row || btn || wrap;
      var y = head.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top: y < 0 ? 0 : y, behavior: "instant" });
      target.classList.add("is-target");
      setTimeout(function () { target.classList.remove("is-target"); }, 2600);
    }, 300);
  }

  fetch("/data/lessons.json", { cache: "force-cache" })
    .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
    .then(render)
    .catch(function () {
      body.textContent = "";
      body.appendChild(el("p", "loading", "تعذّر تحميل الدروس. جرّب تحديث الصفحة."));
    });
})();
