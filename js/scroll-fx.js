/* Animasi scroll: muncul bertahap (stagger), kartu Explore, foto fitur, parallax foto lebar, dan progress bar.
   Berdiri sendiri: tidak mengubah app.js. Elemen baru (filter Explore, halaman detail) dipantau otomatis. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document.documentElement;

  /* ---------- progress bar ---------- */
  var bar = document.createElement('div');
  bar.className = 'sfx-bar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  /* ---------- parallax foto lebar ---------- */
  var fwi = [], ticking = false;
  function frame() {
    ticking = false;
    var h = doc.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    if (RM) return;
    var vh = innerHeight;
    for (var i = 0; i < fwi.length; i++) {
      var s = fwi[i], r = s.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100 || !r.height) continue;
      var p = (r.top + r.height / 2 - vh / 2) / vh;          // -1 .. 1
      p = Math.max(-1, Math.min(1, p));
      var img = s.firstElementChild;
      if (img && img.tagName === 'IMG') img.style.transform = 'translate3d(0,' + (p * -5).toFixed(2) + '%,0) scale(1.14)';
    }
  }
  function tick() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);

  if (RM) { frame(); return; }

  /* ---------- reveal bertahap ---------- */
  var RULES = [
    ['section:not(.fwi):not(.hero) > .wrap > *:not(.rail):not(.chips):not(.rev):not(.mcs):not(.fts)', 'up'],
    ['#chips button', 'up'],
    ['#rail .card', 'card'],
    ['.mcs .mc', 'up'],
    ['.fts .ft', 'up'],
    ['.fitur-in > h2', 'up'],
    ['.fitur-grid figure', 'img'],
    ['.fitur-note', 'up']
  ];
  var SEL = RULES.map(function (r) { return r[0]; }).join(',');

  var io = new IntersectionObserver(function (entries) {
    var hit = entries.filter(function (e) { return e.isIntersecting; });
    hit.sort(function (a, b) {
      var A = a.boundingClientRect, B = b.boundingClientRect;
      return (Math.abs(A.top - B.top) > 40 ? A.top - B.top : A.left - B.left);
    });
    hit.forEach(function (e, i) {
      var el = e.target;
      io.unobserve(el);
      el.style.transitionDelay = Math.min(i, 5) * 85 + 'ms';
      requestAnimationFrame(function () { el.classList.add('sx-in'); });
      setTimeout(function () {                 // bersihkan agar hover & gaya asli kembali normal
        el.classList.remove('sx', 'sx-up', 'sx-card', 'sx-img', 'sx-in');
        el.style.transitionDelay = '';
      }, 2100 + i * 85);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  var firstPass = true;
  function scan() {
    var nodes = document.querySelectorAll(SEL);
    var vh = innerHeight;
    for (var n = 0; n < nodes.length; n++) {
      var el = nodes[n];
      if (el.dataset.sx || el.closest('.rev') || el.closest('#hero') || el.closest('header')) continue;
      el.dataset.sx = '1';
      var kind = 'up';
      for (var k = 0; k < RULES.length; k++) { if (el.matches(RULES[k][0])) { kind = RULES[k][1]; break; } }
      var r = el.getBoundingClientRect();
      // saat halaman pertama dibuka, bagian yang sudah terlihat tidak perlu animasi (hindari kedip)
      if (firstPass && r.height && r.top < vh * 0.9 && r.bottom > 0) continue;
      el.classList.add('sx', 'sx-' + kind);
      io.observe(el);
    }
    firstPass = false;
  }

  function scanFwi() {
    fwi = [].slice.call(document.querySelectorAll('.fwi'));
    tick();
  }

  var pending = false;
  new MutationObserver(function () {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; scan(); scanFwi(); });
  }).observe(document.body, { childList: true, subtree: true });

  scan();
  scanFwi();
  frame();
})();
