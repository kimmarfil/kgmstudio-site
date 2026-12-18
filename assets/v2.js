// kgmstudio v2: header, menu, page transitions and scroll reveals (motion studied from metalab.com).
// Everything stays usable without JS and with reduced motion; this only adds the movement.
(function () {
  var doc = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Toronto clock ---------- */
  var clock = $('vClock');
  function tick() { if (clock) clock.textContent = 'Toronto ' + new Date().toLocaleTimeString('en-CA', { timeZone: 'America/Toronto', hour: 'numeric', minute: '2-digit' }); }
  tick(); setInterval(tick, 15000);

  /* ---------- header: gathers into one floating pill once you scroll ---------- */
  var nav = $('vnav');
  function onScroll() { if (nav) nav.classList.toggle('gathered', scrollY > 40 && !doc.classList.contains('vmenu-open')); }
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  /* ---------- menu ---------- */
  var btn = $('vMenuBtn'), menu = $('vMenu'), vid = menu && menu.querySelector('video');
  // on a case study the page itself closes into the menu's middle card (no copy of its picture: that cross-faded)
  var isCase = document.body.classList.contains('k-case'), caseCard = null;
  // closing, as on metalab.com: first the menu's words and cards fade (0.3 s) while the card stays (on the home page
  // the home words fade back in inside it), then the card opens back to the full screen
  function setMenu(open) {
    if (!menu) return;
    if (!open && doc.classList.contains('vmenu-open') && !reduce && !doc.classList.contains('vm-closing')) {
      doc.classList.add('vm-closing'); doc.classList.remove('vm-home');
      if (typeof clearPeek === 'function') clearPeek();
      setTimeout(function () { doc.classList.remove('vm-closing'); setMenuNow(false); }, 320);
      // the cover that slid in slides down and away while the card opens back up (Metalab: both together)
      var cov = document.querySelector('.vm-cover');
      if (cov) setTimeout(function () {
        cov.getAnimations().forEach(function (a) { a.cancel(); });
        cov.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100vh)' }], { duration: 600, easing: EASE, fill: 'forwards' }).finished.then(function () { cov.remove(); });
      }, 320);
      return;
    }
    if (doc.classList.contains('vm-closing')) return;
    setMenuNow(open);
  }
  // the menu's card in pixels: in the middle on wide screens, at the top under the header on phones (--mcard in v2.css)
  function cardBox() {
    if (innerWidth > 860) { var cw = Math.min(innerWidth * .125, innerHeight * .3); return { left: innerWidth / 2 - cw, right: innerWidth / 2 + cw, top: innerHeight * .09, bottom: innerHeight * .96 }; }
    var pad = menu ? parseFloat(getComputedStyle(menu).paddingLeft) || 16 : 16;
    return { left: pad, right: innerWidth - pad, top: 84, bottom: 84 + (innerWidth - 2 * pad) * .625 };
  }
  window.kgmCardBox = cardBox;
  function setMenuNow(open) {
    // on a case page the page slides up inside the menu's card until its cover photo is centred in it (Metalab)
    if (isCase && open) {
      var mn = document.querySelector('main'), hero = document.querySelector('.cs-hero, .v2-cover');
      if (mn && hero) {
        var r = hero.getBoundingClientRect(), cb = cardBox(), mid = (cb.top + cb.bottom) / 2, dy = mid - (r.top + r.height / 2);
        // Metalab: only at the top does the page itself slide its cover into the card; once you've scrolled, the cover slides in over where you are
        var far = scrollY > innerHeight * 0.25 || Math.abs(dy) > innerHeight * 1.2;
        mn.style.setProperty('--menu-dy', (far ? 0 : Math.round(dy)) + 'px');
        // opened far down the page (Metalab): as the card closes around this section, the case's cover slides up into it
        var cs = hero.querySelector('video'), csrc = (cs && cs.getAttribute('poster')) || ((hero.querySelector('img') || {}).currentSrc);
        if (far && csrc && !reduce && !document.querySelector('.vm-cover')) {
          var cov = document.createElement('div'); cov.className = 'vm-cover'; cov.style.backgroundImage = 'url("' + csrc + '")';
          // a cover whose subject sits off centre (data-menu-shift, % of the photo's width) is moved so the card frames it
          var sh = parseFloat(hero.getAttribute('data-menu-shift')); if (sh) cov.style.backgroundPosition = 'calc(50% + ' + Math.round(sh / 100 * innerHeight * 16 / 9) + 'px) 50%';
          document.body.appendChild(cov);
          cov.animate([{ transform: 'translateY(100vh)' }, { transform: 'translateY(0)' }], { duration: 600, delay: 120, easing: EASE, fill: 'both' });
        }
      }
    }
    // Capabilities, Studio, Get in touch: like a case page, the page closes into the card, and its own picture
    // (our mark as a material, the same one its menu link shows) slides up into the card from below (Metalab)
    if (open && document.body.classList.contains('k-pic') && !reduce && !document.querySelector('.vm-cover')) {
      var pc = document.createElement('div'); pc.className = 'vm-cover pic'; pc.style.backgroundImage = 'url("' + document.body.dataset.menuPic + '")';
      document.body.appendChild(pc);
      pc.animate([{ transform: 'translateY(100vh)' }, { transform: 'translateY(0)' }], { duration: 600, delay: 120, easing: EASE, fill: 'both' });
    }
    var cv = caseCard && caseCard.querySelector('video');
    if (cv) { if (open && !reduce) cv.play().catch(function () {}); else setTimeout(function () { cv.pause(); }, 600); }
    // load the case covers while the menu opens, so a click grows a photo that is already drawn (no dark frame)
    if (open) { var C0 = window.kgmImgs = window.kgmImgs || {}, h0 = new URL('assets/v2/hero/mark-loop-poster.jpg', ROOT).href; if (!C0[h0]) { C0[h0] = new Image(); C0[h0].src = h0; } }
    if (open) Object.keys(COVERS).forEach(function (k) { var u = new URL(COVERS[k], ROOT).href, C = window.kgmImgs = window.kgmImgs || {}; if (!C[u]) { C[u] = new Image(); C[u].src = u; } });
    doc.classList.toggle('vmenu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open)); menu.inert = !open;
    if (open && vid) {
      if (!vid.dataset.ready) { vid.querySelectorAll('source').forEach(function (s) { s.src = s.dataset.src; }); vid.load(); vid.dataset.ready = '1'; }
      if (!reduce) vid.play().catch(function () {});
      setTimeout(function () { var a = menu.querySelector('.vm-links a'); if (a) a.focus({ preventScroll: true }); }, 500);
    } else if (vid) setTimeout(function () { vid.pause(); }, 900);
    onScroll();
  }
  if (btn) btn.addEventListener('click', function () { setMenu(!doc.classList.contains('vmenu-open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('vmenu-open')) { setMenu(false); btn.focus(); } });

  /* ---------- page transitions: a cream frame closes in, the page shrinks behind it, then the next page opens ---------- */
  // Metalab's site is one app, so the next page is already drawn when its animation starts. Ours are separate pages:
  // while the exit animation runs, Chrome prerenders the next page (speculation rules), so it opens loaded and painted
  // instead of blank. Browsers without prerendering just fetch it early.
  var prerender = window.kgmPrerender = function (href) {
    try {
      if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
        var sr = document.createElement('script'); sr.type = 'speculationrules';
        sr.textContent = JSON.stringify({ prerender: [{ source: 'list', urls: [href], eagerness: 'immediate' }] });
        document.head.appendChild(sr);
      } else { var l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; document.head.appendChild(l); }
    } catch (err) {}
  };
  // a prerendered page waits, in its first frame, until it is actually shown
  var whenShown = function (fn) { if (document.prerendering) document.addEventListener('prerenderingchange', fn, { once: true }); else fn(); };
  // and starts its opening only once the page has finished loading (at most 0.9 s, like Metalab's hold): an animation
  // started while the browser is still building the page freezes and then jumps (measured: a 0.3 s freeze)
  var whenReady = function (fn) {
    var done = false, go = function () { if (done) return; done = true; requestAnimationFrame(function () { requestAnimationFrame(fn); }); };
    whenShown(function () {
      var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      var loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(function (r) { addEventListener('load', r, { once: true }); });
      Promise.all([fonts, loaded]).then(go); setTimeout(go, 900);
    });
  };
  // Every move is Metalab's idea, measured frame by frame on metalab.com: the page never scales; the window you see it
  // through changes shape. Leaving, the window closes to a thin strip (0.42 s); the next page opens out of the strip,
  // already drawn (0.52 s). From the menu, the next page opens out of the menu's card (0.55 s). Opening a case study,
  // its cover photo fills the screen and then slides down into place under the title (case arrival, below).
  var STRIP = '10vh calc(50vw - 4px)', cb0 = cardBox(), CARD = Math.round(cb0.top) + 'px ' + Math.round(innerWidth - cb0.right) + 'px ' + Math.round(innerHeight - cb0.bottom) + 'px ' + Math.round(cb0.left) + 'px';
  var EASE = 'cubic-bezier(.6,0,.3,1)';
  var homeA = document.querySelector('.vword'), ROOT = homeA ? new URL('.', homeA.href).href : location.origin + '/';
  // case studies whose page opens on a cover photo (the same file, so it's cached); the others open out of the strip
  var COVERS = window.kgmCovers = { 'work/ascea.html': 'assets/v2/video/hero-ascea.jpg?v=3', 'work/ezblocks.html': 'assets/v2/video/hero-ez.jpg', 'work/cootastrophe.html': 'assets/v2/video/hero-coot.jpg', 'work/nucap.html': 'assets/v2/video/hero-nucap.jpg', 'work/nrs-brakes.html': 'assets/v2/video/hero-nrs.jpg?v=1', 'work/modulus.html': 'assets/v2/video/hero-modulus.jpg?v=1', 'work/tummy-tape.html': 'assets/v2/video/hero-tummy.jpg?v=2', 'work/kg-marfil-photography.html': 'assets/v2/video/hero-kgm.jpg?v=1', 'work/spidertech.html': 'assets/v2/video/hero-spider.jpg?v=2' };
  // covers whose subject sits off centre: how far (% of the photo's width) to slide them so the menu card frames it (as data-menu-shift on the page)
  var SHIFT = {}; SHIFT[new URL(COVERS['work/cootastrophe.html'], ROOT).href] = 11.5;
  var shiftPx = function (img, h) { var sh = SHIFT[img]; return sh ? Math.round(sh / 100 * h * 16 / 9) : 0; };   // the photo drawn h px tall
  var coverFor = function (url) { var k = url.href.split('#')[0].replace(ROOT, ''); return COVERS[k] ? new URL(COVERS[k], ROOT).href : null; };
  var setPt = function (k, img) { try { sessionStorage.setItem('kgm-pt', k); if (img) sessionStorage.setItem('kgm-pt-img', img); } catch (err) {} };
  var vpt = document.querySelector('.vpt');
  function stripOut(href) {
    setPt('strip'); prerender(href);
    vpt.style.transition = 'none';
    vpt.animate([{ inset: '0px', borderRadius: '0px' }, { inset: STRIP, borderRadius: '2px' }], { duration: 420, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'forwards' });
    setTimeout(function () { location.href = href; }, 440);
  }
  // from the open menu: the words fade, then the next page appears in the card and opens to the full screen
  function menuOut(href) {
    setPt('menu'); prerender(href);
    doc.classList.add('pt-out');
    setTimeout(function () { location.href = href; }, 260);
  }
  // from the open menu to a case study with a cover: the card shows its cover photo, then grows to the full screen
  function menuToCase(href, img) {
    setPt('case', img); prerender(href);
    doc.classList.add('pt-out');
    var cw = Math.min(innerWidth * .125, innerHeight * .3), r = { left: innerWidth / 2 - cw, right: innerWidth / 2 + cw, top: innerHeight * .09, bottom: innerHeight * .96 };
    var z = growPhoto(img, r, '14px', 450, 200); z.style.zIndex = 75;   // above the open menu
    setTimeout(function () { location.href = href; }, 680);
  }
  // from the open menu to Capabilities, Studio, Get in touch or All work (Metalab): the card's picture grows to the
  // full screen, the page loads under it, then the picture slides down off the screen to show the page
  function menuToPage(href, img) {
    setPt('slide', img); prerender(href);
    doc.classList.add('pt-out');
    var cw = Math.min(innerWidth * .125, innerHeight * .3), r = { left: innerWidth / 2 - cw, right: innerWidth / 2 + cw, top: innerHeight * .09, bottom: innerHeight * .96 };
    var z = growPhoto(img, r, '14px', 450, 200); z.style.zIndex = 75;   // exactly as menuToCase
    setTimeout(function () { location.href = href; }, 680);
  }
  // one photo from a box to the full screen: only the window grows, the photo eases from the box's framing (cover) to the screen's
  var growPhoto = window.kgmGrowPhoto = function (img, r, radius, dur, delay) {
    var z = document.createElement('div'); z.className = 'vzoom';
    z.style.cssText = 'left:0;top:0;width:' + innerWidth + 'px;height:' + innerHeight + 'px';   // the full screen; the clip makes the window
    var pic = document.createElement('i'); pic.style.backgroundImage = 'url("' + img + '")'; z.appendChild(pic);
    document.body.appendChild(z);
    var C = window.kgmImgs = window.kgmImgs || {}, n = C[img] || (C[img] = new Image()); if (!n.src) n.src = img;   // the home page preloads it here
    var W = n.naturalWidth, H = n.naturalHeight, w = r.right - r.left, h = r.bottom - r.top;
    var s = W ? Math.max(w / W, h / H) / Math.max(innerWidth / W, innerHeight / H) : Math.max(w / innerWidth, h / innerHeight);
    var o = { duration: dur, delay: delay || 0, easing: EASE, fill: 'both' };
    z.animate([{ clipPath: 'inset(' + r.top + 'px ' + (innerWidth - r.right) + 'px ' + (innerHeight - r.bottom) + 'px ' + r.left + 'px round ' + radius + ')' }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], o);
    var dx = shiftPx(img, (W ? Math.max(innerWidth / W, innerHeight / H) * H : innerHeight) * s);   // keeps an off-centre subject in the box as it grows
    pic.animate([{ transform: 'translate(' + ((r.left + r.right) / 2 - innerWidth / 2 + dx) + 'px,' + ((r.top + r.bottom) / 2 - innerHeight / 2) + 'px) scale(' + s + ')' }, { transform: 'none' }], o);
    return z;
  };
  // ---- menu hovers (Metalab): the middle card shows what you're pointing at, and keeps the last one.
  // Logo: the home page's opening frame. A case study: its cover (or its scene from the home page).
  // Clicking then grows that same picture to the full screen, so the page opens out of the hover.
  var SCENE = { 'work/cootastrophe.html': 'coot', 'work/nucap.html': 'nucap', 'work/nrs-brakes.html': 'nrs', 'work/modulus.html': 'modulus',
                'work/spidertech.html': 'spider', 'work/tummy-tape.html': 'tummy', 'work/kg-marfil-photography.html': 'kgm' };
  // the big links: our mark as a material (Metalab's menu); the All work pill: a wall of our clients' logos
  var PAGEPIC = { 'work/index.html': 'work', 'services.html': 'capabilities', 'studio.html': 'studio', 'contact.html': 'contact' };
  var peekFor = function (a) {
    if (a.classList.contains('vword')) return null;   // the logo shows the live home video (.vm-media), see below
    var k = new URL(a.href, location.href).href.split('#')[0].replace(ROOT, '');
    if (PAGEPIC[k]) return new URL('assets/v2/menu/' + PAGEPIC[k] + '-wide.jpg', ROOT).href;
    return COVERS[k] ? new URL(COVERS[k], ROOT).href : SCENE[k] ? new URL('assets/v2/thumbs/' + SCENE[k] + '-panel.jpg', ROOT).href : null;
  };
  var peek = null, peekOn = null;
  var canPeek = function () { return menu && !reduce && innerWidth > 860 && matchMedia('(hover: hover)').matches; };
  var showPeek = function (img) {
    if (!peek) { peek = document.createElement('div'); peek.className = 'vm-peek'; peek.setAttribute('aria-hidden', 'true'); menu.insertBefore(peek, menu.querySelector('.vm-left')); }
    var layer = peek.querySelector('i[data-img="' + img + '"]');
    if (!layer) { layer = document.createElement('i'); layer.dataset.img = img; layer.style.backgroundImage = 'url("' + img + '")'; var px = shiftPx(img, peek.getBoundingClientRect().height); if (px) layer.style.backgroundPosition = 'calc(50% + ' + px + 'px) 50%'; peek.appendChild(layer); layer.offsetWidth; }
    if (peekOn && peekOn !== layer) peekOn.classList.remove('on');
    peek.appendChild(layer);                 // the newest on top, fading in over the last one
    requestAnimationFrame(function () { layer.classList.add('on'); }); peekOn = layer;
  };
  var clearPeek = function () { if (peekOn) peekOn.classList.remove('on'); peekOn = null; };
  document.addEventListener('mouseover', function (e) {
    if (!doc.classList.contains('vmenu-open') || !canPeek() || doc.classList.contains('pt-out')) return;
    var a = e.target.closest && e.target.closest('a.vword, .vm-links a, .vm-pills a, .vm-card');
    if (!a) return;
    // on the home page its own scene is already playing in the card: the logo just clears any case picture over it
    if (a.classList.contains('vword')) { clearPeek(); doc.classList.add('vm-home'); var mm = menu.querySelector('.vm-media'); if (mm) mm.classList.remove('own', 'own-all'); return; }
    var img = peekFor(a); if (img) showPeek(img);
  });
  if (btn) btn.addEventListener('click', function () { if (!doc.classList.contains('vmenu-open')) setTimeout(function () { clearPeek(); doc.classList.remove('vm-home'); }, 650); });
  // load every hover picture once the menu first opens, so the first hover on each item shows at once
  var preloaded = false;
  if (btn) btn.addEventListener('click', function () {
    if (preloaded || !canPeek()) return; preloaded = true;
    menu.querySelectorAll('.vm-links a, .vm-pills a, .vm-card').forEach(function (a) { var img = peekFor(a); if (img) { var im = new Image(); im.src = img; } });
  });
  // from the menu to the home page: the card is the home video itself (.vm-media, the full-screen video seen through the
  // card), so it simply opens to the full screen while it keeps playing. When the page switches, the exact frame on screen
  // is handed over: the home page shows that frame first and its own video carries on from that moment.
  function menuToHome(href) {
    setPt('grown');                                   // no prerender here: the new page must read the frame we hand it
    clearPeek(); doc.classList.add('vm-home', 'pt-out', 'vm-grow');
    setTimeout(function () {
      var v = menu.querySelector('.vm-media video');
      try {
        if (v && v.readyState >= 2) {
          v.pause();                                    // frozen on the frame we hand over, until the new page paints it
          var c = document.createElement('canvas'), sc = Math.min(1, 1600 / v.videoWidth);
          c.width = Math.round(v.videoWidth * sc); c.height = Math.round(v.videoHeight * sc);
          c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
          sessionStorage.setItem('kgm-pt-img', c.toDataURL('image/jpeg', .86));
          sessionStorage.setItem('kgm-vt', String(v.currentTime));
        }
      } catch (err) {}
      location.href = href;
    }, 470);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.protocol.indexOf('http') !== 0) return;
    if (url.pathname === location.pathname && url.hash) return;          // same-page anchors scroll as usual
    e.preventDefault();
    if (doc.classList.contains('vmenu-open')) {
      var wide = window.innerWidth > 860, img = coverFor(url), pk = peekFor(a);
      if (a.classList.contains('vword') && document.body.classList.contains('k-home')) setMenu(false);   // already home: the card just grows back (any screen)
      else if (wide && a.classList.contains('vword')) menuToHome(url.href);
      else if (wide && img) menuToCase(url.href, img);
      else if (wide && pk && PAGEPIC[url.href.split('#')[0].replace(ROOT, '')]) menuToPage(url.href, pk);
      else menuOut(url.href);
      return;
    }
    stripOut(url.href);
  });
  // arriving after a picture grew to the full screen: the page is there at once; its words fade in over 0.6 s
  if (doc.classList.contains('pt-grown')) whenReady(function () {
    try { sessionStorage.removeItem('kgm-pt'); } catch (err) {}
    var vt = null; try { vt = sessionStorage.getItem('kgm-vt'); sessionStorage.removeItem('kgm-vt'); sessionStorage.removeItem('kgm-pt-img'); } catch (err) {}
    var hv = document.querySelector('#hero video');
    if (hv && vt !== null && !reduce) {
      // the handed-over frame covers the screen while the home video jumps to that same moment; then it plays on
      var reveal = function () { if (reveal.done) return; reveal.done = true; hv.play().catch(function () {}); requestAnimationFrame(function () { requestAnimationFrame(show); }); };
      hv.pause();
      var seek = function () { hv.addEventListener('seeked', reveal, { once: true }); try { hv.currentTime = parseFloat(vt); } catch (err) { reveal(); } };
      if (hv.readyState >= 1) seek(); else hv.addEventListener('loadedmetadata', seek, { once: true });
      setTimeout(reveal, 1500);
      return;
    }
    show();
  });
  // arriving after the slide: the picture covers the screen (set in the head), then slides down and away
  if (doc.classList.contains('pt-slide')) whenReady(function () {
    try { sessionStorage.removeItem('kgm-pt-img'); } catch (err) {}
    doc.classList.add('pt-slide-go'); setTimeout(function () { doc.classList.remove('pt-slide', 'pt-slide-go'); }, 700);   // as a case arrival: held until the page is ready, then 0.65 s
  });
  function show() {
    doc.dataset.arrived = 'grown'; doc.classList.add('pt-reveal');
    requestAnimationFrame(function () { doc.classList.remove('pt-grown'); setTimeout(function () { doc.classList.remove('pt-reveal'); }, 700); });
  }
  // arriving: the first frame (set in the head) already shows the window as the last page left it; open it to the full screen
  ['strip', 'menu'].forEach(function (k) {
    if (!doc.classList.contains('pt-' + k)) return;
    whenReady(function () {
      try { sessionStorage.removeItem('kgm-pt'); } catch (err) {}   // a prerendered page's storage was a copy: clear it for real
      var from = k === 'strip' ? { inset: STRIP, borderRadius: '2px' } : { inset: CARD, borderRadius: '14px' };
      var a1 = vpt.animate([from, { inset: '0px', borderRadius: '0px' }], { duration: k === 'strip' ? 520 : 550, easing: k === 'strip' ? 'cubic-bezier(.62,0,.3,1)' : EASE, fill: 'forwards' });
      doc.dataset.arrived = k; doc.classList.remove('pt-' + k);
      a1.finished.then(function () { a1.cancel(); });
    });
  });
  // arriving on a case study from its scene on the home page: the full-screen photo slides down into the cover (Metalab)
  if (doc.classList.contains('pt-case')) whenShown(function () {
    try { sessionStorage.removeItem('kgm-pt'); } catch (err) {}   // a prerendered page's storage was a copy: clear it for real
    var hero = document.querySelector('.cs-hero, .v2-cover'), done = function () { doc.classList.remove('pt-case', 'pt-go'); };
    var src = getComputedStyle(doc).getPropertyValue('--pt-img');
    if (!hero || reduce || !src || src === 'none') { doc.classList.add('pt-go'); setTimeout(done, 900); return; }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    var hvid = hero.querySelector('video');
    if (hvid) { hvid.pause(); try { hvid.currentTime = 0; } catch (err) {} }   // hold on the poster frame until it lands
    var z = document.createElement('div'); z.className = 'vzoom';
    z.style.cssText = 'left:0;top:0;width:' + innerWidth + 'px;height:' + innerHeight + 'px';
    var pic = document.createElement('i'); pic.style.backgroundImage = src; z.appendChild(pic);
    document.body.appendChild(z); doc.classList.add('pt-go');          // the placeholder frame hands over to the real one
    whenReady(function () {   // the photo holds full-screen until the page has loaded, then slides
    var D = 650, t0 = 0, iu = src.replace(/^url\(["']?|["']?\)$/g, '');
    var C = window.kgmImgs = window.kgmImgs || {}, img = C[iu] || (C[iu] = new Image()); if (!img.src) img.src = iu;
    // Metalab's ease (cubic-bezier .6,0,.3,1), solved for x so it can be sampled each frame
    var bez = function (x) { var a = 0, b = 1, t = x; for (var n = 0; n < 24; n++) { t = (a + b) / 2; var bx = 3 * (1 - t) * (1 - t) * t * .6 + 3 * (1 - t) * t * t * .3 + t * t * t; if (bx < x) a = t; else b = t; } return 3 * (1 - t) * t * t + t * t * t; };
    // every frame the window closes toward the cover's place as it is now (fonts or layout can still move it),
    // and the photo moves and scales so it ends exactly as the cover frames it: full width, no shrink
    var landed = new Promise(function (resolve) {
      var step = function (now) {
        if (!t0) t0 = now;
        var p = Math.min(1, (now - t0) / D), e = bez(p), r = hero.getBoundingClientRect();
        var W = img.naturalWidth || r.width, H = img.naturalHeight || r.height;
        var K = Math.max(innerWidth / W, innerHeight / H), k = Math.max(r.width / W, r.height / H);
        // the photo's box is the whole picture (not the window), so scaling it down to the cover keeps it full width
        if (img.naturalWidth && !pic.dataset.sized) { pic.dataset.sized = '1'; pic.style.cssText += ';inset:auto;background-size:100% 100%;left:' + (innerWidth - W * K) / 2 + 'px;top:' + (innerHeight - H * K) / 2 + 'px;width:' + W * K + 'px;height:' + H * K + 'px'; }
        var top = r.top * e, right = (innerWidth - r.right) * e, bottom = Math.max(0, innerHeight - r.bottom) * e, left = r.left * e;
        z.style.clipPath = 'inset(' + top + 'px ' + right + 'px ' + bottom + 'px ' + left + 'px)';
        pic.style.transform = 'translate(' + ((r.left + r.width / 2 - innerWidth / 2) * e) + 'px,' + ((r.top + r.height / 2 - innerHeight / 2) * e) + 'px) scale(' + (1 + (k / K - 1) * e) + ')';
        if (p < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    landed.then(function () {
        // the same photo as the cover: hand over with no fade. An older page whose cover is another picture: a short fade.
        var own = hvid ? hvid.getAttribute('poster') : (hero.querySelector('img') || {}).getAttribute && hero.querySelector('img').getAttribute('src');
        var same = own && new URL(own, location.href).href === img.src;
        if (same) z.remove(); else { z.style.transition = 'opacity .35s linear'; z.style.opacity = '0'; setTimeout(function () { z.remove(); }, 380); }
        if (hvid) hvid.play().catch(function () {}); setTimeout(done, 900);
      });
    });
  });
  // coming back with the browser's back button: never leave the frame closed
  addEventListener('pageshow', function (e) { if (e.persisted) { doc.classList.remove('pt-out', 'pt-strip', 'pt-menu', 'pt-grown', 'pt-reveal', 'vmenu-open', 'pt-case', 'pt-go', 'vm-home', 'vm-grow'); var mv = menu && menu.querySelector('.vm-media video'); if (mv && mv.paused && mv.dataset.ready) mv.play().catch(function () {}); document.querySelectorAll('.vzoom, .vm-cover').forEach(function (z) { z.remove(); }); document.querySelectorAll('main, .vfoot, .vpt, .vnav, .home-stage').forEach(function (el) { el.getAnimations().forEach(function (a) { a.cancel(); }); }); } });

  /* ---------- scroll reveals ---------- */
  // text rises the last 40px while it fades in; pictures open with a wipe and settle from a slight zoom
  if (!reduce && 'IntersectionObserver' in window) {
    doc.classList.add('vjs');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    var sel = '.k-case main h2, .k-case main .lead, .eyebrow, .chapter .stack > p, .ticks, .facts, .results, .result, .chips, '
      + '.v2-cover, .visual, .hero-shot, .work .shot, .tile, .step, .next, .display, .h2, .cs-tile, .cs-hero, .cs-intro p, .cs-chapter h2, .cs .cap, .cs-impact .row, .cs-title';
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('.vmenu, .vfoot, .home-stage') || el.matches('.cs-film')) return;   // the film opens with the scroll instead
      el.classList.add(el.matches('.v2-cover, .visual, .hero-shot, .work .shot, .cs-tile, .cs-hero') ? 'vw' : 'vr');
      if (el.getBoundingClientRect().top < innerHeight * .92) el.classList.add('in', 'first');   // already on screen: show at once
      io.observe(el);
    });
    // the case-study cover drifts slower than the page (gentle parallax)
    var cover = document.querySelector('.v2-cover img');
    if (cover) addEventListener('scroll', function () { var r = cover.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) cover.style.transform = 'translateY(' + (r.top * -0.12).toFixed(1) + 'px) scale(1.08)'; }, { passive: true });
  }

  // case-study videos (data-auto): load and play only while on screen, so a long page stays light;
  // with reduced motion they show their poster and play only when tapped
  var vids = document.querySelectorAll('video[data-auto]');
  if (vids.length && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (v.preload === 'none') { v.preload = 'auto'; v.load(); } if (!reduce) { var p = v.play(); if (p) p.catch(function () {}); } }
        else v.pause();
      });
    }, { rootMargin: '200px 0px' });
    // a zoom demo's tile takes the exact colour the video shows at its edge (video compression shifts flat
    // colours by a few points), so the video sits in its tile with no visible box
    var edge = function () {
      var v = this, t = v.parentElement; if (!t || !v.videoWidth) return;
      try {
        var c = document.createElement('canvas'); c.width = c.height = 8;
        var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(v, 0, 0, 8, 8, 0, 0, 8, 8);
        var d = x.getImageData(2, 2, 1, 1).data; t.style.backgroundColor = 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')';
      } catch (err) {}
    };
    vids.forEach(function (v) {
      vio.observe(v);
      if (v.classList.contains('zdemo')) v.addEventListener('playing', edge, { once: true });
      if (reduce) v.addEventListener('click', function () { v.paused ? v.play() : v.pause(); });
    });
  }

  // count-up numbers (the live site's data-count markup)
  if (!reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, target = parseFloat(el.getAttribute('data-count').replace(/,/g, '')), suffix = el.getAttribute('data-suffix') || '', t0 = performance.now();
        (function step(now) { var t = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))).toLocaleString('en-CA') + suffix; if (t < 1) requestAnimationFrame(step); })(t0);
      });
    }, { threshold: .6 });
    document.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });
  }

  /* ---------- the live site's contact form, screenshot zoom and copy-email button (unchanged) ---------- */
  // Contact form: sent through FormSubmit to hello@kgmstudio.ca, without leaving the page
  var form = document.getElementById('inquiry');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = document.getElementById('inqStatus'), btn = form.querySelector('button[type=submit]'), bad = null;
    ['name', 'email', 'message'].forEach(function (n) {
      var el = form.elements[n], ok = el.value.trim() && (n !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el;
    });
    if (bad) { st.className = 'status err'; st.textContent = 'Please add your name, a valid email and a message.'; bad.focus(); return; }
    if (form.elements._honey.value) return; // bots fill the hidden field
    var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
    data._replyto = data.email;
    btn.disabled = true; st.className = 'status'; st.textContent = 'Sending…';
    fetch('https://formsubmit.co/ajax/hello@kgmstudio.ca', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw j; }); })
      .then(function () { form.reset(); st.className = 'status ok'; st.textContent = 'Thanks, your message is on its way. We’ll reply by email soon.'; })
      .catch(function () { st.className = 'status err'; st.textContent = 'That didn’t send. Please email us at hello@kgmstudio.ca instead.'; })
      .then(function () { btn.disabled = false; });
  });

  // Tap a screenshot to see it large (on phones it can be scrolled sideways)
  var shots = document.querySelectorAll('.chapter .visual.real img, .hero-shot .browser img');
  if (shots.length) {
    var zb = document.createElement('div'); zb.className = 'zoom'; zb.hidden = true;
    zb.setAttribute('role', 'dialog'); zb.setAttribute('aria-modal', 'true'); zb.setAttribute('aria-label', 'Screenshot');
    zb.innerHTML = '<button class="close" type="button" aria-label="Close">×</button><img alt=""><p class="hint">Swipe sideways to see the whole screen</p>';
    document.body.appendChild(zb);
    var zi = zb.querySelector('img'), lastFocus = null;
    function closeZoom() { zb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    shots.forEach(function (im) {
      im.setAttribute('tabindex', '0'); im.setAttribute('role', 'button');
      function open() { lastFocus = im; zi.src = im.currentSrc || im.src; zi.alt = im.alt; zb.hidden = false; document.body.style.overflow = 'hidden'; zb.scrollTop = 0; requestAnimationFrame(function () { zb.scrollLeft = (zb.scrollWidth - zb.clientWidth) / 2; }); if (!zi.complete) zi.onload = function () { zb.scrollLeft = (zb.scrollWidth - zb.clientWidth) / 2; }; zb.querySelector('.close').focus(); }
      im.addEventListener('click', open);
      im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    zb.addEventListener('click', function (e) { if (e.target === zb || e.target.classList.contains('close') || e.target === zi && innerWidth > 860) closeZoom(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !zb.hidden) closeZoom(); });
  }

  // Copy email
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy'), out = document.getElementById(b.getAttribute('data-out'));
      function fallback() {
        var el = document.getElementById(b.getAttribute('data-select'));
        if (el) { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
        if (out) out.textContent = 'Selected. Press Ctrl+C (or ⌘C) to copy.';
      }
      try { navigator.clipboard.writeText(text).then(function () { if (out) out.textContent = 'Copied to clipboard.'; }, fallback); }
      catch (e) { fallback(); }
    });
  });
})();

/* The case cover's video is sized to the screen's height (16:9); --hs scales it up to fill the full width. With
   the menu open it drops back to 1, so on a screen wider than 16:9 the card frames the photo as on any other
   screen. Set without a transition (on load and resize), so only the menu animates it. */
// Capabilities, Studio and Get in touch: the menu's card shows that page's own picture (our mark as a material),
// not the home page's loop, on every screen size; hovering the logo in the menu still brings the home loop back
(function () {
  var m = document.querySelector('.vmenu > .vm-media'), page = location.pathname.split('/').pop() || 'index.html';
  var PIC = /\/work\/(index\.html)?$/.test(location.pathname) ? 'work' : { 'services.html': 'capabilities', 'studio.html': 'studio', 'contact.html': 'contact' }[page];
  if (!m || !PIC) return;
  var src = new URL('assets/v2/menu/' + PIC + '-wide.jpg', document.querySelector('link[rel=stylesheet][href*="v2.css"]').href.replace(/assets\/v2\.css.*$/, '')).href;
  document.body.classList.add('k-pic'); document.body.dataset.menuPic = src;
  var put = function () { m.style.setProperty('--shot', 'url("' + src + '")'); m.classList.add('own'); };
  put(); var b = document.getElementById('vMenuBtn');
  if (b) b.addEventListener('click', function () { if (!document.documentElement.classList.contains('vmenu-open')) put(); });
})();
// phones: the menu's picture card shows this case study's own cover (see .vm-media in v2.css)
(function () {
  var m = document.querySelector('.vmenu > .vm-media'), h = document.querySelector('.cs-hero:not(.cs-film)');
  if (!m || !h) return;
  var v = h.querySelector('video'), i = h.querySelector('img'), src = (v && v.getAttribute('poster')) || (i && (i.currentSrc || i.getAttribute('src')));
  if (src) { m.style.setProperty('--shot', 'url("' + src + '")'); m.classList.add('own'); }
})();
(function () {
  var h = document.querySelector('.cs-hero:not(.cs-film)'), v = h && h.querySelector(':scope > video, :scope > img');
  if (!v) return;
  var fit = function () {
    if (!v.offsetWidth) return;
    v.style.transition = 'none';
    h.style.setProperty('--hs', (h.clientWidth / v.offsetWidth).toFixed(4));
    void v.offsetWidth; v.style.transition = '';
  };
  fit(); addEventListener('resize', fit);
})();

/* The brand film opens with the scroll, like Metalab's Suno film: the frame keeps its full height while a clip
   hides its sides. When its top enters the bottom of the screen about 37% of the width shows, centred; it is fully
   open once its top is just above the middle of the screen, and closes again on the way back up. The width trails
   the scroll a little (eased each frame), so it opens smoothly instead of stepping. */
(function () {
  var films = [].slice.call(document.querySelectorAll('.cs-film'));
  if (!films.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var MIN = 0.37, state = films.map(function () { return { cur: MIN, target: MIN }; }), running = false;
  function measure() {
    var vh = innerHeight;
    films.forEach(function (f, i) {
      var top = f.getBoundingClientRect().top, p;
      // a film at the top of its page (Capabilities) starts narrow on load and opens as the page scrolls,
      // fully open once its top nears the top of the screen
      if (f.classList.contains('cap-film')) p = Math.min(1, Math.max(0, scrollY / Math.max(1, top + scrollY - vh * 0.06)));
      else p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.6)));
      p = 1 - Math.pow(1 - p, 2);
      state[i].target = MIN + (1 - MIN) * p;
    });
  }
  function paint() {
    var moving = false;
    films.forEach(function (f, i) {
      var s = state[i], d = s.target - s.cur;
      s.cur = Math.abs(d) < 0.0005 ? s.target : s.cur + d * 0.14;
      if (s.cur !== s.target) moving = true;
      var side = ((1 - s.cur) / 2 * 100).toFixed(3);
      f.style.clipPath = s.cur >= 0.9995 ? 'none' : 'inset(0 ' + side + '% 0 ' + side + '%)';
    });
    running = moving;
    if (moving) requestAnimationFrame(paint);
  }
  function kick() { measure(); if (!running) { running = true; requestAnimationFrame(paint); } }
  films.forEach(function (f) { f.style.transition = 'none'; f.classList.add('scrub'); });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  measure(); state.forEach(function (s) { s.cur = s.target; }); paint();
})();

/* Brand film: plays only when clicked (or Enter/Space), over a live cover; the cursor is a round play or pause
   button that follows the pointer; when the film ends the cover comes back. */
(function () {
  document.querySelectorAll('.cs-film').forEach(function (f) {
    var v = f.querySelector('video'), cur = f.querySelector('.film-cursor');
    if (!v) return;
    function toggle() {
      if (v.paused) { if (!f.classList.contains('playing')) v.currentTime = 0; f.classList.add('playing'); v.play(); f.setAttribute('aria-label', 'Pause the brand film'); }
      else { v.pause(); f.setAttribute('aria-label', label); }
    }
    var snd = f.querySelector('.film-sound');
    if (snd && f.hasAttribute('data-sound')) {
      snd.hidden = false; v.muted = false;
      snd.addEventListener('click', function (e) {
        e.stopPropagation();                       // the button only mutes; it never pauses the film
        v.muted = !v.muted; f.classList.toggle('muted', v.muted);
        snd.setAttribute('aria-label', v.muted ? 'Turn the sound on' : 'Turn the sound off');
      });
      snd.addEventListener('pointermove', function (e) { e.stopPropagation(); f.classList.remove('hover'); });
    }
    f.addEventListener('click', toggle);
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    var label = f.getAttribute('aria-label');            // each page names its own film
    v.addEventListener('ended', function () { f.classList.remove('playing'); f.setAttribute('aria-label', label); });
    if (cur) {
      f.addEventListener('pointermove', function (e) {
        var r = f.getBoundingClientRect();
        cur.style.setProperty('--x', (e.clientX - r.left) + 'px'); cur.style.setProperty('--y', (e.clientY - r.top) + 'px');
        f.classList.add('hover');
      });
      f.addEventListener('pointerleave', function () { f.classList.remove('hover'); });
    }
    // scrolled away while playing: pause, so it doesn't run unseen
    new IntersectionObserver(function (en) { if (!en[0].isIntersecting && !v.paused) v.pause(); }).observe(f);
  });
})();
