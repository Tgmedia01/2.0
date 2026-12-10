/* One TGM for the whole page.
   It's cast in plaster when you arrive (it pours out of the flat logo), then travels with you:
   as one screen hands over to the next, it moves to the next screen's spot, turns side-on,
   changes what it's made of while its face is away, and turns back. On the last screen it shrinks onto the full stop.
   The label in the corner says what it's made of, like a caption in a show.
   It never spins, never follows the cursor about, and isn't a button. */
import * as THREE from 'three';
import { SVGLoader } from './addons/SVGLoader.js';

const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const MAT = {
  plaster: { color: '#ECE7DE', metalness: 0, roughness: .92, clearcoat: 0, env: .8 },
  lacquer: { color: '#C80A06', metalness: 0, roughness: .2, clearcoat: 1, env: .9 },
  chrome: { color: '#f2f2f2', metalness: 1, roughness: .12, clearcoat: 0, env: 1.25 },
  rubber: { color: '#151515', metalness: 0, roughness: .72, clearcoat: .08, env: .4 },
  mint: { color: '#3FC1BB', metalness: 0, roughness: .2, clearcoat: 1, env: .9 },
  lemon: { color: '#FED141', metalness: 0, roughness: .22, clearcoat: 1, env: .9 },
};

const screens = [...document.querySelectorAll('.screen')].filter((s) => s.querySelector('[data-slot]'));
const slots = screens.map((s) => s.querySelector('[data-slot]'));
const cap = document.querySelector('.objcap');

async function start() {
  if (!screens.length) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'gl'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch { html.classList.add('nogl'); return; }
  document.body.appendChild(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1e6, 1e6);

  // a plain studio: one big soft window top left, a hard horizon for the chrome to catch
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512;
  const g = ec.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#ffffff'], [.35, '#d8d5cf'], [.52, '#b4b0a9'], [.6, '#2a2826'], [.7, '#121110'], [1, '#7a756e']].forEach(([o, c]) => sky.addColorStop(o, c));
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#fff'; g.fillRect(120, 70, 260, 170); g.fillRect(700, 130, 140, 60);
  const et = new THREE.CanvasTexture(ec); et.mapping = THREE.EquirectangularReflectionMapping; et.colorSpace = THREE.SRGBColorSpace;
  scene.environment = pmrem.fromEquirectangular(et).texture;
  // one light for everything on the page: the TGM's shadow and the prints' shadows both fall down and to the right
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-500, 700, 900); scene.add(key); scene.add(key.target);
  key.castShadow = false; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 9; key.shadow.bias = -.0006;
  Object.assign(key.shadow.camera, { near: 1, far: 6000 });
  // the page itself catches the shadow, so the mark sits on the paper rather than floating in front of it
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: .24 }));
  floor.visible = false; // no drop shadow on the mark: it sits flat on the page, lit by the page's own colour
  // light bounced back off whatever colour the page is
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, .55); scene.add(hemi);
  const HEX = { paper: '#F2EFE7', blush: '#F4D2DC', cobalt: '#2A44D6', cherry: '#D3281F' };
  const bgs = screens.map((s) => new THREE.Color(HEX[s.dataset.bg] || '#F2EFE7'));
  const bounce = new THREE.Color();
  const rim = new THREE.DirectionalLight(0xffffff, .5); rim.position.set(700, -200, 300); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, .12));

  const mat = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide });
  const ca = new THREE.Color(), cb = new THREE.Color();
  function blend(a, b, e) {
    const A = MAT[a] || MAT.plaster, B = MAT[b] || A;
    mat.color.copy(ca.set(A.color)).lerp(cb.set(B.color), e);
    mat.metalness = A.metalness + (B.metalness - A.metalness) * e;
    mat.roughness = A.roughness + (B.roughness - A.roughness) * e;
    mat.clearcoat = A.clearcoat + (B.clearcoat - A.clearcoat) * e;
    mat.envMapIntensity = A.env + (B.env - A.env) * e;
  }

  const data = new SVGLoader().parse(await (await fetch(document.documentElement.dataset.root + 'img/tgm.svg')).text());
  const inner = new THREE.Group();
  data.paths.forEach((p) => SVGLoader.createShapes(p).forEach((sh) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 30, bevelEnabled: true, bevelThickness: 4, bevelSize: 2.2, bevelSegments: 6, curveSegments: 24 }), mat); inner.add(m); }));
  inner.scale.set(1, -1, 1);
  const c = new THREE.Box3().setFromObject(inner).getCenter(new THREE.Vector3());
  inner.position.set(-c.x, -c.y, -c.z);
  const mark = new THREE.Group(); mark.add(inner); scene.add(mark);

  function size() {
    renderer.setSize(innerWidth, innerHeight, false);
    Object.assign(camera, { left: -innerWidth / 2, right: innerWidth / 2, top: innerHeight / 2, bottom: -innerHeight / 2 });
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();

  // where a slot wants the mark: centre and width in px
  function want(el) {
    const r = el.getBoundingClientRect();
    if (el.classList.contains('stop')) return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * .9 };
    const w = Math.min(r.width, r.height / (122.47 / 381.79));
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w };
  }
  const ease = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

  let tx = 0, ty = 0, lx = 0, ly = 0;
  if (!reduce) addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - .5) * .14; ty = (e.clientY / innerHeight - .5) * .08; }, { passive: true });

  let lastCap = '';
  const t0 = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const t = reduce ? 99 : (now - t0) / 1000;

    // which screen we're on, and how far through handing over to the next
    let i = 0;
    screens.forEach((s, k) => { if (s.getBoundingClientRect().top <= 1) i = k; });
    const r = screens[i].getBoundingClientRect();
    const f = Math.min(1, Math.max(0, -r.top / r.height));
    const j = Math.min(screens.length - 1, i + 1);
    const e = j === i ? 0 : ease((f - .18) / .62);

    const a = want(slots[i]), b = want(slots[j]);
    const x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e, w = a.w + (b.w - a.w) * e;
    // it turns side-on halfway, and changes material while you can't see its face
    blend(slots[i].dataset.mat, slots[j].dataset.mat, ease((e - .42) / .16));

    // cast: on arrival the plaster pours out of the flat logo
    const cast = reduce ? 1 : ease((t - .3) / 1.6);
    const s = w / 381.79;
    // it floats: a slow bob, a few pixels, like something hanging in the sky
    const bob = reduce ? 0 : Math.sin(t * .9) * Math.min(10, w * .012);
    mark.position.set(x - innerWidth / 2, innerHeight / 2 - y + bob, 0);
    mark.scale.set(s, s, s * Math.max(.02, cast));
    mark.visible = w > 10;

    // shadow: the page sits a little behind the mark; the light travels with it
    const gap = w * .1;
    floor.position.set(mark.position.x, mark.position.y, -gap);
    floor.scale.set(innerWidth * 3, innerHeight * 3, 1);
    key.target.position.copy(mark.position);
    key.position.set(mark.position.x - 500, mark.position.y + 700, 900);
    const half = Math.max(400, w * .75);
    Object.assign(key.shadow.camera, { left: -half, right: half, top: half, bottom: -half }); key.shadow.camera.updateProjectionMatrix();
    hemi.groundColor.copy(bounce.copy(bgs[i]).lerp(bgs[j], e));

    lx += (tx - lx) * .04; ly += (ty - ly) * .04;
    const sway = reduce ? 0 : Math.sin(t * .52) * .06;
    const turn = reduce ? 0 : Math.sin(Math.PI * e) * 1.4;
    const tiltA = +(slots[i].dataset.tilt || 0), tiltB = +(slots[j].dataset.tilt || 0);
    mark.rotation.set(-.12 + ly + Math.sin(Math.PI * e) * .12 + (1 - cast) * .5, .3 + lx + sway + turn - (1 - cast) * .3, tiltA + (tiltB - tiltA) * e);

    // the caption: what it's made of right now
    // no caption until the first screen with a TGM is actually in view
    const early = screens[0].getBoundingClientRect().top > innerHeight * .45;
    if (cap && early) cap.style.opacity = 0;
    if (cap && !early) {
      const lbl = (e < .5 ? slots[i] : slots[j]).dataset.label || '';
      if (lbl !== lastCap) { cap.querySelector('dd').textContent = lbl; lastCap = lbl; }
      cap.style.opacity = lbl ? (1 - Math.min(1, Math.abs(e - .5) < .25 ? 1 - Math.abs(e - .5) * 4 : 0)).toFixed(2) : 0;
    }
    renderer.render(scene, camera);
    html.classList.add('gl-on');
  }
  requestAnimationFrame(frame);
}
start();
