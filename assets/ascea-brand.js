// Ascea's live brand blocks (see ascea-brand.css): typing a story with its suggested skills, and the palette cycling.
// Both run only while on screen; with reduced motion they show one finished state and stay still.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const onScreen = (el, start) => {
    let running = false;
    new IntersectionObserver(([e]) => { el.dataset.vis = e.isIntersecting ? '1' : ''; if (e.isIntersecting && !running) { running = true; start(); } }).observe(el);
  };

  // a story typed letter by letter, then the skills and hours pop in
  const STORIES = [
    ['Coached the junior robotics team after school', ['Leadership', 'Teamwork', 'STEM', '2 hours']],
    ['Ran the school food drive with my friends', ['Community', 'Organizing', 'Teamwork', '3 hours']],
    ['Played piano at the seniors’ home on Sunday', ['Music', 'Volunteering', 'Kindness', '1 hour']],
  ];
  document.querySelectorAll('.ab-type').forEach((box) => {
    const t = box.querySelector('.t'), chips = [...box.querySelectorAll('.ab-chips b')];
    const show = ([text, tags]) => { t.textContent = text; tags.forEach((x, i) => { chips[i].textContent = x; }); };
    if (still) { show(STORIES[0]); box.classList.add('on'); return; }
    onScreen(box, async () => {
      for (let n = 0; ; n = (n + 1) % STORIES.length) {
        while (!box.dataset.vis) await wait(400);
        const [text, tags] = STORIES[n];
        box.classList.remove('on'); t.textContent = '';
        await wait(500);
        tags.forEach((x, i) => { chips[i].textContent = x; chips[i].style.transitionDelay = `${0.1 + i * 0.12}s`; });
        for (const ch of text) { t.textContent += ch; await wait(ch === ' ' ? 70 : 42 + Math.random() * 40); }
        await wait(650);
        box.classList.add('on');
        await wait(3200);
      }
    });
  });

  // the palette, as in Metalab's Suno palette: the top swatch stays, and under it a strip of Ascea's colours
  // (from its design tokens) slides up one set of three at a time while the picture beside it changes to that set
  const TOP = ['Cloud', '#F2FBF8'];
  const SETS = [
    [['Mint', '#2FD6A3'], ['Teal', '#16A394'], ['Pine', '#06433F']],
    [['Violet', '#7B5CFF'], ['Coral', '#FF6B6B'], ['Sun', '#FFC93C']],
    [['Sky', '#5ED8F0'], ['Glow', '#8CF5D6'], ['Ink', '#0B1A20']],
  ];
  const dark = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 150; };
  const sw = ([name, hex]) => `<li style="background:${hex};color:${dark(hex) ? '#F4F7F5' : '#0B1A20'}">${name}<span>${hex}</span></li>`;
  document.querySelectorAll('.ab-colour').forEach((box) => {
    const ul = box.querySelector('ul');
    const wrap = document.createElement('div'); wrap.className = 'sw';
    // the first set again at the end, so the strip can roll on to it and jump back unseen
    wrap.innerHTML = `<ul class="fix">${sw(TOP)}</ul><div class="win"><ul class="strip">${[...SETS, SETS[0]].flat().map(sw).join('')}</ul></div>`;
    ul.replaceWith(wrap);
    const strip = wrap.querySelector('.strip');
    const field = (set) => set.forEach(([, hex], i) => box.style.setProperty(`--c${i + 1}`, hex));
    field(SETS[0]);
    if (still) return;
    let n = 0;
    onScreen(box, async () => {
      for (;;) {
        await wait(2400); while (!box.dataset.vis) await wait(400);
        n += 1; strip.style.setProperty('--n', n); field(SETS[n % SETS.length]);
        if (n === SETS.length) {          // landed on the copy of the first set: jump back to the real one
          await wait(950); strip.classList.add('jump'); n = 0; strip.style.setProperty('--n', 0);
          strip.getBoundingClientRect(); strip.classList.remove('jump');
        }
      }
    });
  });
})();
