// Capabilities: the launches strip moves sideways with the page scroll (as on Metalab), from its first picture
// to its last while it crosses the screen; each what-we-do row loads and plays its video only while pointed at.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const drift = document.querySelector('.cap-drift'), track = drift && drift.querySelector('.track');
  if (track && !reduce) {
    let cur = 0, goal = 0, run = false;
    const target = () => {
      const r = drift.getBoundingClientRect(), span = innerHeight + r.height;
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / span));
      goal = -p * Math.max(0, track.scrollWidth - drift.clientWidth);
    };
    const tick = () => {
      cur += (goal - cur) * 0.12;
      track.style.transform = `translate3d(${cur.toFixed(1)}px,0,0)`;
      if (Math.abs(goal - cur) > 0.3) requestAnimationFrame(tick); else run = false;
    };
    const kick = () => { target(); if (!run) { run = true; requestAnimationFrame(tick); } };
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
    target(); cur = goal; track.style.transform = `translate3d(${cur}px,0,0)`;
  }
  document.querySelectorAll('.cap-what a').forEach((a) => {
    const vid = a.querySelector('video');
    if (!vid) return;
    const on = () => { if (!vid.src) vid.src = vid.dataset.src; vid.play().catch(() => {}); };
    const off = () => vid.pause();
    a.addEventListener('pointerenter', on); a.addEventListener('focus', on);
    a.addEventListener('pointerleave', off); a.addEventListener('blur', off);
  });
})();
