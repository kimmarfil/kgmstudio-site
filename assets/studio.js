// Studio: the picture chips pop into the title; in the pinned section the step nearest the middle of the
// screen lights up and its picture shows.
(() => {
  const hero = document.querySelector('.st-hero');
  if (hero) requestAnimationFrame(() => setTimeout(() => hero.classList.add('in'), 250));
  // each picture card in the title is a slideshow; the cards change in turn, one every 0.9 s
  const chips = [...document.querySelectorAll('.st-hero .chip')];
  if (chips.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let n = 0;
    setInterval(() => {
      if (document.hidden) return;
      const c = chips[n++ % chips.length], imgs = [...c.querySelectorAll('img')], i = imgs.findIndex((im) => im.classList.contains('on')), nx = imgs[(i + 1) % imgs.length];
      imgs.forEach((im) => im.classList.remove('in', 'out'));
      imgs[i].classList.remove('on'); imgs[i].classList.add('out'); nx.classList.add('on', 'in');
    }, 900);
  }
  const steps = [...document.querySelectorAll('.st-pin .st-steps li')], pics = [...document.querySelectorAll('.st-pin .pics img')];
  if (!steps.length) return;
  let cur = -1;
  const pick = () => {
    const mid = innerHeight / 2;
    let best = 0, bd = Infinity;
    steps.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
    if (best === cur) return;
    cur = best;
    steps.forEach((s, i) => s.classList.toggle('on', i === best));
    pics.forEach((p, i) => p.classList.toggle('on', i === best % pics.length));
  };
  addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
})();

// the habits accordion opens and closes smoothly: the row's height eases open while the words rise and fade in.
// Only one row is open at a time, so the page doesn't grow long: opening a row closes the one that was open.
(() => {
  const rows = [...document.querySelectorAll('.st-habits details')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.22, 1, .36, 1)';
  const isOpen = (d) => d.open && !d.classList.contains('closing');
  const set = (d, open) => {
    const s = d.querySelector('summary'), p = d.querySelector('p');
    if (isOpen(d) === open) return;
    if (reduce) { d.open = open; return; }
    const from = d.offsetHeight;
    if (d._anim) d._anim.cancel();
    p.getAnimations().forEach((a) => a.cancel());
    d.style.overflow = 'hidden'; d.classList.remove('closing');
    let anim;
    if (open) {
      d.open = true;
      anim = d.animate({ height: [from + 'px', d.offsetHeight + 'px'] }, { duration: 560, easing: EASE });
      p.animate({ opacity: [0, 1], transform: ['translateY(10px)', 'none'] }, { duration: 520, delay: 80, easing: EASE, fill: 'backwards' });
    } else {
      d.classList.add('closing');
      anim = d.animate({ height: [from + 'px', s.offsetHeight + 'px'] }, { duration: 460, easing: EASE });
      p.animate({ opacity: [1, 0] }, { duration: 220, easing: 'linear', fill: 'forwards' });
      anim.addEventListener('finish', () => { d.open = false; d.classList.remove('closing'); p.getAnimations().forEach((a) => a.cancel()); });
    }
    d._anim = anim;
    anim.addEventListener('finish', () => { d.style.overflow = ''; d._anim = null; });
  };
  rows.forEach((d) => d.querySelector('summary').addEventListener('click', (e) => {
    e.preventDefault();
    const open = !isOpen(d);
    if (open) rows.forEach((o) => { if (o !== d) set(o, false); });
    set(d, open);
  }));
})();
