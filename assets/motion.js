/* PUSERVE motion: Lenis (scroll halus), GSAP (scroll 3D + angka berputar), Motion (tombol magnet) */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rolls = document.querySelectorAll('.roll-camp');
  if (!window.gsap || !window.ScrollTrigger || reduce) {
    rolls.forEach(function (e) { e.textContent = (e.dataset.target || 0) + '%'; });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  // Scroll halus
  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('.modal-overlay, #easter-egg-modal').forEach(function (m) { m.setAttribute('data-lenis-prevent', ''); });
  }

  // Scroll 3D untuk semua halaman: bagian, judul divisi Team, dan grid Team (per grup, bukan per foto)
  function depth() {
    gsap.utils.toArray('.section-container, .pg-section:not(.no-depth), .div-title, .team-grid-fixed').forEach(function (s) {
      if (s.dataset.fxd) return; s.dataset.fxd = 1;
      gsap.fromTo(s, { opacity: 0, rotateX: 10, y: 70, transformPerspective: 1400, transformOrigin: '50% 100%' },
        { opacity: 1, rotateX: 0, y: 0, ease: 'none', scrollTrigger: { trigger: s, start: 'top 95%', end: 'top 60%', scrub: 0.6 } });
    });
  }
  depth();

  // About: divisi bergeser horizontal saat di-scroll (desktop). Di HP tetap geser jari biasa.
  var rail = document.querySelector('.ab-rail');
  if (rail) gsap.matchMedia().add('(min-width: 900px)', function () {
    var track = rail.querySelector('.ab-track'), cards = [].slice.call(track.children);
    rail.classList.add('pinned');
    var dist = function () { return Math.max(track.scrollWidth - innerWidth + 80, 0); };
    function tilt() {
      cards.forEach(function (c) {
        var r = c.getBoundingClientRect(), o = Math.max(-1, Math.min(1, ((r.left + r.width / 2) - innerWidth / 2) / innerWidth));
        gsap.set(c, { rotateY: o * -22, z: -Math.abs(o) * 120, transformPerspective: 1000 });
      });
    }
    gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: rail, start: 'top 90px', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: tilt, onRefresh: tilt } });
    tilt();
    return function () { rail.classList.remove('pinned'); gsap.set(cards, { clearProps: 'all' }); };
  });

  // Kartu masuk berurutan dengan putaran 3D (termasuk kartu yang dimuat belakangan)
  function cards() {
    var els = gsap.utils.toArray('.events-grid > .card, .impact-item, .campaign-card').filter(function (e) { return !e.dataset.fx; });
    if (!els.length) return;
    els.forEach(function (e) { e.dataset.fx = 1; });
    gsap.set(els, { opacity: 0, rotateY: -14, z: -120, y: 40, transformPerspective: 900 });
    ScrollTrigger.batch(els, { start: 'top 92%', once: true, onEnter: function (b) {
      gsap.to(b, { opacity: 1, rotateY: 0, z: 0, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true });
    } });
  }
  cards();
  var queued = false;
  new MutationObserver(function () {
    if (queued) return; queued = true;
    setTimeout(function () { queued = false; cards(); depth(); }, 250);
  }).observe(document.body, { childList: true, subtree: true });

  // Angka kampanye berputar seperti odometer
  rolls.forEach(function (el) {
    var txt = (el.dataset.target || '0') + '%', cols = [];
    el.setAttribute('aria-label', txt); el.textContent = '';
    txt.split('').forEach(function (ch) {
      var w = document.createElement('span'); w.className = 'rn'; w.setAttribute('aria-hidden', 'true');
      if (/\d/.test(ch)) {
        var c = document.createElement('span'); c.className = 'rn-c';
        for (var i = 0; i < 20; i++) { var d = document.createElement('span'); d.textContent = i % 10; c.appendChild(d); }
        w.appendChild(c); cols.push({ c: c, n: +ch });
      } else { w.textContent = ch; }
      el.appendChild(w);
    });
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () {
      cols.forEach(function (o, i) { gsap.fromTo(o.c, { yPercent: 0 }, { yPercent: -(o.n + 10) * 5, duration: 1.6 + i * 0.25, ease: 'power3.inOut' }); });
    } });
  });

  // Tombol magnet (spring dari Motion, cadangan GSAP)
  var M = window.Motion;
  function to(b, x, y) { if (M && M.animate) M.animate(b, { x: x, y: y }, { type: 'spring', stiffness: 260, damping: 18 }); else gsap.to(b, { x: x, y: y, duration: 0.35 }); }
  document.querySelectorAll('.btn-massive-primary').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      to(b, (e.clientX - r.left - r.width / 2) * 0.25, (e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', function () { to(b, 0, 0); });
  });
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
