// Contact (v2): the form sends through FormSubmit without leaving the page; Copy puts our email on the clipboard
(function () {
  // Contact form: sent through FormSubmit to hello@kgmstudio.ca, without leaving the page
  var form = document.getElementById('inquiry'), justSent = false;
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (justSent) return; // a second press right after sending keeps the thank-you on screen
    var st = document.getElementById('inqStatus'), btn = form.querySelector('button[type=submit]'), bad = null;
    ['name', 'email', 'message'].forEach(function (n) {
      var el = form.elements[n], ok = el.value.trim() && (n !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el;
    });
    if (bad) { st.className = 'ct-status err'; st.textContent = 'Please add your name, a valid email and a message.'; bad.focus(); return; }
    if (form.elements._honey.value) return; // bots fill the hidden field
    // Thank the visitor at once and send in the background. FormSubmit only answers after it has mailed
    // the message, which takes a few seconds. keepalive lets the send finish even if they move on to
    // another page; a plain form-encoded body needs no CORS preflight (so no extra round trip).
    var body = new URLSearchParams(new FormData(form));
    body.set('_replyto', body.get('email'));
    var saved = {}; ['name', 'email', 'company', 'topic', 'message'].forEach(function (n) { if (form.elements[n]) saved[n] = form.elements[n].value; });
    form.reset(); st.className = 'ct-status ok'; st.textContent = 'Thanks, your message is on its way. We’ll reply by email soon.';
    btn.disabled = justSent = true; setTimeout(function () { btn.disabled = justSent = false; }, 4000); // no accidental second send
    fetch('https://formsubmit.co/ajax/hello@kgmstudio.ca', { method: 'POST', keepalive: true, headers: { 'Accept': 'application/json' }, body: body })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw j; }); })
      .catch(function (err) {
        // Only seen if they're still on this page: put their words back so nothing is lost
        if (window.console) console.warn('Contact form: send failed', err);
        Object.keys(saved).forEach(function (n) { form.elements[n].value = saved[n]; });
        st.className = 'ct-status err'; st.textContent = 'That didn’t send. Please try again, or email us at hello@kgmstudio.ca.';
        btn.disabled = justSent = false;
      });
  });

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
