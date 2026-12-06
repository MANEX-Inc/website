                           
                                                                                               
                                                                                        
                                                                                            
                                                                                            
                                                                                                
                                                                            
(function () {
  'use strict';
  var doc = document.documentElement, body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var mod = function (a, n) { return ((a % n) + n) % n; };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

                                                                                         
                                                                                                          
  var COMP = [
    { warm: .04, vb: 0,  aF: -35,  aM: 145, aN: -52,  lF: .35, lM: .8, lN: .85, rect: .55, streak: 1,   pulse: 1,   gx: .78, gy: .62, glow: .22 },
    { warm: .3, vb: .8, aF: -150, aM: 28,  aN: -128, lF: .75, lM: .70, lN: .80, rect: 1.1,  streak: 1.3, pulse: 1.2, gx: .22, gy: .40, glow: .26 },
    { warm: .5, vb: 1,  aF: -18,  aM: 164, aN: -34,  lF: .50, lM: .95, lN: 1.0, rect: 1.4,  streak: .8,  pulse: 1.5, gx: .70, gy: .25, glow: .3 },
    { warm: .12, vb: .25, aF: -62, aM: 118, aN: -78,  lF: .45, lM: .55, lN: .70, rect: .65, streak: 1.6, pulse: .9,  gx: .30, gy: .78, glow: .2 }
  ];
  var KEYS = Object.keys(COMP[0]);
  var S = {}; KEYS.forEach(function (k) { S[k] = COMP[0][k]; });
  function compose(f) {
    var n = COMP.length, i = Math.floor(f), t = smooth(clamp((f - i - .3) / .5, 0, 1));
    var a = COMP[mod(i, n)], b = COMP[mod(i + 1, n)];
    var out = {};
    KEYS.forEach(function (k) { out[k] = lerp(a[k], b[k], t); });
    return out;
  }

                                                                                     
  function rng32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var D8 = [[1, 0], [.7071, -.7071], [0, -1], [-.7071, -.7071], [-1, 0], [-.7071, .7071], [0, 1], [.7071, .7071]];

                                                                         
  function makeTile(o) {
    var r = rng32(o.seed), lanes = [], rects = [], pads = [], TW = o.TW, TH = o.TH;
                                                                                                  
                                                                               
    var CELL = 46, GX = Math.ceil(TW / CELL), GY = Math.ceil(TH / CELL), occ = {};
    var cellKey = function (x, y) { return mod(Math.floor(x / CELL), GX) + ',' + mod(Math.floor(y / CELL), GY); };
    function free(pts, halfW) {
      var rad = Math.ceil(halfW / CELL) + 1;
      for (var i = 0; i < pts.length - 1; i++) {
        var L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.ceil(L / (CELL * .6));
        for (var j = 0; j <= n; j++) {
          var x = lerp(pts[i][0], pts[i + 1][0], j / n), y = lerp(pts[i][1], pts[i + 1][1], j / n);
          for (var a = -rad; a <= rad; a++) for (var c = -rad; c <= rad; c++) if (occ[cellKey(x + a * CELL, y + c * CELL)]) return false;
        }
      }
      return true;
    }
    function claim(pts, halfW) {
      var rad = Math.ceil(halfW / CELL);
      for (var i = 0; i < pts.length - 1; i++) {
        var L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.ceil(L / (CELL * .6));
        for (var j = 0; j <= n; j++) {
          var x = lerp(pts[i][0], pts[i + 1][0], j / n), y = lerp(pts[i][1], pts[i + 1][1], j / n);
          for (var a = -rad; a <= rad; a++) for (var c = -rad; c <= rad; c++) occ[cellKey(x + a * CELL, y + c * CELL)] = 1;
        }
      }
    }
    var placed = 0, tries = 0;
    while (placed < o.bundles && tries++ < 400) {
      var x = r() * TW, y = r() * TH, head = o.heads[(r() * o.heads.length) | 0], d = head;
      var k = o.kMin + ((r() * (o.kMax - o.kMin + 1)) | 0), sp = o.sp * (.85 + r() * .3);
      var t0 = r() < .5 ? 1 : -1, pts = [[x, y]], segs = 3;
      for (var s = 0; s < segs; s++) {
        var L = o.segMin + r() * (o.segMax - o.segMin);
        x += D8[d][0] * L; y += D8[d][1] * L; pts.push([x, y]);
        d = (d + (s % 2 === 0 ? t0 : -t0) + 8) % 8;
      }
      var halfW = k * sp / 2;
      if (!free(pts, halfW)) continue;
      claim(pts, halfW); placed++;
      var m = pts.length, nrm = [];
      for (var i = 0; i < m - 1; i++) {
        var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], dl = Math.hypot(dx, dy) || 1;
        nrm.push([-dy / dl, dx / dl]);
      }
      var tone = r() < .75 ? 0 : r() < .6 ? 1 : 2;
      for (var li = 0; li < k; li++) {
        var off = (li - (k - 1) / 2) * sp, lp = [];
        for (i = 0; i < m; i++) {
          var n1 = nrm[Math.max(i - 1, 0)], n2 = nrm[Math.min(i, m - 2)];
          var dt = Math.max(1 + n1[0] * n2[0] + n1[1] * n2[1], .35);
          lp.push([pts[i][0] + (n1[0] + n2[0]) * off / dt, pts[i][1] + (n1[1] + n2[1]) * off / dt]);
        }
        var cum = [0], len = 0;
        for (i = 1; i < m; i++) { len += Math.hypot(lp[i][0] - lp[i - 1][0], lp[i][1] - lp[i - 1][1]); cum.push(len); }
        lanes.push({ pts: lp, cum: cum, len: len, tone: tone, a: .26 + r() * .16 });
      }
      var end = pts[m - 1], hasChip = r() < o.chipP;
      if (hasChip) {
        var w = 70 + r() * 60, h = 50 + r() * 40;
        rects.push({ type: 'chip', x: end[0] - w / 2, y: end[1] - h / 2, w: w, h: h, ph: r() * 6.28, rate: .3 + r() * .5, seed: (r() * 1e6) | 0 });
      } else {
        lanes.slice(-k).forEach(function (l) { var e = l.pts[l.pts.length - 1]; pads.push([e[0], e[1], 1.8, true]); });
      }
    }
    for (var q = 0; q < o.bars; q++) {
      rects.push({ type: 'bar', x: r() * TW, y: r() * TH, w: 90 + r() * 140, h: 3, ph: r() * 6.28, rate: .3 + r() * .6, seed: (r() * 1e6) | 0 });
    }
    var tile = { TW: TW, TH: TH, lanes: lanes, rects: rects, pulses: [], canvas: null, opts: o, pads: pads };
    var long = lanes.filter(function (l) { return l.len > 300; });
    for (var p = 0; p < o.pulses && long.length; p++) {
      tile.pulses.push({ lane: long[(r() * long.length) | 0], s: r() * 2000, v: o.pv * (.6 + r() * .9), L: 120 + r() * 200, tone: r(), w: o.lw * (.8 + r() * .5) });
    }
    return tile;
  }
  var TONES = ['240,36,58', '255,64,70', '255,110,72'];
  function paintTile(tile, scale) {
    var c = document.createElement('canvas'), o = tile.opts;
    c.width = Math.round(tile.TW * scale); c.height = Math.round(tile.TH * scale);
    var g = c.getContext('2d');
    g.scale(scale, scale); g.lineJoin = 'round'; g.lineCap = 'round';
    for (var tx = -1; tx <= 1; tx++) for (var ty = -1; ty <= 1; ty++) {
      g.save(); g.translate(tx * tile.TW, ty * tile.TH);
      tile.lanes.forEach(function (l) {
        g.strokeStyle = 'rgba(' + TONES[l.tone] + ',' + l.a + ')'; g.lineWidth = o.lw;
        g.beginPath(); l.pts.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke();
      });
      tile.pads.forEach(function (p) {
        g.strokeStyle = 'rgba(255,120,60,.55)'; g.lineWidth = o.lw;
        g.fillStyle = 'rgba(255,120,60,.5)'; g.beginPath(); g.arc(p[0], p[1], p[2], 0, 6.283); g.fill();
      });
      g.restore();
    }
    tile.canvas = c;
  }

                                                      
  var SPR = {};
  function sprite(rgb) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(.25, 'rgba(' + rgb + ',.45)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
  }
  var PAL = [[240, 36, 58], [255, 64, 70], [255, 110, 72], [255, 214, 200]];
  PAL.forEach(function (c, i) { SPR[i] = sprite(c.join(',')); });
  function warmColor(warm, r) {
    if (r > .93) return 3;
    var x = clamp(warm + (r - .5) * .6, 0, 1);
    return x < .34 ? 0 : x < .7 ? 1 : 2;
  }

                                    
  var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { alpha: false });
  canvas.className = 'bg-canvas'; canvas.setAttribute('aria-hidden', 'true');
  var scrim = document.createElement('div'); scrim.className = 'bg-scrim'; scrim.setAttribute('aria-hidden', 'true');
  body.insertBefore(scrim, body.firstChild); body.insertBefore(canvas, body.firstChild);
  doc.classList.add('bg-on');

  var vw = 0, vh = 0, level = lowEnd ? 1 : 0, dpr = 1, layers = null, tileScale = 1;
  var QUAL = [{ dpr: 1.5, st: 1, pu: 1 }, { dpr: 1, st: .6, pu: .7 }, { dpr: .75, st: .4, pu: .45 }];

  function build() {
    tileScale = Math.min(window.devicePixelRatio || 1, lowEnd ? 1 : 1.25);
    var A = { seed: 11, TW: 1400, TH: 900, bundles: 4, kMin: 3, kMax: 4, sp: 6, segMin: 220, segMax: 420, heads: [0, 1, 2], chipP: .25, bars: 1, pulses: 5, pv: 150, lw: 1 };
    var M1 = { seed: 23, TW: 1280, TH: 800, bundles: 5, kMin: 4, kMax: 6, sp: 7, segMin: 200, segMax: 380, heads: [4, 5, 6], chipP: .4, bars: 1, pulses: 6, pv: 230, lw: 1.1 };
    var M2 = { seed: 37, TW: 1280, TH: 800, bundles: 5, kMin: 4, kMax: 6, sp: 6, segMin: 200, segMax: 360, heads: [5, 4, 6], chipP: .3, bars: 1, pulses: 6, pv: 260, lw: 1.1 };
    var N = { seed: 51, TW: 1600, TH: 1000, bundles: 3, kMin: 3, kMax: 4, sp: 10, segMin: 260, segMax: 520, heads: [1, 0, 2], chipP: .5, bars: 0, pulses: 4, pv: 380, lw: 1.6 };
    layers = {
      far: { tile: makeTile(A), speed: 3, par: .01 },
      mid: { tileA: makeTile(M1), tileB: makeTile(M2), speed: 5, par: .015 },
      near: { tile: makeTile(N), speed: 8, par: .02 }
    };
    paintTile(layers.far.tile, tileScale * .9); paintTile(layers.mid.tileA, tileScale); paintTile(layers.mid.tileB, tileScale); paintTile(layers.near.tile, tileScale);
  }
  function resize() {
    vw = window.innerWidth; vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, QUAL[level].dpr);
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
  }

                                                                                  
  var fTarget = 0, f = 0, scrollY = window.scrollY, scrollSm = scrollY, vel = 0, boost = 0, usingGsap = false;
  var sections = [];
  function collect() { sections = Array.prototype.slice.call(document.querySelectorAll('main > section')); }
  function fallbackF() {
    var mid = vh * .5;
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) return i + (mid - r.top) / Math.max(r.height, 1);
    }
    return sections.length ? (sections[0].getBoundingClientRect().top > mid ? 0 : sections.length) : 0;
  }
  function wireGsap(gsap, ST) {
    gsap.registerPlugin(ST);
    collect();
    sections.forEach(function (sec, i) {
      ST.create({
        trigger: sec, start: 'top 50%', end: 'bottom 50%',
        onUpdate: function (self) { fTarget = i + self.progress; },
        onToggle: function (self) { if (self.isActive) fTarget = i + self.progress; }
      });
    });
    ST.create({
      start: 0, end: 'max',
      onUpdate: function (self) { vel = self.getVelocity(); scrollY = self.scroll(); }
    });
    usingGsap = true;
    window.addEventListener('load', function () { ST.refresh(); });
  }

                                                                                
  var streaks = [];
  function spawnStreak(initial) {
    var base = S.aF + (Math.random() < .5 ? 0 : 180) + (Math.random() - .5) * 16;
    var a = base * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), diag = Math.hypot(vw, vh);
    var len = 140 + Math.random() * 420, z = .45 + Math.random() * .55, perp = (Math.random() - .5) * diag;
    var total = diag + len * 2;
    return {
      cx: vw / 2 + -dy * perp, cy: vh / 2 + dx * perp, dx: dx, dy: dy, len: len * z, z: z,
      u: initial ? Math.random() * total : 0, total: total, v: (90 + Math.random() * 170) * z,
      w: .6 + Math.random() * 1.1 * z, col: warmColor(S.warm, Math.random()), a: .35 + Math.random() * .55
    };
  }
  function drawStreak(st, boostK) {
    var u = st.u - st.total / 2, hx = st.cx + st.dx * u, hy = st.cy + st.dy * u;
    var tx = hx - st.dx * st.len, ty = hy - st.dy * st.len;
    if ((hx < -60 && tx < -60) || (hx > vw + 60 && tx > vw + 60) || (hy < -60 && ty < -60) || (hy > vh + 60 && ty > vh + 60)) return;
    var c = PAL[st.col], g = ctx.createLinearGradient(tx, ty, hx, hy);
    g.addColorStop(0, 'rgba(' + c.join(',') + ',0)'); g.addColorStop(1, 'rgba(' + c.join(',') + ',' + st.a + ')');
    ctx.strokeStyle = g; ctx.lineWidth = st.w;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.globalAlpha = st.a; ctx.drawImage(SPR[st.col], hx - 9, hy - 9, 18, 18); ctx.globalAlpha = 1;
  }

                                                 
  function sub(l, s0, s1) {
    s0 = clamp(s0, 0, l.len); s1 = clamp(s1, 0, l.len);
    var out = [], i = 1, p = l.pts, c = l.cum;
    function at(s) {
      var j = 1; while (j < c.length - 1 && c[j] < s) j++;
      var t = (s - c[j - 1]) / Math.max(c[j] - c[j - 1], 1e-6);
      return [lerp(p[j - 1][0], p[j][0], t), lerp(p[j - 1][1], p[j][1], t)];
    }
    out.push(at(s0));
    for (; i < c.length - 1; i++) if (c[i] > s0 && c[i] < s1) out.push(p[i]);
    out.push(at(s1)); return out;
  }
  function strokePts(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
  var CH = [.12, .3, .7, 1];
  function drawPulses(tile, ox, oy, t, alpha, pulseK, nMax) {
    var TW = tile.TW, TH = tile.TH, n = Math.min(tile.pulses.length, nMax);
    for (var k = 0; k < n; k++) {
      var p = tile.pulses[k], l = p.lane, cyc = l.len + p.L + 90;
      var s = mod(p.s + t * p.v * pulseK, cyc), head = Math.min(s, l.len);
      var hp = sub(l, head, head)[0];
      var col = PAL[Math.min(warmColor(S.warm, p.tone * .9), 2)].join(',');
      for (var i = ox; i < vw + 300; i += TW) for (var j = oy; j < vh + 300; j += TH) {
        var hx = hp[0] + i, hy = hp[1] + j;
        if (hx < -300 || hx > vw + 300 || hy < -300 || hy > vh + 300) continue;
        ctx.save(); ctx.translate(i, j);
        var full = sub(l, s - p.L, s);
        if (full.length > 1) {
          ctx.strokeStyle = 'rgba(' + col + ',' + (.16 * alpha) + ')'; ctx.lineWidth = p.w * 6; strokePts(full);
          for (var q = 0; q < 4; q++) {
            var seg = sub(l, s - p.L + q * p.L / 4, s - p.L + (q + 1) * p.L / 4);
            if (seg.length < 2) continue;
            ctx.strokeStyle = 'rgba(' + col + ',' + (CH[q] * Math.min(alpha * 1.5, 1)) + ')'; ctx.lineWidth = p.w * (.9 + q * .4); strokePts(seg);
            if (q === 3) { ctx.strokeStyle = 'rgba(255,236,210,' + (.7 * alpha) + ')'; ctx.lineWidth = Math.max(p.w * .5, .8); strokePts(seg); }
          }
        }
        if (s < l.len + 20) { ctx.globalAlpha = alpha; ctx.drawImage(SPR[3], hp[0] - 12, hp[1] - 12, 24, 24); ctx.globalAlpha = 1; }
        ctx.restore();
      }
    }
  }

                                                
  function drawRects(tile, ox, oy, t, alpha) {
    var TW = tile.TW, TH = tile.TH;
    tile.rects.forEach(function (r) {
      var fl = .55 + .45 * Math.sin(t * r.rate * .5 + r.ph), a = alpha * fl;
      if (a < .02) return;
      for (var i = ox; i < vw + 200; i += TW) for (var j = oy; j < vh + 200; j += TH) {
        var x = r.x + i, y = r.y + j;
        if (x > vw + 40 || y > vh + 40 || x + r.w < -40 || y + r.h < -40) continue;
        var c = PAL[Math.min(warmColor(S.warm, (r.seed % 97) / 97), 2)].join(',');
        if (r.type === 'bar') {
          ctx.fillStyle = 'rgba(' + c + ',' + (a * .1) + ')'; ctx.fillRect(x - 6, y - 8, r.w + 12, r.h + 16);
          ctx.fillStyle = 'rgba(' + c + ',' + (a * .9) + ')'; ctx.fillRect(x, y, r.w, r.h);
        } else {
          ctx.fillStyle = 'rgba(' + c + ',' + (a * .07) + ')'; ctx.fillRect(x, y, r.w, r.h);
          ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(' + c + ',' + (a * .07) + ')'; ctx.strokeRect(x, y, r.w, r.h);
          ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(' + c + ',' + (a * .85) + ')'; ctx.strokeRect(x + .5, y + .5, r.w, r.h);
          if (r.type === 'chip') {
            ctx.fillStyle = 'rgba(' + c + ',' + (a * .5) + ')';
            ctx.fillRect(x + 10, y + 10, r.w * .42, 3); ctx.fillRect(x + 10, y + 20, r.w * .26, 3);
            ctx.fillRect(x + r.w - 22, y + r.h - 16, 12, 6);
          } else {
            ctx.fillStyle = 'rgba(' + c + ',' + (a * .8) + ')'; ctx.fillRect(x + 6, y + 6, r.w * .35, 3); ctx.fillRect(x + r.w - 14, y + r.h - 9, 8, 3);
          }
        }
      }
    });
  }

                                                                                         
  var SW = []; (function () { var r = rng32(77); for (var i = 0; i < 3; i++) SW.push({ b: r(), s: .5 + r() * 1.1, a: .5 + r() * .5, col: r() < .5 ? 0 : 1 }); })();
  function drawSweeps() {
    var a = S.aN * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, diag = Math.hypot(vw, vh);
    var alpha = clamp(.035 + boost * .1, 0, .28);
    SW.forEach(function (l) {
      var p = (mod(l.b * diag + scrollSm * l.s + tSec * 10, diag) - diag / 2);
      var cx = vw / 2 + nx * p, cy = vh / 2 + ny * p, c = PAL[l.col].join(',');
      var g = ctx.createLinearGradient(cx - dx * diag / 2, cy - dy * diag / 2, cx + dx * diag / 2, cy + dy * diag / 2);
      g.addColorStop(0, 'rgba(' + c + ',0)'); g.addColorStop(.5, 'rgba(' + c + ',' + (alpha * l.a) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - dx * diag / 2, cy - dy * diag / 2); ctx.lineTo(cx + dx * diag / 2, cy + dy * diag / 2); ctx.stroke();
    });
  }


                                                                        
                                                                                                  
                                                                                               
                                                                                          
                                                                                                
                                                           
  var drift = [];
  function collectDrift() {
    drift = Array.prototype.map.call(document.querySelectorAll('main > section'), function (el, i) {
      return { el: el, sign: i % 2 ? 1 : -1, c: 0, o: 1 };
    });
  }
  function applyDrift(k) {
    if (reduce) return;
    var narrow = window.innerWidth <= 860, AX = (narrow ? 8 : 26) * window.innerWidth / 100, ease = function (t) { return t * t * (3 - 2 * t); };
    for (var i = 0; i < drift.length; i++) {
      var d = drift[i], r = d.el.getBoundingClientRect();
      var inn = clamp(Math.max(r.top - vh * .2, 0) / (vh * .8), 0, 1);
      var out = clamp(Math.max(vh * .8 - r.bottom, 0) / (vh * .8), 0, 1);
      var q = ease(inn) + ease(out);
      d.c += (d.sign * AX * q - d.c) * k;
      d.o += ((1 - .55 * clamp(q, 0, 1)) - d.o) * k;
      d.el.style.translate = d.c.toFixed(1) + 'px 0px';
      d.el.style.opacity = d.o.toFixed(3);
    }
  }

                                                                                                             
  function guardImages() {
    Array.prototype.forEach.call(document.querySelectorAll('.prod-fig'), function (fig) {
      var img = fig.querySelector('img'); if (!img) return;
      fig.setAttribute('data-app', img.getAttribute('alt') || '');
      var check = function () {
        var bad = img.complete && (!img.naturalWidth || /logo\.png/.test(img.currentSrc || img.src));
        if (bad) fig.classList.add('no-img');
      };
      img.addEventListener('error', function () { window.setTimeout(check, 50); });
      img.addEventListener('load', check);
      window.setTimeout(check, 600); window.setTimeout(check, 2500);
    });
  }

                                   
  var t0 = performance.now(), last = t0, tSec = 0, pSec = 0, ema = 16, slow = 0, frames = 0;
  var dbg = { off: {}, streak: null };
  function layerOff(speed, par, angle) {
    var a = angle * Math.PI / 180, d = speed * tSec + par * scrollSm;
    return [Math.cos(a) * d, Math.sin(a) * d];
  }
  function render(now) {
    var cost0 = performance.now();
    var dt = Math.min((now - last) / 1000, .05); last = now;
    if (!reduce) { tSec += dt; pSec += dt * .45; }
    if (!usingGsap) { scrollY = window.scrollY; fTarget = fallbackF(); vel = (scrollY - (render.py || scrollY)) / Math.max(dt, .001); render.py = scrollY; }
    var k = 1 - Math.exp(-dt * 2);
    f += (fTarget - f) * k;
    scrollSm += (scrollY - scrollSm) * (1 - Math.exp(-dt * 7));
    boost += (clamp(Math.abs(vel) / 800, 0, 4) - boost) * (1 - Math.exp(-dt * 3));
    var c = compose(f); for (var q in c) S[q] = c[q];

    ema = ema * .94 + dt * 1000 * .06; frames++;
    if (frames > 90 && !reduce) {
      if (ema > 24 && level < 2) { slow++; } else slow = 0;
      if (slow > 40) { level++; slow = 0; frames = 0; ema = 16; resize(); }
    }

    applyDrift(1 - Math.exp(-dt * 7));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#0B0508'; ctx.fillRect(0, 0, vw, vh);

    ctx.globalCompositeOperation = 'lighter';
    var gl = ctx.createRadialGradient(S.gx * vw, S.gy * vh, 0, S.gx * vw, S.gy * vh, Math.max(vw, vh) * .7);
    gl.addColorStop(0, 'rgba(240,36,58,' + S.glow + ')'); gl.addColorStop(.5, 'rgba(200,20,45,' + S.glow * .4 + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, vw, vh);
    ctx.globalCompositeOperation = 'source-over';

    var Q = QUAL[level], pk = S.pulse;
    function tileLayer(tile, off, alpha, pulseMax) {
      alpha = Math.min(alpha, 1);
      if (alpha < .01) return;
      var ox = mod(off[0], tile.TW) - tile.TW, oy = mod(off[1], tile.TH) - tile.TH;
      ctx.globalAlpha = alpha;
      for (var i = ox; i < vw; i += tile.TW) for (var j = oy; j < vh; j += tile.TH) ctx.drawImage(tile.canvas, i, j, tile.TW, tile.TH);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      drawPulses(tile, ox, oy, pSec, alpha, pk, Math.ceil(pulseMax * Q.pu));
      drawRects(tile, ox, oy, tSec, alpha * S.rect);
      ctx.globalCompositeOperation = 'source-over';
    }
    var oF = layerOff(layers.far.speed, layers.far.par, S.aF), oM = layerOff(layers.mid.speed, layers.mid.par, S.aM), oN = layerOff(layers.near.speed, layers.near.par, S.aN);
    dbg.off = { far: oF, mid: oM, near: oN };
    tileLayer(layers.far.tile, oF, S.lF, 12);

    var want = Math.round((lowEnd ? 3 : 5) * Q.st * S.streak);
    while (streaks.length < want) streaks.push(spawnStreak(true));
    if (streaks.length > want) streaks.length = want;
    ctx.globalCompositeOperation = 'lighter';
    if (!reduce) streaks.forEach(function (st, i) {
      if (st.z < .7) { st.u += st.v * dt; if (st.u > st.total) streaks[i] = spawnStreak(false); drawStreak(st); }
    });
    ctx.globalCompositeOperation = 'source-over';

        var vb = clamp(S.vb, 0, 1);
    tileLayer(layers.mid.tileA, oM, S.lM * (1 - vb), 12);
    tileLayer(layers.mid.tileB, oM, S.lM * vb, 12);
    tileLayer(layers.near.tile, oN, S.lN, 9);

    ctx.globalCompositeOperation = 'lighter';
    if (!reduce) streaks.forEach(function (st, i) {
      if (st.z >= .7) { st.u += st.v * dt; if (st.u > st.total) streaks[i] = spawnStreak(false); drawStreak(st); }
    });
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (streaks[0]) { var s0 = streaks[0], u0 = s0.u - s0.total / 2; dbg.streak = [s0.cx + s0.dx * u0, s0.cy + s0.dy * u0]; }
    dbg.ms = (dbg.ms || 0) * .9 + (performance.now() - cost0) * .1;
    if (!reduce) requestAnimationFrame(render);
  }
  function renderOnce() { render(performance.now()); }

                                   
  function start() {
    build(); resize(); collect(); collectDrift(); guardImages();
    window.addEventListener('load', collectDrift);
    window.addEventListener('resize', function () { collectDrift(); resize(); if (reduce) renderOnce(); });
    if (reduce) window.addEventListener('scroll', function () { requestAnimationFrame(renderOnce); }, { passive: true });
    document.addEventListener('visibilitychange', function () { last = performance.now(); });
    requestAnimationFrame(function (n) { last = n; render(n); });
    var libs = window.__manexLoadGsap ? window.__manexLoadGsap() : null;
    if (libs) libs.then(function (g) { if (g && g.gsap && g.ScrollTrigger) wireGsap(g.gsap, g.ScrollTrigger); });
  }
  window.MANEXBG = { setLevel: function (l) { level = l; resize(); }, state: S, debug: function () { return { ms: dbg.ms, off: dbg.off, streak: dbg.streak, f: f, level: level, gsap: usingGsap, t: tSec }; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();