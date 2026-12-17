// Dinding foto melengkung di belakang mobil Atto 1 (canvas). app.js tidak diubah.
(() => {
  const hero = document.getElementById('hero'), img = document.getElementById('himg');
  if (!hero || !img) return;
  const dir = '/images/hero-arc/atto-1/', cut = window.ARC_CUT || dir + 'mobil-cutout.webp';
  const list = window.ARC_SRC || Array.from({ length: 10 }, (_, i) => dir + String(i + 1).padStart(2, '0') + '.webp');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const K = 0.75; // kekuatan lengkung: tinggi di tepi layar = 1 + K kali tinggi di tengah
  let cv, ctx, photos, tiles = [], W = 0, H = 0, pw, ph, yc, raf = 0, on = false;

  const size = () => {
    const stage = img.parentNode, dpr = Math.min(devicePixelRatio || 1, 1.5);
    const vw = document.documentElement.clientWidth, sh = stage.clientHeight;
    pw = vw * (vw > 1000 ? .27 : vw > 600 ? .42 : .66);
    ph = Math.min(pw * .75, sh / 1.65); pw = ph / .75;
    W = vw; H = sh + ph * .1; yc = sh - ph * .8;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tiles = photos.map(p => {
      if (!p.naturalWidth) return null;
      const c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = pw * dpr * 1.6; c.height = ph * dpr * 1.6;
      x.beginPath();
      if (x.roundRect) x.roundRect(0, 0, c.width, c.height, c.width * .025); else x.rect(0, 0, c.width, c.height);
      x.clip();
      const s = Math.max(c.width / p.naturalWidth, c.height / p.naturalHeight);
      x.drawImage(p, (c.width - p.naturalWidth * s) / 2, (c.height - p.naturalHeight * s) / 2, p.naturalWidth * s, p.naturalHeight * s);
      return c;
    });
  };

  const draw = t => {
    ctx.clearRect(0, 0, W, H);
    const pitch = pw * 1.025, loop = pitch * list.length, half = W / 2, r = Math.sqrt(K), sec = still.matches ? 0 : t / 1000;
    const offset = sec * pw / 8 + pw / 2 + pitch * 4;
    for (let x = 0; x < W; x += 1) {
      const u = (x + .5 - half) / half;
      const pos = ((Math.atan(u * r) / r * half + offset) % loop + loop) % loop;
      const i = Math.floor(pos / pitch), local = pos - i * pitch, tile = tiles[i];
      if (local >= pw || !tile) continue;
      const z = 1.03 + .03 * Math.sin(sec / 2 + i); // zoom ringan
      const sx = tile.width * ((local / pw - .5) / z + .5), h = ph * (1 + K * u * u);
      ctx.drawImage(tile, Math.min(sx, tile.width - 2), tile.height * (1 - 1 / z) / 2, 2, tile.height / z, x, yc - h / 2, 1.3, h);
    }
  };

  const frame = t => { draw(t); raf = on && !still.matches ? requestAnimationFrame(frame) : 0; };
  const start = () => { if (on && photos) { size(); if (!raf) raf = requestAnimationFrame(frame); } };

  const sync = () => {
    const src = img.getAttribute('src') || '';
    if (img.style.opacity === '0') return; // sedang transisi slide
    const original = src.endsWith('/images/vehicles/hero/atto-1.jpg');
    on = original || src === cut;
    hero.classList.toggle('arc-on', on);
    if (original) img.src = cut;
    if (!on) { cancelAnimationFrame(raf); raf = 0; return; }
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'arc'; cv.setAttribute('aria-hidden', 'true');
      img.parentNode.insertBefore(cv, img); ctx = cv.getContext('2d');
      photos = list.map(s => { const p = new Image(); p.onload = start; p.src = s; return p; });
    }
    start();
  };
  new MutationObserver(sync).observe(img, { attributes: true, attributeFilter: ['src', 'style'] });
  addEventListener('resize', () => on && start());
  sync();
})();
