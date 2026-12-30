// The NRS ONE logo, drawn (a 15 s loop) with straight lines only, the way it's built: cap line and base line -> six
// parallel lines at 25 degrees, with two equal stems and two equal gaps -> the N -> its missing last stroke is drawn as a 1
// (white for a moment, then yellow) -> the R off the same slant -> the S between its own cut lines -> the tagline.
// Only the real logo shapes, never bent or scaled. Runs only while on screen; with reduced motion (or no script)
// the still image in the tile stays.
(() => {
  const host = document.querySelector('.n1-mark[data-film]');
  if (!host || !window.NRSONE_MARK || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  host.insertAdjacentHTML('beforeend', window.NRSONE_MARK); host.classList.add('film');
  const L = 15, svg = host.querySelector('svg'), $ = (s) => [...svg.querySelectorAll(s)], one = (s) => svg.querySelector(s);
  const k = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const io = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out = (x) => 1 - Math.pow(1 - x, 3);
  const draw = (e, p) => { e.style.strokeDasharray = p >= 1 ? 'none' : '1 1'; e.style.strokeDashoffset = 1 - p; e.style.visibility = p > 0 ? 'visible' : 'hidden'; };
  const op = (e, v) => { e.style.opacity = v; };
  // guides: when they draw, the gap between lines, when they leave
  const guides = [['.ho', .1, .15, 11], ['.sl', .7, .14, 11], ['.nd', 2.7, .15, 5], ['.rh', 7.3, .08, 11], ['.sg', 9.2, .15, 11]].map(([s, a, g, z]) => [one(s), $(s + ' path'), a, g, z]);
  const shapes = [[3, 4.3], [5, 6.1], [7.7, 9.1], [9.6, 11]].map((t, i) => [one('.ou' + i), one('.fi' + i), ...t]);
  const an = one('.an'), br = $('.br'), tl = $('.tl path');
  const frame = (t) => {
    guides.forEach(([g, ps, a, gap, z]) => { ps.forEach((e, n) => draw(e, io(k(t, a + n * gap, a + 1.2 + n * gap)))); op(g, 1 - k(t, z, z + .7)); });
    shapes.forEach(([o, f, a, b]) => { draw(o, io(k(t, a, b))); op(o, 1 - k(t, b + .5, b + .9)); op(f, io(k(t, b - .1, b + .6))); });
    const w = k(t, 7.1, 7.5), white = `rgb(255,${Math.round(255 - 14 * w)},${Math.round(255 * (1 - w))})`;   // the 1: white, then the logo's yellow
    shapes[1][1].style.fill = white; shapes[1][0].style.stroke = white;
    op(an, out(k(t, 1.9, 2.4)) * (1 - k(t, 6.8, 7.3)));
    br.forEach((e, n) => op(e, out(k(t, 2.1 + n * .12, 2.6 + n * .12)) * (1 - k(t, 6.8, 7.3))));
    tl.forEach((e, n) => op(e, out(k(t, 11.4 + n * .035, 11.8 + n * .035))));
    op(svg, 1 - k(t, 14.4, 14.9));
  };
  let t = 0, last = 0, raf = 0;
  const tick = (now) => { t = (t + Math.min(.05, (now - last) / 1000)) % L; last = now; frame(t); raf = requestAnimationFrame(tick); };
  frame(0); host.kgFrame = (x) => { cancelAnimationFrame(raf); frame(x); };   // kgFrame: hold one moment, for checks
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { threshold: .3 }).observe(host);
})();
