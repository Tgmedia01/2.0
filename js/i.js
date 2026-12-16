// TGMEDIA, design F: Index. Fit the poster lines edge to edge, light the words as you read, a preview that follows the cursor.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  const t = document.querySelector('[data-time]');
  const tick = () => { if (t) t.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' }).format(new Date()); };
  tick(); setInterval(tick, 20000);
  // each .fit line is sized so its text runs exactly the width of its box, at its own width setting
  const fits = [...document.querySelectorAll('.fit')];
  function fit() {
    fits.forEach(el => {
      el.style.setProperty('--w', (el.dataset.w || 100) + '%'); el.style.fontSize = '100px';
      const r = document.createRange(); r.selectNodeContents(el);
      const w = r.getBoundingClientRect().width, W = el.parentElement.clientWidth - (parseFloat(getComputedStyle(el.parentElement).paddingLeft) || 0) - (parseFloat(getComputedStyle(el.parentElement).paddingRight) || 0);
      el.style.fontSize = Math.floor(100 * W / w * .985) + 'px';
    });
  }
  const go = () => { fit(); requestAnimationFrame(() => root.classList.add('ready')); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(go); setTimeout(go, 1500);
  addEventListener('resize', fit);
  // reveals
  const els = document.querySelectorAll('[data-r]');
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  } else els.forEach(e => e.classList.add('in'));
  // words light up as the paragraph passes the middle of the screen
  const words = [...document.querySelectorAll('.think__p .w')];
  const light = () => { const mid = innerHeight * .62; words.forEach(w => w.classList.toggle('on', still || w.getBoundingClientRect().top < mid)); };
  addEventListener('scroll', () => requestAnimationFrame(light), { passive: true }); light();
  // the preview that follows the cursor over the index
  const peek = document.querySelector('.peek'), img = peek && peek.querySelector('img');
  if (peek && matchMedia('(hover: hover) and (min-width: 901px)').matches) {
    let x = 0, y = 0, px = 0, py = 0, on = false;
    document.querySelectorAll('[data-peek]').forEach(a => {
      a.addEventListener('mouseenter', () => { img.src = a.dataset.peek; on = true; peek.classList.add('on'); });
      a.addEventListener('mouseleave', () => { on = false; peek.classList.remove('on'); });
    });
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => { px += (x - px) * .14; py += (y - py) * .14; peek.style.left = px + 'px'; peek.style.top = py + 'px'; requestAnimationFrame(loop); };
    loop();
  }
})();
