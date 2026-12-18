// NUCAP case study: the redirect map slides in when it's seen; the section library lights its names one by one, in a loop.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { threshold: .35 }) : null;
  document.querySelectorAll('.nu-redir').forEach(function (l) {
    l.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--d', (i * .08) + 's'); });
    if (io && !reduce) io.observe(l); else l.classList.add('on');
  });
  document.querySelectorAll('.nu-secs').forEach(function (l) {
    var li = l.querySelectorAll('li'); if (!li.length || reduce) return;
    var i = 0, t = null, seen = false;
    function step() { li.forEach(function (x) { x.classList.remove('on'); }); for (var k = 0; k < 3; k++) li[(i + k * 11) % li.length].classList.add('on'); i = (i + 1) % li.length; }
    new IntersectionObserver(function (es) {
      seen = es[0].isIntersecting;
      if (seen && !t) { step(); t = setInterval(step, 900); } else if (!seen && t) { clearInterval(t); t = null; }
    }).observe(l);
  });
})();
