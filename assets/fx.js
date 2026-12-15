/* PUSERVE FX: hero mundur ke dalam layar saat di-scroll (globe dan animasi masuk sudah dihapus) */
(function () {
  var hero = document.querySelector('.hero-light');
  if (!hero) return;
  function progress() {
    var r = hero.getBoundingClientRect();
    var p = Math.min(Math.max(-r.top / (r.height * 0.8), 0), 1);
    hero.style.setProperty('--p', p.toFixed(4));
  }
  progress();
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);
})();
