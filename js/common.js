/* TGMEDIA 2027 — openings. Shared behaviour.
   1. The pen: on each screen, when it's properly in view, handwritten notes are drawn from a red dot.
      data-pen="note"   a handwritten note; data-from = the element its line starts from (a .stop)
      data-pen="circle" a loose loop round some words
      data-pen="under"  a line under some words
   2. The travelling full stop: one red dot that holds still while a screen scrolls away,
      then settles on the next screen's full stop (.stop.anchor). */
(() => {
  const html = document.documentElement;
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motion) html.classList.add('zoom');
  // on phones the screens stack tall, so the full stops stay where they are
  const narrow = matchMedia('(max-width:700px)').matches;
  if (narrow) html.classList.add('fs-off');
  const NS = 'http://www.w3.org/2000/svg';
  const R = (a, b) => a + Math.random() * (b - a);

  function box(el, host) {
    const r = el.getBoundingClientRect(), h = host.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
  }
  function path(svg, d, ms, delay = 0) {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.appendChild(p);
    if (!motion) return 0;
    const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: ms, delay, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
    return ms + delay;
  }
  function loop(b) {
    const cx = b.x + b.w / 2, cy = b.y + b.h * .55, rx = b.w / 2 + b.h * .3, ry = b.h * .62, a0 = R(2.7, 3.3), p = [];
    for (let i = 0; i <= 60; i++) { const a = a0 + (i / 60) * Math.PI * 2.2, k = 1 + Math.sin(i * .45) * .025 + (i / 60) * .05; p.push(`${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`); }
    return 'M' + p.join(' L');
  }
  function edit(screen) {
    let svg = screen.querySelector(':scope > .ink');
    if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'ink'); svg.setAttribute('aria-hidden', 'true'); screen.appendChild(svg); }
    svg.innerHTML = '';
    let t = 450;
    screen.querySelectorAll('[data-pen]').forEach((el) => {
      if (getComputedStyle(el).display === 'none') return;
      const kind = el.dataset.pen, b = box(el, screen);
      if (kind === 'circle') { t = path(svg, loop(b), 900, t) + 150; return; }
      if (kind === 'under') { const y = b.y + b.h * .96; t = path(svg, `M${b.x - 4},${y} Q${b.x + b.w / 2},${y + R(-2, 6)} ${b.x + b.w + 8},${y + R(-3, 3)}`, 600, t) + 150; return; }
      if (kind === 'note') {
        const from = el.dataset.from && screen.querySelector(el.dataset.from);
        if (from && !narrow) {
          const f = box(from, screen), sx = f.x + f.w / 2, sy = f.y + f.h / 2;
          let ex = b.x - 10, ey = b.y + b.h * .55, mx, my;
          if (ex >= sx - 8) { mx = (sx + ex) / 2 + R(-20, 20); my = Math.max(sy, ey) + Math.abs(ex - sx) * .18; }
          else {
            // the note sits under the dot: drop to its nearest top corner rather than run through the words
            ex = Math.min(Math.max(sx - 30, b.x + 6), b.x + b.w - 6); ey = (b.y > sy ? b.y - 2 : b.y + b.h + 2);
            mx = sx + (ex < sx ? 18 : -18); my = (sy + ey) / 2;
          }
          t = path(svg, `M${sx},${sy} Q${mx},${my} ${ex},${ey}`, 650, t);
        }
        el.style.animationDelay = (motion ? t : 0) + 'ms';
        el.classList.add('on');
        t += 700;
      }
    });
  }

  // screens come in once
  const screens = [...document.querySelectorAll('.screen')];
  const seen = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.intersectionRatio > .5 && !seen.has(e.target)) { seen.add(e.target); e.target.classList.add('in'); Promise.all([document.fonts.ready, window.__loaderDone || Promise.resolve()]).then(() => edit(e.target)); }
  }), { threshold: [0, .5, .9] });
  screens.forEach((s) => io.observe(s));
  let rw = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 30) return; rw = innerWidth; seen.forEach((s) => edit(s)); });

  // the bar takes the colour of whatever screen is underneath it
  const bar = document.querySelector('.bar');
  // the header takes the colour of whatever is under it: screens, plain sections and the footer
  const zones = [...document.querySelectorAll('main > *, .foot')];
  const tint = () => { let cur = zones[0]; zones.forEach((z) => { if (z.getBoundingClientRect().top <= 30) cur = z; }); if (bar && cur) bar.style.color = getComputedStyle(cur).color; };
  addEventListener('scroll', tint, { passive: true }); tint();

  // the travelling full stop
  if (!motion || narrow) return;
  const anchors = screens.map((s) => s.querySelector('.stop.anchor'));
  if (anchors.filter(Boolean).length < 1) return;
  const fs = document.createElement('i'); fs.className = 'fs'; fs.setAttribute('aria-hidden', 'true'); document.body.appendChild(fs);
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const c = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width }; };
  function frame() {
    let i = 0;
    screens.forEach((s, k) => { if (s.getBoundingClientRect().top <= 2) i = k; });
    let a = anchors[i], j = i + 1; while (j < screens.length && !anchors[j]) j++;
    const b = anchors[j];
    if (!a) { fs.style.opacity = 0; requestAnimationFrame(frame); return; }
    const s = screens[i].getBoundingClientRect();
    const f = b ? Math.min(1, Math.max(0, -s.top / s.height)) : 0;
    const A = c(a), B = b ? c(b) : A, e = ease(f);
    const d = A.d + (B.d - A.d) * e;
    fs.style.opacity = 1;
    fs.style.background = getComputedStyle(e < .5 ? a : (b || a)).backgroundColor;
    fs.style.width = fs.style.height = d + 'px';
    fs.style.transform = `translate(${A.x + (B.x - A.x) * e - d / 2}px,${A.y + (B.y - A.y) * e - d / 2}px)`;
    requestAnimationFrame(frame);
  }
  document.fonts.ready.then(frame);
})();
