/* Motion, with GSAP.
   One vocabulary across the site: lines rise out of a mask, pictures open like a shutter,
   lists come in row by row. Quick in, no bounce, nothing loops. The header steps aside when
   you scroll down and comes back when you scroll up. With reduced motion, everything is simply there. */
(() => {
  const root = document.documentElement;

  // the clock in the header and the menu: Warwick time, to the minute
  const clocks = document.querySelectorAll('[data-clock]');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' });
  const tick = () => clocks.forEach((c) => { c.textContent = fmt.format(new Date()); });
  tick(); setInterval(tick, 15000);

  // what I'm up to right now, going by Warwick time
  const statuses = document.querySelectorAll('[data-status]');
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: 'numeric', hourCycle: 'h23' });
  const status = () => {
    const p = Object.fromEntries(parts.formatToParts(new Date()).map((x) => [x.type, x.value]));
    const d = p.weekday, h = +p.hour;
    const weekend = d === 'Sat' || d === 'Sun';
    let s;
    if ((d === 'Fri' && h >= 21) || (d === 'Sat' && (h < 6 || h >= 21)) || (d === 'Sun' && h < 6)) s = 'Gone raving. Back Monday.';
    else if (weekend) s = 'Weekend. Back Monday. Email anyway.';
    else if (h >= 9 && h < 18) s = 'In the studio. Say hello.';
    else if (h >= 18 && h < 23) s = 'Off the clock. Email anyway.';
    else s = 'Asleep. Probably.';
    statuses.forEach((el) => { el.textContent = s; });
  };
  status(); setInterval(status, 60000);

  // for anyone reading the source
  console.log('%cLooking at the source? Good. hello@tgmedia.uk', 'font: 600 14px/1.4 sans-serif; color: #0212EE');

  // the menu (phones and small screens)
  const btn = document.querySelector('.bar__menu');
  const menu = document.getElementById('menu');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined';
  let open = false, tl = null;

  function setMenu(next) {
    open = next;
    btn.setAttribute('aria-expanded', String(open));
    root.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      if (hasGsap && !reduce) {
        tl && tl.kill();
        tl = gsap.timeline()
          .fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .6, ease: 'expo.inOut' })
          .fromTo(menu.querySelectorAll('.menu__list a'), { yPercent: 110 }, { yPercent: 0, duration: .7, ease: 'expo.out', stagger: .06 }, '-=.25')
          .fromTo(menu.querySelector('.menu__foot'), { opacity: 0 }, { opacity: 1, duration: .4 }, '-=.4');
      }
      menu.querySelector('a').focus();
    } else {
      const done = () => { menu.hidden = true; };
      if (hasGsap && !reduce) {
        tl && tl.kill();
        tl = gsap.timeline({ onComplete: done }).to(menu, { clipPath: 'inset(0 0 100% 0)', duration: .5, ease: 'expo.inOut' });
      } else done();
      btn.focus();
    }
  }
  if (btn && menu) {
    btn.addEventListener('click', () => setMenu(!open));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setMenu(false); });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches && open) setMenu(false); });
  }

  if (!hasGsap) { root.classList.remove('gsap'); window.__motionReadyResolve && window.__motionReadyResolve(); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);

  // the page changes colour as you scroll, easing from one section's ground to the next
  const TONES = {
    paper:  { bgc: '#F2EFE7', fg: '#141414', deep: '#141414' },
    blush:  { bgc: '#F4D2DC', fg: '#141414', deep: '#141414' },
    cobalt: { bgc: '#2A44D6', fg: '#F2EFE7', deep: '#CFD5FF' },
    cherry: { bgc: '#D3281F', fg: '#F2EFE7', deep: '#FFD9D4' },
  };
  const zones = [...document.querySelectorAll('[data-bg]')];
  if (zones.length) {
    root.classList.add('blend');
    const first = TONES[zones[0].dataset.bg] || TONES.paper;
    gsap.set(root, { '--bgc': first.bgc, '--fg': first.fg, '--deep': first.deep });
    let current = zones[0].dataset.bg;
    const to = (name) => {
      if (name === current || !TONES[name]) return;
      current = name;
      const t = TONES[name];
      gsap.to(root, { '--bgc': t.bgc, '--fg': t.fg, '--deep': t.deep, duration: reduce ? 0 : .9, ease: 'power2.out', overwrite: true });
    };
    zones.forEach((z) => ScrollTrigger.create({
      trigger: z, start: 'top 55%', end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive) to(z.dataset.bg); },
    }));
  }

  if (reduce) window.__motionReadyResolve && window.__motionReadyResolve();
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const ease = 'expo.out';

    // live-now cards start tilted back and straighten as the screen arrives
    document.querySelectorAll('.card__stage').forEach((st, i) => {
      gsap.fromTo(st, { rotateX: 32, rotateZ: -4 + i * 2, y: 80, transformPerspective: 1400 }, {
        rotateX: 0, rotateZ: 0, y: 0, ease: 'none',
        scrollTrigger: { trigger: st.closest('.screen') || st, start: 'top 95%', end: 'top 15%', scrub: .6 },
      });
    });
    document.querySelectorAll('.card__phone').forEach((ph) => {
      gsap.fromTo(ph, { yPercent: 14 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: ph.closest('.card'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // the phone in each mockup drifts a little against the desktop as you scroll
    document.querySelectorAll('.mock__phone').forEach((ph) => {
      gsap.fromTo(ph, { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: ph.closest('.mock'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // the header steps aside on the way down
    const bar = document.querySelector('.bar');
    ScrollTrigger.create({
      start: 120, end: 'max',
      onUpdate: (self) => { if (!open) bar.classList.toggle('bar--away', self.direction === 1); },
      onLeaveBack: () => bar.classList.remove('bar--away'),
    });

    Promise.all([document.fonts.ready, window.__loaderDone || Promise.resolve()]).then(() => {
      // headlines: each line rises out of its own mask
      document.querySelectorAll('.mline, .lead, .next b').forEach((el) => {
        const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
        gsap.from(split.lines, {
          yPercent: 105, duration: 1.1, ease, stagger: .08,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });

      // small text and blocks: a short lift
      ScrollTrigger.batch('.rise', {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease, stagger: .08, overwrite: true }),
      });
      gsap.set('.rise', { opacity: 0 });

      // pictures open like a shutter, top to bottom, and settle
      document.querySelectorAll('.photo, .mock__desk').forEach((el) => {
        const img = el.querySelector('img');
        const t = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
        t.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.inOut' })
         .fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.6, ease }, 0);
      });

      // lists: row by row
      document.querySelectorAll('.rows').forEach((list) => {
        gsap.from(list.querySelectorAll('li > a, li > .row'), {
          yPercent: 100, duration: .9, ease, stagger: .05,
          scrollTrigger: { trigger: list, start: 'top 85%', once: true },
        });
        gsap.from(list.querySelectorAll('li'), {
          '--rule': 0, duration: 1.1, ease: 'expo.inOut', stagger: .05,
          scrollTrigger: { trigger: list, start: 'top 85%', once: true },
        });
      });

      ScrollTrigger.refresh();
      window.__motionReadyResolve && window.__motionReadyResolve();
    });
  });
})();
