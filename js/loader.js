/* Pre-loader.
   A quick flick through the work, the faces and the colours, a frame at a time, like a stack of
   prints being shuffled, then it lands on the TGM and lifts away to show the page.
   Runs once per visit (per browser tab session). Reduced motion: a short, still mark, then away. */
(() => {
  const root = document.documentElement;
  const el = document.querySelector('.loader');
  let done;
  window.__loaderDone = new Promise((r) => { done = r; });
  const finish = () => { root.classList.remove('is-loading'); el && el.remove(); done(); };

  let seen = false;
  try { seen = sessionStorage.getItem('tgm-loaded') === '1'; sessionStorage.setItem('tgm-loaded', '1'); } catch (e) {}
  if (!el || seen) { finish(); return; }

  root.classList.add('is-loading');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = el.querySelector('.loader__stage');
  const end = el.querySelector('.loader__end');

  // the stack: real work, real photographs, the palette, and lines from the site
  const R = root.dataset.root || '';
  const img = (src, cls = '') => ({ img: R + 'img/loader/' + src, cls });
  const card = (text, cls) => ({ text, cls });
  const stack = [
    img('alpine-mi.webp'),
    card('Tom.', 'c-cobalt big'),
    img('tom-golden.webp', 'tall'),
    img('bar-studios.webp'),
    card('Warwick, since 2019', 'c-blush'),
    img('purple-granite.webp'),
    img('crowd.webp'),
    card('Most of it started with a conversation.', 'c-cherry'),
    img('lightfoot.webp'),
    img('tom-whitetee.webp', 'tall'),
    card('Chrome. For Saturdays.', 'c-ink'),
    img('cornerstone.webp'),
    img('gone-raving.webp'),
    img('ml-event.webp'),
    card('What are you up to?', 'c-cobalt'),
    img('tom-selfie.webp', 'tall'),
    img('hair-room.webp'),
  ];

  const frames = stack.map((s) => {
    const f = document.createElement('div');
    f.className = 'loader__frame ' + (s.cls || '');
    if (s.img) { const i = new Image(); i.src = s.img; i.alt = ''; i.decoding = 'async'; f.appendChild(i); }
    else f.textContent = s.text;
    stage.appendChild(f);
    return f;
  });

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const loaded = new Promise((r) => { if (document.readyState === 'complete') r(); else addEventListener('load', r, { once: true }); });
  const imagesReady = Promise.all([...stage.querySelectorAll('img')].map((i) => i.decode ? i.decode().catch(() => {}) : null));

  async function run() {
    if (!reduce) {
      await Promise.race([imagesReady, wait(900)]);
      // a frame every 95ms, with the odd hold, like a hand flicking through
      for (let k = 0; k < frames.length; k++) {
        frames.forEach((f, j) => { f.classList.toggle('on', j === k); });
        await wait(k % 6 === 5 ? 190 : 95);
      }
      frames.forEach((f) => f.classList.remove('on'));
    }
    end.classList.add('on');
    // hold on the mark until the page has loaded, never longer than 2.5s more
    await Promise.race([Promise.all([loaded, wait(reduce ? 400 : 750)]), wait(2500)]);
    el.classList.add('out');
    await wait(reduce ? 150 : 950);
    finish();
  }
  run();
  // a safety net: never trap anyone behind the loader
  setTimeout(() => { if (root.classList.contains('is-loading')) finish(); }, 7000);
})();
