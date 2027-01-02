/* Install-to-home-screen: service worker registration, Android prompt,
   and an iOS instructions banner. Nothing here tracks the visitor. */
(function () {
  var KEY = 'install-bar-dismissed-v1';
  var bar = document.getElementById('install-bar');
  var title = document.getElementById('install-title');
  var sub = document.getElementById('install-sub');
  var go = document.getElementById('install-go');
  var close = document.getElementById('install-x');

  function readDismissed() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function remember() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function isStandalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: minimal-ui)').matches) return true;
    } catch (e) {}
    return navigator.standalone === true;
  }
  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  if (!bar) return;

  var shown = false;
  var deferred = null;

  function show(kind) {
    if (shown || isStandalone() || readDismissed()) return;
    shown = true;
    if (kind === 'ios') {
      title.textContent = 'ثبّت «مصطفى وشيرين» على الشاشة الرئيسية';
      sub.innerHTML = 'اضغط زر المشاركة' +
        ' <svg class="share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M8 8l4-4 4 4" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 13v6h12v-6" stroke-linecap="round"/></svg>' +
        ' ثم اختر «إضافة إلى الشاشة الرئيسية».';
      if (go) go.hidden = true;
    } else {
      title.textContent = 'ثبّت «مصطفى وشيرين» على شاشتك';
      sub.textContent = 'يفتح كتطبيق مستقل، بدون شريط المتصفح.';
      if (go) go.hidden = false;
    }
    bar.hidden = false;
    requestAnimationFrame(function () {
      bar.classList.add('on');
      document.body.style.paddingBottom = (bar.offsetHeight + 20) + 'px';
    });
  }

  function hide(persist) {
    bar.classList.remove('on');
    document.body.style.paddingBottom = '';
    setTimeout(function () { bar.hidden = true; }, 360);
    if (persist) remember();
  }

  if (close) close.addEventListener('click', function () { hide(true); });

  if (go) go.addEventListener('click', function () {
    if (!deferred) { hide(true); return; }
    var p = deferred;
    deferred = null;
    try { p.prompt(); } catch (e) {}
    if (p.userChoice && p.userChoice.then) p.userChoice.then(function () { hide(true); });
    else hide(true);
  });

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    setTimeout(function () { show('android'); }, 2000);
  });

  window.addEventListener('appinstalled', function () {
    remember();
    hide(false);
  });

  if (isIOS() && !isStandalone() && !readDismissed()) {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      setTimeout(function () { show('ios'); }, 2000);
    } else {
      window.addEventListener('DOMContentLoaded', function () { setTimeout(function () { show('ios'); }, 2000); });
    }
  }
})();

/* سطر تثبيت التطبيق في الدرج: أندرويد بس — iOS مش بيثبّت APK */
(function () {
  var a = document.getElementById('drawer-install');
  if (!a) return;
  var ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) a.hidden = true;
})();
