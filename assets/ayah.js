/* صدقة جارية — صورة آية
   كل حاجة بتحصل على جهاز الزائر: مفيش سيرفر بيولّد الصورة، ومفيش رفع لأي مكان. */
(function () {
  "use strict";

  var DATA_URL = "/data/verses.json";
  var SITE = "mustafa-abdelrahim.github.io";
  var state = { verses: [], index: 0, format: "square" };

  function $(s, r) { return (r || document).querySelector(s); }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  function loadData() {
    return fetch(DATA_URL, { cache: "force-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (d) { return (d && d.verses) || []; });
  }

  function label(v) {
    return v.surahName + " · آية " + arNum(String(v.ayah).replace(/[٠-٩]/g, function (c) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(c)); }));
  }

  function wrap(ctx, text, maxWidth) {
    var words = text.split(/\s+/).filter(Boolean);
    var lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else { line = test; }
    }
    if (line) lines.push(line);
    return lines;
  }

  function star(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI / 4) * i;
      var rr = i % 2 === 0 ? r : r * 0.42;
      var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(184,145,47,.45)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function draw(canvas, verse) {
    var story = state.format === "story";
    var W = 1080, H = story ? 1920 : 1080;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");

    return Promise.all([
      document.fonts.load('400 60px "Amiri Quran"'),
      document.fonts.load('500 30px "Tajawal"'),
      document.fonts.load('400 30px "Tajawal"')
    ]).catch(function () {}).then(function () {
      ctx.direction = "rtl";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillStyle = "#faf7f0";
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "#b8912f";
      ctx.lineWidth = 3;
      ctx.strokeRect(42, 42, W - 84, H - 84);
      ctx.strokeStyle = "rgba(184,145,47,.45)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(58, 58, W - 116, H - 116);

      star(ctx, W / 2, story ? 210 : 168, 30, "#b8912f");

      var maxWidth = W - 220;
      var top = story ? 330 : 280;
      var bottom = H - (story ? 330 : 230);

      var maxSize = story ? 96 : 92;
      var size = maxSize, lines = null;
      for (; size >= 26; size -= 2) {
        ctx.font = '400 ' + size + 'px "Amiri Quran", serif';
        var tryLines = wrap(ctx, verse.text, maxWidth);
        if (tryLines.length * (size * 1.95) <= (bottom - top)) { lines = tryLines; break; }
      }
      if (!lines) {
        size = 26;
        ctx.font = '400 ' + size + 'px "Amiri Quran", serif';
        lines = wrap(ctx, verse.text, maxWidth);
      }
      var lh = size * 1.95;
      var blockH = lines.length * lh;
      var startY = top + (bottom - top - blockH) / 2 + lh / 2;

      ctx.fillStyle = "#14392c";
      lines.forEach(function (ln, i) {
        ctx.fillText(ln, W / 2, startY + i * lh);
      });

      var refY = startY + blockH - lh / 2 + (story ? 150 : 118);
      ctx.strokeStyle = "rgba(184,145,47,.5)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 90, refY - 46);
      ctx.lineTo(W / 2 + 90, refY - 46);
      ctx.stroke();

      ctx.fillStyle = "#b8912f";
      ctx.font = '500 34px "Tajawal", sans-serif';
      ctx.fillText("سورة " + verse.surahName + " · " + arNum(String(verse.ayah)), W / 2, refY);

      ctx.fillStyle = "#6d7b73";
      ctx.font = '400 26px "Tajawal", sans-serif';
      ctx.fillText("صدقة جارية على روح مصطفى أحمد موسى عبد الرحيم وشيرين محمد موسى عبد الرحيم", W / 2, H - (story ? 210 : 150));

      ctx.fillStyle = "rgba(109,123,115,.75)";
      ctx.font = '400 22px "Tajawal", sans-serif';
      ctx.direction = "ltr";
      ctx.fillText(SITE, W / 2, H - (story ? 160 : 110));
      ctx.direction = "rtl";
    });
  }

  function shareTextFor(verse) {
    return "﴿" + verse.text + "﴾\n\n" +
      "سورة " + verse.surahName + " · الآية " + arNum(String(verse.ayah)) + "\n\n" +
      "https://mustafa-abdelrahim.github.io/ayah/\u200E";
  }

  function fileName(verse) {
    return "ayah-" + verse.surah + "-" + String(verse.ayah).replace(/[^\d٠-٩-]/g, "") + ".png";
  }

  function init() {
    var canvas = $("#ayah-canvas");
    if (!canvas) return;

    var picker = $("#ayah-picker");
    var prev = $("#ayah-prev"), next = $("#ayah-next");
    var status = $("#ayah-status");
    var meta = $("#ayah-meta");

    function paint() {
      var v = state.verses[state.index];
      if (!v) return;
      if (meta) meta.textContent = "سورة " + v.surahName + " · الآية " + arNum(String(v.ayah));
      var box = $("#ayah-text");
      if (box) box.value = shareTextFor(v);
      draw(canvas, v).then(function () { status.textContent = ""; });
    }

    loadData().then(function (list) {
      state.verses = list;
      if (!list.length) { status.textContent = "تعذّر تحميل الآيات. جرّب تحديث الصفحة."; return; }

      list.forEach(function (v, i) {
        var o = document.createElement("option");
        o.value = String(i);
        o.textContent = label(v);
        picker.appendChild(o);
      });

      var start = 0;
      try {
        var saved = sessionStorage.getItem("sadaqah-ayah-i");
        if (saved != null && +saved < list.length) start = +saved;
      } catch (e) {}
      state.index = start;
      picker.value = String(start);
      paint();
    }).catch(function () {
      status.textContent = "تعذّر تحميل الآيات. تأكد من الاتصال وجرّب تاني.";
    });

    picker.addEventListener("change", function () {
      state.index = +picker.value || 0;
      try { sessionStorage.setItem("sadaqah-ayah-i", String(state.index)); } catch (e) {}
      paint();
    });

    prev.addEventListener("click", function () {
      state.index = (state.index - 1 + state.verses.length) % state.verses.length;
      picker.value = String(state.index);
      try { sessionStorage.setItem("sadaqah-ayah-i", String(state.index)); } catch (e) {}
      paint();
    });

    next.addEventListener("click", function () {
      state.index = (state.index + 1) % state.verses.length;
      picker.value = String(state.index);
      try { sessionStorage.setItem("sadaqah-ayah-i", String(state.index)); } catch (e) {}
      paint();
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-format]"), function (b) {
      b.addEventListener("click", function () {
        state.format = b.getAttribute("data-format");
        Array.prototype.forEach.call(document.querySelectorAll("[data-format]"), function (x) {
          x.classList.toggle("is-on", x === b);
        });
        paint();
      });
    });

    $("#ayah-share-text").addEventListener("click", function () {
      var v = state.verses[state.index];
      if (!v) return;
      var text = shareTextFor(v);
      if (navigator.share) {
        navigator.share({
          title: "آية من القرآن الكريم",
          text: text
        }).then(function () {
          status.textContent = "";
        }).catch(function () {
          copyText(text);
        });
      } else {
        copyText(text);
      }
    });

    function copyText(text) {
      var done = function () {
        status.textContent = "اتنسخ النص. الصقه في واتساب أو أي مكان.";
      };
      var fail = function () {
        var box = $("#ayah-text");
        if (box) { box.focus(); box.select(); }
        status.textContent = "النص جاهز ومعلّم في الصندوق. اضغط نسخ من المتصفح.";
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          try {
            var box = $("#ayah-text");
            box.focus(); box.select();
            if (document.execCommand("copy")) done(); else fail();
          } catch (e) { fail(); }
        });
      } else {
        try {
          var box = $("#ayah-text");
          box.focus(); box.select();
          if (document.execCommand("copy")) done(); else fail();
        } catch (e) { fail(); }
      }
    }

    $("#ayah-download").addEventListener("click", function () {
      canvas.toBlob(function (blob) {
        if (!blob) { status.textContent = "تعذّر إنشاء الصورة على المتصفح ده."; return; }
        var v = state.verses[state.index];
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = fileName(v);
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        status.textContent = "اتحفظت الصورة في جهازك.";
      }, "image/png");
    });

    $("#ayah-share").addEventListener("click", function () {
      canvas.toBlob(function (blob) {
        if (!blob) { status.textContent = "تعذّر إنشاء الصورة."; return; }
        var v = state.verses[state.index];
        var file = new File([blob], "ayah.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({
            files: [file],
            title: "آية من القرآن الكريم",
            text: "سورة " + v.surahName + " · صدقة جارية على روح مصطفى أحمد موسى عبد الرحيم وشيرين محمد موسى عبد الرحيم"
          }).catch(function () {});
        } else {
          status.textContent = "المشاركة مش مدعومة هنا. احفظ الصورة وابعتها من المعرض.";
        }
      }, "image/png");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
