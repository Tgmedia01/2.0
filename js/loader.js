/* Pre-loader: crate digging.
   A crate of twelve-inches, flicked through fast. Every sleeve is TGMEDIA: the sites, Tom,
   the TGM in each of the site's materials, the palette, the notes. The dig stops on TGM 001,
   the record comes up out of its sleeve, the crate drops away, and the record lands as the
   full stop after the TGM. Then the page lifts in. Once per visit; click or press a key to skip.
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
  const R = (root.dataset.root || '') + 'img/crate/';

  // the catalogue, front of the crate first
  const CRATE = [
    ['02', 'TGM 002', 'Chrome', '#2A44D6'],
    ['03', 'TGM 003', 'Alpine MI', '#F4D2DC'],
    ['04', 'TGM 004', 'Tom.', '#141414'],
    ['05', 'TGM 005', 'Plaster', '#D3281F'],
    ['06', 'TGM 006', 'Bar Studios', '#F2EFE7'],
    ['07', 'TGM 007', 'Gone raving', '#141414'],
    ['08', 'TGM 008', 'Lacquer', '#F4D2DC'],
    ['09', 'TGM 009', 'Purple Granite', '#D3281F'],
    ['10', 'TGM 010', 'Warwick, since 2019', '#F2EFE7'],
    ['11', 'TGM 011', 'Lightfoot', '#2A44D6'],
    ['12', 'TGM 012', 'Lemon', '#141414'],
    ['13', 'TGM 013', 'The room', '#141414'],
    ['14', 'TGM 014', 'Cornerstone', '#F2EFE7'],
    ['15', 'TGM 015', 'Rubber', '#2A44D6'],
    ['16', 'TGM 016', 'Made by hand', '#F4D2DC'],
    ['17', 'TGM 017', 'The palette', '#F2EFE7'],
    ['18', 'TGM 018', 'The Hair Room', '#FED141'],
    ['19', 'TGM 019', 'Notes', '#D3281F'],
    ['001', 'TGM 001', 'Creative direction / Art direction', '#141414'],
  ];

  const stack = el.querySelector('.crate__stack');
  const cat = el.querySelector('[data-cat]'), ttl = el.querySelector('[data-ttl]');
  const imgs = [];
  const sleeves = CRATE.map(([f, , , bg], i) => {
    const s = document.createElement('div');
    s.className = 'sleeve'; s.style.background = bg;
    if (f === '001') {
      const rec = new Image(); rec.src = R + 'record.webp'; rec.alt = ''; rec.className = 'disc'; s.appendChild(rec); imgs.push(rec);
      s.style.background = 'none';
    }
    const im = new Image(); im.src = R + f + '.webp'; im.alt = ''; im.decoding = 'async'; im.className = 'art';
    s.appendChild(im); imgs.push(im);
    s.style.zIndex = String(CRATE.length - i);
    stack.appendChild(s);
    return s;
  });
  const last = sleeves[sleeves.length - 1];
  const disc = last.querySelector('.disc');

  // where each sleeve sits: the front one at 0, the rest stepping back and up
  const place = (front) => sleeves.forEach((s, i) => {
    const k = i - front;
    if (k < 0) return;
    s.style.setProperty('--k', k);
    s.classList.toggle('deep', k > 6);
  });
  const read = (i) => { cat.textContent = CRATE[i][1]; ttl.textContent = CRATE[i][2]; };

  let skip = false;
  const skipper = () => { skip = true; };
  addEventListener('pointerdown', skipper, { once: true });
  addEventListener('keydown', skipper, { once: true });

  async function land() {
    // the record leaves the crate and becomes the full stop after the TGM
    const stop = el.querySelector('.loader__stop');
    const a = disc.getBoundingClientRect(), b = stop.getBoundingClientRect();
    const fly = disc.cloneNode();
    fly.className = 'loader__disc';
    Object.assign(fly.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    el.appendChild(fly);
    disc.style.visibility = 'hidden';
    setTimeout(() => step('mark'), 380);  // the TGM comes up once the record is on its way
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const sc = b.width / a.width;
    await fly.animate([
      { transform: 'translate(0,0) rotate(0deg) scale(1)' },
      { transform: `translate(${dx}px,${dy}px) rotate(200deg) scale(${sc})` },
    ], { duration: 820, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished;
    step('stop');
    fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
  }

  async function run() {
    if (reduce) {
      step('mark'); step('stop');
      await Promise.race([loaded, wait(1200)]);
      step('out'); await wait(120); finish(); return;
    }
    place(0); read(0);
    // give the front of the crate a moment to arrive
    await Promise.race([Promise.all(imgs.slice(0, 8).map((i) => i.decode ? i.decode().catch(() => {}) : 0)), wait(700)]);
    step('in');
    await wait(380);
    // the dig: quick, quicker, then it slows as it finds the one
    const n = sleeves.length - 1;
    for (let i = 0; i < n && !skip; i++) {
      sleeves[i].classList.add('flip');
      place(i + 1); setTimeout(read, 110, i + 1);
      const left = n - i;
      await wait(left <= 1 ? 340 : left <= 2 ? 230 : left <= 3 ? 160 : i < 2 ? 140 : 92);
    }
    if (skip) { sleeves.slice(0, n).forEach((s) => s.classList.add('flip')); place(n); read(n); }
    await wait(skip ? 120 : 240);
    step('pull');            // the record comes up out of its sleeve
    await wait(skip ? 300 : 560);
    step('drop');            // the crate goes
    await wait(skip ? 100 : 160);
    await land();            // the record lands as the full stop
    await Promise.race([Promise.all([loaded, wait(skip ? 100 : 300)]), wait(2500)]);
    done();                  // the page sets up its entrance underneath
    await Promise.race([window.__motionReady, wait(1200)]);
    step('out');             // and lifts in as the loader goes
    await wait(950);
    finish();
  }
  run();
  setTimeout(() => { if (root.classList.contains('is-loading')) finish(); }, 9000);
})();
