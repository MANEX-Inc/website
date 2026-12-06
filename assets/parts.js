                                
                                                                                               
                                                                                                 
                                                                                                  
                                                                                           
                                                                                       
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 860) return;

  var doc = document.documentElement;
  var DUR = 1100, QUIET = 150;
  var busy = false, lockUntil = 0, lastWheel = 0;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  doc.classList.add('paged');

                                                                                                        
                                                                                       
                                                                               
                                                                                        
  var NAV = 84, BOT = 16;
  function stops() {
    var H = window.innerHeight, maxS = Math.max(doc.scrollHeight - H, 0), out = [];
    Array.prototype.forEach.call(document.querySelectorAll('main > section:not(.next-page), main .doc-sec'), function (s, i) {
      var r = s.getBoundingClientRect(), top = r.top + window.scrollY, h = r.height, nx = s.nextElementSibling;
      if (nx && nx.classList.contains('marquee')) h = nx.getBoundingClientRect().bottom + window.scrollY - top;
      if (i === 0) { out.push(0); return; }
      if (h <= H * 1.02) { out.push(top); return; }
      var w = s.querySelector(':scope > .wrap') || s, wr = w.getBoundingClientRect();
      var wTop = wr.top + window.scrollY, wH = wr.height, avail = H - NAV - BOT;
      if (wH <= avail) { out.push(wTop - NAV - (avail - wH) / 2); return; }
      var from = wTop - NAV, to = wTop + wH + BOT - H, n = Math.max(2, Math.ceil((to - from) / (H * .8)) + 1);
      for (var j = 0; j < n; j++) out.push(from + (to - from) * j / (n - 1));
    });
    out.push(maxS);
    var res = [];
    out.map(function (y) { return Math.round(clamp(y, 0, maxS)); }).sort(function (a, b) { return a - b; })
      .forEach(function (y) { if (!res.length || y - res[res.length - 1] > 12) res.push(y); });
    return res;
  }
  function pick(dir) {
    var s = stops(), pos = window.scrollY, i;
    if (dir > 0) { for (i = 0; i < s.length; i++) if (s[i] > pos + 6) return s[i]; }
    else { for (i = s.length - 1; i >= 0; i--) if (s[i] < pos - 6) return s[i]; }
    return null;
  }

  function go(y) {
    var from = window.scrollY, d = y - from;
    if (Math.abs(d) < 2) return;
    busy = true; doc.style.scrollBehavior = 'auto';
    var t0 = performance.now();
    (function step(now) {
      var t = Math.min((now - t0) / DUR, 1);
      var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo({ top: from + d * e, behavior: 'instant' });
      if (t < 1) window.requestAnimationFrame(step);
      else { busy = false; lockUntil = performance.now() + 250; doc.style.scrollBehavior = ''; }
    })(t0);
  }

  window.MANEXPARTS = { stops: stops };
  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey) return;
    var now = performance.now(), quiet = now - lastWheel > QUIET;
    lastWheel = now;
    var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    if (Math.abs(dy) < 1) return;
    if (busy || now < lockUntil) { e.preventDefault(); return; }
    var target = pick(dy > 0 ? 1 : -1);
    if (target === null) return;
    e.preventDefault();
    if (quiet) go(target);
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    var dir = 0;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') dir = 1;
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') dir = -1;
    else if (e.key === ' ' && (tag === 'BODY' || tag === 'HTML')) dir = e.shiftKey ? -1 : 1;
    else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault(); if (!busy) { var s = stops(); go(e.key === 'Home' ? s[0] : s[s.length - 1]); } return;
    }
    if (!dir) return;
    if (busy) { e.preventDefault(); return; }
    var target = pick(dir);
    if (target === null) return;
    e.preventDefault();
    if (!e.repeat) go(target);
  });
})();
