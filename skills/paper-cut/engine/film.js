// Joins the sets into one film: at each join the camera dives into a circle of one set and comes out of a circle of the next.
import { THREE, film, k, mix, clamp, F, W, canvas } from './kit.js';

const CH = ['px', 'py', 'pz', 'tx', 'ty', 'tz', 'roll', 'fov', 'ap'];
const blend = (a, b, p) => { const o = { ...a }; for (const n of CH) o[n] = mix(a[n], b[n], p); return o; };

// sets: [[set, start seconds], ...]   shakes: [[time, amount .02-.09], ...]   rows, credits: see drawWords
export function run({ sets, duration, shakes = [], rows = [], credits = [], tag = '', accent = '#D00A14', loops = false }) {
  const DUR = Math.round(duration * 30) / 30, DIVE = .46, OPEN = .27, SETTLE = .62;
  const S = sets.map(([set, start], i) => ({ ...set, start, until: i < sets.length - 1 ? sets[i + 1][1] : DUR + 1 }));

  function view(i, t) {
    const s = S[i];
    let v = s.track(t);
    v.up = [0, 1, 0];
    const life = loops ? Math.min(1, t / .6, Math.max(0, (DUR - t) / .8)) : 1;      // a little drift; none at a loop point
    v.px += Math.sin(t * 2.1) * .018 * life; v.py += Math.cos(t * 1.7) * .014 * life;
    for (const [a, amp] of shakes) {
      const d = t - a;
      if (d < 0 || d > .45) continue;
      const f = amp * Math.exp(-d / .09);
      v.px += Math.sin(d * 88) * f; v.py += Math.cos(d * 71) * f; v.roll += Math.sin(d * 60) * f * 14;
    }
    if (i > 0 && t < s.start + SETTLE) {
      const e = s.entry, p = e.p(), d = new THREE.Vector3(...e.dir).normalize(), q = k(t, s.start - OPEN, s.start + SETTLE, 'power2.inOut');
      const from = { px: p.x + d.x * e.d, py: p.y + d.y * e.d, pz: p.z + d.z * e.d, tx: p.x, ty: p.y, tz: p.z, roll: e.roll || 0, fov: e.fov || 48, ap: 0 };
      v = { ...blend(from, v, q), up: [0, 1, 0] };
    }
    if (i < S.length - 1 && t > s.until - DIVE) {
      const e = s.exit, p = e.p(), q = k(t, s.until - DIVE, s.until, 'power2.in');
      const d = new THREE.Vector3(v.px - p.x, v.py - p.y, v.pz - p.z).normalize();
      const to = { px: p.x + d.x * e.d, py: p.y + d.y * e.d, pz: p.z + d.z * e.d, tx: p.x, ty: p.y, tz: p.z, roll: e.roll || 0, fov: e.fov || 45, ap: 0 };
      const aim = k(t, s.until - DIVE, s.until - .06, 'power2.out');               // look at the circle before flying into it
      const o = blend(v, to, q);
      for (const n of ['tx', 'ty', 'tz']) o[n] = mix(v[n], to[n], aim);
      o.up = v.up; v = o;
    }
    return v;
  }
  function state(t) {
    let i = S.length - 1;
    while (i > 0 && t < S[i].start) i--;
    const s = S[i];
    s.update(t); s.scene.updateMatrixWorld(true);
    const out = { a: { scene: s.scene, cam: s.camera, v: view(i, t) }, whip: 0 };
    if (i < S.length - 1 && t >= s.until - OPEN) {
      const n = S[i + 1], q = k(t, s.until - OPEN, s.until, 'power2.in');
      n.update(t); n.scene.updateMatrixWorld(true);
      out.b = { scene: n.scene, cam: n.camera, v: view(i + 1, t) };
      out.portal = { point: s.exit.p(), px: Math.max(.01, 1230 * q), rim: s.exit.rim || accent };
      out.whip = q;
    } else if (i > 0) out.whip = 1 - clamp((t - s.start) / .3);
    return out;
  }
  function overlay(x, t) {
    if (tag) {
      x.save(); x.translate(56, 150); x.font = F.cond(32); x.textBaseline = 'middle';
      x.fillStyle = 'rgba(247,239,226,.95)'; x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 8; x.fillText(tag, 0, 2); x.restore();
    }
    drawWords(x, t, rows, credits, accent);
  }
  Object.assign(window, { DURATION: DUR, GPU: film.gpu, JOINS: S.slice(1).map(s => s.start), renderFrame: async (t, n = 24) => film.frame(t, n, state, overlay) });
  S.forEach((s, i) => { s.update(s.start); film.aim(s.camera, view(i, s.start + .7), [0, 0], [0, 0]); film.r.compile(s.scene, s.camera); });
  window.isReady = true;
}

// Headline words, printed on slips of paper. One row:
//   { a: start, b: end, text, y, size, style, x = 540, rot = 0, slam, instant, count, hit, strike }
// slam = drops in from big; instant = already there on frame 0; count = number that rolls up; hit = time of a small bump; strike = time it is crossed out
const [, measure] = canvas(8, 8);
export function drawWords(x, t, rows, credits, accent) {
  const CREAM = '#F7EFE2', INK = '#17110E';
  const STYLE = {
    serif: { font: 'serif', ink: '#FFFFFF', stroke: true }, heavy: { font: 'heavy', ink: CREAM, stroke: true }, accent: { font: 'heavy', ink: '#FFFFFF', bg: accent },
    cream: { font: 'heavy', ink: accent, bg: CREAM }, paper: { font: 'cond', ink: INK, bg: CREAM }, slip: { font: 'serif', ink: INK, bg: CREAM },
    yellow: { font: 'heavy', ink: INK, bg: '#FFD23E' }, stamp: { font: 'heavy', ink: '#FF2A2E', box: true },
  };
  for (const r0 of rows) {
    const r = { x: 540, rot: 0, style: 'heavy', ...r0 };
    if (t < r.a - .02 || t >= r.b) continue;
    const s = STYLE[r.style] || STYLE.heavy;
    const q = r.instant ? 1 : k(t, r.a - .02, r.a + (r.slam ? .17 : .22), r.slam ? 'power3.out' : 'back.out(2.2)');
    const out = k(t, r.b - .1, r.b, 'power2.in');
    let z = (r.slam ? 2.1 - 1.1 * q : .55 + .45 * q) * (1 + .12 * out);
    if (r.hit) z *= 1 + .12 * Math.sin(clamp((t - r.hit) / .26) * Math.PI);
    const text = r.count ? Math.round(r.count * k(t, r.a, r.a + 1.1, 'power2.out')).toLocaleString('en-US') : r.text;
    let px = r.size;
    measure.font = F[s.font](px);
    let tw = measure.measureText(r.count ? r.count.toLocaleString('en-US') : text).width;
    const max = r.maxW || (s.bg || s.box ? 860 : 900);
    if (tw > max) { px *= max / tw; tw = max; }
    x.save();
    x.translate(r.x, r.y + (1 - Math.min(1, q)) * (r.slam ? 0 : 34));
    x.rotate((r.rot + (1 - q) * (r.slam ? -6 : 3)) * Math.PI / 180); x.scale(z, z);
    x.globalAlpha = clamp(q * 1.6) * (1 - out);
    const blur = (1 - clamp(q)) * 10;
    if (blur > .6) x.filter = `blur(${blur.toFixed(1)}px)`;
    const bh = px * 1.1, bw = tw + px * .42;
    if (s.bg) {
      x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 22; x.shadowOffsetY = 8;
      x.fillStyle = s.bg; x.fillRect(-bw / 2, -bh / 2, bw, bh); x.shadowColor = 'transparent';
    }
    if (s.box) { x.strokeStyle = s.ink; x.lineWidth = 14; x.strokeRect(-bw / 2, -bh / 2, bw, bh); }
    x.font = F[s.font](px); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (!s.bg) { x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 18; x.shadowOffsetY = 5; }
    if (s.stroke) { x.strokeStyle = 'rgba(20,10,8,.8)'; x.lineWidth = 4; x.strokeText(text, 0, px * .05); }
    x.fillStyle = s.ink; x.fillText(text, 0, px * .05);
    if (r.strike && t > r.strike) {
      const p = k(t, r.strike, r.strike + .16, 'power2.out');
      x.strokeStyle = '#FFD23E'; x.lineWidth = 14; x.beginPath(); x.moveTo(-bw / 2, bh * .12); x.lineTo(-bw / 2 + bw * p, bh * (.12 - .24 * p)); x.stroke();
    }
    x.restore();
  }
  for (const [a, b, text] of credits) {
    if (t < a || t >= b) continue;
    x.save(); x.font = F.cond(28); const cw = x.measureText(text).width + 28;
    x.fillStyle = 'rgba(20,12,10,.8)'; x.fillRect((W - cw) / 2, 1410, cw, 42);
    x.textAlign = 'center'; x.fillStyle = '#FFFFFF'; x.fillText(text, W / 2, 1440); x.restore();
  }
}
