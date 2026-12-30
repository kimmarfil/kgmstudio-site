// The KG Marfil mark, drawn (a 15 s loop): guide lines and the circles the curves follow -> the outline of the upper
// shape with its points and handles -> it fills in and reads as a G, the leg still a dashed outline -> the leg is
// drawn the same way and fills in: a K -> the drawing clears and the finished logo stays with its name.
// Only the real logo shapes, never bent or scaled. Runs only while on screen; with reduced motion (or no script)
// the still image in the tile stays.
(() => {
  const host = document.querySelector('.kg-mark[data-film]');
  if (!host || !window.KG_MARK || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  host.insertAdjacentHTML('beforeend', window.KG_MARK); host.classList.add('film');
  const L = 15, svg = host.querySelector('svg'), $ = (s) => [...svg.querySelectorAll(s)];
  const k = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const io = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out = (x) => 1 - Math.pow(1 - x, 3);
  const draw = (e, p) => { e.style.strokeDasharray = p >= 1 ? 'none' : '1 1'; e.style.strokeDashoffset = 1 - p; e.style.visibility = p > 0 ? 'visible' : 'hidden'; };
  const op = (e, v) => { e.style.opacity = v; };
  const gd = $('.gd path'), gdG = $('.gd')[0], wm = $('.wm path'), gh = $('.gh')[0], lg = $('.lg')[0], lk = $('.lk')[0];
  // each shape: circles, outline, fill, and when each starts
  const parts = [0, 1].map((i) => ({ ci: $(`.ci${i} circle`), ciG: $(`.ci${i}`)[0], ou: $(`.ou${i}`)[0], fi: $(`.fi${i}`)[0], ptG: $(`.pt${i}`)[0],
    pt: $(`.pt${i} [data-at]`).map((e) => [e, +e.dataset.at]), t: [[.6, 1.5, 3.7], [6, 6.7, 8.7]][i] }));
  const frame = (t) => {
    gd.forEach((e, n) => draw(e, io(k(t, .1 + n * .08, 1.2 + n * .08)))); op(gdG, 1 - k(t, 10.9, 11.6));
    parts.forEach((p) => {
      const [c, o, f] = p.t, line = io(k(t, o, f - .1));
      p.ci.forEach((e, n) => draw(e, io(k(t, c + n * .14, c + 1.2 + n * .14)))); op(p.ciG, 1 - k(t, f + .4, f + 1.1));
      draw(p.ou, line); op(p.ou, 1 - k(t, f + .7, f + 1));
      p.pt.forEach(([e, at]) => op(e, t < o ? 0 : k(line, at, at + .03))); op(p.ptG, 1 - k(t, f + .2, f + .8));
      op(p.fi, io(k(t, f, f + .9)));
    });
    op(gh, out(k(t, 4.3, 4.9)) * (1 - k(t, 7.6, 8.6)));
    op(lg, out(k(t, 4.3, 4.9)) * (1 - k(t, 5.9, 6.3)));
    op(lk, out(k(t, 9.3, 9.9)) * (1 - k(t, 10.9, 11.3)));
    wm.forEach((e, n) => op(e, out(k(t, 11.4 + n * .08, 12 + n * .08))));
    op(svg, 1 - k(t, 14.4, 14.9));
  };
  let t = 0, last = 0, raf = 0;
  const tick = (now) => { t = (t + Math.min(.05, (now - last) / 1000)) % L; last = now; frame(t); raf = requestAnimationFrame(tick); };
  frame(0); host.kgFrame = (x) => { cancelAnimationFrame(raf); frame(x); };   // kgFrame: hold one moment, for checks
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { threshold: .3 }).observe(host);
})();
