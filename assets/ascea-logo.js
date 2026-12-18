// The Ascea logo film on the case study, built the way Metalab's Suno logo film runs (an 11.4 s loop):
// the lockup with a sharp, square top and a slow pull back -> construction lines draw in -> the fill gives way
// to the real outlines with their bezier points (squares at corners, circles on curves, handles on the control
// points) -> the camera zooms straight onto the flat top of the mark, a construction circle draws in and the
// left corner is rounded, then the right one (handles come out of each corner, squares become circles) ->
// the camera pulls back to the finished logo in colour -> hard cuts to three photos with the white logo and a
// ticker. Nothing is ever bent: the round top is the logo's real construction (Kim, 2026-12-18).
// Shapes come from ascea-logo-data.js (the real mark and Outfit letters). Runs only while on screen;
// with reduced motion it shows the logo still.
(() => {
  const D = window.ASCEA_LOGO, host = document.querySelector('.ab-lfilm');
  if (!D || !host) return;
  const NS = 'http://www.w3.org/2000/svg', W = 1600, H = 900, L = 11.4, P0 = 7.6;   // P0: the photos start
  const [bx0, by0, bx1, by1] = D.box, CX = (bx0 + bx1) / 2, CY = (by0 + by1) / 2, S = 1000 / (bx1 - bx0);
  const INK = '#0B1A20', tile = host.closest('.cs-tile');
  const el = (tag, at, parent) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); if (parent) parent.appendChild(n); return n; };
  const photos = (host.dataset.photos || '').split(',').filter(Boolean);

  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' });
  const defs = el('defs', {}, svg);
  const gA = el('linearGradient', { id: 'lfA', x1: 0, y1: 1, x2: .7, y2: 0 }, defs);
  el('stop', { offset: 0, 'stop-color': '#2FD6A3' }, gA); el('stop', { offset: 1, 'stop-color': '#8CF5D6' }, gA);
  const gB = el('linearGradient', { id: 'lfB', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#06433F' }, gB); el('stop', { offset: .45, 'stop-color': '#16A394' }, gB); el('stop', { offset: 1, 'stop-color': '#5ED8F0' }, gB);

  // photos, scrim and ticker are HTML layers under and over the SVG: inside the SVG every frame re-drew
  // the whole picture (a 260 ms stall at each cut); as their own layers they only move.
  // A photo written as src#0.34 keeps that height of it (the faces) in view.
  const pg = document.createElement('div'); pg.className = 'lf-photos';
  const pics = photos.map((src) => {
    const [href, fy] = src.split('#'), im = document.createElement('img');
    im.src = href; im.alt = ''; im.decoding = 'async'; if (fy) im.style.objectPosition = `50% ${parseFloat(fy) * 100}%`;
    if (im.decode) im.decode().catch(() => {});      // decoded ahead, so the first cut doesn't wait for it
    pg.appendChild(im); return im;
  });
  // the camera
  const cam = el('g', {}, svg);
  const guides = el('g', { fill: 'none', stroke: INK, 'stroke-opacity': .32 }, cam);
  const glines = [
    ...D.guides.h.map((y) => el('line', { x1: -900, y1: y, x2: 1500, y2: y, pathLength: 1 }, guides)),
    ...D.guides.v.map((x) => el('line', { x1: x, y1: -900, x2: x, y2: 1100, pathLength: 1 }, guides)),
  ];
  glines.forEach((g) => { g.style.strokeDasharray = '1 1'; });
  const solid = el('g', {}, cam);
  const fillB = el('path', { fill: 'url(#lfB)' }, solid), fillA = el('path', { fill: 'url(#lfA)' }, solid);
  const fillW = el('path', { fill: INK }, solid);
  const lines = el('g', { fill: 'none', stroke: INK, 'stroke-linejoin': 'round' }, cam);
  const outB = el('path', {}, lines), outA = el('path', {}, lines), outW = el('path', {}, lines);
  const handles = el('path', { fill: 'none', stroke: INK, 'stroke-opacity': .55 }, cam);
  const dots = el('g', { fill: INK }, cam);
  // the construction circle the round top is drawn from: centre at the top of the ribbon's centre line
  const cc = el('g', { fill: 'none', stroke: INK, 'stroke-opacity': .5, opacity: 0 }, cam);
  const TOP = [90, 56], RAD = 18.5;
  const ccRing = el('circle', { cx: TOP[0], cy: TOP[1], r: RAD, pathLength: 1, transform: `rotate(-90 ${TOP[0]} ${TOP[1]})` }, cc);
  ccRing.style.strokeDasharray = '1 1';
  const ccRadius = el('line', { x1: TOP[0], y1: TOP[1], x2: TOP[0], y2: TOP[1] - RAD, pathLength: 1 }, cc);
  ccRadius.style.strokeDasharray = '1 1';
  const ccDot = el('circle', { cx: TOP[0], cy: TOP[1], fill: INK, stroke: 'none' }, cc);

  const TXT = 'YOUR STORY, MATCHED  ·  SCHOLARSHIPS  ·  PLANNER  ·  ESSAYS  ·  FREE FOR GRADES 9 TO 12  ·  MADE IN CANADA  ·  ';
  const tk = document.createElement('div'); tk.className = 'lf-ticker'; tk.setAttribute('aria-hidden', 'true');
  tk.innerHTML = `<p><span>${TXT.repeat(4)}</span><span>${TXT.repeat(4)}</span></p><p><span>${TXT.repeat(4)}</span><span>${TXT.repeat(4)}</span></p>`;

  // every contour, with each on-curve point marked smooth (circle) or corner (square)
  const contours = [
    ...D.mark.map((c) => ({ pts: c.pts, part: c.part })),
    ...D.word.flatMap((letter) => letter.map((pts) => ({ pts, part: 'W' }))),
  ];
  // The left band starts with a flat top (its two edges run straight up to the circle's top line, two
  // sharp corners), then each corner is rounded on its own: the left corner first, then the right.
  // The cap is 4 quadratic pieces: points 1..4 are the right half, 5..9 the left half. While a half is
  // sharp, its handles and middle point sit on its corner, so that half draws as two straight lines.
  const RG = { L: 1, R: 1 };
  const band = contours.find((c) => c.part === 'A').pts;
  const TOPY = 56 - 18.5;                                   // the construction circle's top
  const edgeAt = (a, b) => [b[0] + (a[0] - b[0]) * (TOPY - b[1]) / (a[1] - b[1]), TOPY];
  const CR = edgeAt(band[0], band[1]), CL = edgeAt(band[10], band[9]);
  [[2, CR, 'R'], [3, CR, 'R'], [4, CR, 'R'], [5, [band[5][0], TOPY], 'L'], [6, CL, 'L'], [7, CL, 'L'], [8, CL, 'L']]
    .forEach(([i, q, g]) => { band[i].sharp = q; band[i].g = g; });
  band[3].corner = band[7].corner = true;                  // the sharp corners: squares that become circles
  [1, 5, 9].forEach((i) => { band[i].late = i === 1 ? 'R' : 'L'; });   // appear only as the curve forms
  const marks = [];
  contours.forEach((c) => {
    const n = c.pts.length;
    c.pts.forEach((p, i) => {
      const a = c.pts[(i - 1 + n) % n], b = c.pts[(i + 1) % n];
      let kind = 'h';
      if (p[2]) {
        const ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1];
        const cr = Math.abs(ux * vy - uy * vx) / ((Math.hypot(ux, uy) * Math.hypot(vx, vy)) || 1);
        kind = cr < .08 ? 'c' : 's';
      }
      const node = kind === 's' ? el('rect', {}, dots) : el('circle', {}, dots);
      if (kind === 'h') node.setAttribute('fill-opacity', '.7');
      marks.push({ p, kind, node, order: Math.hypot(p[0] - CX, p[1] - CY), sq: p.corner ? el('rect', {}, dots) : null });
    });
  });
  const far = Math.max(...marks.map((m) => m.order));

  const at = (p) => { const r = p.g ? RG[p.g] : 1; return r < 1 ? [p.sharp[0] + (p[0] - p.sharp[0]) * r, p.sharp[1] + (p[1] - p.sharp[1]) * r] : p; };
  const pathOf = (pts) => {                     // TrueType quadratic contour -> SVG path
    const n = pts.length, i0 = pts.findIndex((p) => p[2]);
    const P = pts.slice(i0).concat(pts.slice(0, i0)).map((p) => { const q = at(p); return [q[0], q[1], p[2]]; });
    let d = `M${P[0][0].toFixed(2)} ${P[0][1].toFixed(2)}`;
    for (let j = 1; j <= n; j++) {
      const p = P[j % n];
      if (p[2]) { d += `L${p[0].toFixed(2)} ${p[1].toFixed(2)}`; continue; }
      const q = P[(j + 1) % n], e = q[2] ? q : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      d += `Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${e[0].toFixed(2)} ${e[1].toFixed(2)}`;
      if (q[2]) j++;
    }
    return d + 'Z';
  };
  const handlePath = () => {
    let d = '';
    contours.forEach((c) => {
      const n = c.pts.length;
      c.pts.forEach((p, i) => {
        if (p[2]) return;
        const q = at(p);
        [c.pts[(i - 1 + n) % n], c.pts[(i + 1) % n]].forEach((o) => {
          const r = at(o); d += `M${q[0].toFixed(2)} ${q[1].toFixed(2)}L${r[0].toFixed(2)} ${r[1].toFixed(2)}`;
        });
      });
    });
    return d;
  };
  const draw = () => {
    const by = (part) => contours.filter((c) => c.part === part).map((c) => pathOf(c.pts)).join('');
    const B = by('B'), A = by('A'), Wd = by('W');
    fillB.setAttribute('d', B); fillA.setAttribute('d', A); fillW.setAttribute('d', Wd);
    outB.setAttribute('d', B); outA.setAttribute('d', A); outW.setAttribute('d', Wd);
    handles.setAttribute('d', handlePath());
  };
  draw();

  // timing helpers
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const io = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const out = (x) => 1 - Math.pow(1 - x, 3);
  const lerp = (a, b, x) => a + (b - a) * x;
  // camera path: [time, x, y, zoom]. Each move zooms straight at its target: the zoom eases in log space
  // and the target slides to the centre in step with it, so the camera never swerves on the way in or out.
  const CAM = [
    [0, CX, CY, 1.08], [1.4, CX, CY, 1], [2.8, CX, CY, 1],
    [3.8, 92, 50, 8.5], [4.45, 82, 44, 11], [5.15, 82, 44, 11], [5.6, 104, 50, 11], [5.95, 104, 50, 11], [6.9, CX, CY, 1],
  ];
  const move = (a, b, za, zb, k) => {
    const z = Math.exp(lerp(Math.log(za), Math.log(zb), k));
    const f = zb >= za ? 1 - za * (1 - k) / z : zb * k / z;   // zooming in: aim at b; zooming out: leave from a
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, z];
  };
  const camAt = (t) => {
    if (t >= 6.9) return [CX, CY, 1];
    for (let i = 0; i < CAM.length - 1; i++) {
      const [ta, xa, ya, za] = CAM[i], [tb, xb, yb, zb] = CAM[i + 1];
      if (t <= tb) return move([xa, ya], [xb, yb], za, zb, i === 0 ? out(span(t, ta, tb)) : io(span(t, ta, tb)));
    }
    return [CX, CY, 1];
  };

  let shownPhotos = -2, still = false;
  const frame = (t) => {
    const onPhotos = t >= P0;
    const n = onPhotos && pics.length ? Math.min(pics.length - 1, Math.floor((t - P0) / ((L - P0) / pics.length))) : -1;
    if (n !== shownPhotos) {
      pics.forEach((p, i) => p.classList.toggle('on', i === n));
      host.classList.toggle('on-photo', n >= 0); if (tile) tile.classList.toggle('on-photo', n >= 0);
      shownPhotos = n;
    }
    if (n >= 0) pics[n].style.transform = `scale(${(1.02 + .03 * span(t, P0, L)).toFixed(4)})`;
    if (onPhotos && still) return;                // the white logo stands still: nothing to redraw
    still = onPhotos;
    const [x, y, z] = camAt(t), k = S * z;
    const l0 = RG.L, q0 = RG.R;                     // the rounding: left corner, then right corner
    RG.L = io(span(t, 4.45, 5.1)); RG.R = io(span(t, 5.25, 5.9));
    if (RG.L !== l0 || RG.R !== q0) draw();
    cam.setAttribute('transform', `translate(${W / 2} ${H / 2}) scale(${k}) translate(${-x} ${-y})`);

    // what shows: the fill fades out for the outlines, then comes back (rounded) as the camera pulls out
    const back = span(t, 6.3, 6.9);
    solid.setAttribute('opacity', onPhotos ? 1 : Math.max(1 - span(t, 1.9, 2.5), back));
    const white = onPhotos ? '#FFFFFF' : null;
    fillA.setAttribute('fill', white || 'url(#lfA)'); fillB.setAttribute('fill', white || 'url(#lfB)'); fillW.setAttribute('fill', white || INK);
    fillB.setAttribute('fill-opacity', onPhotos ? .72 : 1);
    const show = onPhotos ? 0 : 1 - back;
    lines.setAttribute('opacity', span(t, 1.9, 2.4) * show);
    lines.setAttribute('stroke-width', (1 + .3 * (z - 1)) / k);
    handles.setAttribute('opacity', span(t, 2.4, 2.85) * show);
    handles.setAttribute('stroke-width', (.8 + .16 * (z - 1)) / k);
    guides.setAttribute('opacity', show);
    guides.setAttribute('stroke-width', (1 + .1 * (z - 1)) / k);
    glines.forEach((g, i) => { g.style.strokeDashoffset = 1 - io(span(t, 1 + i * .08, 1.75 + i * .08)); });
    // the construction circle: drawn round from the top, radius and centre, gone once the top is round
    cc.setAttribute('opacity', onPhotos ? 0 : span(t, 3.6, 3.8) * (1 - span(t, 5.9, 6.3)));
    cc.setAttribute('stroke-width', (1 + .1 * (z - 1)) / k);
    ccRing.style.strokeDashoffset = 1 - io(span(t, 3.7, 4.4));
    ccRadius.style.strokeDashoffset = 1 - io(span(t, 3.8, 4.2));
    const rOn = (2.6 + 1.05 * (z - 1)) / k, rOff = rOn * .62;
    ccDot.setAttribute('r', rOff * out(span(t, 3.7, 3.95)));
    const pop = (m) => (onPhotos ? 0 : out(span(t, 2.1 + .5 * m.order / far, 2.35 + .5 * m.order / far)) * (1 - span(t, 6.1, 6.6)));
    marks.forEach((m) => {
      let s = pop(m);
      const g = m.p.g || m.p.late, r = g ? RG[g] : 1, turn = span(r, .35, .7);   // corner -> smooth
      if (m.p.late || (m.p.g && !m.p.corner)) s *= out(span(r, 0, .3));  // handles and new points come out as it rounds
      const [px, py] = at(m.p), size = m.kind === 'h' ? rOff : rOn;
      const put = (node, kind, k2) => {
        const r = size * k2;
        if (kind === 's') { node.setAttribute('x', px - r); node.setAttribute('y', py - r); node.setAttribute('width', 2 * r); node.setAttribute('height', 2 * r); }
        else { node.setAttribute('cx', px); node.setAttribute('cy', py); node.setAttribute('r', r); }
      };
      if (m.sq) { put(m.sq, 's', s * (1 - turn)); put(m.node, m.kind, s * turn); }
      else put(m.node, m.kind, s);
    });
  };

  host.append(pg, svg, tk);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { frame(7.2); return; }   // the finished logo, at rest
  frame(0);
  let vis = false, t0 = 0, acc = 0, raf = 0;
  const tick = (now) => {
    if (!vis) { raf = 0; return; }
    if (!t0) t0 = now - acc * 1000;
    acc = ((now - t0) / 1000) % L;
    frame(acc);
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    vis = e.isIntersecting;
    if (vis && !raf) { t0 = 0; raf = requestAnimationFrame(tick); }
  }, { rootMargin: '100px 0px' }).observe(host);
  })();
