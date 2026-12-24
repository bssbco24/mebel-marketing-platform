// 3D-вид кухни: строится из тех же модулей и размеров, что и цена.
import * as T from './vendor/three.module.js';

const LOOK = { bely: '#f3f1ec', dub: '#c49a68', emal: '#8fa18c' };
const DARK = '#25272b';

function grain(base, dark, w, h, lines) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  g.strokeStyle = dark;
  for (let i = 0; i < lines; i++) {
    const x = rnd() * w;
    g.globalAlpha = 0.05 + rnd() * 0.16; g.lineWidth = 0.6 + rnd() * 2.2;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 18 - 9, h / 3, x + rnd() * 18 - 9, h / 1.5, x + rnd() * 10 - 5, h); g.stroke();
  }
  return [c, g];
}
const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

export function createScene(host) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;
  host.append(renderer.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 60);
  scene.background = new T.Color('#e9e4db');
  scene.add(new T.HemisphereLight('#ffffff', '#ded8ce', 2.2));
  const sun = new T.DirectionalLight('#fffaf3', 2.0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 16 });
  scene.add(sun, sun.target);

  const mat = (color, rough = 0.7, extra) => new T.MeshStandardMaterial({ color, roughness: rough, ...extra });
  const [oak] = grain(LOOK.dub, '#7a4f28', 256, 512, 90);
  const [planks, g] = grain('#cdb292', '#8c6a48', 512, 512, 130);
  g.globalAlpha = 0.35; g.fillStyle = '#7d5f42';
  for (let x = 0; x < 512; x += 128) { g.fillRect(x, 0, 2, 512); g.fillRect(x, (x * 3) % 512, 128, 2); }
  const floorTex = tex(planks); floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(6, 4);
  const sky = Object.assign(document.createElement('canvas'), { width: 8, height: 128 }), sg = sky.getContext('2d');
  const gr = sg.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#bcd9ee'); gr.addColorStop(0.7, '#eef5f8'); gr.addColorStop(1, '#d5dfc9');
  sg.fillStyle = gr; sg.fillRect(0, 0, 8, 128);
  const m = {
    bely: mat(LOOK.bely, 0.75), dub: mat('#ffffff', 0.7, { map: tex(oak) }), emal: mat(LOOK.emal, 0.32),
    body: mat('#e6e2da'), dark: mat(DARK, 0.45), glass: mat('#121316', 0.12), steel: mat('#b9bdc1', 0.3, { metalness: 0.7 }), basin: mat('#7f8489', 0.4, { metalness: 0.5 }),
    ring: mat('#5a5d63', 0.5), top: mat('#4a4744', 0.45), splash: mat('#ddd6ca', 0.5), wall: mat('#ebe9e4', 0.95), floor: mat('#ffffff', 0.8, { map: floorTex }),
    frame: mat('#ffffff', 0.5), sky: new T.MeshBasicMaterial({ map: tex(sky) }),
  };
  let group = null, half = null, focus = new T.Vector3(), az = 0, el = 0.3, range = [0, 0], raf = 0;

  const draw = () => { raf = 0; if (renderer.domElement.width) renderer.render(scene, cam); };
  const later = () => { raf ||= requestAnimationFrame(draw); };
  function aim() {
    if (!half) return;
    const dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const corner = new T.Vector3();
    // Отодвигаем камеру, пока вся кухня не поместится в кадр.
    for (let d = 2.5; d < 16; d += 0.1) {
      cam.position.copy(focus).addScaledVector(dir, d); cam.lookAt(focus); cam.updateMatrixWorld();
      let fits = true;
      for (let i = 0; i < 8 && fits; i++) {
        corner.set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1).multiply(half).add(focus).project(cam);
        fits = Math.abs(corner.x) < 0.96 && Math.abs(corner.y) < 0.94 && corner.z < 1;
      }
      if (fits) break;
    }
    later();
  }
  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); aim();
  }
  new ResizeObserver(size).observe(host);

  // Поворот пальцем или мышью. Вертикальная прокрутка страницы на телефоне остаётся.
  let drag = null;
  host.addEventListener('pointerdown', e => { if (e.target === renderer.domElement) { drag = [e.clientX, e.clientY]; host.setPointerCapture(e.pointerId); } });
  host.addEventListener('pointermove', e => {
    if (!drag) return;
    turn(-(e.clientX - drag[0]) * 0.006, (e.clientY - drag[1]) * 0.004); drag = [e.clientX, e.clientY];
  });
  for (const t of ['pointerup', 'pointercancel']) host.addEventListener(t, () => { drag = null; });
  function turn(da, de) { az = Math.min(range[1], Math.max(range[0], az + da)); el = Math.min(0.75, Math.max(0.12, el + de)); aim(); }

  function show(p) {
    const same = group && group.userData.place === `${p.a}x${p.b}`;
    if (group) { scene.remove(group); group.traverse(o => o.geometry?.dispose()); }
    group = new T.Group(); group.userData.place = `${p.a}x${p.b}`;
    const front = m[p.facade], A = p.a / 1000, B = p.b / 1000;
    const add = (geo, material, x, y, z, shadow = true) => {
      const o = new T.Mesh(geo, material); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; group.add(o); return o;
    };
    // u — вдоль стены от угла, v — от стены в комнату.
    const on = wall => (material, u, y, v, w, h, d, shadow) => wall === 'a'
      ? add(new T.BoxGeometry(w, h, d), material, u + w / 2, y + h / 2, v + d / 2, shadow)
      : add(new T.BoxGeometry(d, h, w), material, v + d / 2, y + h / 2, u + w / 2, shadow);
    const G = 0.0025, H = 2.6;

    const x0 = B ? 0 : -0.55, x1 = A + 0.55, z1 = B ? B + 0.55 : 2.3;
    const fl = add(new T.PlaneGeometry(x1 - x0 + 0.1, Math.max(z1, 2.3) + 0.1), m.floor, (x0 + x1) / 2, 0, Math.max(z1, 2.3) / 2 - 0.05, false); fl.rotation.x = -Math.PI / 2;
    add(new T.BoxGeometry(x1 - x0 + 0.1, H, 0.1), m.wall, (x0 + x1) / 2 - (B ? 0.05 : 0), H / 2, -0.05, false);
    if (B) add(new T.BoxGeometry(0.1, H, z1), m.wall, -0.05, H / 2, z1 / 2, false);

    const door = (put, u, y, v, w, h, drawers) => {
      if (drawers) {
        const hs = [0.18, (h - 0.18) / 2, (h - 0.18) / 2]; let top = y + h;
        for (const q of hs) { top -= q; put(front, u + G, top + G, v, w - 2 * G, q - 2 * G, 0.02); put(m.dark, u + w / 2 - 0.09, top + q - 0.05, v + 0.02, 0.18, 0.012, 0.022); }
      } else {
        const n = w > 0.6 ? 2 : 1, dw = w / n;
        for (let i = 0; i < n; i++) put(front, u + i * dw + G, y + G, v, dw - 2 * G, h - 2 * G, 0.02);
      }
    };
    const bar = (put, u, y, v, h) => put(m.dark, u, y, v, 0.012, h, 0.022);

    for (const wall of B ? ['a', 'b'] : ['a']) {
      const put = on(wall), L = p[wall] / 1000, tall = p.lower[wall].find(q => q.kind === 'fridge');
      const from = B ? 0.9 : 0, to = tall ? tall.x / 1000 : L;
      put(m.body, from, 0.1, 0.02, to - from, 0.71, 0.54);
      put(m.dark, B ? 0.5 : 0, 0, 0.02, to - (B ? 0.5 : 0), 0.1, 0.48);
      put(m.top, wall === 'b' ? 0.6 : 0, 0.81, 0, to - (wall === 'b' ? 0.6 : 0), 0.04, 0.6);
      put(m.splash, 0, 0.85, 0.001, to, 0.6, 0.008, false);
      for (const q of p.lower[wall]) {
        const u = q.x / 1000, w = q.w / 1000, c = u + w / 2;
        if (q.kind === 'fridge') {
          put(m.body, u, 0, 0.02, w, 2.17, 0.54); door(put, u, 0.1, 0.56, w, 0.72); door(put, u, 0.82, 0.56, w, 1.35);
          bar(put, u + 0.045, 0.58, 0.58, 0.2); bar(put, u + 0.045, 0.88, 0.58, 0.3); continue;
        }
        if (q.kind === 'hob') {
          put(front, u + G, 0.1 + G, 0.56, w - 2 * G, 0.11, 0.02); put(m.glass, u + G, 0.215, 0.56, w - 2 * G, 0.595 - G, 0.022);
          put(m.steel, u + 0.07, 0.7, 0.6, w - 0.14, 0.014, 0.014); put(m.steel, u + G, 0.76, 0.5601, w - 2 * G, 0.045, 0.024);
          put(m.glass, u + 0.01, 0.85, 0.05, w - 0.02, 0.006, 0.5);
          for (const [du, v, r] of [[-0.14, 0.18, 0.08], [0.14, 0.18, 0.1], [-0.14, 0.42, 0.1], [0.14, 0.42, 0.08]]) {
            const ring = add(new T.TorusGeometry(r, 0.003, 6, 40), m.ring, wall === 'a' ? c + du : v, 0.858, wall === 'a' ? v : c + du, false); ring.rotation.x = Math.PI / 2;
          }
          continue;
        }
        door(put, u, 0.1, 0.56, w, 0.71, q.kind === 'drawers');
        if (q.kind === 'dw') put(m.dark, c - 0.12, 0.75, 0.58, 0.24, 0.012, 0.022);
        else if (q.kind !== 'drawers') w > 0.6 ? (bar(put, c - 0.05, 0.58, 0.58, 0.16), bar(put, c + 0.04, 0.58, 0.58, 0.16)) : bar(put, u + w - 0.05, 0.58, 0.58, 0.16);
        if (q.kind === 'sink') {
          put(m.steel, c - 0.25, 0.85, 0.1, 0.5, 0.005, 0.4); put(m.basin, c - 0.22, 0.852, 0.14, 0.44, 0.005, 0.33);
          const at = (v, y) => (wall === 'a' ? [c, y, v] : [v, y, c]);
          add(new T.CylinderGeometry(0.012, 0.014, 0.26, 16), m.steel, ...at(0.08, 0.98));
          const arc = add(new T.TorusGeometry(0.075, 0.011, 10, 24, Math.PI), m.steel, ...at(0.155, 1.11)); if (wall === 'a') arc.rotation.y = Math.PI / 2;
        }
      }
      if (p.gaps[wall]) put(front, to - p.gaps[wall] / 1000, 0.1, 0.56, p.gaps[wall] / 1000, 0.71, 0.018);
      for (const q of p.upper[wall]) {
        const u = q.x / 1000, w = q.w / 1000, hood = q.kind === 'hood', y = hood ? 1.57 : 1.45, h = 2.17 - y;
        put(m.body, u, y, 0.01, w, h, 0.31); door(put, u, y, 0.32, w, h);
        if (hood) { put(m.steel, u + 0.01, 1.52, 0.02, w - 0.02, 0.05, 0.34); }
      }
      const win = p.site.window?.[0] === wall ? p.site.window : null;
      if (win) {
        const u = win[1] / 1000, w = (win[2] - win[1]) / 1000;
        put(m.frame, u, 0.95, 0.002, w, 1.35, 0.02, false); 
        for (const [a, b] of [[u + 0.05, w / 2 - 0.075], [u + w / 2 + 0.025, w / 2 - 0.075]]) put(m.sky, a, 1, 0.012, b, 1.25, 0.014, false);
        put(m.frame, u - 0.04, 0.925, 0, w + 0.08, 0.03, 0.16);
      }
    }
    if (B) {
      const a = on('a'), b = on('b');
      a(m.body, 0, 0.1, 0.02, 0.9, 0.71, 0.54); b(m.body, 0.56, 0.1, 0.02, 0.34, 0.71, 0.54);
      door(a, 0.58, 0.1, 0.56, 0.32, 0.71); door(b, 0.58, 0.1, 0.56, 0.32, 0.71); bar(a, 0.85, 0.58, 0.58, 0.16);
      if (p.uppers) {
        a(m.body, 0, 1.45, 0.01, 0.6, 0.72, 0.31); b(m.body, 0.32, 1.45, 0.01, 0.28, 0.72, 0.31);
        door(a, 0.34, 1.45, 0.32, 0.26, 0.72); door(b, 0.34, 1.45, 0.32, 0.26, 0.72);
      }
    }
    scene.add(group);
    sun.position.set(A * 0.75 + 1.4, 4.2, 4.2); sun.target.position.set(A / 2, 0.6, 0.3);
    half = new T.Vector3(A / 2 + 0.1, 1.15, B ? B / 2 : 0.35);
    focus.set(A / 2, 1.1, B ? B / 2 : 0.3);
    range = B ? [0.12, 1.35] : [-0.95, 0.95];
    if (!same) { az = B ? 0.62 : -0.42; el = B ? 0.36 : 0.2; }
    size();
  }
  return { show, turn };
}
