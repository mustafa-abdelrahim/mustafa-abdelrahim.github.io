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

  function readCount() {
    return fetch(DOC + "?key=" + FS_KEY + "&mask.fieldPaths=n", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var v = d && d.fields && d.fields.n && d.fields.n.integerValue;
        if (v) showCount(v);
      })
      .catch(function () {});
  }

  function bump() {
    return fetch(HOST + "projects/" + FS_PROJECT +
      "/databases/(default)/documents:commit?key=" + FS_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ writes: [{ transform: { document: DOC_PATH, fieldTransforms: [{ fieldPath: "n", increment: { integerValue: "1" } }] } }] })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.error) throw new Error(d.error.status || "commit");
      return d;
    });
  }

  fetch("/data/quran/001.json", { cache: "force-cache" })
    .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
    .then(render)
    .catch(function () {
      wrap.innerHTML = '<p class="loading">تعذّر تحميل السورة. جرّب تحديث الصفحة.</p>';
    });

  readCount();

  var done = false;
  try { done = sessionStorage.getItem("sadaqah-fatiha") === "1"; } catch (e) {}
  if (done) { btn.disabled = true; btn.textContent = "تم"; }

  btn.addEventListener("click", function () {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = "…";
    bump().then(function () {
      try { sessionStorage.setItem("sadaqah-fatiha", "1"); } catch (e) {}
      btn.textContent = "تم";
      return readCount();
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = "قرأتها";
    });
  });
})();
