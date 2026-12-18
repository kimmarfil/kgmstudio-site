/* EZblocks case study: our own line drawings of the real block (cross-laminated softwood frame, GRIPMetal strips
   with hooked aluminium teeth), drawn on a 2D canvas with a small perspective projection and hidden lines removed.
   Line art only, so it reads as a drawing, not the shaded 3D model on ezblocks.ca (that one is by the EZblocks
   team's 3D partner; nothing of it is used here).
   - .ezx (sticky, scroll-driven): the block turns, comes apart layer by layer with labels, a close-up of the teeth,
     then it goes back together and locks onto the block below.
   - [data-ezline="draw|stack|grip"]: small looping outline animations for cards. */
(function () {
  'use strict';
  var INK = '#1E2420', GREEN = '#5E8F22', PAPER = '#ECEDEA';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var ease = function (t) { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var seg = function (p, a, b) { return ease((p - a) / (b - a)); };

  /* ---- the block: units are block widths. 2:1 footprint, three cross-laminated softwood layers with GRIPMetal
     between them: a full rectangular plate on the top and the bottom (covering all four sides of the frame), and a pair
     of side-by-side strips along the long sides between the layers ---- */
  var L = 2, W = 1, LH = .2, T = .22, GS = .022, ST = LH + GS, BH = 3 * ST;   // length, width, layer, wall, plate, layer pitch, block height
  function parts() {
    var P = [], y;
    // boxes: [x0,x1, y0,y1, z0,z1] with x along the length, y up, z across
    function box(id, x0, x1, y0, y1, z0, z1, kind, layer) { P.push({ id: id, b: [x0, x1, y0, y1, z0, z1], kind: kind, layer: layer }); }
    for (var k = 0; k < 3; k++) {
      y = k * ST;
      if (k % 2 === 0) {        // long rails run the full length, short end pieces fit between them
        box('r' + k + 'a', -L / 2, L / 2, y, y + LH, -W / 2, -W / 2 + T, 'wood-long', k);
        box('r' + k + 'b', -L / 2, L / 2, y, y + LH, W / 2 - T, W / 2, 'wood-long', k);
        box('e' + k + 'a', -L / 2, -L / 2 + T, y, y + LH, -W / 2 + T, W / 2 - T, 'wood-cross', k);
        box('e' + k + 'b', L / 2 - T, L / 2, y, y + LH, -W / 2 + T, W / 2 - T, 'wood-cross', k);
      } else {                  // the middle layer is just two rails side by side, so both ends are open
        box('r' + k + 'a', -L / 2, L / 2, y, y + LH, -W / 2, -W / 2 + T, 'wood-long', k);
        box('r' + k + 'b', -L / 2, L / 2, y, y + LH, W / 2 - T, W / 2, 'wood-long', k);
      }
    }
    // GRIPMetal, level i sits under wood layer i (level 3 on top). The top and bottom are one rectangular sheet
    // with the middle cut out; between the layers there are only two strips along the long rails
    for (var i = 0; i < 4; i++) {
      var y0 = i * ST - GS, id = 'g' + i;
      if (i === 0 || i === 3) {
        P.push({ id: id, b: [-L / 2, L / 2, y0, y0 + GS, -W / 2, W / 2], hole: [-L / 2 + T, L / 2 - T, -W / 2 + T, W / 2 - T], kind: 'grip', layer: i });
      } else {
        box(id + 'a', -L / 2, L / 2, y0, y0 + GS, -W / 2, -W / 2 + T, 'grip', i);
        box(id + 'b', -L / 2, L / 2, y0, y0 + GS, W / 2 - T, W / 2, 'grip', i);
      }
    }
    return P;
  }
  var BLOCK = parts();

  /* ---- camera ---- */
  function cam(yaw, pitch, dist, cx, cy, cz) {
    var cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = -Math.sin(pitch);   // positive pitch looks down on the block
    return { yaw: yaw, pitch: pitch, d: dist, c: [cx || 0, cy || 0, cz || 0], cyw: cyw, syw: syw, cp: cp, sp: sp };
  }
  function view(C, p) {          // world -> camera space (x right, y up, z away)
    var x = p[0] - C.c[0], y = p[1] - C.c[1], z = p[2] - C.c[2];
    var x1 = x * C.cyw - z * C.syw, z1 = x * C.syw + z * C.cyw;
    var y2 = y * C.cp - z1 * C.sp, z2 = y * C.sp + z1 * C.cp;
    return [x1, y2, z2 + C.d];
  }
  function proj(S, C, p) { var v = view(C, p), f = S.f / v[2]; return [S.w / 2 + v[0] * f, S.h / 2 - v[1] * f, v[2]]; }

  /* faces of a box: corner indices, outward normal, and two axes for detail drawing */
  var FACES = [
    { n: [0, 1, 0], c: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], name: 'top' },
    { n: [0, -1, 0], c: [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 0]], name: 'bottom' },
    { n: [0, 0, -1], c: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], name: 'zneg' },
    { n: [0, 0, 1], c: [[0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 0, 1]], name: 'zpos' },
    { n: [-1, 0, 0], c: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], name: 'xneg' },
    { n: [1, 0, 0], c: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], name: 'xpos' }];
  function corner(b, o, c) { return [b[0] + (b[1] - b[0]) * c[0] + o[0], b[2] + (b[3] - b[2]) * c[1] + o[1], b[4] + (b[5] - b[4]) * c[2] + o[2]]; }
  function camPos(C) {           // camera position in world space
    var z1 = -C.d * C.cp, y = -C.d * -C.sp;  // inverse of view() for the point (0,0,0) in camera space
    var x = 0; return [C.c[0] + x * C.cyw + z1 * C.syw, C.c[1] + y, C.c[2] - x * C.syw + z1 * C.cyw];
  }
  function camPos2(C) {
    // solve view(C, P) = [0,0,0]: P - c = R^-1 [0,0,-d]
    var z2 = -C.d, y2 = 0;
    var y = y2 * C.cp + z2 * C.sp, z1 = -y2 * C.sp + z2 * C.cp;
    var x = z1 * C.syw, z = z1 * C.cyw;
    return [C.c[0] + x, C.c[1] + y, C.c[2] + z];
  }

  /* draw one scene: items = [{part, off:[x,y,z], alpha, hi}] */
  function drawScene(S, C, items, opt) {
    var g = S.g, E = camPos2(C); opt = opt || {};
    // order boxes back to front: two boxes that don't overlap are apart along some axis, and the one on the
    // camera's side of that gap is drawn later; anything left undecided falls back to distance
    var n = items.length, bx = items.map(function (it) { var b = it.part.b, o = it.off; return [b[0] + o[0], b[1] + o[0], b[2] + o[1], b[3] + o[1], b[4] + o[2], b[5] + o[2]]; });
    var dist = bx.map(function (b) { var dx = (b[0] + b[1]) / 2 - E[0], dy = (b[2] + b[3]) / 2 - E[1], dz = (b[4] + b[5]) / 2 - E[2]; return dx * dx + dy * dy + dz * dz; });
    // only pieces that overlap on screen need an order; rules between pieces that don't would only add loops
    // exact screen outline of each box (convex hull of its corners); only pieces whose outlines really overlap
    // need an order, since a rule between pieces that just touch could point either way and close a loop
    var hull = bx.map(function (b) {
      var pts = []; for (var c = 0; c < 8; c++) pts.push(proj(S, C, [b[c & 1], b[2 + (c >> 1 & 1)], b[4 + (c >> 2 & 1)]]));
      pts.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; });
      var cr = function (o, a, b2) { return (a[0] - o[0]) * (b2[1] - o[1]) - (a[1] - o[1]) * (b2[0] - o[0]); }, lo = [], up = [];
      pts.forEach(function (p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
      for (var m = pts.length - 1; m >= 0; m--) { var p = pts[m]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
      return lo.slice(0, -1).concat(up.slice(0, -1));
    });
    function overlap(P, Q) {                  // separating axis test, with a pixel of slack so shared edges don't count
      var polys = [P, Q];
      for (var t = 0; t < 2; t++) {
        var H = polys[t];
        for (var a = 0; a < H.length; a++) {
          var p0 = H[a], p1 = H[(a + 1) % H.length], nx = p0[1] - p1[1], ny = p1[0] - p0[0], len = Math.hypot(nx, ny) || 1;
          nx /= len; ny /= len;
          var amin = 1e9, amax = -1e9, bmin = 1e9, bmax = -1e9;
          P.forEach(function (v) { var d = v[0] * nx + v[1] * ny; if (d < amin) amin = d; if (d > amax) amax = d; });
          Q.forEach(function (v) { var d = v[0] * nx + v[1] * ny; if (d < bmin) bmin = d; if (d > bmax) bmax = d; });
          if (amax <= bmin + .75 || bmax <= amin + .75) return false;
        }
      }
      return true;
    }
    var after = [], indeg = new Array(n).fill(0), i, j, k;
    for (i = 0; i < n; i++) after.push([]);
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      if (!overlap(hull[i], hull[j])) continue;
      var A = bx[i], B = bx[j], best = 0, first = -1;
      for (k = 0; k < 3; k++) {
        var e = E[k], gapAB = B[2 * k] - A[2 * k + 1], gapBA = A[2 * k] - B[2 * k + 1];
        if (gapAB >= -1e-6 && gapAB + 1 > best) {               // B lies on the + side of A along this axis
          if (e >= B[2 * k]) { best = gapAB + 1; first = i; } else if (e <= A[2 * k + 1]) { best = gapAB + 1; first = j; }
        } else if (gapBA >= -1e-6 && gapBA + 1 > best) {
          if (e >= A[2 * k]) { best = gapBA + 1; first = j; } else if (e <= B[2 * k + 1]) { best = gapBA + 1; first = i; }
        }
      }
      if (first < 0) continue;
      var second = first === i ? j : i; after[first].push(second); indeg[second]++;
    }
    var order = [], ready = [];
    for (i = 0; i < n; i++) if (!indeg[i]) ready.push(i);
    var done = new Array(n).fill(false);
    while (order.length < n) {
      if (!ready.length) { if (window.__ezDebug) window.__fb = (window.__fb || 0) + 1; var r = -1; for (i = 0; i < n; i++) if (!done[i] && (r < 0 || dist[i] > dist[r])) r = i; ready.push(r); }
      ready.sort(function (a, b) { return dist[a] - dist[b]; });
      var cur = ready.pop(); if (done[cur]) continue; done[cur] = true; order.push(cur);
      after[cur].forEach(function (m) { if (--indeg[m] === 0 && !done[m]) ready.push(m); });
    }
    var list = order.map(function (ix) { return { it: items[ix] }; }); if (window.__ezDebug) window.__ord = { order: order, items: items, E: E, after: after, bx: bx };
    list.forEach(function (e) { drawBox(S, C, E, e.it, opt); });
  }
  function drawBox(S, C, E, it, opt) {
    var g = S.g, b = it.part.b, o = it.off, kind = it.part.kind, a = it.alpha == null ? 1 : it.alpha;
    if (a <= .002) return;
    if (it.part.hole) return drawSheet(S, C, E, it, opt, a);
    g.save(); g.globalAlpha = a;
    FACES.forEach(function (F) {
      var P3 = F.c.map(function (c) { return corner(b, o, c); });
      var ctr = [0, 1, 2].map(function (i) { return (P3[0][i] + P3[2][i]) / 2; });
      var vis = (E[0] - ctr[0]) * F.n[0] + (E[1] - ctr[1]) * F.n[1] + (E[2] - ctr[2]) * F.n[2] > 0;
      if (!vis) return;
      var P2 = P3.map(function (p) { return proj(S, C, p); });
      g.beginPath(); P2.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath();
      g.fillStyle = kind === 'grip' ? (opt.gripFill || '#E3E6E0') : S.paper; g.fill();
      // details inside the face
      g.save(); g.clip();
      detail(S, C, b, o, F, kind, it);
      g.restore();
      g.beginPath(); P2.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath();
      g.lineWidth = S.lw; g.strokeStyle = it.hi ? GREEN : S.ink; g.lineJoin = 'round'; g.stroke();
    });
    g.restore();
  }
  // one GRIPMetal sheet: a flat rectangle with the middle cut out, drawn as a single piece (no seams)
  function drawSheet(S, C, E, it, opt, a) {
    var g = S.g, b = it.part.b, o = it.off, h = it.part.hole;
    var x0 = b[0] + o[0], x1 = b[1] + o[0], y0 = b[2] + o[1], y1 = b[3] + o[1], z0 = b[4] + o[2], z1 = b[5] + o[2];
    var hx0 = h[0] + o[0], hx1 = h[1] + o[0], hz0 = h[2] + o[2], hz1 = h[3] + o[2];
    var col = it.hi ? GREEN : S.ink, fill = opt.gripFill || '#E3E6E0';
    function quad(pts) { var q = pts.map(function (p) { return proj(S, C, p); }); g.beginPath(); q.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = S.lw; g.strokeStyle = col; g.stroke(); }
    function wall(axis, at, lo, hi, nrm) {     // a thin side wall; drawn only when it faces the camera
      if ((E[axis] - at) * nrm <= 0) return;
      quad(axis === 0 ? [[at, y0, lo], [at, y1, lo], [at, y1, hi], [at, y0, hi]] : [[lo, y0, at], [lo, y1, at], [hi, y1, at], [hi, y0, at]]);
    }
    g.save(); g.globalAlpha = a; g.lineJoin = 'round';
    // walls of the cut-out first, then the outside edges, then the face itself
    wall(0, hx0, hz0, hz1, 1); wall(0, hx1, hz0, hz1, -1); wall(2, hz0, hx0, hx1, 1); wall(2, hz1, hx0, hx1, -1);
    wall(0, x0, z0, z1, -1); wall(0, x1, z0, z1, 1); wall(2, z0, x0, x1, -1); wall(2, z1, x0, x1, 1);
    var top = E[1] > y1, yy = top ? y1 : y0;
    function ring() {
      [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]], [[hx0, hz0], [hx0, hz1], [hx1, hz1], [hx1, hz0]]].forEach(function (R) {
        R.forEach(function (p, i) { var q = proj(S, C, [p[0], yy, p[1]]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath();
      });
    }
    g.beginPath(); ring(); g.fillStyle = fill; g.fill('evenodd');
    g.save(); g.beginPath(); ring(); g.clip('evenodd');
    detail(S, C, b, o, FACES[top ? 0 : 1], 'grip', it);
    g.restore();
    g.beginPath(); ring(); g.lineWidth = S.lw; g.strokeStyle = col; g.stroke();
    g.restore();
  }
  function line3(S, C, pts) {
    var g = S.g; g.beginPath();
    pts.forEach(function (p, i) { var q = proj(S, C, p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); });
    g.stroke();
  }
  function rnd(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function hash(str) { var h = 7; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h) + 1; }

  function detail(S, C, b, o, F, kind, it) {
    var g = S.g, R = rnd(hash(it.part.id + F.name)), x0 = b[0] + o[0], x1 = b[1] + o[0], y0 = b[2] + o[1], y1 = b[3] + o[1], z0 = b[4] + o[2], z1 = b[5] + o[2];
    g.lineWidth = S.lw * .55; g.strokeStyle = S.ink;
    if (kind === 'grip') {
      if (F.name !== 'top' && F.name !== 'bottom') return;
      // hooked aluminium teeth: rows of tiny raised hooks, every other row offset
      var yy = F.name === 'top' ? y1 : y0, sx = .045 * (S.teeth || 1), sz = .04 * (S.teeth || 1), h = .02 * (F.name === 'top' ? 1 : -1);
      g.globalAlpha *= .85; g.strokeStyle = S.ink;
      for (var z = z0 + sz * .7, r = 0; z < z1 - sz * .3; z += sz, r++) {
        for (var x = x0 + sx * (r % 2 ? 1 : .5); x < x1 - sx * .3; x += sx) {
          line3(S, C, [[x - sx * .22, yy, z], [x + sx * .05, yy + h, z], [x + sx * .18, yy + h * .55, z]]);
        }
      }
      return;
    }
    // softwood: end grain shows growth rings, long faces show grain lines
    var endFace = (kind === 'wood-long' && (F.name === 'xneg' || F.name === 'xpos')) || (kind === 'wood-cross' && (F.name === 'zneg' || F.name === 'zpos'));
    if (endFace) {
      var cu, cv, U, V, fixed, axisU, isX = F.name[0] === 'x';
      // ring centre sits off the face, as in sawn lumber
      var u0 = isX ? z0 : x0, u1 = isX ? z1 : x1, w = u1 - u0, hgt = y1 - y0;
      cu = u0 + w * (R() < .5 ? -.15 : 1.15); cv = y0 + hgt * (R() * .5 - .6);
      fixed = isX ? (F.name === 'xneg' ? x0 : x1) : (F.name === 'zneg' ? z0 : z1);
      g.globalAlpha *= .55;
      for (var rr = .05 + R() * .03; rr < .75; rr += .035 + R() * .025) {
        var pts = [];
        for (var t = 0; t <= 40; t++) {
          var an = -Math.PI + t / 40 * Math.PI * 2, uu = cu + Math.cos(an) * rr, vv = cv + Math.sin(an) * rr * .9;
          pts.push(isX ? [fixed, vv, uu] : [uu, vv, fixed]);
        }
        line3(S, C, pts);
      }
      return;
    }
    // long grain on the visible long faces and tops
    g.globalAlpha *= .35;
    var along = kind === 'wood-long' ? 'x' : 'z', n = 3 + Math.floor(R() * 3);
    for (var i = 0; i < n; i++) {
      var f = (i + .5 + (R() - .5) * .6) / n, pts2 = [], amp = .006 + R() * .01, ph = R() * 6;
      for (var t2 = 0; t2 <= 24; t2++) {
        var s = t2 / 24, w2 = Math.sin(s * 9 + ph) * amp;
        if (F.name === 'top' || F.name === 'bottom') {
          var yy2 = F.name === 'top' ? y1 : y0;
          pts2.push(along === 'x' ? [x0 + (x1 - x0) * s, yy2, z0 + (z1 - z0) * f + w2] : [x0 + (x1 - x0) * f + w2, yy2, z0 + (z1 - z0) * s]);
        } else if (F.name === 'zneg' || F.name === 'zpos') {
          pts2.push([x0 + (x1 - x0) * s, y0 + (y1 - y0) * f + w2, F.name === 'zneg' ? z0 : z1]);
        } else {
          pts2.push([F.name === 'xneg' ? x0 : x1, y0 + (y1 - y0) * f + w2, z0 + (z1 - z0) * s]);
        }
      }
      line3(S, C, pts2);
    }
  }

  /* ---- canvas setup ---- */
  function stage(cv, ink, paper) {
    var S = { cv: cv, g: cv.getContext('2d'), ink: ink || INK, paper: paper || PAPER, lw: 1.2 };
    S.fit = function () {
      var r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      S.w = r.width; S.h = r.height; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      S.g.setTransform(d, 0, 0, d, 0, 0); S.f = S.w < 700 ? Math.min(S.w * 1.5, S.h * .9) : Math.min(S.w, S.h * 1.5) * .9;   // phones: closer, the labels step aside
    };
    S.clear = function () { S.g.clearRect(0, 0, S.w, S.h); };
    S.fit();
    if (window.ResizeObserver) new ResizeObserver(function () { S.fit(); if (S.onfit) S.onfit(); }).observe(cv);
    return S;
  }

  /* ---- where each part goes when the block comes apart: wood layer k and GRIP level i alternate up the stack ---- */
  function apartOff(pt, gap, spread) {
    var y = pt.kind === 'grip' ? (2 * pt.layer) * gap : (2 * pt.layer + 1) * gap, x = 0;
    return [x, y, 0];
  }
  // three angles to see it apart from: three-quarter, low side, from above
  var VIEWS = [{ yaw: -.62, pitch: .42 }, { yaw: .9, pitch: .06 }, { yaw: 2.2, pitch: 1.05 }, { yaw: 2.9 + .62, pitch: .42 }];

  /* ---- scroll-driven exploded view ---- */
  var LABELS = [
    { at: 'g3', t: 'GRIPMetal sheet', s: 'one piece on the top and the bottom' },
    { at: 'r2b', t: 'Cross-laminated softwood', s: 'three layers, no paint or adhesives' },
    { at: 'g2b', t: 'GRIP strips', s: 'side by side between the layers' },
    { at: 'r1b', t: 'Middle layer', s: 'two rails side by side, open at both ends' }];
  function explode(root) {
    var cv = root.querySelector('canvas'), S = stage(cv), labs = [].slice.call(root.querySelectorAll('.ezx-l')), steps = [].slice.call(root.querySelectorAll('.ezx-step'));
    var p = 0, raf = 0, t0 = performance.now(), on = false;
    function prog() { var r = root.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight), 0, 1); }
    function frame(now) {
      raf = 0; p = prog();
      var idle = reduce ? 0 : (now - t0) / 1000;
      S.clear();
      // 0-.08 one block turning · .08-.18 apart · .18-.56 three angles · .56-.68 the teeth · .68-.8 together · .8-1 locks onto the block below
      var apart = seg(p, .08, .18) * (1 - seg(p, .68, .8));
      var close = seg(p, .56, .61) * (1 - seg(p, .64, .69));
      var lock = seg(p, .82, .96);
      var v = clamp((p - .18) / .38, 0, 1) * 3, vi = Math.min(2, Math.floor(v)), vk = ease(clamp((v - vi) * 1.6 - .3, 0, 1));
      var A = VIEWS[vi], B = VIEWS[vi + 1];
      var yaw = p < .18 ? -.95 + p / .18 * .33 : p < .56 ? A.yaw + (B.yaw - A.yaw) * vk : VIEWS[3].yaw + (p - .56) * .8;
      var pitch = p < .18 ? .42 : p < .56 ? A.pitch + (B.pitch - A.pitch) * vk : .42;
      yaw += Math.sin(idle * .4) * .03;
      var gap = .16 * apart, top = BH / 2 + 3 * gap;
      var dist = 5.4 + apart * 1.1 - close * 4.6 + lock * 2.2;
      var C = cam(yaw, pitch - close * .05, dist, close * .55, top * (1 - close) + close * (6 * gap + BH) - lock * .35, close * -.36);
      var items = [];
      BLOCK.forEach(function (pt) { var o = apartOff(pt, gap, apart); o[1] += lock * (BH + GS); items.push({ part: pt, off: o, hi: pt.kind === 'grip' }); });
      if (lock > 0) [-1, 1].forEach(function (bx) { BLOCK.forEach(function (pt) { items.push({ part: pt, off: [bx, (1 - lock) * -.8, 0], alpha: seg(p, .8, .85), hi: pt.kind === 'grip' }); }); });   // running bond: centred over the joint of two below
      S.lw = 1.2;
      drawScene(S, C, items, { gripFill: '#DCE6CF' });
      var show = S.w < 700 ? 0 : seg(p, .14, .2) * (1 - seg(p, .52, .56)), col = 0, anchors = [];
      items.forEach(function (x) { var b = x.part.b, o = x.off; [0, 1].forEach(function (i) { [4, 5].forEach(function (j) { var q = proj(S, C, [b[i] + o[0], b[3] + o[1], b[j] + o[2]]); if (q[0] > col) col = q[0]; }); }); });
      col = Math.min(S.w - 300, col + 56);
      labs.forEach(function (el, i) {
        var Lb = LABELS[i], it = items.filter(function (x) { return x.part.id === Lb.at; })[0]; if (!it) return;
        var b = it.part.b, o = it.off, q = proj(S, C, [(b[0] + b[1]) / 2 + o[0] + (b[1] - b[0]) * .3, b[3] + o[1], (b[4] + b[5]) / 2 + o[2]]);
        anchors.push([q[0], q[1], col, q[1], el]);
        el.style.opacity = show.toFixed(3);
      });
      anchors.sort(function (a, b) { return a[1] - b[1]; });
      for (var ai = 1; ai < anchors.length; ai++) if (anchors[ai][3] < anchors[ai - 1][3] + 40) anchors[ai][3] = anchors[ai - 1][3] + 40;   // labels never crowd
      anchors.forEach(function (a) { a[4].style.transform = 'translate(' + a[2].toFixed(1) + 'px,' + (a[3] - 9).toFixed(1) + 'px)'; });
      if (show > .01) {
        var g = S.g; g.save(); g.globalAlpha = show; g.strokeStyle = S.ink; g.fillStyle = S.ink; g.lineWidth = 1;
        anchors.forEach(function (a) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[2] - 40, a[3]); g.lineTo(a[2] - 10, a[3]); g.stroke(); g.beginPath(); g.arc(a[0], a[1], 3, 0, 7); g.fill(); });
        g.restore();
      }
      var phase = p < .08 ? 0 : p < .3 ? 1 : p < .43 ? 2 : p < .56 ? 3 : p < .68 ? 4 : p < .8 ? 5 : 6;
      steps.forEach(function (s, i) { s.classList.toggle('on', i === phase); });
      if (on && !reduce) raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '100px' }).observe(root);
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
    S.onfit = function () { if (!raf) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
  }

  /* ---- small looping outline animations ---- */
  function loop(cv, kind) {
    var ink = cv.getAttribute('data-ink') || INK, paper = cv.getAttribute('data-paper') || PAPER, S = stage(cv, ink, paper), t0 = performance.now(), raf = 0, on = false;
    var vy = parseFloat(cv.getAttribute('data-yaw') || '-.62'), vp = parseFloat(cv.getAttribute('data-pitch') || '.42');
    function frame(now) {
      raf = 0; var t = reduce ? 3.2 : ((now - t0) / 1000);
      S.clear();
      if (kind === 'draw') {                 // the block builds plate, layer, strips, layer, strips, layer, plate
        var T_ = t % 8, items = [];
        BLOCK.forEach(function (pt) {
          var n = pt.kind === 'grip' ? 2 * pt.layer : 2 * pt.layer + 1, st = n * .55 + .2;
          var a = seg(T_, st, st + .5) * (1 - seg(T_, 7.2, 7.8)), drop = (1 - seg(T_, st, st + .5)) * .5;
          items.push({ part: pt, off: [0, drop, 0], alpha: a, hi: pt.kind === 'grip' });
        });
        drawScene(S, cam(-.75 + T_ * .04, .45, 3.6, 0, BH / 2, 0), items, { gripFill: '#DCE6CF' });
      } else if (kind === 'exploded') {      // apart, seen from one angle, breathing open and closed
        var br = .55 + .45 * Math.sin(t * .9), g2 = .16 * (reduce ? 1 : br), it1 = [];
        BLOCK.forEach(function (pt) { it1.push({ part: pt, off: apartOff(pt, g2, br), hi: pt.kind === 'grip' }); });
        drawScene(S, cam(vy + Math.sin(t * .3) * .08, vp, 4.4, 0, BH / 2 + 3 * g2, 0), it1, { gripFill: '#DCE6CF' });
      } else if (kind === 'stack') {         // a short wall goes up in running bond, course by course
        var T2 = t % 9, it2 = [], n2 = 0;
        for (var row = 0; row < 4; row++) for (var col = 0; col < 3; col++) {
          var x = (col - 1) * 2 + (row % 2 ? 1 : 0) - .5, y = row * (BH + GS), st2 = n2 * .45; n2++;
          var a2 = seg(T2, st2, st2 + .5) * (1 - seg(T2, 8.2, 8.8)), drop2 = (1 - seg(T2, st2, st2 + .5)) * .9;
          BLOCK.forEach(function (pt) { it2.push({ part: pt, off: [x, y + drop2, 0], alpha: a2, hi: pt.kind === 'grip' }); });
        }
        drawScene(S, cam(-.5, .32, 9.6, -.2, 1.3, 0), it2, { gripFill: '#DCE6CF' });
      } else if (kind === 'grip') {          // close on a corner: the block above settles and the teeth bite
        var T3 = t % 5, dn = (1 - seg(T3, .4, 1.6)) * .45 * (1 - seg(T3, 4.4, 5)) + seg(T3, 4.4, 5) * .45, it3 = [];
        BLOCK.forEach(function (pt) { it3.push({ part: pt, off: [0, 0, 0], hi: pt.kind === 'grip' }); });
        BLOCK.forEach(function (pt) { it3.push({ part: pt, off: [1, BH + GS + dn, 0], hi: pt.kind === 'grip' }); });
        drawScene(S, cam(-.5, .45, 3.4, .55, BH + .1, -.1), it3, { gripFill: '#DCE6CF' });
      }
      if (on && !reduce) raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }).observe(cv);
    S.onfit = function () { if (!raf) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
  }

  function init() {
    [].forEach.call(document.querySelectorAll('.ezx'), explode);
    [].forEach.call(document.querySelectorAll('canvas[data-ezline]'), function (c) { loop(c, c.getAttribute('data-ezline')); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.ezBlock = { BLOCK: BLOCK, stage: stage, cam: cam, drawScene: drawScene };
})();
