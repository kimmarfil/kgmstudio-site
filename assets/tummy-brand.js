// Tummytape case study: the five application steps light up one after another while the tile is on screen, in a loop.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.tt-steps').forEach(function (l) {
    var li = l.querySelectorAll('li'), i = 0, t = null;
    function step() { li.forEach(function (x, k) { x.classList.toggle('on', k === i); }); i = (i + 1) % li.length; }
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !t) { step(); t = setInterval(step, 1400); }
      else if (!es[0].isIntersecting && t) { clearInterval(t); t = null; li.forEach(function (x) { x.classList.remove('on'); }); i = 0; }
    }, { threshold: .4 }).observe(l);
  });
})();
