// SpiderTech case study: the phone menu slides in and its Find Your Tape pill is tapped; the eight old colour
// addresses are struck through, then fold into the one product page whose swatches fill in one by one.
(() => {
  const io = (el, fn) => new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { o.disconnect(); fn(); } }), { threshold: .45 }).observe(el);
  document.querySelectorAll('.sp-menu').forEach((m) => io(m, () => m.classList.add('go')));
  document.querySelectorAll('.sp-merge').forEach((m) => {
    m.querySelectorAll('li').forEach((li, i) => { li.style.setProperty('--i', i); li.style.transitionDelay = i * 60 + 'ms'; });
    m.querySelectorAll('.sw i').forEach((s, i) => { s.style.transitionDelay = 500 + i * 90 + 'ms'; });
    io(m, () => { m.classList.add('go'); setTimeout(() => m.classList.add('go2'), 1300); });
  });
})();
