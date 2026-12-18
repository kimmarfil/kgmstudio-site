// KG Marfil case study: the contact sheet is marked once it's in view (the pencil ring is placed over the picked
// frame), and the client gallery hearts its favourites one by one before Download all fills.
(() => {
  const io = (el, fn) => new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { o.disconnect(); fn(); } }), { threshold: .45 }).observe(el);
  document.querySelectorAll('.kg-sheet').forEach((sh) => {
    const pick = sh.querySelector('.pick'), mark = sh.querySelector('.mark'), loupe = sh.querySelector('.loupe');
    const place = () => {
      const a = sh.getBoundingClientRect(), b = pick.getBoundingClientRect(), p = 7;
      Object.assign(mark.style, { left: b.left - a.left - p + 'px', top: b.top - a.top - p + 'px', width: b.width + 2 * p + 'px', height: b.height + 2 * p + 'px' });
      const s = loupe.offsetWidth;
      Object.assign(loupe.style, { left: b.left - a.left + b.width * .62 - s / 2 + 'px', top: b.top - a.top + b.height * .45 - s / 2 + 'px' });
    };
    place(); addEventListener('resize', place);
    if (pick.querySelector('img').complete) place(); else pick.querySelector('img').addEventListener('load', place);
    io(sh, () => { place(); sh.classList.add('go'); });
  });
  document.querySelectorAll('.kg-priv').forEach((g) => {
    const hs = [...g.querySelectorAll('.h')], order = [1, 3, 0];
    io(g, () => {
      order.forEach((i, n) => setTimeout(() => hs[i] && hs[i].classList.add('on'), 600 + n * 650));
      setTimeout(() => g.classList.add('done'), 600 + order.length * 650 + 300);
    });
  });
})();
