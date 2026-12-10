/* The opening: what gets made, one word at a time.
   Each word rises out of its line; the line widens or narrows to fit, so the red full stop always
   finds the end of the word. It lands on "Whatever", and the pen writes the rest.
   It only runs while you can see it. Reduced motion: "Whatever." and the note, still. */
(() => {
  const line = document.querySelector('.hero__line');
  if (!line) return;
  const hero = line.closest('.hero');
  const words = [...line.querySelectorAll('.w')];
  const N = words.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0, timer = null, visible = true, started = false;

  const fit = () => { line.style.setProperty('--ww', words[k].offsetWidth + 'px'); };
  const go = (i) => {
    const prev = words[k];
    prev.classList.remove('on'); prev.classList.add('out');
    k = i; const next = words[k];
    // the incoming word starts below the line, without animating there
    next.classList.add('reset'); next.classList.remove('out'); next.classList.remove('on');
    void next.offsetWidth; next.classList.remove('reset'); next.classList.add('on');
    fit();
    // once the old word has gone up and out, put it back below the line, quietly
    setTimeout(() => { if (prev !== words[k]) { prev.classList.add('reset'); prev.classList.remove('out'); void prev.offsetWidth; prev.classList.remove('reset'); } }, 700);
  };
  // each word holds for a beat; the last one stays longer
  const hold = (i) => (i === N - 1 ? 3200 : i === 0 ? 1600 : 1150);
  const tick = () => { go((k + 1) % N); timer = setTimeout(tick, hold(k)); };
  const play = () => { if (reduce || timer || !visible || document.hidden) return; timer = setTimeout(tick, hold(k)); };
  const stop = () => { clearTimeout(timer); timer = null; };

  if (reduce) { words[0].classList.remove('on'); k = N - 1; words[k].classList.add('on'); }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
  addEventListener('resize', fit);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && started ? play() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  // start once the pre-loader has gone
  (window.__loaderDone || Promise.resolve()).then(() => setTimeout(() => { started = true; play(); }, 900));
})();
