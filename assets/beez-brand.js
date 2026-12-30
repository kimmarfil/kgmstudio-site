// Little Beez case study: the gift card writes itself, and the cart fills until free shipping is unlocked,
// a bee flies between the four moments on scroll, and the icons take turns to move.
// Both run only while on screen; with reduced motion they show the finished state.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loop = (el, steps, rest) => {          // steps: [wait in ms, fn]
    let timer = 0, on = false;
    const run = (i) => { if (!on) return; if (i >= steps.length) { timer = setTimeout(() => run(0), rest); return; } timer = setTimeout(() => { steps[i][1](); run(i + 1); }, steps[i][0]); };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; run(0); } else if (!e.isIntersecting && on) { on = false; clearTimeout(timer); } }, { threshold: .35 }).observe(el);
  };
  document.querySelectorAll('.lb-note').forEach((n) => {
    const s = n.querySelector('[data-type]'), full = s.textContent; if (still) return;
    s.textContent = '';
    loop(n, [[300, () => { s.textContent = ''; }], ...[...full].map((_, i) => [i && full[i - 1] === '!' ? 420 : 46, () => { s.textContent = full.slice(0, i + 1); }])], 3600);
  });
  document.querySelectorAll('.lb-cart').forEach((c) => {
    const li = [...c.querySelectorAll('li')], say = c.querySelector('.say'), bar = c.querySelector('.bar i'), tot = c.querySelector('.tot b'), GOAL = 49.99;
    const show = (n) => {
      const sum = li.slice(0, n).reduce((a, x) => a + +x.dataset.p, 0), left = GOAL - sum;
      li.forEach((x, i) => x.classList.toggle('on', i < n));
      say.innerHTML = left > 0 ? `Spend <b>$${left.toFixed(2)}</b> more and get FREE shipping!` : 'You’ve unlocked FREE shipping!';
      bar.style.transform = `scaleX(${Math.min(1, sum / GOAL)})`; tot.textContent = '$' + sum.toFixed(2);
    };
    if (still) { show(li.length); return; }
    show(0); loop(c, [[500, () => show(1)], [1700, () => show(2)], [1700, () => show(3)], [3800, () => show(0)]], 500);
  });

  // the bee: its path runs past the top right corner of each tile, with one loop on the way to the second; scrolling moves it along
  document.querySelectorAll('.lb-fly').forEach((sec) => {
    if (still) return;
    sec.classList.add('go');
    const sky = sec.querySelector('.lb-sky'), li = [...sec.querySelectorAll('li')], bee = sec.querySelector('.lb-bee'), dots = sec.querySelector('.dots'), mask = sec.querySelector('mask path');
    let len = 0, stops = [], loopAt = [0, 0], at = 0, flip = 1, tilt = 0, dir = 1, raf = 0, live = false;
    const build = () => {
      const w = sky.clientWidth, h = sky.clientHeight, narrow = innerWidth <= 860;
      const P = li.map((x) => { const t = x.offsetWidth, right = x.offsetLeft > w / 2; return [x.offsetLeft + t * (narrow && right ? .16 : .84), x.offsetTop + t * .02]; });
      const r = Math.min(w, h) * (narrow ? .09 : .1), pts = [[-w * .06, h * (narrow ? .3 : .62)], P[0]];
      const two = li[1], cx = two.offsetLeft + two.offsetWidth * (narrow ? .55 : .4), cy = two.offsetTop * (narrow ? .62 : .5);
      pts.push([cx - r * 1.15, cy + r * .8]);
      const loop = pts.length;                                                                                 // a loop-the-loop in the open space above the second tile
      for (let k = 0; k <= 8; k++) { const a = Math.PI / 2 - k * Math.PI / 4; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
      const loopEnd = pts.length - 1;
      pts.push([cx + r * 1.15, cy + r * 1.05]);
      pts.push(P[1], P[2], P[3], ...(narrow ? [[w * .36, h * .82], [-w * .12, h * .9]] : [[w * 1.08, h * .2]]));   // away past the edge, clear of the words
      const seg = (n) => { let d = `M${pts[0]}`; for (let i = 0; i < n; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`; } return d; };
      const upto = (n) => { mask.setAttribute('d', seg(n)); return mask.getTotalLength(); };
      stops = [1, loopEnd + 2, loopEnd + 3, loopEnd + 4].map(upto); loopAt = [upto(loop), upto(loopEnd)];
      len = upto(pts.length - 1); dots.setAttribute('d', seg(pts.length - 1)); mask.style.strokeDasharray = len;
    };
    const frame = () => {
      raf = 0;
      const b = sec.getBoundingClientRect(), p = Math.min(1, Math.max(0, -b.top / (b.height - innerHeight)));
      const want = len * (.055 + .945 * p), step = (want - at) * .12; at += step; if (Math.abs(step) > .4) dir = step > 0 ? 1 : -1;
      const c = mask.getPointAtLength(at), a = mask.getPointAtLength(Math.max(0, at - 3)), e = mask.getPointAtLength(Math.min(len, at + 3));
      let dx = e.x - a.x, dy = e.y - a.y; const inLoop = at > loopAt[0] && at < loopAt[1];
      const deg = inLoop ? Math.atan2(dy, dx) * 180 / Math.PI : Math.max(-26, Math.min(26, Math.atan(dy / (Math.abs(dx) || .01)) * 57.3)) * (dx < 0 ? -1 : 1);
      const face = inLoop ? dir : (dx < 0 ? -1 : 1) * dir;
      flip += (face - flip) * .2; let turn = deg - tilt; turn = ((turn + 540) % 360) - 180; tilt += turn * (inLoop ? .45 : .16);
      bee.style.transform = `translate(${c.x}px, ${c.y}px) rotate(${tilt}deg) scaleX(${Math.abs(flip) < .12 ? .12 * Math.sign(flip || 1) : flip})`;
      mask.style.strokeDashoffset = Math.max(0, len - at + bee.offsetWidth * .3);
      li.forEach((x, i) => x.classList.toggle('on', at > stops[i] - bee.offsetWidth * .9));
      if (live) raf = requestAnimationFrame(frame);
    };
    build(); let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const k = at / len; build(); at = k * len; if (!live) frame(); }, 120); });
    new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live && !raf) raf = requestAnimationFrame(frame); }).observe(sec);
  });

  // the services' small drawings move only while they are on screen
  document.querySelectorAll('.lb-serv').forEach((u) => { if (!still) new IntersectionObserver(([e]) => u.classList.toggle('run', e.isIntersecting)).observe(u); });

  // the icons pop in one by one, then each does its own small move, over and over
  document.querySelectorAll('.lb-icons').forEach((box) => {
    if (still) return;
    const li = [...box.querySelectorAll('li')], T = (...k) => k.map((t) => ({ transform: t })), O = 'none';
    const MOVE = [T(O, 'translateX(-14%)', 'translateX(16%)', O), T(O, 'scale(1.18)', 'scale(.95)', O), T('rotate(0)', 'rotate(360deg)'), T(O, 'scale(1.22)', O, 'scale(1.22)', O), T(O, 'rotate(-16deg)', 'rotate(16deg)', 'rotate(-10deg)', O), T(O, 'translateY(8%)', 'translateY(-10%)', O),
      T(O, 'translate(14%, -20%) rotate(-12deg)', 'translate(0, -30%)', 'translate(-14%, -14%) rotate(12deg)', O), T(O, 'rotate(-18deg)', 'rotate(12deg)', O), T(O, 'translateY(-22%)', 'translateY(4%) scale(1.06, .94)', O), T('rotate(0)', 'rotate(144deg) scale(1.15)', 'rotate(216deg)'), T(O, 'rotate(32deg)', 'rotate(32deg)', O), T(O, 'translateY(-12%)', O, 'translateY(-12%)', O)];
    li.forEach((x, i) => x.style.setProperty('--i', i)); box.classList.add('set');
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { box.classList.add('on'); o.disconnect(); } }, { threshold: .3 }).observe(box);
    const go = (i) => () => { const m = MOVE[i]; if (m) li[i].firstElementChild.animate(m, { duration: 900, easing: 'ease-in-out' }); };
    const order = [0, 8, 3, 6, 11, 2, 9, 5, 4, 7, 1, 10];
    loop(box, order.map((i, k) => [k ? 480 : 1500, go(i)]), 300);
  });
})();
