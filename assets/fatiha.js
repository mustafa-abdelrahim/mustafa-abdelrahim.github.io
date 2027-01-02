/* سورة الفاتحة: نصها من ملفات الموقع، وعدّاد «قرأتها» في نفس قاعدة بيانات الختمة. */
(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var FS_PROJECT = "khatma-mustafa";
  var FS_KEY = "AIzaSyAabovYNjSzPKwuyxoRdLfHcvkdFVaijAo";
  var HOST = "https://firestore.googleapis.com/v1/";
  var DOC_PATH = "projects/" + FS_PROJECT + "/databases/(default)/documents/khatma/fatiha";
  var DOC = HOST + DOC_PATH;

  var wrap = document.getElementById("fatiha-text");
  var btn = document.getElementById("fatiha-read");
  var countEl = document.getElementById("fatiha-count");
  if (!wrap || !btn) return;

  function num(v) {
    var n = Number(v);
    return isFinite(n) ? n.toLocaleString("ar-EG") : String(v);
  }

  function render(surah) {
    wrap.textContent = "";
    (surah.ayat || []).forEach(function (a) {
      var t = document.createElement("span");
      t.className = "m-ayah";
      t.textContent = a.t;
      wrap.appendChild(t);
      var end = document.createElement("span");
      end.className = wrap.dataset.plain === "1" ? "f-num" : "m-end";
      end.setAttribute("aria-hidden", "true");
      end.textContent = num(a.n);
      wrap.appendChild(end);
      wrap.appendChild(document.createTextNode(" "));
    });
  }

  function showCount(v) {
    if (!countEl || !v || Number(v) === 0) return;
    countEl.textContent = "قرأها " + num(v) + " مرة";
    countEl.hidden = false;
  }

  /* ---------- عدّاد محلي أولًا: يشتغل من غير نت ويتزامن لما يرجع ---------- */
  var K_LOCAL = "fatiha-local";
  function localState() {
    try {
      var o = JSON.parse(localStorage.getItem(K_LOCAL) || "{}");
      return { n: Number(o.n) || 0, p: Number(o.p) || 0 };
    } catch (e) { return { n: 0, p: 0 }; }
  }
  function setLocalState(o) { try { localStorage.setItem(K_LOCAL, JSON.stringify(o)); } catch (e) {} }
  function showLocal() {
    var L = localState();
    var total = (L.n || 0) + (L.p || 0);
    if (total > 0) showCount(total);
  }

  function readCount() {
    return fetch(DOC + "?key=" + FS_KEY + "&mask.fieldPaths=n", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var v = d && d.fields && d.fields.n && d.fields.n.integerValue;
        var L = localState();
        if (v) { L.n = Number(v) || 0; setLocalState(L); }
        var total = (L.n || 0) + (L.p || 0);
        if (total > 0) showCount(total);
      })
      .catch(function () { showLocal(); });
  }

  function bump(by) {
    var step = Number(by) > 0 ? Number(by) : 1;
    return fetch(HOST + "projects/" + FS_PROJECT +
      "/databases/(default)/documents:commit?key=" + FS_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ writes: [{ transform: { document: DOC_PATH, fieldTransforms: [{ fieldPath: "n", increment: { integerValue: String(step) } }] } }] })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.error) throw new Error(d.error.status || "commit");
      return d;
    });
  }

  function flushPending() {
    var L = localState();
    if (!L.p) return Promise.resolve();
    return bump(L.p).then(function () {
      var L2 = localState();
      L2.p = 0;
      setLocalState(L2);
      return readCount();
    }).catch(function () {});
  }

  window.addEventListener("online", function () { flushPending(); });

  fetch("/data/quran/001.json", { cache: "force-cache" })
    .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
    .then(render)
    .catch(function () {
      wrap.innerHTML = '<p class="loading">تعذّر تحميل السورة. جرّب تحديث الصفحة.</p>';
    });

  showLocal();
  flushPending().then(readCount, readCount);

  var done = false;
  try { done = sessionStorage.getItem("sadaqah-fatiha") === "1"; } catch (e) {}
  if (done) { btn.disabled = true; btn.textContent = "تم"; }

  btn.addEventListener("click", function () {
    if (btn.disabled) return;
    btn.disabled = true;

    /* العدّ على الجهاز فورًا، والتزامن بعد كده */
    var L = localState();
    L.p = (L.p || 0) + 1;
    setLocalState(L);
    showCount((L.n || 0) + L.p);
    try { sessionStorage.setItem("sadaqah-fatiha", "1"); } catch (e) {}
    btn.textContent = "تم";

    bump(1).then(function () {
      var L2 = localState();
      L2.p = Math.max(0, (L2.p || 0) - 1);
      setLocalState(L2);
      return readCount();
    }).catch(function () {});
  });
})();
