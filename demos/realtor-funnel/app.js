// Realtor lead funnel demo (KGM Studio). Plain JS, no build step.
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = window.GUIDES;

  // [when, channel, what, message]. {n} = first name.
  const MODES = {
    sell: {
      h: 'Sell for more, with less stress.',
      lede: "Get the free GTA Seller's Guide: how to price your home, the five fixes worth doing before you list, and how offers work here.",
      steps: [
        ['Right away', 'Text and email', 'Your guide arrives', "Hi {n}, it's Maya. Here's your Seller's Guide. Would a free price estimate for your home help too?"],
        ['Day 2', 'Text', 'A quick check-in', 'Hi {n}, did the guide help? Chapter 3 has the five fixes that pay off most before you list.'],
        ['Day 7', 'Email', 'Your local numbers', 'What homes like yours sold for this month, in plain words.'],
        ['Every few weeks', 'Email', 'Market updates', 'Short, useful updates for up to a year. Unsubscribe anytime.'],
        ['When you reply', 'Maya', 'You talk to Maya', 'The automatic messages stop, and Maya gets an alert to call you.'],
      ],
      reply: 'It did, thanks! What would a place like ours sell for?',
    },
    buy: {
      h: 'Find the right home, without the guesswork.',
      lede: "Get the free GTA Buyer's Guide: what you can really afford, the closing costs to plan for, and how offers work here.",
      steps: [
        ['Right away', 'Text and email', 'Your guide arrives', "Hi {n}, it's Maya. Here's your Buyer's Guide. Which areas are you looking in?"],
        ['Day 2', 'Text', 'A quick check-in', 'Hi {n}, chapter 3 covers closing costs, including the first-time buyer refunds. Want new listings in your price range?'],
        ['Day 7', 'Email', 'New listings', 'Homes that just came up in the areas you care about.'],
        ['Every few weeks', 'Email', 'Market updates', 'Short, useful updates for up to a year. Unsubscribe anytime.'],
        ['When you reply', 'Maya', 'You talk to Maya', 'The automatic messages stop, and Maya gets an alert to call you.'],
      ],
      reply: 'Yes please, North York or Vaughan.',
    },
  };

  const FAQ = [
    ['Is the guide really free?', 'Yes. Enter your details and it comes to your phone and inbox right away, with no obligation to buy or sell.'],
    ['Will you call me right away?', "No. You'll get a few helpful texts and emails. Maya only calls if you reply or ask her to."],
    ['How do I stop the messages?', 'Reply STOP to any text, or use the unsubscribe link in any email. It takes effect right away.'],
    ['What happens to my information?', 'It is only used to send you the guide and follow up about buying or selling. It is never sold.'],
    ['Do I have to be ready to move?', 'Not at all. Many people read the guide months or a year before they buy or sell.'],
  ];

  let mode = 'sell', name = '', first = true;

  function render() {
    const m = MODES[mode], g = G[mode];
    document.body.dataset.mode = mode;
    $('h').textContent = m.h;
    $('lede').textContent = m.lede;
    $('bk-title').textContent = 'The ' + g.short;
    $('inside-h').textContent = "What's inside the " + g.short;
    $('dl').href = 'guide.html?g=' + mode;
    for (const k of ['sell', 'buy']) $('tab-' + k).setAttribute('aria-selected', String(k === mode));
    $('chapters').innerHTML = g.chapters.map(c => `<li>${esc(c.t)}</li>`).join('');
    const n = esc(name || 'Sarah');
    $('steps').innerHTML = m.steps.map(([when, ch, what, msg], i) =>
      `<li class="${i === m.steps.length - 1 ? 'last' : ''}">` +
      `<div class="t-when">${when}</div>` +
      `<div class="t-body"><div class="t-what">${what} <span class="t-ch">${ch}</span></div>` +
      `<p class="t-msg${ch === 'Email' ? ' mail' : ''}">${esc(msg).replace(/\{n\}/g, n)}</p></div></li>`).join('');
    // The phone shows the two texts and a reply.
    const texts = m.steps.filter(s => s[1].includes('Text'));
    $('sms').innerHTML = texts.map(([when, , , msg], i) =>
      `<span class="sms-day">${i ? '2 days later' : 'Today, 7:42 PM'}</span><p class="bub in">${esc(msg).replace(/\{n\}/g, n)}</p>`).join('') +
      `<p class="bub out">${esc(m.reply)}</p>`;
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
    else if (!$('f-consent').checked) { msg = 'Tick the box so Maya can send you the guide.'; bad = 'f-consent'; }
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
