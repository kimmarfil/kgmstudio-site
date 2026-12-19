// Realtor lead funnel demo (KGM Studio). Plain JS, no build step.
{
  const $ = id => document.getElementById(id) || DUMMY;
  // Templates may leave parts out; writes to a missing part go nowhere.
  const DUMMY = document.createElement('div');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = window.GUIDES;
  // Each template passes its look on to the guide page.
  const TPL = document.body.dataset.tpl ? '&t=' + document.body.dataset.tpl : '';

  // [when, channel, what, message]. {n} = first name.
  const MODES = {
    sell: {
      h: 'Before you list, know your numbers.',
      lede: "My free Seller's Guide covers how to price your home, the five fixes that actually pay you back before you list, and how offers work in Toronto.",
      steps: [
        ['Right away', 'Text and email', 'Your guide arrives', "Hi {n}, it's Maya. Here's your Seller's Guide. Want me to put together a free price estimate for your place too?"],
        ['Day 2', 'Text', 'A quick check-in', "Hi {n}, Maya here. If you only read one part of the guide, make it chapter 3: the five fixes that pay off before you list."],
        ['Day 7', 'Email', 'Your local numbers', 'What homes like yours sold for nearby this month.'],
        ['Every few weeks', 'Email', 'Market updates', 'A short note on the local market every few weeks, for up to a year. Unsubscribe anytime.'],
        ['When you reply', 'Call', 'We talk', 'The automatic messages stop, and I get an alert to call you.'],
      ],
      reply: 'Thanks! Ballpark, what would a place like ours go for?',
    },
    buy: {
      h: 'Before you buy, know your numbers.',
      lede: "My free Buyer's Guide covers what you can really afford, the closing costs nobody mentions until the end, and how offers work in Toronto.",
      steps: [
        ['Right away', 'Text and email', 'Your guide arrives', "Hi {n}, it's Maya. Here's your Buyer's Guide. Which areas are you looking in?"],
        ['Day 2', 'Text', 'A quick check-in', "Hi {n}, Maya here. Chapter 3 covers closing costs, including the first-time buyer refunds. Want me to send you new listings in your price range?"],
        ['Day 7', 'Email', 'New listings', 'Homes that just listed in the areas you picked.'],
        ['Every few weeks', 'Email', 'Market updates', 'A short note on the local market every few weeks, for up to a year. Unsubscribe anytime.'],
        ['When you reply', 'Call', 'We talk', 'The automatic messages stop, and I get an alert to call you.'],
      ],
      reply: 'Yes please! Mostly North York or Vaughan.',
    },
  };

  const FAQ = [
    ['Is the guide really free?', "Yes. It goes to your phone and inbox right away, and you don't have to buy or sell anything."],
    ['Will you call me right away?', "No. You'll get a few texts and emails. I only call if you reply or ask me to."],
    ['How do I stop the messages?', "Reply STOP to any text, or use the unsubscribe link in any email, and you won't hear from me again."],
    ['What happens to my information?', 'I only use it to send you the guide and follow up about buying or selling. I never sell it or share it.'],
    ['Do I have to be ready to move?', 'No. Plenty of people read it a year or more before they make a move.'],
  ];

  let mode = new URLSearchParams(location.search).get('m') === 'buy' ? 'buy' : 'sell', name = '', first = true;

  // A real iPhone Messages screen: status bar, Dynamic Island, header, bubbles, text field.
  const IC = {
    signal: '<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx=".7"/><rect x="5" y="5.5" width="3" height="6.5" rx=".7"/><rect x="10" y="3" width="3" height="9" rx=".7"/><rect x="15" y="0" width="3" height="12" rx=".7"/></svg>',
    wifi: '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .4 10.4 10.4 0 0 0 .8 3.3L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.8 6.8 0 0 0 8 4a6.8 6.8 0 0 0-4.6 1.8l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3Zm0 3.5c-.6 0-1.1.2-1.5.6L8 11.6l1.5-1.7c-.4-.4-.9-.6-1.5-.6Z"/></svg>',
    batt: '<svg viewBox="0 0 27 12" aria-hidden="true"><rect x=".5" y=".5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="1.8"/><path d="M25 4v4c.8-.3 1.3-1.1 1.3-2S25.8 4.3 25 4Z" opacity=".45"/></svg>',
    back: '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 12 18" aria-hidden="true"><rect x="3" y="1" width="6" height="10" rx="3"/><path d="M1 8.5a5 5 0 0 0 10 0M6 13.5V17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  };
  IC.video = '<svg viewBox="0 0 26 16" aria-hidden="true"><rect x="1" y="1.5" width="16" height="13" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M19 6.2 24.2 3v10L19 9.8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  function iphone(texts, reply, n) {
    const when = [['Tuesday', '7:42 PM'], ['Today', '10:15 AM']];
    const bubbles = texts.map((msg, i) =>
      `<p class="ip-time"><b>${when[i][0]}</b> ${when[i][1]}</p><p class="ip-b in">${esc(msg).replace(/\{n\}/g, n)}</p>`).join('');
    return `<span class="ip-key k1"></span><span class="ip-key k2"></span><span class="ip-key k3"></span><span class="ip-key k4"></span>
    <div class="ip-screen">
      <div class="ip-status"><span class="ip-clock">10:21</span><span class="ip-island"></span><span class="ip-icons">${IC.signal}${IC.wifi}${IC.batt}</span></div>
      <div class="ip-head"><span class="ip-back">${IC.back}</span><span class="ip-video">${IC.video}</span><span class="ip-avatar">MR</span><span class="ip-name">Maya Reyes<i>&rsaquo;</i></span></div>
      <div class="ip-thread"><p class="ip-kind">iMessage</p>${bubbles}<p class="ip-b out">${esc(reply)}</p><p class="ip-delivered">Delivered</p></div>
      <div class="ip-bar"><span class="ip-plus">${IC.plus}</span><span class="ip-field">iMessage<span class="ip-mic">${IC.mic}</span></span></div>
      <span class="ip-home"></span>
    </div>`;
  }

  function render() {
    const m = MODES[mode], g = G[mode];
    document.body.dataset.mode = mode;
    // The words after the comma get the italic accent in the serif designs.
    $('h').innerHTML = esc(m.h).replace(/^(.*?), (.*)$/, '$1, <em>$2</em>');
    $('lede').textContent = m.lede;
    $('bk-title').textContent = 'The ' + g.short;
    $('inside-h').textContent = "What's inside the " + g.short;
    $('dl').href = 'guide.html?g=' + mode + TPL;
    for (const k of ['sell', 'buy']) $('tab-' + k).setAttribute('aria-selected', String(k === mode));
    $('chapters').innerHTML = g.chapters.map(c => `<li>${esc(c.t)}</li>`).join('');
    const n = esc(name || 'Sarah');
    $('steps').innerHTML = m.steps.map(([when, ch, what, msg], i) =>
      `<li class="${i === m.steps.length - 1 ? 'last' : ''}">` +
      `<div class="t-when">${when}</div>` +
      `<div class="t-body"><div class="t-what">${what} <span class="t-ch">${ch}</span></div>` +
      `<p class="t-msg${ch === 'Email' ? ' mail' : ''}">${esc(msg).replace(/\{n\}/g, n)}</p></div></li>`).join('');
    // The iPhone shows the two texts and a reply.
    $('iphone').innerHTML = iphone(m.steps.filter(s => s[1].includes('Text')).map(s => s[3]), m.reply, n);
    // Template switcher keeps the buyer or seller choice.
    for (const a of document.querySelectorAll('[data-tpl]')) a.href = a.dataset.tpl + (mode === 'buy' ? '?m=buy' : '');
    if (!first) {
      const c = $('cover');
      c.classList.remove('pop');
      void c.offsetWidth;
      c.classList.add('pop');
    }
    first = false;
  }

  $('quotes').innerHTML = [1, 2, 3].map(() =>
    `<div class="slot"><span class="stars" aria-hidden="true">★★★★★</span><p>The agent's real Google review goes here, with the client's first name.</p></div>`).join('');
  $('sales').innerHTML = [1, 2, 3].map(() =>
    `<div class="slot"><p>A recent sale goes here: neighbourhood, home type, and a photo, with the client's permission.</p></div>`).join('');
  $('faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

  for (const b of document.querySelectorAll('.switch button')) b.addEventListener('click', () => { if (mode !== b.dataset.m) { mode = b.dataset.m; render(); } });
  // Arrow keys move between the two tabs.
  $('tab-sell').parentElement.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    mode = mode === 'sell' ? 'buy' : 'sell';
    render();
    $('tab-' + mode).focus();
  });

  // Phone: format as 416-555-0123 while typing.
  $('f-phone').addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10);
    e.target.value = d.length > 6 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d;
  });

  $('lead').addEventListener('submit', e => {
    e.preventDefault();
    const f = { name: $('f-name').value.trim(), phone: $('f-phone').value.trim(), email: $('f-email').value.trim() };
    let msg = '', bad = null;
    if (!f.name) { msg = 'Add your first name.'; bad = 'f-name'; }
    else if (f.phone.replace(/\D/g, '').length < 10) { msg = 'Add a mobile number with the area code, like 416-555-0123.'; bad = 'f-phone'; }
    else if (!/^\S+@\S+\.\S+$/.test(f.email)) { msg = 'Check your email address. It should look like name@example.com.'; bad = 'f-email'; }
    else if (!$('f-consent').checked) { msg = 'Tick the box so I can send you the guide.'; bad = 'f-consent'; }
    $('err').textContent = msg;
    for (const id of ['f-name', 'f-phone', 'f-email', 'f-consent']) $(id).toggleAttribute('aria-invalid', id === bad);
    if (bad) { $(bad).focus(); return; }
    // Live version: POST to /api/lead (Vercel function), which creates the contact in
    // GoHighLevel with the tag "guide-sell" or "guide-buy"; the tag starts the follow-up.
    const go = $('go');
    go.disabled = true;
    go.textContent = 'Sending your guide...';
    setTimeout(() => {
      name = f.name;
      render();
      $('done-h').textContent = `Your guide is on its way, ${f.name}.`;
      $('lead').hidden = true;
      $('done').hidden = false;
      $('bar').hidden = true;
      $('done').focus({ preventScroll: true });
      $('done').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 700);
  });

  // Mobile: a "Get the free guide" bar while the form is off screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      $('bar').hidden = en.isIntersecting || !$('done').hidden || window.innerWidth > 860;
    }).observe($('lead'));
  }
  $('bar-go').addEventListener('click', () => {
    $('lead').scrollIntoView({ block: 'center', behavior: 'smooth' });
    setTimeout(() => $('f-name').focus({ preventScroll: true }), 400);
  });

  $('book').addEventListener('click', () => { $('book-note').hidden = false; });

  const about = $('about');
  for (const b of document.querySelectorAll('[data-open-about]')) b.addEventListener('click', () => about.showModal());
  about.addEventListener('click', e => { if (e.target === about) about.close(); });

  render();
}
