/* قصص القرآن وقصص الأنبياء: القايمة بتتبني من ملف واحد، وكل قصة تتفتح لوحدها. */
(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var body = document.getElementById("stories-body");
  if (!body) return;

  function num(n) {
    return String(n).replace(/\d/g, function (d) { return AR[+d]; });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var data = null;
  var kind = (location.hash.indexOf("prophets") !== -1) ? "prophets" : "quran";

  function storyCard(item, i) {
    var d = document.createElement("details");
    d.className = "story";

    var s = document.createElement("summary");
    s.appendChild(el("span", "story-n", num(i + 1)));
    s.appendChild(el("span", "story-t", item.t));
    d.appendChild(s);

    var b = el("div", "story-body");
    b.appendChild(el("p", "story-text", item.x));
    if (item.r) b.appendChild(el("p", "story-ref", item.r));
    if (item.l) {
      var lesson = el("p", "story-lesson");
      lesson.appendChild(el("span", "story-lesson-label", "العبرة: "));
      lesson.appendChild(document.createTextNode(item.l));
      b.appendChild(lesson);
    }
    d.appendChild(b);
    return d;
  }

  function render() {
    if (!data) return;
    var list = data[kind] || [];
    body.textContent = "";
    var wrap = el("div", "story-list");
    list.forEach(function (item, i) { wrap.appendChild(storyCard(item, i)); });
    body.appendChild(wrap);
  }

  function setKind(k) {
    kind = k;
    try { history.replaceState(null, "", k === "prophets" ? "#prophets" : "#quran"); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll(".story-tabs .tab"), function (b) {
      var on = b.getAttribute("data-kind") === k;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    render();
  }

  Array.prototype.forEach.call(document.querySelectorAll(".story-tabs .tab"), function (b) {
    b.setAttribute("aria-pressed", b.classList.contains("is-active") ? "true" : "false");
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
