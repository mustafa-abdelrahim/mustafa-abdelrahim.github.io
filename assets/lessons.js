/* الدروس الصوتية: السلسلة بتتفتح لما تتطلب، والتسجيل بيتحمّل لما يتشغّل.
   الصوت نفسه مستضاف على أرشيف الإنترنت، فمفيش ملفات صوت في الموقع. */
(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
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

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function chev() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("class", "series-chev");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M6 9.5l6 6 6-6");
    svg.appendChild(p);
    return svg;
  }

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

  function lessonRow(lesson, index) {
    var li = el("li", "lesson");

    var btn = el("button", "lesson-btn");
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.appendChild(el("span", "lesson-name", lesson.t || ("الدرس " + num(index + 1))));
    var d = dur(lesson.m);
    if (d) btn.appendChild(el("span", "lesson-dur", d));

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

    li.appendChild(btn);
    li.appendChild(box);
    return li;
  }

  function seriesBlock(ser) {
    var wrap = el("div", "series");
    var btn = el("button", "series-btn");
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.appendChild(el("span", "series-title", ser.title));
    btn.appendChild(el("span", "series-meta", num(ser.count) + " · " + dur(ser.minutes)));
    btn.appendChild(chev());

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
        ser.lessons.forEach(function (l, i) { ol.appendChild(lessonRow(l, i)); });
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
      (s.series || []).forEach(function (ser) { list.appendChild(seriesBlock(ser)); });
      sec.appendChild(list);
      body.appendChild(sec);
    });
  }

  fetch("/data/lessons.json", { cache: "force-cache" })
    .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
    .then(render)
    .catch(function () {
      body.textContent = "";
      body.appendChild(el("p", "loading", "تعذّر تحميل الدروس. جرّب تحديث الصفحة."));
    });
})();
