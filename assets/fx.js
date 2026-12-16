/* PUSERVE FX: progres scroll untuk efek kedalaman (hero beranda dan header halaman dalam) */
(function () {
  var els = [].slice.call(document.querySelectorAll('.hero-light, .page-hero'));
  if (!els.length) return;
  function progress() {
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = Math.min(Math.max(-r.top / (r.height * 0.8), 0), 1);
      el.style.setProperty('--p', p.toFixed(4));
    });
  }
  progress();
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);
})();
