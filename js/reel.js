/* The opening reel: one mark, made of whatever the job needs.
   The TGM holds its shape and its place; every cut it is made of something else, and says so.
   All of it is already on the site: the construction, plaster, lacquer, chrome, the site's words,
   rubber, the work, the red pen, the four colours, ink, pressed paper. Then the mark and its full stop.
   It only runs while you can see it. Reduced motion: the last frame, still. */
(() => {
  const reel = document.querySelector('.reel');
  if (!reel) return;
  const scenes = [...reel.querySelectorAll('.sc')];
  const N = scenes.length;
  const capEl = reel.querySelector('.reel__made b'), subEl = reel.querySelector('.reel__made small'), nEl = reel.querySelector('.reel__n');
  const bar = document.querySelector('.bar');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');

  let k = 0, timer = null, visible = true, started = false;
  // the geometry and the ending linger; words and the work get a beat longer; the rest cut
  const hold = (i) => {
    const c = scenes[i].className;
    if (c.includes('sc--build')) return 1800;
    if (c.includes('sc--end')) return 2600;
    if (/sc--(words|work|paper|pen)/.test(c)) return 1100;
    return 900;
  };
  const atTop = () => { const r = reel.getBoundingClientRect(); return r.bottom > 40 && r.top < 30; };
  const paintBar = () => { if (bar && atTop()) bar.style.color = scenes[k].dataset.fg; };
  const show = (i) => {
    scenes[k].classList.remove('on'); k = i; scenes[k].classList.add('on');
    reel.style.setProperty('--fg', scenes[k].dataset.fg);
    capEl.textContent = scenes[k].dataset.cap; subEl.textContent = scenes[k].dataset.sub;
    nEl.textContent = pad(k + 1) + ' / ' + pad(N);
    paintBar();
  };
  const tick = () => { show((k + 1) % N); timer = setTimeout(tick, hold(k)); };
  const play = () => { if (reduce || timer || !visible || document.hidden) return; timer = setTimeout(tick, hold(k)); };
  const stop = () => { clearTimeout(timer); timer = null; };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && started ? play() : stop(); }).observe(reel);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  // the header keeps reading against whatever is behind it (this runs after the page's own tint)
  addEventListener('scroll', paintBar, { passive: true });
  show(reduce ? N - 1 : 0);
  // start once the pre-loader has gone
  (window.__loaderDone || Promise.resolve()).then(() => setTimeout(() => { started = true; play(); }, 600));
})();
