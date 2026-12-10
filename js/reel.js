/* The opening reel. The TGM holds still in the middle and the world cuts around it:
   its construction, a room, the wordmark, scale, a lens, the grid, outlines, Tom, the spec, colour, the name.
   Hard cuts, like an identity film. It only runs while you can see it.
   Reduced motion: the construction, still. */
(() => {
  const reel = document.querySelector('.reel');
  if (!reel) return;
  const scenes = [...reel.querySelectorAll('.sc')];
  const bar = document.querySelector('.bar');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0, timer = null, visible = true, started = false;
  // how long each scene holds: the construction lingers, the rest cut quickly
  const hold = (i) => (i === 0 ? 1700 : i === scenes.length - 1 ? 1300 : 640);
  const atTop = () => reel.getBoundingClientRect().bottom > 40 && reel.getBoundingClientRect().top < 30;
  const paintBar = () => { if (bar && atTop()) bar.style.color = scenes[k].dataset.fg; };
  const show = (i) => {
    scenes[k].classList.remove('on'); k = i; scenes[k].classList.add('on');
    reel.style.setProperty('--fg', scenes[k].dataset.fg);
    paintBar();
  };
  const tick = () => { show((k + 1) % scenes.length); timer = setTimeout(tick, hold(k)); };
  const play = () => { if (reduce || timer || !visible || document.hidden) return; timer = setTimeout(tick, hold(k)); };
  const stop = () => { clearTimeout(timer); timer = null; };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && started ? play() : stop(); }).observe(reel);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  // the header keeps reading against whatever scene is behind it (this runs after the page's own tint)
  addEventListener('scroll', paintBar, { passive: true });
  show(0);
  // start once the pre-loader has gone
  (window.__loaderDone || Promise.resolve()).then(() => setTimeout(() => { started = true; play(); }, 700));
})();
