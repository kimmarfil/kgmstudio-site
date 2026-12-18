// EZblocks' brand blocks on its case study (see ez-brand.css): the old stack struck through, the theme's icons
// drawing themselves, the palette landing, and the fixes cards panning with the scroll. Each starts when it comes on
// screen; with reduced motion they show their finished state and stay still.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onScreen = (el, start) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { threshold: .35 });
    io.observe(el);
  };
  const stagger = (box, sel, step) => [...box.querySelectorAll(sel)].forEach((el, i) => el.style.setProperty('--d', `${i * step}s`));

  document.querySelectorAll('.ez-stack').forEach((s) => { stagger(s, 'li', .18); still ? s.classList.add('on') : onScreen(s, () => s.classList.add('on')); });
  document.querySelectorAll('.ez-pal').forEach((p) => { stagger(p, 'li', .08); still ? p.classList.add('on') : onScreen(p, () => p.classList.add('on')); });

  // icons: every stroke gets a normalised length so one dash animation draws any shape
  document.querySelectorAll('.ez-icons').forEach((box) => {
    box.querySelectorAll('svg *').forEach((el) => el.setAttribute('pathLength', '1'));
    stagger(box, 'li', .07);
    box.querySelectorAll('li').forEach((li) => { const d = li.style.getPropertyValue('--d'); li.querySelectorAll('svg *').forEach((el) => el.style.setProperty('--d', d)); });
    still ? box.classList.add('on') : onScreen(box, () => box.classList.add('on'));
  });

  // the fixes cards slide sideways as their band crosses the screen
  document.querySelectorAll('.ez-fixes').forEach((band) => {
    const track = band.querySelector('.track');
    if (still) return;
    let raf = 0;
    const move = () => {
      raf = 0;
      const r = band.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      const room = Math.max(0, track.scrollWidth - band.clientWidth);
      track.style.transform = `translate3d(${(-p * room).toFixed(1)}px,0,0)`;
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
    addEventListener('resize', move);
    move();
  });

  // the scroll bar under the exploded block
  document.querySelectorAll('.ezx').forEach((sec) => {
    const bar = sec.querySelector('.ezx-bar i'); if (!bar) return;
    const set = () => { const r = sec.getBoundingClientRect(); bar.style.width = `${Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * 100}%`; };
    addEventListener('scroll', set, { passive: true }); set();
  });
})();
