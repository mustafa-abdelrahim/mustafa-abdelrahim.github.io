/* صدقة جارية — مصطفى أحمد موسى عبد الرحيم وشيرين محمد موسى عبد الرحيم
   المناسبات الإسلامية: التواريخ بتتحسب على جهاز الزائر نفسه
   بتقويم أم القرى، فمفيش أي طلب لأي خدمة خارجية. */
(function () {
  "use strict";

  var AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; });
  }
  function $(sel) { return document.querySelector(sel); }

  /* كل مناسبة بتاريخها الهجري (شهر/يوم) وفضلِها ومصدره */
  var OCC = [
    {
      m: 1, d: 1, name: "شهر الله المحرم",
      virtue: "أفضل الصيام بعد رمضان يكون في شهر الله المحرم، كما جاء في الحديث الذي رواه مسلم.",
      srcs: [{ t: "صحيح مسلم ١١٦٣", u: "https://sunnah.com/muslim:1163" }]
    },
    {
      m: 1, d: 10, name: "يوم عاشوراء",
      virtue: "صيامه يكفّر سنة كاملة. قال ﷺ: «صِيَامُ يَوْمِ عَاشُورَاءَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ».",
      srcs: [{ t: "صحيح مسلم ١١٦٢", u: "https://sunnah.com/muslim:1162" }]
    },
    {
      m: 3, d: 12, name: "المولد النبوي",
      virtue: "ذكرى مولده ﷺ. وكان يصوم يوم الاثنين ويقول إنه اليوم الذي وُلد فيه.",
      srcs: [{ t: "صحيح مسلم — كتاب الصيام", u: "https://sunnah.com/muslim/13" }]
    },
    {
      m: 7, d: 27, name: "الإسراء والمعراج",
      virtue: "ليلة أُسري فيها بالنبي ﷺ إلى المسجد الأقصى ثم عُرج به إلى السماء. قال تعالى: ﴿سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ﴾.",
      srcs: [{ t: "سورة الإسراء — الآية ١", u: "https://quran.com/17/1" }]
    },
    {
      m: 9, d: 1, name: "بداية شهر رمضان",
      virtue: "شهر نزول القرآن. قال تعالى: ﴿شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ وَبَيِّنَاتٍ مِّنَ الْهُدَىٰ وَالْفُرْقَانِ﴾، ومن صامه إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه.",
      srcs: [
        { t: "سورة البقرة — الآية ١٨٥", u: "https://quran.com/2/185" },
        { t: "صحيح البخاري ٣٨", u: "https://sunnah.com/bukhari:38" }
      ]
    },
    {
      m: 9, d: 17, name: "غزوة بدر",
      virtue: "أول معركة فاصلة، نصر الله فيها المسلمين وهم قِلّة. قال تعالى: ﴿وَلَقَدْ نَصَرَكُمُ اللَّهُ بِبَدْرٍ وَأَنتُمْ أَذِلَّةٌ﴾.",
      srcs: [{ t: "سورة آل عمران — الآية ١٢٣", u: "https://quran.com/3/123" }]
    },
    {
      m: 9, d: 27, name: "ليلة القدر (الأرجى)",
      virtue: "ليلة خير من ألف شهر، تُلتمس في العشر الأواخر من رمضان. قال تعالى: ﴿لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ﴾، وقال ﷺ: من قام ليلة القدر إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه.",
      srcs: [
        { t: "سورة القدر — الآية ٣", u: "https://quran.com/97/3" },
        { t: "صحيح مسلم ٧٦٠", u: "https://sunnah.com/muslim:760" }
      ]
    },
    {
      m: 10, d: 1, name: "عيد الفطر",
      virtue: "أول يوم يفطر فيه الصائمون بعد رمضان، وفيه التكبير بعد إتمام الصيام. قال تعالى: ﴿وَلِتُكْمِلُوا الْعِدَّةَ وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ﴾.",
      srcs: [{ t: "سورة البقرة — الآية ١٨٥", u: "https://quran.com/2/185" }]
    },
    {
      m: 10, d: 2, name: "صيام ست من شوال",
      virtue: "من صام رمضان ثم أتبعه ستًّا من شوال كان كصيام الدهر.",
      srcs: [{ t: "صحيح مسلم ١١٦٤", u: "https://sunnah.com/muslim:1164" }]
    },
    {
      m: 12, d: 1, name: "العشر من ذي الحجة",
      virtue: "أحبّ الأيام إلى الله للعمل الصالح. قال ﷺ: ما من أيام العمل الصالح فيها أفضل منه في هذه الأيام، حتى الجهاد في سبيل الله.",
      srcs: [{ t: "صحيح البخاري ٩٦٩", u: "https://sunnah.com/bukhari:969" }]
    },
    {
      m: 12, d: 9, name: "يوم عرفة",
      virtue: "صيامه يكفّر سنتين. قال ﷺ: «صِيَامُ يَوْمِ عَرَفَةَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ وَالسَّنَةَ الَّتِي بَعْدَهُ».",
      srcs: [{ t: "صحيح مسلم ١١٦٢", u: "https://sunnah.com/muslim:1162" }]
    },
    {
      m: 12, d: 10, name: "عيد الأضحى",
      virtue: "يوم النحر والأضحية. قال تعالى: ﴿فَصَلِّ لِرَبِّكَ وَانْحَرْ﴾.",
      srcs: [{ t: "سورة الكوثر — الآية ٢", u: "https://quran.com/108/2" }]
    }
  ];

  var hijriFmt, hijriShortFmt, gregFmt;
  try {
    hijriFmt = new Intl.DateTimeFormat("ar-EG-u-ca-islamic-umalqura", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
    });
    hijriShortFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC"
    });
    gregFmt = new Intl.DateTimeFormat("ar-EG", {
      weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
    });
  } catch (e) { return; }

  function hijriParts(date) {
    var out = {}, parts = hijriShortFmt.formatToParts(date);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.type === "day" || p.type === "month" || p.type === "year") {
        out[p.type] = parseInt(p.value.replace(/[^0-9]/g, ""), 10);
      }
    }
    return out;
  }

  /* بنلف على الأيام الجاية مرة واحدة، وبناخد أول مرة تيجي فيها كل مناسبة */
  function upcoming() {
    var now = new Date();
    var anchor = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    var wanted = {};
    OCC.forEach(function (o) { wanted[o.m + "-" + o.d] = true; });

    var found = {}, remaining = OCC.length;
    for (var i = 0; i <= 800 && remaining > 0; i++) {
      var d = new Date(anchor + i * 86400000);
      var p = hijriParts(d);
      var key = p.month + "-" + p.day;
      if (wanted[key] && !found[key]) {
        found[key] = { date: d, days: i, hijriYear: p.year };
        remaining--;
      }
    }
    return OCC.map(function (o) {
      var f = found[o.m + "-" + o.d];
      return f ? { o: o, f: f } : null;
    }).filter(Boolean).sort(function (a, b) { return a.f.days - b.f.days; });
  }

  function whenText(days) {
    if (days === 0) return "النهاردة";
    if (days === 1) return "بكرة";
    if (days === 2) return "بعد بكرة";
    if (days < 30) {
      if (days <= 10) return "بعد " + ar(days) + " أيام";
      return "بعد " + ar(days) + " يوم";
    }
    var months = Math.round(days / 29.53);
    if (months <= 1) return "بعد شهر";
    if (months === 2) return "بعد شهرين";
    if (months <= 10) return "بعد " + ar(months) + " شهور";
    return "بعد " + ar(months) + " شهر";
  }

  function card(item) {
    var o = item.o, f = item.f;
    var el = document.createElement("article");
    el.className = "card occ-card";

    var head = document.createElement("div");
    head.className = "occ-head";
    var h = document.createElement("h3");
    h.className = "occ-name";
    h.textContent = o.name;
    var when = document.createElement("span");
    when.className = "occ-when" + (f.days === 0 ? " is-now" : "");
    when.textContent = whenText(f.days);
    head.appendChild(h);
    head.appendChild(when);

    var dates = document.createElement("p");
    dates.className = "occ-dates";
    var hij = document.createElement("span");
    hij.className = "occ-hijri";
    hij.textContent = hijriFmt.format(f.date);
    var sep = document.createElement("span");
    sep.className = "occ-sep";
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = "·";
    var greg = document.createElement("span");
    greg.className = "occ-greg";
    greg.textContent = gregFmt.format(f.date);
    dates.appendChild(hij);
    dates.appendChild(sep);
    dates.appendChild(greg);

    var virtue = document.createElement("p");
    virtue.className = "occ-virtue";
    virtue.textContent = o.virtue;

    var src = document.createElement("p");
    src.className = "occ-src";
    src.appendChild(document.createTextNode("المصدر: "));
    o.srcs.forEach(function (s, i) {
      if (i) src.appendChild(document.createTextNode(" · "));
      var a = document.createElement("a");
      a.href = s.u;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = s.t;
      src.appendChild(a);
    });

    el.appendChild(head);
    el.appendChild(dates);
    el.appendChild(virtue);
    el.appendChild(src);
    return el;
  }

  function render() {
    var list = $("#occ-list");
    if (!list) return;
    var today = $("#occ-today"), todayHij = $("#occ-today-hijri");
    var nowUTC = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate(), 12));
    if (today) today.textContent = gregFmt.format(nowUTC);
    if (todayHij) todayHij.textContent = hijriFmt.format(nowUTC);

    var items = upcoming();
    list.textContent = "";
    items.forEach(function (it) { list.appendChild(card(it)); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
