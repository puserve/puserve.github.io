/* PUSERVE FX: globe titik 3D yang berputar ke Cikarang saat di-scroll */
(function () {
  const hero = document.querySelector('.hero-light');
  if (!hero) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const c = document.createElement('canvas');
  c.className = 'fx-globe';
  c.setAttribute('aria-hidden', 'true');
  const overlay = hero.querySelector('.hero-overlay-light');
  hero.insertBefore(c, overlay ? overlay.nextSibling : hero.firstChild);
  const ctx = c.getContext('2d');

  // Titik tersebar rata di bola (fibonacci sphere)
  const N = 1500, pts = [], ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), t = i * ga;
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  const rad = (d) => d * Math.PI / 180;
  const lat = rad(-6.28), lon = rad(107.17); // President University, Cikarang
  const mark = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
  const aMark = Math.PI / 2 - lon;

  let W = 0, H = 0, p = 0, spin = 0, running = false, last = 0;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    c.width = W * d; c.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function progress() {
    const r = hero.getBoundingClientRect();
    p = Math.min(Math.max(-r.top / (r.height * 0.8), 0), 1);
    hero.style.setProperty('--p', p.toFixed(4));
  }

  function draw(now) {
    const dark = document.body.classList.contains('eco-mode');
    const dot = dark ? '252,211,77' : '10,54,34';
    ctx.clearRect(0, 0, W, H);
    const e = p * p * (3 - 2 * p); // smoothstep
    const a = spin * (1 - e) + aMark * e + (1 - e) * 0; // putar bebas, lalu kunci ke Cikarang
    const tilt = rad(18 * (1 - e));
    const R = Math.min(W, H) * (0.36 + e * 0.55);
    const cx = W / 2, cy = H * (0.58 - e * 0.08);
    const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
    const proj = (v) => {
      const x = v[0] * ca - v[2] * sa, z0 = v[0] * sa + v[2] * ca;
      const y = v[1] * ct - z0 * st, z = v[1] * st + z0 * ct;
      return [cx + x * R, cy - y * R, z];
    };
    for (const v of pts) {
      const [x, y, z] = proj(v);
      if (z < -0.15) continue;
      ctx.fillStyle = `rgba(${dot},${(0.08 + 0.5 * (z + 0.15)).toFixed(3)})`;
      const s = 0.6 + z * 1.1;
      ctx.fillRect(x, y, s, s);
    }
    const [mx, my, mz] = proj(mark);
    if (mz > 0) {
      ctx.strokeStyle = 'rgba(252,211,77,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(mx, my, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fcd34d';
      ctx.beginPath(); ctx.arc(mx, my, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  function loop(now) {
    if (!running) return;
    if (!reduce) spin += Math.min(now - last, 50) * 0.00012;
    last = now;
    draw(now);
    requestAnimationFrame(loop);
  }
  function start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
  function stop() { running = false; }

  size(); progress(); draw(0);
  addEventListener('resize', () => { size(); progress(); if (!running) draw(0); });
  addEventListener('scroll', () => { progress(); if (!running) draw(performance.now()); }, { passive: true });
  new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? start() : stop())).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  // Animasi masuk: foto hero terbuka dari tengah, sekali per sesi. Teks dan menu langsung bisa dipakai.
  (function () {
    var d = document.documentElement;
    if (!d.classList.contains('hero-intro')) return;
    var img = hero.querySelector('.bg-img'), ov = hero.querySelector('.hero-overlay-light');
    try { sessionStorage.setItem('puserve_hero', '1'); } catch (e) {}
    function go() {
      var clip = [{ clipPath: 'inset(38% 38% 38% 38% round 8px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }];
      var opt = { duration: 1300, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'both' };
      var anims = [];
      if (img) {
        anims.push(img.animate(clip, opt));
        anims.push(img.animate([{ scale: '1.18' }, { scale: '1' }], { duration: 1700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }));
      }
      if (ov) anims.push(ov.animate(clip, opt));
      d.classList.remove('hero-intro');
      anims.forEach(function (a) { a.finished.then(function () { a.cancel(); }).catch(function () {}); });
    }
    if (img && !img.complete) {
      var done = false, run = function () { if (!done) { done = true; go(); } };
      img.addEventListener('load', run, { once: true });
      setTimeout(run, 1200);
    } else { go(); }
  })();
})();
