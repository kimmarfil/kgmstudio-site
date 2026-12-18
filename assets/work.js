// All work: filters, the scene cards' covers (loaded once a row is near), and the click that grows the
// hovered scene card's cover into the case study, exactly as the home page's scene cards do (v2.js lands it).
(function () {
  var rows = [].slice.call(document.querySelectorAll('.wk-list li')), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = document.querySelectorAll('.wk-list .card');
  var load = function (c) { if (!c.style.backgroundImage) c.style.backgroundImage = 'url("' + c.dataset.img + '")'; };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } }); }, { rootMargin: '400px' });
    [].forEach.call(cards, function (c) { io.observe(c); });
  } else [].forEach.call(cards, load);

  document.querySelectorAll('.wk-filter button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.wk-filter button').forEach(function (x) { x.classList.toggle('on', x === b); });
      var f = b.dataset.f;
      rows.forEach(function (li) { li.classList.toggle('out', f !== 'all' && li.dataset.f.split(' ').indexOf(f) < 0); });
    });
  });

  rows.forEach(function (li) {
    var a = li.querySelector('a'), card = li.querySelector('.card');
    a.addEventListener('mouseenter', function () { load(card); });
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || reduce || !window.kgmGrowPhoto) return;
      if (innerWidth <= 860) return;                      // phones: v2.js's own tap transition
      load(card); li.classList.add('pick');                 // the scene card shows at full size at once, then grows
      var r = card.getBoundingClientRect(); if (!r.width) return;
      e.preventDefault(); e.stopPropagation();
      var img = new URL(card.dataset.img, location.href).href, href = a.href;
      window.kgmGrowPhoto(img, r, getComputedStyle(card).borderRadius, 650);
      try { sessionStorage.setItem('kgm-pt', 'case'); sessionStorage.setItem('kgm-pt-img', img); } catch (err) {}
      if (window.kgmPrerender) window.kgmPrerender(href);
      setTimeout(function () { location.href = href; }, 700);
    }, true);
  });
})();
