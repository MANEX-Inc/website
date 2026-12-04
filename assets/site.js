/* MANEX Labs site behaviour. Intentionally small: no scroll hijacking, no cursor effects. */
(function () {
  document.documentElement.classList.add('js');

  /* Close the mobile menu after choosing a link. */
  var toggle = document.getElementById('nav-check');
  if (toggle) {
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { toggle.checked = false; });
    });
  }

  /* Gentle section entrances; content is visible without JS and with reduced motion. */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();
