// Cootastrophe's live brand blocks and charts (see coot-brand.css). Each starts when it comes on screen;
// with reduced motion they show their finished state and stay still.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const onScreen = (el, start, once = true) => {
    let running = false;
    new IntersectionObserver(([e]) => { el.dataset.vis = e.isIntersecting ? '1' : ''; if (e.isIntersecting && !running) { running = true; start(); } }, { threshold: once ? .35 : 0 }).observe(el);
  };

  // Gerald's real lines from the app, typed into his bubble one after another
  const LINES = ['Tell me something terrible.', 'I have your worries. You may go.', 'Envelope’s shut. So is this conversation.', 'Nobody touches these but me.', 'The statue lied to my face.'];
  document.querySelectorAll('.cb-say').forEach((box) => {
    const t = box.querySelector('.t');
    if (still) { t.textContent = LINES[0]; return; }
    onScreen(box, async () => {
      for (let n = 0; ; n = (n + 1) % LINES.length) {
        while (!box.dataset.vis) await wait(400);
        t.textContent = '';
        for (const ch of LINES[n]) { t.textContent += ch; await wait(ch === ' ' ? 60 : 38 + Math.random() * 34); }
        await wait(2400);
      }
    }, false);
  });

  // the palette lands swatch by swatch
  document.querySelectorAll('.cb-pal').forEach((p) => {
    [...p.querySelectorAll('li')].forEach((li, i) => { li.style.transitionDelay = `${i * 0.07}s`; });
    if (still) p.classList.add('on'); else onScreen(p, () => p.classList.add('on'));
  });

  // the study: 100 sealed envelopes open in a random order, and all but 9 turn out not to have come true
  document.querySelectorAll('.cb-study').forEach((box) => {
    const grid = box.querySelector('.cb-grid'), num = box.querySelector('.cb-big b');
    for (let i = 0; i < 100; i++) grid.appendChild(document.createElement('i'));
    const cells = [...grid.children], order = cells.map((_, i) => i).sort(() => Math.random() - .5), no = new Set(order.slice(0, 91));
    const done = () => { cells.forEach((c, i) => c.classList.toggle('no', no.has(i))); num.textContent = '91.4'; };
    if (still) { done(); return; }
    num.textContent = '0';
    onScreen(box, async () => {
      await wait(300);
      let n = 0;
      for (const i of order) {
        if (no.has(i)) { cells[i].classList.add('no'); n++; num.textContent = String(Math.round(n / 91 * 914) / 10).replace(/\.0$/, ''); }
        await wait(22);
      }
      num.textContent = '91.4';
    });
  });

  // Gerald's career and the Doom Report animate in CSS once they're on screen
  document.querySelectorAll('.cb-career, .cb-report').forEach((el) => { if (still) el.classList.add('on'); else onScreen(el, () => el.classList.add('on')); });
})();
