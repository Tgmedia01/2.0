// TGMEDIA, design D. Type whose width follows the scroll, slowly. Nothing spins, nothing jumps.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lines = [...document.querySelectorAll('.ml')];
  const sts = [...document.querySelectorAll('.st')];
  const box = document.querySelector('.manif__lines');
  const mix = (a, b, x) => a + (b - a) * x, cl = x => Math.max(0, Math.min(1, x));
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  // each manifesto line is sized so that at its widest it fits the page exactly
  function fit() {
    if (!box) return;
    const W = box.clientWidth;
    lines.forEach(l => {
      const [a, b] = l.dataset.w.split(',').map(Number);
      l.style.setProperty('--w', Math.max(a, b) + '%'); l.style.fontSize = '100px';
      const rg = document.createRange(); rg.selectNodeContents(l);
      const byW = 100 * W / rg.getBoundingClientRect().width * .985;
      const byH = (innerHeight * (innerWidth < 701 ? .5 : .66)) / (lines.length * .84);   // all four lines on the first screen
      l.style.fontSize = Math.min(byW, byH) + 'px';
      l.style.setProperty('--w', a + '%');
    });
  }
  const cur = new Map();
  let ticking = false;
  function frame() {
    ticking = false; const vh = innerHeight; let again = false;
    lines.forEach(l => {
      const [a, b] = l.dataset.w.split(',').map(Number);
      const target = still ? a : mix(a, b, ease(cl(scrollY / (vh * .85))));
      const c = cur.has(l) ? cur.get(l) : target, n = c + (target - c) * .14;
      cur.set(l, n); l.style.setProperty('--w', n.toFixed(2) + '%'); if (Math.abs(target - n) > .05) again = true;
    });
    sts.forEach(e => {
      const r = e.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
      const target = still ? 125 : mix(62, 125, ease(cl((vh - r.top) / (vh * .7))));
      const c = cur.has(e) ? cur.get(e) : target, n = c + (target - c) * .14;
      cur.set(e, n); e.style.setProperty('--w', n.toFixed(2) + '%'); if (Math.abs(target - n) > .05) again = true;
    });
    if (again) req();
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  const start = () => { fit(); frame(); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { fit(); req(); });
})();
