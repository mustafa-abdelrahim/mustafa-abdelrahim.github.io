/* أدعية من القرآن والسنة: كل دعاء بنصه ومصدره، وله زرار تشغيل.
   أدعية السنة ملف واحد لكل دعاء، وأدعية القرآن آية آية بترتيل، وبنحمّل الآية الجاية قبل ما الحالية تخلص. */
(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var body = document.getElementById("duas-audio-body");
  if (!body) return;

  var AYAH = "https://cdn.islamic.network/quran/audio/128/ar.alafasy/";

  function num(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var audio = new Audio();
  audio.preload = "none";
  audio.setAttribute("playsinline", "");
  var pre = new Audio();          /* بتحمّل الملف الجاي قبل ما الحالي يخلص */
  pre.preload = "auto";
  audio.hidden = true;
  pre.hidden = true;
  document.addEventListener("DOMContentLoaded", function () {
    if (!audio.parentNode) document.body.appendChild(audio);
    if (!pre.parentNode) document.body.appendChild(pre);
  });
  var queue = [];                 /* ملفات الدعاء اللي بيتشغّل دلوقتي */
  var qi = 0;
  var currentBtn = null;

  function stopAll() {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    pre.removeAttribute("src");
    pre.load();
    queue = [];
    qi = 0;
    if (currentBtn) {
      currentBtn.classList.remove("is-playing");
      currentBtn.setAttribute("aria-pressed", "false");
      currentBtn.textContent = "استمع";
      currentBtn = null;
    }
  }

  function playIndex(i) {
    if (i >= queue.length) { stopAll(); return; }
    qi = i;
    audio.src = queue[i];
    var p = audio.play();
    if (p && p.catch) p.catch(function () { stopAll(); });
    if (queue[i + 1]) { pre.src = queue[i + 1]; }
  }

  audio.addEventListener("ended", function () { playIndex(qi + 1); });
  audio.addEventListener("error", function () { stopAll(); });

  function play(btn, urls) {
    var same = btn === currentBtn && !audio.paused;
    if (same) { stopAll(); return; }
    stopAll();
    currentBtn = btn;
    queue = urls;
    btn.classList.add("is-playing");
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "إيقاف";
    playIndex(0);
  }

  function card(item, i, kind) {
    var wrap = el("article", "dua-card");
    wrap.id = (kind === "quran" ? "qa-" : "sa-") + (i + 1);
    var head = el("div", "dua-head");
    head.appendChild(el("span", "dua-n", num(i + 1)));
    var btn = el("button", "dua-play");
    btn.type = "button";
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "استمع";
    head.appendChild(btn);
    wrap.appendChild(head);

    wrap.appendChild(el("p", "dua-text", item.t));
    if (item.s) wrap.appendChild(el("p", "dua-src", item.s));
    if (kind === "sunnah" && item.m) wrap.appendChild(el("p", "dua-len", "مدة التسجيل " + num(item.m) + " دقيقة"));

    btn.addEventListener("click", function () {
      var urls = kind === "quran" ? item.a.map(function (g) { return AYAH + g + ".mp3"; }) : [item.u];
      play(btn, urls);
    });
    return wrap;
  }

  var data = null;
  var HASH0 = location.hash || "";
  var kind = /^#qa-/.test(HASH0) ? "quran"
    : (HASH0.indexOf("quran") !== -1) ? "quran" : "sunnah";

  function render() {
    if (!data) return;
    var list = data[kind] || [];
    body.textContent = "";
    list.forEach(function (item, i) { body.appendChild(card(item, i, kind)); });
    openHashDua();
  }

  /* رابط من البحث: /duas/audio/#qa-3 أو #sa-2 */
  function openHashDua() {
    var m = /^#(qa|sa)-(\d+)$/.exec(HASH0);
    if (!m) return;
    var el2 = document.getElementById(m[1] + "-" + m[2]);
    if (!el2) return;
    setTimeout(function () {
      var y = el2.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top: y < 0 ? 0 : y, behavior: "instant" });
      el2.classList.add("is-target");
      setTimeout(function () { el2.classList.remove("is-target"); }, 2600);
    }, 140);
  }

  function setKind(k) {
    if (k !== kind) stopAll();
    kind = k;
    try { history.replaceState(null, "", k === "quran" ? "#quran" : "#sunnah"); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll(".story-tabs .tab"), function (b) {
      var on = b.getAttribute("data-kind") === k;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    render();
  }

  Array.prototype.forEach.call(document.querySelectorAll(".story-tabs .tab"), function (b) {
    b.addEventListener("click", function () { setKind(b.getAttribute("data-kind")); });
  });

  fetch("/data/duas-audio.json", { cache: "force-cache" })
    .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
    .then(function (d) { data = d; setKind(kind); })
    .catch(function () {
      body.textContent = "";
      body.appendChild(el("p", "loading", "تعذّر تحميل الأدعية. جرّب تحديث الصفحة."));
    });
})();
