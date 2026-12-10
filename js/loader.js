/* Pre-loader: the kit.
   A flick through a creative director's kit, every piece cast in the site's own materials
   (plaster, lacquer, chrome, rubber, cobalt): the pencil, the loupe, the swatches, the camera,
   the decks, the drum machine, the espresso. Each gets its name and a line. Then the TGM:
   made of whatever the job needs. Once per visit; click or press a key to skip.
   Reduced motion: the mark and its full stop, briefly, then away. */
(() => {
  const root = document.documentElement;
  const el = document.querySelector('.loader');
  let done;
  window.__loaderDone = new Promise((r) => { done = r; });
  // the page's motion script resolves this once its entrance is set up underneath
  window.__motionReady = new Promise((r) => { window.__motionReadyResolve = r; });
  const finish = () => { root.classList.remove('is-loading'); el && el.remove(); done(); };

  let seen = false;
  try { seen = sessionStorage.getItem('tgm-loaded') === '1'; sessionStorage.setItem('tgm-loaded', '1'); } catch (e) {}
  if (!el || seen) { finish(); return; }

  root.classList.add('is-loading');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const loaded = new Promise((r) => { if (document.readyState === 'complete') r(); else addEventListener('load', r, { once: true }); });
  const step = (cls) => el.classList.add(cls);
  const R = (root.dataset.root || '') + 'img/tools/';

  // the kit: file, name, line, ground (p paper, b blush, c cobalt, r cherry)
  const KIT = [
    ['pencil', 'Pencil', 'Where every job starts.', 'p'],
    ['sketchbook', 'Sketchbook', 'Ideas. Bad ones included.', 'p'],
    ['record', 'Twelve-inch', 'Research, technically.', 'p'],
    ['loupe', 'Loupe', 'Closer than anyone asked.', 'b'],
    ['swatches', 'Swatches', 'Four colours. Took weeks.', 'p'],
    ['headphones', 'Headphones', 'Saturday, then Monday.', 'p'],
    ['scalpel', 'Scalpel', 'Cut it. Then cut it again.', 'p'],
    ['camera', 'Camera', 'Thirty-six chances.', 'c'],
    ['turntable', 'Turntable', 'The other desk.', 'p'],
    ['type', 'Metal type', 'Type, the heavy way.', 'p'],
    ['marker', 'Marker', 'Thick line, quick decision.', 'p'],
    ['mixer', 'Mixer', 'Balance, mostly.', 'r'],
    ['instant', 'Instant camera', 'Proof, instantly.', 'p'],
    ['brush', 'Brush', 'When the screen isn’t enough.', 'p'],
    ['cassette', 'Cassette', 'Side A: ideas. Side B: better ones.', 'p'],
    ['clapper', 'Clapperboard', 'Take two.', 'b'],
    ['rule', 'Rule', 'Straight lines, mostly.', 'p'],
    ['drummachine', 'Drum machine', 'Sixteen pads, no excuses.', 'p'],
    ['tape', 'Masking tape', 'Holds the moodboard together.', 'p'],
    ['mic', 'Microphone', 'One, two.', 'c'],
    ['laptop', 'Laptop', 'Where it all ends up.', 'p'],
    ['cdj', 'Decks', 'Reading the room.', 'p'],
    ['redpen', 'Red pen', 'Notes.', 'p'],
    ['espresso', 'Espresso', 'Double. It’s a big job.', 'p'],
  ];
  const N = KIT.length;
  const pad = (n) => String(n).padStart(2, '0');

  const stage = el.querySelector('.kit__stage');
  const num = el.querySelector('[data-num]'), name = el.querySelector('[data-name]'), line = el.querySelector('[data-line]');
  const imgs = KIT.map(([f]) => {
    const i = new Image(); i.src = R + f + '.webp'; i.alt = ''; i.decoding = 'async';
    stage.appendChild(i); return i;
  });
  const show = (k) => {
    imgs.forEach((im, j) => im.classList.toggle('on', j === k));
    const [, n, l, g] = KIT[k];
    num.textContent = pad(k + 1) + ' / ' + N; name.textContent = n; line.textContent = l;
    el.dataset.g = g;
  };

  let skip = false;
  const skipper = () => { skip = true; };
  addEventListener('pointerdown', skipper, { once: true });
  addEventListener('keydown', skipper, { once: true });

  async function run() {
    if (reduce) {
      step('is-kitout'); step('is-mark'); step('is-stop');
      await Promise.race([loaded, wait(1200)]);
      step('is-out'); await wait(120); finish(); return;
    }
    // the first few need to be ready; the rest arrive while they play
    await Promise.race([Promise.all(imgs.slice(0, 6).map((i) => i.decode ? i.decode().catch(() => {}) : 0)), wait(800)]);
    step('is-in');
    for (let k = 0; k < N && !skip; k++) {
      show(k);
      // a beat on the first, then quick, and it slows into the espresso
      const left = N - 1 - k;
      await wait(k === 0 ? 420 : left === 0 ? 620 : left === 1 ? 260 : left === 2 ? 180 : 115);
    }
    step('is-kitout');          // the kit clears
    el.dataset.g = 'p';
    await wait(skip ? 80 : 260);
    step('is-mark');            // the TGM: made of whatever the job needs
    await wait(skip ? 200 : 560);
    step('is-stop');            // full stop
    await Promise.race([Promise.all([loaded, wait(skip ? 100 : 650)]), wait(2500)]);
    done();                  // the page sets up its entrance underneath
    await Promise.race([window.__motionReady, wait(1200)]);
    step('is-out');             // and lifts in as the loader goes
    await wait(950);
    finish();
  }
  run();
  setTimeout(() => { if (root.classList.contains('is-loading')) finish(); }, 9000);
})();
