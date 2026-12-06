                             
                                                                             
                                                                                            
                                                                           
(function () {
  var doc = document.documentElement;
  var body = document.body;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vh = function () { return window.innerHeight || 800; };
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };

                                              
  var progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  body.appendChild(progress);

  var topbar = document.querySelector('.topbar');
  var check = document.getElementById('nav-check');
  var rail = Array.prototype.slice.call(document.querySelectorAll('.rail a'));
  var scenes = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
  var wipes = Array.prototype.slice.call(document.querySelectorAll('[data-wipe]'));
  var frames = Array.prototype.slice.call(document.querySelectorAll('[data-reveal-p]'));
  var lastY = window.scrollY, queued = false;

  function frame() {
    queued = false;
    var y = window.scrollY;
    var max = Math.max(doc.scrollHeight - vh(), 1);
    progress.style.transform = 'scaleX(' + clamp(y / max, 0, 1) + ')';
    if (topbar) {
      topbar.classList.toggle('is-scrolled', y > 24);
      var menuOpen = check && check.checked;
      if (!reduce && !menuOpen) topbar.classList.toggle('is-hidden', y > lastY && y > 320);
      else topbar.classList.remove('is-hidden');
    }
    lastY = y;

    if (rail.length && scenes.length) {
      var mid = vh() * 0.5, active = null;
      for (var i = 0; i < scenes.length; i++) {
        var r = scenes[i].getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) { active = scenes[i]; break; }
      }
      if (active) rail.forEach(function (a) {
        var on = a.getAttribute('data-target') === active.id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }

    wipes.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      el.style.setProperty('--p', (reduce ? 1 : clamp((vh() - r.top) / (vh() * 0.9), 0, 1)).toFixed(3));
    });
    frames.forEach(function (el) {
      if (el.closest('[data-htrack]')) { el.style.transform = ''; el.style.opacity = ''; return; }
      var r = el.getBoundingClientRect();
      var pr = reduce ? 1 : clamp((vh() - r.top) / (vh() * 0.75), 0, 1);
      el.style.transform = 'scale(' + (0.92 + pr * 0.08).toFixed(4) + ')';
      el.style.opacity = (0.4 + pr * 0.6).toFixed(3);
    });
  }
  function request() { if (!queued) { queued = true; window.requestAnimationFrame(frame); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);

  if (check) {
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { check.checked = false; });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') check.checked = false; });
  }
  var links = document.querySelector('.nav-links');
  if (links && !reduce && window.matchMedia('(min-width: 1061px)').matches) {
    var pill = document.createElement('span');
    pill.className = 'nav-pill';
    pill.setAttribute('aria-hidden', 'true');
    links.insertBefore(pill, links.firstChild);
    links.classList.add('has-pill');
    var active = links.querySelector('.nav-item.active');
    var place = function (el) {
      pill.style.width = el.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + el.offsetLeft + 'px)';
      pill.style.opacity = '1';
    };
    links.querySelectorAll('.nav-item:not(.nav-cta)').forEach(function (a) {
      a.addEventListener('mouseenter', function () { place(a); });
      a.addEventListener('focus', function () { place(a); });
    });
    links.addEventListener('mouseleave', function () { if (active) place(active); else pill.style.opacity = '0'; });
    if (active) place(active);
  }

                                        
                                             
  document.querySelectorAll('.pillars, .tiles, .timeline, .steps, .chips, .faq, .footer-top, .grid-2, .grid-4').forEach(function (box) {
    Array.prototype.forEach.call(box.children, function (child, i) {
      if (child.classList.contains('reveal')) return;
      child.classList.add('reveal');
      child.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
    });
  });

                                                           
  var chapters = document.querySelectorAll('main > section:not(.hero):not(.wipe)');
                                                                                                               
  Array.prototype.forEach.call(chapters, function (c, i) { c.setAttribute('data-side', i % 2 ? 'left' : 'right'); });
  var sideBlocks = document.querySelectorAll('main .feature, main .prod, main .doc-sec');
  Array.prototype.forEach.call(sideBlocks, function (el, i) { el.setAttribute('data-side', i % 2 ? 'right' : 'left'); });
  var reveals = document.querySelectorAll('.reveal, .section-head, .feature, .prod, .doc-sec, .h-xl');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.tagName === 'SECTION') e.target.classList.add('chapter-in');
        obs.unobserve(e.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(chapters, function (c) { io.observe(c); });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(chapters, function (c) { c.classList.add('chapter-in'); });
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
  }

                                                              
  (function () {
    var q = false;
    function sweep() {
      q = false;
      var h = vh();
      Array.prototype.forEach.call(chapters, function (c) {
        var r = c.getBoundingClientRect();
        if (r.top < h * 0.92 && r.bottom > 0) c.classList.add('chapter-in');
      });
      Array.prototype.forEach.call(reveals, function (el) {
        if (el.classList.contains('in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < h * 0.92 && r.bottom > 0 && (r.left < window.innerWidth && r.right > 0)) {
          el.classList.add('in');
        }
      });
    }
    var ask = function () { if (!q) { q = true; window.requestAnimationFrame(sweep); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    window.setTimeout(ask, 300);
  })();

                                                                              
  var nextLink = document.querySelector('.next-page .next-link');
  if (nextLink) {
    var THRESHOLD = 240;
    var label = (nextLink.querySelector('span') || nextLink).textContent.trim();
    var meter = document.createElement('div');
    meter.className = 'next-meter';
    meter.setAttribute('aria-hidden', 'true');
    meter.innerHTML = '<span class="next-meter-label">Keep scrolling to ' + label + '</span><span class="next-meter-bar"><i></i></span>';
    body.appendChild(meter);

    var intent = 0, settle = 0, going = false, lastTouchY = null;
    var atEnd = function () { return window.innerHeight + window.scrollY >= doc.scrollHeight - 4; };
    var paint = function () {
      meter.style.setProperty('--m', clamp(intent / THRESHOLD, 0, 1).toFixed(3));
      meter.classList.toggle('on', intent > 4);
    };
    var reset = function () { intent = 0; paint(); };
    var go = function () {
      if (going) return;
      going = true;
      meter.classList.add('go');
      window.location.href = nextLink.getAttribute('href');
    };
    var add = function (amount) {
      if (going) return;
      if (!atEnd()) { reset(); return; }
      intent += amount;
      paint();
      window.clearTimeout(settle);
      settle = window.setTimeout(reset, 700);
      if (intent >= THRESHOLD) go();
    };
    window.addEventListener('wheel', function (e) {
      if (e.deltaY > 0) add(e.deltaY);
      else if (e.deltaY < 0) reset();
    }, { passive: true });
    window.addEventListener('touchstart', function (e) { lastTouchY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      var y = e.touches[0].clientY;
      var dy = lastTouchY === null ? 0 : lastTouchY - y;
      lastTouchY = y;
      if (dy > 0) add(dy * 1.2);
      else if (dy < 0) reset();
    }, { passive: true });
    window.addEventListener('touchend', function () { lastTouchY = null; }, { passive: true });
    window.addEventListener('keydown', function (e) {
      var typing = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable);
      if (!typing && (e.key === 'ArrowDown' || e.key === 'PageDown')) add(120);
    });
  }

                                                                                                 
  window.addEventListener('pageshow', function () { body.classList.remove('is-leaving'); });

  var kepler = document.createElement('div');
  kepler.className = 'kepler-widget';
  kepler.innerHTML = '<section class="kepler-panel" id="kepler-panel" role="dialog" aria-labelledby="kepler-title" hidden><div class="kepler-panel-head"><div><strong id="kepler-title">MANEX support</strong><span>Powered by Kepler</span></div><a href="https://kepler-manexai.vercel.app" target="_blank" rel="noopener">Open in new tab <span aria-hidden="true">↗</span></a><button class="kepler-close" type="button" aria-label="Close Kepler chat">×</button></div><div class="kepler-content"><iframe class="kepler-frame" title="Chat with Kepler AI about MANEX" data-src="https://kepler-manexai.vercel.app" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" hidden></iframe><div class="kepler-fallback" hidden><div class="kepler-fallback-mark" aria-hidden="true">K</div><h3>Continue with Kepler</h3><p>Ask about MANEX apps, downloads, setup, or troubleshooting.</p><a class="kepler-open" href="https://kepler-manexai.vercel.app" target="_blank" rel="noopener">Open Kepler chat <span aria-hidden="true">↗</span></a></div></div></section><button class="kepler-launch" type="button" aria-controls="kepler-panel" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5a7.5 7.5 0 1 1 17-3Z"/><path d="M8 11h8M8 14.5h5"/></svg><span>Support</span></button>';
  body.appendChild(kepler);
  var keplerPanel = kepler.querySelector('.kepler-panel');
  var keplerLaunch = kepler.querySelector('.kepler-launch');
  var keplerFrame = kepler.querySelector('.kepler-frame');
  var keplerFallback = kepler.querySelector('.kepler-fallback');
  var keplerClose = kepler.querySelector('.kepler-close');
  var keplerHost = window.location.hostname;
  var keplerProductionHost = window.location.protocol === 'https:' && (keplerHost === 'manex-inc.github.io' || keplerHost === 'manex-inc.is-a.dev' || keplerHost === 'manextech.s.gy' || keplerHost === 'manex.s.gy');
  var keplerLocalHost = window.location.protocol === 'http:' && (keplerHost === 'localhost' || keplerHost === '127.0.0.1');
  var keplerFilePreview = window.location.protocol === 'file:';
  var keplerCanEmbed = keplerProductionHost || keplerLocalHost || keplerFilePreview;
  if (keplerCanEmbed) keplerFrame.hidden = false;
  else keplerFallback.hidden = false;
  var setKeplerOpen = function (open) {
    keplerPanel.hidden = !open;
    keplerLaunch.setAttribute('aria-expanded', String(open));
    if (open && keplerCanEmbed && !keplerFrame.src) keplerFrame.src = keplerFrame.getAttribute('data-src');
    if (open && keplerCanEmbed) keplerFrame.focus();
    else if (open) kepler.querySelector('.kepler-open').focus();
    else keplerLaunch.focus();
  };
  keplerLaunch.addEventListener('click', function () { setKeplerOpen(keplerPanel.hidden); });
  keplerClose.addEventListener('click', function () { setKeplerOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !keplerPanel.hidden) setKeplerOpen(false);
  });

  frame();
})();
