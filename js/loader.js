/* Pre-loader: the kit.
   A flick through a creative director's kit, half photographed, half in technical drawings: the pencil,
   the camera, the loupe, the decks, the drum machine, the espresso. Each gets its name and a line.
   Then the TGM is pressed into the paper, like letterpress: made of whatever the job needs. Once per visit; click or press a key to skip.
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
  const R = (root.dataset.root || '') + 'img/kit/';

  // the kit, half photographed and half drawn: file, name, line, ground (p paper, b blush, c cobalt, r cherry)
  const KIT = [
    ['pencil.svg', 'Pencil', 'Where every job starts.', 'p'],
    ['camera.webp', 'Camera', 'Thirty-six chances.', 'p'],
    ['sketchbook.svg', 'Sketchbook', 'Ideas. Bad ones included.', 'p'],
    ['record.webp', 'Twelve-inch', 'Research, technically.', 'b'],
    ['loupe.svg', 'Loupe', 'Closer than anyone asked.', 'p'],
    ['headphones.webp', 'Headphones', 'Saturday, then Monday.', 'p'],
    ['swatches.svg', 'Swatches', 'Four colours. Took weeks.', 'p'],
    ['turntable.webp', 'Turntable', 'The other desk.', 'p'],
    ['scalpel.svg', 'Scalpel', 'Cut it. Then cut it again.', 'c'],
    ['instant.webp', 'Instant camera', 'Proof, instantly.', 'p'],
    ['type.svg', 'Metal type', 'Type, the heavy way.', 'k'],
    ['mixer.webp', 'Mixer', 'Balance, mostly.', 'p'],
    ['marker.svg', 'Marker', 'Thick line, quick decision.', 'p'],
    ['cassette.webp', 'Cassette', 'Side A: ideas. Side B: better ones.', 'r'],
    ['brush.svg', 'Brush', 'When the screen isn\u2019t enough.', 'p'],
    ['drummachine.webp', 'Drum machine', 'Sixteen pads, no excuses.', 'p'],
    ['clapper.svg', 'Clapperboard', 'Take two.', 'p'],
    ['mic.svg', 'Microphone', 'One, two.', 'b'],
    ['cdj.webp', 'Decks', 'Reading the room.', 'p'],
    ['rule.svg', 'Rule', 'Straight lines, mostly.', 'k'],
    ['tape.svg', 'Masking tape', 'Holds the moodboard together.', 'p'],
    ['laptop.svg', 'Laptop', 'Where it all ends up.', 'c'],
    ['redpen.svg', 'Red pen', 'Notes.', 'p'],
    ['espresso.webp', 'Espresso', 'Double. It\u2019s a big job.', 'p'],
  ];
  const N = KIT.length;
  const pad = (n) => String(n).padStart(2, '0');

  const stage = el.querySelector('.kit__stage');
  const num = el.querySelector('[data-num]'), name = el.querySelector('[data-name]'), line = el.querySelector('[data-line]');
  // photographs as images; drawings inline, so they use the page's type and colours
  const ready = [];
  const imgs = KIT.map(([f]) => {
    let el;
    if (f.endsWith('.svg')) {
      el = document.createElement('div'); el.className = 'kit__svg';
      ready.push(fetch(R + f).then((r) => r.text()).then((s) => { el.innerHTML = s; }).catch(() => {}));
    } else {
      el = new Image(); el.src = R + f; el.alt = ''; el.decoding = 'async';
      ready.push(el.decode ? el.decode().catch(() => {}) : Promise.resolve());
    }
    stage.appendChild(el); return el;
  });
  const crop = el.querySelector('.crop'), runLine = el.querySelector('.kit__run i');
  // the crop marks sit round whatever is being looked at
  const frameTo = (r, pad) => Object.assign(crop.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
  const rnd = (a, b) => a + Math.random() * (b - a);
  const show = (k) => {
    imgs.forEach((im, j) => im.classList.toggle('on', j === k));
    // flicked by hand: never quite square
    const im = imgs[k]; im.style.setProperty('--r', rnd(-3.2, 3.2).toFixed(2) + 'deg'); im.style.setProperty('--x', rnd(-7, 7).toFixed(1) + 'px'); im.style.setProperty('--y', rnd(-5, 5).toFixed(1) + 'px');
    runLine.style.transform = `scaleX(${(k + 1) / N})`;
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
    await Promise.race([Promise.all(ready.slice(0, 6)), wait(900)]);
    frameTo(stage.getBoundingClientRect(), 14);
    step('is-in');
    for (let k = 0; k < N && !skip; k++) {
      show(k);
      // a beat on the first, then quick, and it slows into the espresso
      const left = N - 1 - k;
      await wait(k === 0 ? 420 : left === 0 ? 620 : left === 1 ? 260 : left === 2 ? 180 : 115);
    }
    step('is-kitout');          // the kit clears, and the crop marks close in on where the mark will land
    el.dataset.g = 'p';
    { const a = el.querySelector('.loader__mark').getBoundingClientRect(), b = el.querySelector('.loader__pen').getBoundingClientRect();
      const l = Math.min(a.left, b.left), tp = Math.min(a.top, b.top);
      frameTo({ left: l, top: tp, width: Math.max(a.right, b.right) - l, height: Math.max(a.bottom, b.bottom) - tp }, 24); }
    await wait(skip ? 120 : 520);
    step('is-mark');            // the TGM is pressed into the paper
    await wait(skip ? 300 : 620);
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
