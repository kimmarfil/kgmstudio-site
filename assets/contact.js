// Contact (v2): the form sends through FormSubmit without leaving the page; Copy puts our email on the clipboard
(function () {
  // Contact form: sent through FormSubmit to hello@kgmstudio.ca, without leaving the page
  var form = document.getElementById('inquiry');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = document.getElementById('inqStatus'), btn = form.querySelector('button[type=submit]'), bad = null;
    ['name', 'email', 'message'].forEach(function (n) {
      var el = form.elements[n], ok = el.value.trim() && (n !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el;
    });
    if (bad) { st.className = 'ct-status err'; st.textContent = 'Please add your name, a valid email and a message.'; bad.focus(); return; }
    if (form.elements._honey.value) return; // bots fill the hidden field
    var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
    data._replyto = data.email;
    btn.disabled = true; st.className = 'ct-status'; st.textContent = 'Sending…';
    fetch('https://formsubmit.co/ajax/hello@kgmstudio.ca', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw j; }); })
      .then(function () { form.reset(); st.className = 'ct-status ok'; st.textContent = 'Thanks, your message is on its way. We’ll reply by email soon.'; })
      .catch(function () { st.className = 'ct-status err'; st.textContent = 'That didn’t send. Please email us at hello@kgmstudio.ca instead.'; })
      .then(function () { btn.disabled = false; });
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
