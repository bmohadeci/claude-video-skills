// Building blocks for paper-cut films. Everything is a pure function of time, so any frame can be rendered alone.
import * as THREE from 'three';
import { Film, W, H, TAU, clamp, ease, track, rng, image, canvas, texture, tint, cap, shadows } from './motion.js';

export { THREE, W, H, TAU, clamp, track, rng, image, canvas, texture, tint, cap, shadows };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const mix = (a, b, p) => a + (b - a) * p;
// one camera key: position, the point it looks at, roll (degrees), lens (degrees), aperture (blur)
export const cam = (px, py, pz, tx, ty, tz, roll = 0, fov = 45, ap = .04) => ({ px, py, pz, tx, ty, tz, roll, fov, ap });
const EASE = {};
export const k = (t, a, b, e = 'power3.out') => (EASE[e] || (EASE[e] = ease(e)))(clamp((t - a) / (b - a)));
export const hump = (t, at, d = .2) => { const p = (t - at) / d; return p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0; };

const FONT = new URL('./fonts/', import.meta.url).href;
for (const [family, src, o] of [
  ['PCHeavy', `local("Franklin Gothic Heavy"), url("${FONT}BricolageGrotesque-Variable.ttf")`, { weight: '200 800' }],
  ['PCCond', `local("Franklin Gothic Demi Cond"), url("${FONT}BricolageGrotesque-Variable.ttf")`, { weight: '200 800' }],
  ['PCSerif', `local("Bodoni MT Italic"), url("${FONT}InstrumentSerif-Italic.ttf")`, { style: 'italic' }],
]) document.fonts.add(await new FontFace(family, src, o).load());
export const F = { heavy: s => `800 ${s}px PCHeavy`, cond: s => `700 ${s}px PCCond`, serif: s => `italic ${s}px PCSerif` };

// word times from a voice: at('label', 51.8) = start of the "label" nearest 51.8 s. Without words.json it returns the number.
export const words = await fetch('words.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
const norm = s => s.toLowerCase().replace(/[^a-z0-9'-]/g, '');
export function at(word, near) {
  if (!words) return near;
  const c = words.words.filter(x => norm(x.w) === norm(word));
  if (!c.length) { console.error('no such word in words.json:', word); return near; }
  return c.reduce((a, b) => (Math.abs(b.s - near) < Math.abs(a.s - near) ? b : a)).s;
}

export const film = new Film();
export const I = {};
// load({hero: 'img/hero.png', ...}) -> I.hero
export const load = list => Promise.all(Object.entries(list).map(async ([n, url]) => { I[n] = await image(url); }));

export const painted = (img, o = {}) => new THREE.MeshBasicMaterial({ map: texture(img), fog: false, ...o });
export const plane = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
export const gloss = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .25, clearcoat: 1, ...o });
export const matte = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });
export const put = (parent, o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); parent.add(o); return o; };
export const size = (o, s) => o.scale.setScalar(Math.max(.0001, s));

// a set: scene + lights + its own camera
export function stage(bg, { fog = 0, env = .4, sky = 0xffe6cc, ground = 0x2a100c, amb = .8 } = {}) {
  const scene = film.set(new THREE.Scene(), bg, fog, env);
  scene.add(new THREE.HemisphereLight(sky, ground, amb));
  const spot = (colour, power, pos, look, angle = .6, shade = false) => {
    const l = new THREE.SpotLight(colour, power, 40, angle, .7, 2);
    l.position.set(...pos); l.target.position.set(...look);
    if (shade) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0004; l.shadow.normalBias = .02; }
    scene.add(l, l.target);
    return l;
  };
  return { scene, spot, camera: new THREE.PerspectiveCamera() };
}

// printed paper wall: a glow, with optional sun rays or halftone dots
export function backdrop(inner, mid, outer, { rays = 0, dots = 0, cy = .5 } = {}) {
  const [c, x] = canvas(1536, 1536), g = x.createRadialGradient(768, 1536 * cy, 10, 768, 1536 * cy, 900);
  g.addColorStop(0, inner); g.addColorStop(.4, mid); g.addColorStop(1, outer);
  x.fillStyle = g; x.fillRect(0, 0, 1536, 1536);
  if (rays) {
    x.fillStyle = `rgba(255,255,255,${rays})`;
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; x.beginPath(); x.moveTo(768, 1536 * cy); x.arc(768, 1536 * cy, 1300, a, a + TAU / 40); x.fill(); }
  }
  if (dots) {
    x.fillStyle = `rgba(0,0,0,${dots})`;
    for (let y = 0; y < 1536; y += 16) for (let X = (y / 16 % 2) * 8; X < 1536; X += 16) { x.beginPath(); x.arc(X, y, 3.2, 0, TAU); x.fill(); }
  }
  return c;
}

export function floor(a, b, reps = [22, 22], rough = .3) {
  const [c, x] = canvas(256, 256);
  x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.fillStyle = b; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128);
  const t = texture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...reps);
  const m = plane(40, 40, new THREE.MeshPhysicalMaterial({ map: t, roughness: rough, clearcoat: .4 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  return m;
}

// THE paper cut-out: a picture with a transparent background, a torn cream edge and a shadow. Stands on y = 0.
export function figure(name, height, { mono = false, edge = true, pivot = 0, seed = 1, paper = '#FFF6E6' } = {}) {
  const img = I[name], R = rng(seed), h = Math.min(1700, Math.max(1100, img.height)), w = Math.round(img.width * h / img.height), pad = edge ? 30 : 2;
  const [c, x] = canvas(w + 2 * pad, h + pad), [pic, p] = canvas(w, h);
  if (mono) p.filter = 'grayscale(1) contrast(1.15) brightness(.86)';
  p.drawImage(img, 0, 0, w, h); p.filter = 'none';
  if (edge) {
    const e = tint(pic, paper);
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, r = 6 + R() * 7; x.drawImage(e, pad + Math.cos(a) * r, pad + Math.sin(a) * r); }
  }
  x.drawImage(pic, pad, pad);
  const g = new THREE.PlaneGeometry(height * c.width / c.height, height);
  g.translate(0, height * (.5 - pivot), 0);
  const map = texture(c);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map, color: 0x4a4a4a, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .88, alphaTest: .5, side: THREE.DoubleSide, fog: false }));
  m.castShadow = true;
  return m;
}

// a whole picture as a print on the wall
export function poster(name, h, { border = true, glow = .85 } = {}) {
  const img = I[name], w = h * img.width / img.height, g = new THREE.Group();
  if (border) put(g, plane(w + .12, h + .12, matte(0x2a1a12)), 0, 0, -.02);
  const map = texture(img);
  put(g, plane(w, h, new THREE.MeshLambertMaterial({ map, color: 0x444444, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow, fog: false })), 0, 0, 0);
  return g;
}

// round sign face with text; use it on sign() or cap()
export function face(lines, { bg = '#D00A14', edge = '#7E0610', ink = '#F7EFE2' } = {}) {
  const [c, x] = canvas(1024, 1024), g = x.createRadialGradient(420, 340, 20, 512, 512, 640);
  g.addColorStop(0, bg); g.addColorStop(.6, bg); g.addColorStop(1, edge);
  x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  x.strokeStyle = ink; x.lineWidth = 22; x.beginPath(); x.arc(512, 512, 470, 0, TAU); x.stroke();
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach((l, i) => {
    let s = 230; x.font = F.heavy(s); s = Math.min(s, s * 760 / x.measureText(l).width); x.font = F.heavy(s);
    x.fillText(l, 512, 512 + (i - (lines.length - 1) / 2) * 215);
  });
  return c;
}

// round sign, pre-broken into shards: s.userData.broken(crack 0..1, burst 0..1)
export function sign(R0, art, { seed = 8 } = {}) {
  const map = texture(art), front = new THREE.MeshLambertMaterial({ map, color: 0x444444, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .8, fog: false }), side = matte(0xe9d9c6);
  const R = rng(seed), N = 13, levels = [0, .36, .7, 1], group = new THREE.Group(), bits = [];
  const pts = levels.map((l, j) => Array.from({ length: N }, (_, i) => {
    const a = (i + (j && j < 3 ? (R() - .5) * .75 : 0)) / N * TAU, r = l * R0 * (j && j < 3 ? .86 + R() * .26 : 1);
    return [Math.cos(a) * r, Math.sin(a) * r];
  }));
  for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) {
    const q = (i + 1) % N, poly = j ? [pts[j][i], pts[j + 1][i], pts[j + 1][q], pts[j][q]] : [[0, 0], pts[1][i], pts[1][q]];
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(poly.map(p => new THREE.Vector2(p[0] - cx, p[1] - cy))), { depth: .06, bevelEnabled: false });
    const P = geo.attributes.position, U = geo.attributes.uv;
    for (let n = 0; n < P.count; n++) U.setXY(n, (P.getX(n) + cx + R0) / (2 * R0), (P.getY(n) + cy + R0) / (2 * R0));
    const m = put(group, new THREE.Mesh(geo, [front, side]), cx, cy, 0), d = Math.hypot(cx, cy) || .1;
    bits.push({ m, cx, cy, dx: cx / d, dy: cy / d, out: R0 * (1.1 + R() * 1.7), z: R() * .9, r: [(R() - .5) * 5, (R() - .5) * 5, (R() - .5) * 2] });
  }
  group.userData.broken = (crack, burst) => {
    for (const b of bits) {
      b.m.position.set(b.cx * (1 + .03 * crack) + b.dx * b.out * burst, b.cy * (1 + .03 * crack) + b.dy * b.out * burst, b.z * burst);
      b.m.rotation.set(b.r[0] * burst, b.r[1] * burst, b.r[2] * burst);
    }
  };
  return group;
}
