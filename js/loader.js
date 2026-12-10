/* Pre-loader: the colour proof.
   The site's four colours run up the screen as a printer's colour bar, fall away, and leave the TGM.
   Then the full stop lands, and the page lifts in. About two seconds, once per visit.
   Reduced motion: the mark and its full stop, briefly, then away. */
(() => {
  const root = document.documentElement;
  const el = document.querySelector('.loader');
  let done;
  window.__loaderDone = new Promise((r) => { done = r; });
  // the page's motion script resolves this once its entrance is set up underneath
  window.__motionReady = new Promise((r) => { window.__motionReadyResolve = r; });
  const finish = () => { root.classList.remove('is-loading'); el && el.remove(); done(); };  // done() is safe to call twice

  let seen = false;
  try { seen = sessionStorage.getItem('tgm-loaded') === '1'; sessionStorage.setItem('tgm-loaded', '1'); } catch (e) {}
  if (!el || seen) { finish(); return; }

  root.classList.add('is-loading');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const loaded = new Promise((r) => { if (document.readyState === 'complete') r(); else addEventListener('load', r, { once: true }); });
  const step = (cls) => el.classList.add(cls);

  async function run() {
    if (reduce) {
      step('mark'); step('stop');
      await Promise.race([loaded, wait(1200)]);
      step('out'); await wait(120); finish(); return;
    }
    await wait(60);
    step('bars');            // the colour bar runs up
    await wait(1000);
    step('drop');            // and falls away
    await wait(350);
    step('mark');            // the TGM is underneath
    await wait(520);
    step('stop');            // full stop
    await Promise.race([Promise.all([loaded, wait(450)]), wait(2500)]);
    done();                  // the page sets up its entrance underneath
    await Promise.race([window.__motionReady, wait(1200)]);
    step('out');             // and lifts in as the loader goes
    await wait(950);
    finish();
  }
  run();
  setTimeout(() => { if (root.classList.contains('is-loading')) finish(); }, 7000);
})();
