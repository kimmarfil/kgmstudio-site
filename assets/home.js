// kgmstudio v2 home (moved from the prototype). Case-study layers, the rising headline and the opening intro.

const A = 'assets/';
const W = A + 'work/';
// Our real work. Screens are the same ones the case studies use.
const WORK = [
  { id:'ascea', sb:'#F5F7F6', sbInk:'#0B1215', tint:'#1BA37E', name:'Ascea', kind:'Our app', line:'Our own app. It matches Canadian high-school students with real scholarships.', tags:'iPhone · iPad · Web app', url:'app.ascea.ca', d:A+'ascea/web-home-light.jpg', m:A+'ascea/08-home-light.jpg', href:'work/ascea.html' },
  { id:'coot', sb:'#8DC8F2', sbInk:'#0B1215', tint:'#7A3E72', name:'Cootastrophe', kind:'Our app', line:'A gloomy pigeon holds your worries until the day you\'ll know, then keeps score of how often he was wrong.', tags:'iPhone · Web', url:'cootastrophe.kgmstudio.ca', d:A+'cootastrophe/web-home.jpg', m:A+'cootastrophe/home.jpg', href:'work/cootastrophe.html' },
  { id:'ez', sb:'#F4F4F2', sbInk:'#0B1215', tint:'#84B93E', name:'EZblocks', kind:'Website', line:'A hand-built WordPress site for wooden blocks that fit together like giant toy bricks.', tags:'Website · WordPress · Custom theme', url:'ezblocks.ca', d:W+'ezblocks-desktop.jpg', m:W+'ezblocks-mobile.jpg', href:'work/ezblocks.html' },
  { id:'nucap', sb:'#F9A800', sbInk:'#0B1215', tint:'#F2A20A', name:'NUCAP', kind:'Website', line:'A loud new brand, on a Shopify theme we wrote for it.', tags:'Website · Migration · SEO', url:'nucap.com', d:W+'nucap-desktop.jpg', m:W+'nucap-mobile.jpg', href:'work/nucap.html' },
  { id:'nrs', sb:'#1E1E1E', sbInk:'#fff', tint:'#C9473A', name:'NRS Brakes', kind:'Store', line:'A vehicle finder, a fit check on every product page, and rotors that match the car.', tags:'Ecommerce · Custom sections', url:'nrsbrakes.com', d:W+'nrs-desktop-v2.jpg', m:W+'nrs-mobile-v2.jpg', href:'work/nrs-brakes.html' },
  { id:'modulus', sb:'#F2F2F2', sbInk:'#0B1215', tint:'#3A6A94', name:'Modulus', kind:'Store', line:'A kinesiology tape catalogue where buyers ask for a quote instead of checking out.', tags:'B2B · UX/UI · Shopify', url:'modulustape.com', d:W+'modulus-desktop.jpg', m:W+'modulus-mobile.jpg', href:'work/modulus.html' },
  { id:'spider', sb:'#1F1F1F', sbInk:'#fff', tint:'#2F7A88', name:'SpiderTech', kind:'Store', line:'Clearer menus, quick filters and one page per tape, on an upgraded theme.', tags:'Ecommerce · Navigation', url:'spidertech.com', d:W+'spidertech-desktop.jpg', m:W+'spidertech-mobile.jpg', href:'work/spidertech.html' },
  { id:'tummy', sb:'#FFF3EB', sbInk:'#0B1215', tint:'#D98BA3', name:'Tummytape', kind:'Store', line:'A store for pregnancy tape, laid out for phones first.', tags:'Ecommerce · Redesign', url:'mytummytape.com', d:W+'tummy-tape-desktop.jpg', m:W+'tummy-tape-mobile.jpg', href:'work/tummy-tape.html' },
  { id:'beez', sb:'#FBF1CF', sbInk:'#3B3128', tint:'#E7BE52', name:'Little Beez', kind:'Store', line:'A baby shop you can browse with one hand free, with gift notes built in.', tags:'Ecommerce · In progress', url:'littlebeez.co', d:A+'shots/lb-home.jpg', m:A+'shots/lb-ph-home.jpg', href:'work/little-beez.html' },
  { id:'kgm', sb:'#0B0B0B', sbInk:'#fff', tint:'#9C7A5C', name:'KG Marfil', kind:'Website', line:'Our founder’s wedding photography site, with private galleries and wedding websites couples edit themselves.', tags:'Website · Client portal', url:'kimmarfil.ca', d:W+'kg-marfil-desktop.jpg', m:W+'kg-marfil-mobile.jpg', href:'work/kg-marfil-photography.html' },
];
const HOME = { name:['Launch something', '<em>brilliant.</em>'], line:'We’re a digital studio in Toronto. We design and build websites, online stores, apps and brands, and we keep working on them after launch.' };

const $ = (id) => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 760;

/* ---------- the ember field: soft light that drifts and leans toward the pointer ---------- */
function makeField(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  const size = () => { dpr = Math.min(devicePixelRatio, 1.5); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr * .5; canvas.height = h * dpr * .5; };
  size(); addEventListener('resize', size);
  const blobs = [
    { c:'255,90,31', r:.55, sx:.13, sy:.09, ox:.82, oy:.18, p:0 },     // ember, the signature corner glow
    { c:'154,53,16', r:.7, sx:.07, sy:.11, ox:.2, oy:.85, p:2 },        // rust
    { c:'255,154,92', r:.32, sx:.19, sy:.15, ox:.6, oy:.55, p:4 },      // flare
    { c:'60,40,120', r:.5, sx:.05, sy:.08, ox:.15, oy:.2, p:1 },        // a cool counter-light
  ];
  const state = { mx:.5, my:.5, tx:.5, ty:.5, k:1 };
  function draw(t) {
    state.mx += (state.tx - state.mx) * .04; state.my += (state.ty - state.my) * .04;
    const W2 = canvas.width, H2 = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0B0D14'; ctx.fillRect(0, 0, W2, H2);
    ctx.globalCompositeOperation = 'lighter';
    const s = t / 1000;
    blobs.forEach((b, i) => {
      const lean = i === 0 ? .18 : .08;
      const x = (b.ox + Math.sin(s * b.sx + b.p) * .14 + (state.mx - .5) * lean) * W2;
      const y = (b.oy + Math.cos(s * b.sy + b.p) * .12 + (state.my - .5) * lean) * H2;
      const r = b.r * Math.max(W2, H2) * (1 + Math.sin(s * .3 + b.p) * .08) * state.k;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${b.c},${i === 0 ? .55 : .35})`); g.addColorStop(1, `rgba(${b.c},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W2, H2);
    });
    if (!reduce) requestAnimationFrame(draw);
  }
  draw(performance.now());   // paint the first frame now, so the page is never shown (or prerendered) without its light
  return state;
}
const field = makeField($('field'));

/* ---------- one full-screen layer per case study ---------- */
// Scenes are real screens composited into photographs (make-thumbs.py). Until a scene exists, the
// project's own screen stands in as both background and panel.
const SCENES = ['ascea', 'coot', 'ez', 'nucap', 'nrs', 'modulus', 'spider', 'tummy', 'beez', 'kgm'];
const LAYOUT = { ascea:1, coot:3, ez:2, nucap:1, nrs:3, modulus:2, spider:3, tummy:3, beez:3, kgm:2 };
// brand mood backgrounds (sharp, full-bleed, like Metalab's): the device photo stays in the panel only
const BG = ['ascea', 'coot', 'ez', 'nucap', 'nrs', 'modulus', 'spider', 'tummy', 'beez', 'kgm'];
const SHADE = { ascea:.45, coot:.4, ez:.5, nucap:.55, nrs:.55, modulus:.45, spider:.5, tummy:.45, beez:.45, kgm:.5 };
// the case study's own cover photo (same address as its page's poster, so it's cached): the card shows it, grows with it and lands as it
const COV = window.kgmCovers || {};
const HERO = { ascea: COV['work/ascea.html'], ez: COV['work/ezblocks.html'], coot: COV['work/cootastrophe.html'], nucap: COV['work/nucap.html'], nrs: COV['work/nrs-brakes.html'], modulus: COV['work/modulus.html'], tummy: COV['work/tummy-tape.html'], beez: COV['work/little-beez.html'], kgm: COV['work/kg-marfil-photography.html'], spider: COV['work/spidertech.html'] };
WORK.forEach((p) => {
  const has = SCENES.includes(p.id), L = LAYOUT[p.id];
  const bg = BG.includes(p.id) ? `assets/v2/bg/${p.id}.jpg` : has ? `assets/v2/thumbs/${p.id}-bg.jpg` : p.d, panel = HERO[p.id] || (has ? `assets/v2/thumbs/${p.id}-panel.jpg` : (L === 1 ? p.m : p.d));
  const el = document.createElement('section');
  el.className = 'cs L' + L; el.id = 'cs-' + p.id; el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--shade', SHADE[p.id]);
  el.innerHTML = `<div class="bg" style="background-image:url('${bg}')${has || BG.includes(p.id) ? '' : ';filter:blur(40px) brightness(.6);transform:scale(1.15)'}"></div>
    <div class="panel" style="background-image:url('${panel}')${has ? '' : ';background-position:top'}"></div>
    <h2 class="t">${p.name}</h2><p class="d">${p.line}</p><p class="s">${p.tags.split(' · ').join(', ')}</p>`;
  $('cases').appendChild(el);
});

/* ---------- home headline that rises letter by letter ---------- */
function setTitle(lines, delay = 0, now = false) {
  const el = $('title');
  el.innerHTML = lines.map((l) => `<span class="line">${l.replace(/(<em>)?([^<]*)(<\/em>)?/g, (m, a, txt, b) => txt ? (a || '') + txt.split(' ').map((wd) => `<span style="white-space:nowrap;display:inline-block">${[...wd].map((c) => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ') + (b || '') : m)}</span>`).join('');
  if (now) { el.querySelectorAll('.ch').forEach((c) => c.classList.add('up')); return; }   // already in place
  requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll('.ch').forEach((c, i) => { c.style.transitionDelay = (delay + i * 22) + 'ms'; c.classList.add('up'); })));
}

/* ---------- switching: the new layer comes in on top while the old one fades and collapses ---------- */
let current = null;
function show(p) {
  if (p === current) return;
  const prev = current && $('cs-' + current.id); current = p;
  document.querySelectorAll('.list .hpill').forEach((b) => b.classList.toggle('active', !!p && b.dataset.id === p.id));
  document.body.classList.toggle('viewing', !!p);
  if (prev) { prev.classList.remove('on'); prev.classList.add('leaving'); setTimeout(() => prev.classList.remove('leaving'), 300); }
  if (!p) return;
  const src = HERO[p.id]; if (src && !SIZES[src]) { SIZES[src] = new Image(); SIZES[src].src = src; }   // ready before the click
  const el = $('cs-' + p.id);
  el.classList.remove('leaving'); el.classList.add('prep');
  void el.offsetWidth;                 // start from the hidden state every time
  el.classList.remove('prep'); el.classList.add('on');
}

// opening a case study: its scene card grows to fill the screen and becomes the case study's opening
// picture, then the case study page lands it below its title (v2.js, html.pt-case). As on metalab.com.
// the photo's scale in the card (cover) over its scale on the full screen (cover), so the first frame matches the card exactly
const SIZES = window.kgmImgs = window.kgmImgs || {};   // shared with v2.js, which grows the photo
function fitScale(src, r) {
  const n = SIZES[src]; if (!n || !n.naturalWidth) return Math.max(r.width / innerWidth, r.height / innerHeight);
  const W = n.naturalWidth, H = n.naturalHeight;
  return Math.max(r.width / W, r.height / H) / Math.max(innerWidth / W, innerHeight / H);
}
function openCase(p) {
  if (current !== p) show(p);
  const panel = $('cs-' + p.id).querySelector('.panel'), r = panel.getBoundingClientRect();
  const img = HERO[p.id] || getComputedStyle(panel).backgroundImage.replace(/^url\(["']?|["']?\)$/g, '');
  // one picture from the card to the full screen: only the window grows, the photo eases from the card's framing to the screen's
  if (window.kgmGrowPhoto) window.kgmGrowPhoto(new URL(img, location.href).href, r, getComputedStyle(panel).borderRadius, 650);
  try { sessionStorage.setItem('kgm-pt', 'case'); sessionStorage.setItem('kgm-pt-img', new URL(img, location.href).href); } catch (err) {}
  if (window.kgmPrerender) window.kgmPrerender(new URL(p.href, location.href).href);   // the case study opens already drawn
  setTimeout(() => { location.href = p.href; }, 700);
}

// the list: still, like Metalab's. Hover or focus shows a case study, leaving the list returns home.
WORK.forEach((p) => {
  const b = document.createElement('a');
  b.className = 'hpill'; b.dataset.id = p.id; b.href = p.href; b.textContent = p.name;
  // phones, as on metalab.com: no preview; a tap opens the case study at once (v2.js closes the page to a strip and opens it)
  const preview = () => !small() && matchMedia('(hover:hover)').matches;
  b.addEventListener('mouseenter', () => { if (preview()) show(p); });
  b.addEventListener('focus', () => { if (preview()) show(p); });
  b.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (small()) return;
    if (!reduce) { e.preventDefault(); openCase(p); }
  });
  $('list').appendChild(b);
});
// last, like Metalab's "All Work"
// Hovering it, as on metalab.com: the screen turns to our ember gradient, the title reads "All work", a short
// line sits at the top and a tall card on the right shows the wall of our clients' logos. Clicking grows that
// card to the full screen; it then slides away to show the All work page (v2.js, html.pt-slide).
const ALL = { id:'all', href:'work/index.html', img:'assets/v2/menu/work-card-wide.jpg?v=3' };
{ const el = document.createElement('section');
  el.className = 'cs L1 cs-all'; el.id = 'cs-all'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="bg"></div><div class="panel" style="background-image:url('${ALL.img}')"></div>
    <h2 class="t">All work</h2><p class="d">From apps of our own to stores that sell every day.</p>`;
  $('cases').appendChild(el);
  { const u = new URL(ALL.img, location.href).href; if (!SIZES[u]) { SIZES[u] = new Image(); SIZES[u].src = u; } }   // sized before the click, as the case covers are
  const all = document.createElement('a'); all.className = 'hpill all'; all.dataset.id = 'all'; all.href = ALL.href; all.textContent = 'All work';
  const preview = () => !small() && matchMedia('(hover:hover)').matches;
  all.addEventListener('mouseenter', () => { if (preview()) show(ALL); });
  all.addEventListener('focus', () => { if (preview()) show(ALL); });
  all.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || small() || reduce) return;
    e.preventDefault(); if (current !== ALL) show(ALL);
    const panel = el.querySelector('.panel'), r = panel.getBoundingClientRect(), img = new URL(ALL.img, location.href).href;
    if (window.kgmGrowPhoto) window.kgmGrowPhoto(img, r, getComputedStyle(panel).borderRadius, 650);
    try { sessionStorage.setItem('kgm-pt', 'slide'); sessionStorage.setItem('kgm-pt-img', img); } catch (err) {}
    if (window.kgmPrerender) window.kgmPrerender(new URL(ALL.href, location.href).href);
    setTimeout(() => { location.href = ALL.href; }, 700);
  });
  $('list').appendChild(all); }
$('list').addEventListener('mouseleave', () => show(null));
// preview hook for screenshots: index.html#cs=nucap opens that case study
{ const m = location.hash.match(/cs=(\w+)/); const p = m && WORK.find((w) => w.id === m[1]); if (p) setTimeout(() => show(p), 300); }
$('list').addEventListener('focusout', (e) => { if (!$('list').contains(e.relatedTarget)) show(null); });

$('hint').textContent = matchMedia('(hover:hover)').matches ? 'Hover the work to step inside' : 'Tap the work to step inside';
new ResizeObserver(() => { $('blurb').style.top = small() ? ($('title').offsetTop + $('title').offsetHeight + 18) + 'px' : ''; }).observe($('title'));
$('ticker').querySelector('.track').innerHTML = (['Websites', 'Online stores', 'iPhone and iPad apps', 'Web apps', 'Brand', 'Shopify', 'WordPress', 'Toronto, Canada'].map((t) => `<span>${t}</span>`).join('')).repeat(2);

// the ember light still leans toward the pointer on the home screen
addEventListener('pointermove', (e) => { field.tx = e.clientX / innerWidth; field.ty = e.clientY / innerHeight; });

/* ---------- intro: the two tiles meet, the window opens onto the light ---------- */
function intro() {
  const tA = $('tA'), tB = $('tB'), win = $('win'), cover = $('cover');
  const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const T0 = performance.now();
  // the window grows from the mark's 36-unit square to cover the whole screen
  const svgBox = () => document.querySelector('#intro svg').getBoundingClientRect();
  (function step(now) {
    const t = (now - T0) / 1000;
    const a = ease(Math.min(1, t / .9)), b = ease(Math.min(1, Math.max(0, t - .25) / .9));
    tA.setAttribute('x', 8 - 70 * (1 - a)); tA.setAttribute('y', 8 - 70 * (1 - a));
    tB.setAttribute('x', 32 + 70 * (1 - b)); tB.setAttribute('y', 32 + 70 * (1 - b));
    cover.style.opacity = t < 1.2 ? 1 : 1 - ease(Math.min(1, (t - 1.2) / .25)) * 0; // the field shows through the window first
    // window punches through the night cover too: cut the cover with the same square
    const box = svgBox(), u = box.width / 100;
    const g = ease(Math.min(1, Math.max(0, t - 1.5) / 1.1));
    const wx = box.left + 32 * u, wy = box.top + 32 * u, ws = 36 * u;
    const L = wx * (1 - g), Tp = wy * (1 - g), R = (innerWidth - wx - ws) * (1 - g), B = (innerHeight - wy - ws) * (1 - g);
    cover.style.clipPath = t > 1.05 ? `polygon(0 0,100% 0,100% 100%,0 100%,0 0, ${L}px ${Tp}px, ${L}px ${innerHeight - B}px, ${innerWidth - R}px ${innerHeight - B}px, ${innerWidth - R}px ${Tp}px, ${L}px ${Tp}px)` : 'none';
    const fade = ease(Math.min(1, Math.max(0, t - 1.6) / .6));
    document.querySelector('#intro svg').style.opacity = 1 - fade;
    if (t < 2.7) requestAnimationFrame(step);
    else { $('intro').remove(); start(); }
  })(T0);
}
// Coming back from another page, the home page is shown whole as it grows in (as on metalab.com): nothing waits to rise.
const arrived = /\bpt-(strip|menu|grown)\b/.test(document.documentElement.className) || !!document.documentElement.dataset.arrived;
if (arrived) document.body.classList.add('settled');
function start() {
  $('list').classList.add('in');
  setTitle(HOME.name, 0, arrived); $('blurb').textContent = HOME.line; $('blurb').classList.add('in'); $('ticker').classList.add('in'); $('hint').classList.add('in');
}
if (reduce || arrived || sessionStorage.getItem('kgm-intro')) { $('intro').remove(); start(); }
else { sessionStorage.setItem('kgm-intro', '1'); intro(); }
