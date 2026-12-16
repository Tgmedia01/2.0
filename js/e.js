// TGMEDIA, design E. The mark turns and changes material with the scroll; the header steps aside while you read;
// things settle into place once. Nothing spins, nothing zooms.
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = x => Math.max(0, Math.min(1, x)), mix = (a, b, x) => a + (b - a) * x;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lerpHex = (a, b, x) => 'rgb(' + hex(a).map((v, i) => Math.round(mix(v, hex(b)[i], x))).join(',') + ')';

  // Warwick time, quietly
  const t = document.querySelector('[data-time]');
  const tick = () => { if (t) t.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' }).format(new Date()); };
  tick(); setInterval(tick, 20000);

  // header: away while reading down, back on the way up
  const top = document.querySelector('.top'); let lastY = scrollY;
  const stage = document.querySelector('.stage');
  function head() {
    const y = scrollY, past = stage ? y > stage.offsetHeight - innerHeight * .9 : y > innerHeight * .5;
    top.classList.toggle('solid', past);
    top.classList.toggle('away', y > 140 && y > lastY + 2 && !document.activeElement.closest?.('.top'));
    if (y < lastY - 2 || y < 140) top.classList.remove('away');
    lastY = y;
  }

  // reveals
  const els = document.querySelectorAll('[data-r], .scene, .chero');
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .06 });
    els.forEach(e => io.observe(e));
  } else els.forEach(e => e.classList.add('in'));

  // the stage
  let stageFrame = () => {};
  if (stage) {
    const M = JSON.parse(stage.dataset.mats), N = 16;
    const pin = stage.querySelector('.stage__pin'), ga = stage.querySelector('.stage__ground--a'), gb = stage.querySelector('.stage__ground--b'), a = stage.querySelector('.obj--a'), b = stage.querySelector('.obj--b'), sheen = stage.querySelector('.obj--sheen');
    const capB = stage.querySelector('.stage__cap b'), capS = stage.querySelector('.stage__cap span'), dots = [...stage.querySelectorAll('.stage__dots li')];
    const src = (m, i) => `/img/mark/${m}${String(i).padStart(2, '0')}.webp`;
    // load the rest of the frames once the page has settled
    addEventListener('load', () => setTimeout(() => M.forEach(([m]) => { for (let i = 0; i < N; i++) { const im = new Image(); im.src = src(m, i); } }), 300));
    let shown = -1;
    stageFrame = () => {
      const h = stage.offsetHeight - innerHeight;
      const p = still ? 0 : cl((scrollY - stage.offsetTop) / h);
      const seg = p * M.length, m = Math.min(M.length - 1, Math.floor(seg)), f = seg - m;
      const x = m < M.length - 1 ? cl((f - .7) / .3) : 0;                 // hold each material, then hand over
      const i = still ? 7 : Math.round(mix(0, N - 1, p));                // one slow quarter-turn across the whole stage
      const cur = M[m], nxt = M[Math.min(M.length - 1, m + 1)];
      const sa = src(cur[0], i), sb = src(nxt[0], i);
      if (a.getAttribute('src') !== sa) a.src = sa;
      if (b.getAttribute('src') !== sb) b.src = sb;
      // the next material arrives as a clean wipe up the screen: ground and mark change together, no in-between colours
      const cut = `inset(${((1 - x) * 100).toFixed(2)}% 0 0 0)`;
      a.style.opacity = 1; b.style.opacity = x > 0 ? 1 : 0; b.style.clipPath = cut; gb.style.clipPath = cut;
      ga.style.background = cur[1]; gb.style.background = nxt[1];
      // the object sits low on the screen, so its own wipe line is offset to match where the ground's line crosses it
      const r = b.getBoundingClientRect(), line = innerHeight * (1 - x);
      b.style.clipPath = `inset(${(cl((line - r.top) / r.height) * 100).toFixed(2)}% 0 0 0)`;
      const isChrome = s => s === 'chrome';
      if (isChrome(cur[0]) || isChrome(nxt[0])) { const s = isChrome(cur[0]) ? sa : sb; sheen.style.webkitMaskImage = sheen.style.maskImage = `url("${s}")`;
        sheen.style.backgroundPosition = `${mix(100, 0, cl(seg - 1))}% 0`; sheen.style.clipPath = isChrome(cur[0]) ? `inset(0 0 ${((1 - cl((line - r.top) / r.height)) * 100).toFixed(2)}% 0)` : b.style.clipPath; }
      sheen.style.opacity = (isChrome(cur[0]) || (isChrome(nxt[0]) && x > 0)) ? 1 : 0;
      const fg = x < .72 ? cur[2] : nxt[2];
      pin.style.setProperty('--stage-fg', fg); root.style.setProperty('--stage-fg', fg);
      const show = x < .72 ? m : m + 1;
      if (show !== shown) { shown = show; capB.textContent = M[show][3]; capS.textContent = M[show][4]; dots.forEach((d, k) => d.classList.toggle('on', k === show));
        pin.querySelector('.stage__h .stop').style.background = M[show][0] === 'plaster' ? '#141414' : '#DD2C16'; }
    };
  }

  let ticking = false;
  const frame = () => { ticking = false; head(); stageFrame(); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();
