// _bcn.ts — shared kit for the example reel (Barcelona's free New Year show). Not a scene: no build().
//
// UNITS. Everything is placed at scene units (540 × 960) with `x`, `y` = the point where it stands on the ground
// (centre of the base unless noted) and drawn in METRES scaled by `ppm` (scene units per metre). `line` = main line
// width in scene units (default per part), inner detail is half of that. `fade: [colour, 0..1]` tints a part toward
// the haze. Static parts draw once; animated ones return draw(...) or set(...). All of it is a pure function of its
// arguments (seeded), so scrubbing is safe. Put drawings in a group with ink.filter; keep fireworks, glows, drones out.
//
// COLOURS   C (kit palette), HERO (the traveller's look), CROWD (six muted winter looks), winterLook(i)
// SKY       duskSky(parent, defs, { horizon?=655, top?=-60, bottom?=1020, clouds?, seed? }) → draw(t)
//           cloud(parent, x, y, w, op?)   glow(parent, defs, x, y, r, colour, op?, ry?) → ellipse (set 'opacity')
// PLACES    palauNacional(parent, defs, { x, y, ppm, detail?: 'full'|'small', line?, fade?, lit? }) → { G, lit(u) }   180 m wide, 72 m tall, front
//           palauSide(parent, defs, { x, y, ppm, line?, fade? })   side elevation, x = front (left) edge, 118 m deep
//           palauSilhouette(parent, { x, y, ppm, colour, side? })   flat shape for far views
//           palauDome(parent, defs, { x, y, ppm })   only the great dome from its cornice up (s07, s08); y = base of the drum (32 m level)
//           venetianTower(parent, defs, { x, y, ppm, line?, fade?, side?: { vx, vy, depth? } })   47 m; `side` shows the face
//               toward the vanishing point (vx, vy in scene units), depth 0..1 (default 0.035)
//           fourColumns(parent, defs, { x, y, ppm, gap? })   20 m Ionic columns, x = middle of the row
//           cascadeStairs(parent, defs, { x, y, w, h, flights?, wTop? })   terraces and stairs, front view, scene units, y = foot
// GREENERY  tree(parent, defs, { x, y, ppm, kind?: 'oak'|'pine'|'cypress'|'palm', h?, seed?, fade?, line? })
//           foliage(parent, defs, { x0, x1, y, size, seed?, fade?, line?, rise?(x) })   a bank of tree crowns, scene units
// STREET    streetClock(parent, defs, { x, y, ppm, h?=3.9, dial?=0.95 }) → { G, set(hours, minutes), dial: [x, y, r] }
//           clockFace(parent, defs, { x, y, r, numerals?, line? }) → { G, set(hours, minutes) }   scene units, also for wall clocks
//           lampPost(parent, defs, { x, y, ppm, heads?: 1|3, h?=5.2, lit?, fade? }) → { G, lit(u) }
//           hillGate(parent, defs, { x, y, ppm, left?=3, right?=3 }) → { G, set({ open, lock }), lockAt }   2.4 m mesh fence, 2.2 m gate;
//               x = the gate's hinge (left) post; open 1 → 0 swings it shut, lock 0 → 1 drops the shackle; panels each side (2.5 m each)
//           shadow(parent, defs, x, y, rx, ry, op?)   soft contact shadow, scene units
// SHOW      fireworks(parent, defs, bursts, { pw?=1, smoke?=true }) → draw(t) → flash 0..1
//               burst: { t0, x, y, r, col, col2?, kind?: 'peony'|'chrys'|'willow'|'palm'|'ring'|'crackle', n?, life?, seed?, from?: [x,y], climb?, smoke?: false }
//               t0 may be negative (already open at t = 0; best look at age 0.35 to 0.9 s)
//           FW colours: FW.sun, FW.tang, FW.white, FW.rose
//           drones(parent, defs, { from: P[], to: P[], cols?, size? }) → draw(t, u)   u 0 → 1 morphs cloud to shape
//           dronePoints.star(n, cx, cy, R) / .sparkle / .ring / .cloud(n, cx, cy, rx, ry, seed)
// PEOPLE    personBack(parent, { x, y, ppm, look, h?, line? }) → { G, draw(pose) }
//               pose: { x?, y?, ppm?, l?, r?: 'down'|'pocket'|'phone'|'up', walk?: cycles, sway?, turn?: -1..1, scarf?: flutter }
//           personSide(parent, { x, y, ppm, look, dir?: 1|-1, h?, line? }) → { G, draw(pose), handAt }
//               pose: { x?, y?, legs?: 'stand'|'walk'|'run'|'sit', u?: cycles, near?, far?: ArmSpec, lean?, head?: degrees, wind?: 0..1, t? }
//               ArmSpec: 'down'|'swing'|'pocket'|'hip'|'strap'|'phone'|'hold'|'clasp'|'lap' or { to: [x, y] metres from the feet, hand? }
//               walk covers 1.24 m a cycle, run 2.3 m: move x by STRIDE.walk / STRIDE.run × ppm × u × dir so feet don't slide
//               sit: seat height 0.46 m, x = hips; draw the seat first
//           personTop(parent, defs, { x, y, ppm, look, rot?, phone? }) → group   head and shoulders from above, facing -y
//           hero(parent, { view: 'back'|'side'|'top', ... same options }) → same returns, in the traveller's look
//           crowdBack(parent, { rows: [{ y, ppm, x0, x1, gap }], seed?, phones?=0.25, skip?(x, y), line? }) → draw(t)
import { g, el, metreGroup, ctx, shape, detail, fill, line, contactShadow, linGrad, radGrad, rr, rr2, ell, poly, tube, spline, shadeOf, lightOf, mix, f, OUT, clamp, lerp, wDet, wMain, type Ctx, type P } from '../../../parts/core.ts';
import { headProfile, type Look, type HairStyle } from '../../../parts/people.ts';
import { hand, type HandPose } from '../../../parts/hands.ts';
import { joint } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { BCN } from '../theme.ts';

export { g, el, metreGroup, ctx, shape, detail, fill, line, linGrad, radGrad, rr, rr2, ell, poly, tube, spline, shadeOf, lightOf, mix, f, OUT, clamp, lerp, hand, seeded };
export type { Ctx, P };
type Fade = [string, number];
type D = SVGDefsElement;

export const C = {
  ...BCN, stoneL: '#FBEBD0', white: '#FFF6E6', slate: '#A3A6BC', slateD: '#8488A4', glass: '#7F8AAE', lit: '#FFE0A6',
  brickL: '#E6A07A', copper: '#A9705A', copperD: '#8A5646', iron: '#4A4A58', ironL: '#6C6E80', steel: '#A9AEBB', steelD: '#838899',
  leaf: '#8FA68A', leafD: '#6F8A72', leafL: '#A9BC9C', trunk: '#8A6A56', lamp: '#FFF1CC',
};
const tint = (fade?: Fade) => (c: string) => (fade ? mix(c, fade[0], fade[1]) : c);
let N = 0; const id = (p: string) => `${p}${++N}`;

// =====================================================================================
// SKY
// =====================================================================================
export function glow(parent: Element, defs: D, x: number, y: number, r: number, colour: string, op = 1, ry = r) {
  return el('ellipse', { cx: f(x), cy: f(y), rx: f(r), ry: f(ry), fill: radGrad(defs, [[0, colour, op], [0.45, colour, op * 0.38], [1, colour, 0]]) }, parent);
}
export const shadow = (parent: Element, defs: D, x: number, y: number, rx: number, ry: number, op = 0.24) => contactShadow(parent, defs, x, y, rx, ry, op);

/** A long thin evening cloud with a flat foot. */
export function cloud(parent: Element, x: number, y: number, w: number, op = 0.7) {
  const G = g(parent, { opacity: op }), h = w * 0.13;
  const d = `M${f(x - w / 2)} ${f(y)}Q${f(x - w * 0.44)} ${f(y - h * 0.5)} ${f(x - w * 0.3)} ${f(y - h * 0.42)}Q${f(x - w * 0.24)} ${f(y - h * 1.15)} ${f(x - w * 0.08)} ${f(y - h * 0.86)}Q${f(x + w * 0.02)} ${f(y - h * 1.35)} ${f(x + w * 0.14)} ${f(y - h * 0.7)}Q${f(x + w * 0.27)} ${f(y - h * 0.9)} ${f(x + w * 0.32)} ${f(y - h * 0.36)}Q${f(x + w * 0.44)} ${f(y - h * 0.42)} ${f(x + w / 2)} ${f(y)}Z`;
  fill(G, d, '#FFF0E4'); line(G, d, 0.6, '#C99FA9', { opacity: 0.6 });
  line(G, `M${f(x - w * 0.2)} ${f(y - h * 0.3)}Q${f(x)} ${f(y - h * 0.5)} ${f(x + w * 0.16)} ${f(y - h * 0.28)}`, 0.5, '#E0B7B4');
  return G;
}
export function duskSky(parent: Element, defs: D, o: { horizon?: number; top?: number; bottom?: number; clouds?: boolean; seed?: number } = {}) {
  const top = o.top ?? -60, hz = o.horizon ?? 655, bottom = o.bottom ?? 1020, k = (hz - top) / (bottom - top);
  el('rect', { x: -200, y: top, width: 940, height: bottom - top, fill: linGrad(defs, [[0, '#4F75C4'], [k * 0.4, '#678BD2'], [k * 0.66, '#8896D8'], [k * 0.79, '#B9A0D3'], [k * 0.88, '#F0AFB6'], [k * 0.95, '#FFC9A0'], [k * 0.985, '#FFDDA8'], [k, BCN.skyGlow], [1, BCN.skyGlow]]) }, parent);
  const r = seeded(o.seed ?? 5), CL = g(parent), items: { G: SVGGElement; v: number }[] = [];
  if (o.clouds !== false) for (const [x, u, w, op] of [[70, 0.79, 130, 0.62], [452, 0.84, 160, 0.6], [330, 0.7, 84, 0.42], [150, 0.9, 96, 0.55], [500, 0.64, 70, 0.32]] as number[][]) items.push({ G: cloud(CL, x + r(-14, 14), top + (hz - top) * u, w, op), v: r(1.2, 2.6) });
  return (t: number) => items.forEach((c) => c.G.setAttribute('transform', `translate(${f(c.v * t)} 0)`));
}

// =====================================================================================
// PALAU NACIONAL (metres, up = -y; proportions measured from a front photo)
// =====================================================================================
interface Pen { G: Element; c: Ctx; T: (c: string) => string; full: boolean }
const R = (x0: number, x1: number, h0: number, h1: number) => `M${f(x0)} ${f(-h0)}L${f(x0)} ${f(-h1)}L${f(x1)} ${f(-h1)}L${f(x1)} ${f(-h0)}Z`;
/** Arched opening: x centre, half width, foot height, springing height. */
const arch = (x: number, w: number, h0: number, hs: number) => `M${f(x - w)} ${f(-h0)}L${f(x - w)} ${f(-hs)}A${f(w)} ${f(w)} 0 0 1 ${f(x + w)} ${f(-hs)}L${f(x + w)} ${f(-h0)}Z`;
const many = (p: Pen, d: string, col: string, k = 0.55, op = 1) => el('path', { d, fill: p.T(col), stroke: mix(p.c.out, p.T(col), 0.3), 'stroke-width': f(wMain(p.c) * k), 'stroke-linejoin': 'round', opacity: op }, p.G);
const thin = (p: Pen, d: string, k = 1, on: string = C.stone) => detail(p.G, p.c, d, p.T(on), k);
const wall = (p: Pen, d: string, col: string = C.stone, sh = 0.5, k = 1) => shape(p.G, p.c, d, p.T(col), p.T(mix(col, C.stoneD, 0.85)), [sh, 0], wMain(p.c) * k);
/** Projecting cornice: light band, shadow line under it. */
function cornice(p: Pen, x0: number, x1: number, h: number, th = 0.9, over = 0.6) {
  fill(p.G, R(x0, x1, h - th * 0.9, h), p.T(C.stoneD));
  many(p, R(x0 - over, x1 + over, h, h + th), C.stoneL, 0.65);
}
/** Ribbed dome: base half width w at height h, rise H, crown half width tw. */
function domeCap(p: Pen, x: number, h: number, w: number, H: number, tw: number, ribs: number, col: string = C.stone) {
  const side = (s: number) => `M${f(x + s * w)} ${f(-h)}C${f(x + s * w * 1.05)} ${f(-h - H * 0.52)} ${f(x + s * w * 0.62)} ${f(-h - H * 0.93)} ${f(x + s * tw)} ${f(-h - H)}`;
  const d = `${side(-1)}L${f(x + tw)} ${f(-h - H)}C${f(x + w * 0.62)} ${f(-h - H * 0.93)} ${f(x + w * 1.05)} ${f(-h - H * 0.52)} ${f(x + w)} ${f(-h)}Z`;
  shape(p.G, p.c, d, p.T(mix(col, C.stoneD, 0.35)), p.T(mix(C.stoneD, '#A98A78', 0.4)), [w * 0.34, 0]);
  let q = '';
  for (let k = 1; k < ribs; k++) q += side(Math.sin((k / ribs - 0.5) * Math.PI) * 0.98);
  thin(p, q, 1, C.stoneD);
}
const finial = (p: Pen, x: number, h: number, H: number) => { line(p.G, `M${f(x)} ${f(-h)}V${f(-h - H)}`, wMain(p.c) * 0.9, p.c.out); fill(p.G, ell(x, -h - H * 0.3, H * 0.09, H * 0.09) + ell(x, -h - H * 0.6, H * 0.06, H * 0.06), p.c.out); };
/** Lantern on a dome: drum with slots, cornice, little cap and finial. */
function lantern(p: Pen, x: number, h: number, s: number) {
  wall(p, `M${f(x - 2.5 * s)} ${f(-h)}L${f(x - 2.0 * s)} ${f(-h - 4.6 * s)}L${f(x + 2.0 * s)} ${f(-h - 4.6 * s)}L${f(x + 2.5 * s)} ${f(-h)}Z`, C.stoneL, 0.8 * s);
  if (p.full) fill(p.G, [-1.05, 0, 1.05].map((k) => arch(x + k * s, 0.3 * s, h + 1.2 * s, h + 3.4 * s)).join(''), p.T(C.glass));
  many(p, R(x - 2.5 * s, x + 2.5 * s, h + 4.6 * s, h + 5.3 * s), C.stoneL, 0.6);
  wall(p, `M${f(x - 1.9 * s)} ${f(-h - 5.3 * s)}C${f(x - 1.9 * s)} ${f(-h - 7.6 * s)} ${f(x - 0.9 * s)} ${f(-h - 8.6 * s)} ${f(x)} ${f(-h - 9.6 * s)}C${f(x + 0.9 * s)} ${f(-h - 8.6 * s)} ${f(x + 1.9 * s)} ${f(-h - 7.6 * s)} ${f(x + 1.9 * s)} ${f(-h - 5.3 * s)}Z`, C.stoneD, 0.7 * s);
  finial(p, x, h + 9.5 * s, 4 * s);
}
/** The great dome from the drum's foot (h) up: 40 m to the tip. */
function greatDome(p: Pen, x: number, h: number, lit: SVGPathElement[]) {
  wall(p, R(x - 10.7, x + 10.7, h, h + 3), C.stone, 3);                       // plinth ring
  wall(p, R(x - 10.2, x + 10.2, h + 3, h + 12.2), C.stone, 3.2);              // drum
  const wx = [-8.6, -7.3, -6.2, -1.75, 0, 1.75, 6.2, 7.3, 8.6], ww = [0.32, 0.42, 0.42, 0.55, 0.55, 0.55, 0.42, 0.42, 0.32];
  lit.push(many(p, wx.map((q, i) => arch(x + q, ww[i], h + 4.4, h + 10.4)).join(''), C.lit, 0.4) as SVGPathElement);
  if (p.full) {
    const cols = [-9.6, -8, -5.4, -4.4, -2.75, -0.87, 0.87, 2.75, 4.4, 5.4, 8, 9.6];
    many(p, cols.map((q) => R(x + q - 0.28, x + q + 0.28, h + 3.6, h + 11.4)).join(''), C.stoneL, 0.35);
    thin(p, `M${f(x - 10.2)} ${f(-h - 3.6)}H${f(x + 10.2)}M${f(x - 1.75)} ${f(-h - 7.4)}h0.01`);
  }
  cornice(p, x - 10.4, x + 10.4, h + 12.2, 1, 0.8);
  wall(p, R(x - 9.6, x + 9.6, h + 13.2, h + 16.4), C.stone, 3);                // attic ring with little dormers
  if (p.full) {
    many(p, [-7.4, -3.8, 0, 3.8, 7.4].map((q) => `M${f(x + q - 1.25)} ${f(-h - 14)}L${f(x + q - 1.25)} ${f(-h - 16)}L${f(x + q)} ${f(-h - 17.3)}L${f(x + q + 1.25)} ${f(-h - 16)}L${f(x + q + 1.25)} ${f(-h - 14)}Z`).join(''), C.stoneL, 0.4);
    line(p.G, [-9.3, -5.6, -1.9, 1.9, 5.6, 9.3].map((q) => `M${f(x + q)} ${f(-h - 16.2)}v-2.4`).join(''), wMain(p.c) * 0.8, p.c.out);
  }
  domeCap(p, x, h + 16.4, 8.7, 11.2, 2.3, 8);
  if (p.full) fill(p.G, [[-5, 20.2, 0.5], [0, 20.6, 0.7], [5, 20.2, 0.5], [-3, 24.4, 0.4], [3, 24.4, 0.4]].map(([q, y, r]) => ell(x + q, -h - y, r, r * 1.1)).join(''), p.T('#8C7466'));
  lantern(p, x, h + 27.4, 1);
}
/** Corner pavilion dome (22 m above the pavilion). */
function cornerDome(p: Pen, x: number, h: number, lit: SVGPathElement[]) {
  wall(p, R(x - 5.4, x + 5.4, h, h + 6.6), C.stone, 1.7);
  lit.push(many(p, [-3.9, 0, 3.9].map((q, i) => R(x + q - (i === 1 ? 0.75 : 0.45), x + q + (i === 1 ? 0.75 : 0.45), h + 1.4, h + 5.2)).join(''), C.lit, 0.4) as SVGPathElement);
  if (p.full) many(p, [-5, -2.8, -1.7, 1.7, 2.8, 5].map((q) => R(x + q - 0.24, x + q + 0.24, h + 0.8, h + 6)).join(''), C.stoneL, 0.32);
  cornice(p, x - 5.5, x + 5.5, h + 6.6, 0.7, 0.5);
  wall(p, R(x - 5, x + 5, h + 7.3, h + 9), C.stone, 1.5, 0.8);
  domeCap(p, x, h + 9, 4.6, 6.2, 1.2, 6);
  lantern(p, x, h + 15.1, 0.55);
}
/** One of the four tall towers behind the wings: 61 m to the tip. */
function tallTower(p: Pen, x: number, lit: SVGPathElement[]) {
  wall(p, R(x - 5.8, x + 5.8, 20, 30.3), C.stone, 1.8);
  if (p.full) { many(p, [-5.3, -2.5, 2.5, 5.3].map((q) => R(x + q - 0.45, x + q + 0.45, 21, 30)).join(''), C.stoneL, 0.32); }
  fill(p.G, [-3.8, 0, 3.8].map((q) => R(x + q - 0.45, x + q + 0.45, 25.6, 27.2)).join(''), p.T(C.glass));
  cornice(p, x - 6, x + 6, 30.3, 1.2, 0.7);
  many(p, R(x - 6, x + 6, 31.5, 32.8), C.stoneL, 0.6);
  if (p.full) thin(p, Array.from({ length: 14 }, (_, i) => `M${f(x - 5.4 + i * 0.83)} -31.7v-0.9`).join(''));
  for (const s of [-1, 1]) { wall(p, `M${f(x + s * 5.4 - 0.7)} -32.8L${f(x + s * 5.4 - 0.6)} -37.4L${f(x + s * 5.4)} -40.4L${f(x + s * 5.4 + 0.6)} -37.4L${f(x + s * 5.4 + 0.7)} -32.8Z`, C.stone, 0.4, 0.75); }
  wall(p, `M${f(x - 4.5)} -32.8L${f(x - 4.3)} -42.2L${f(x + 4.3)} -42.2L${f(x + 4.5)} -32.8Z`, C.stone, 1.5);
  lit.push(many(p, arch(x, 1.05, 34, 37.4) + arch(x - 2.9, 0.4, 34.4, 37) + arch(x + 2.9, 0.4, 34.4, 37), C.lit, 0.4) as SVGPathElement);
  cornice(p, x - 4.3, x + 4.3, 42.2, 0.8, 0.5);
  wall(p, `M${f(x - 3.9)} -43C${f(x - 3.4)} -45.4 ${f(x - 2.4)} -46.6 ${f(x - 2.2)} -49L${f(x + 2.2)} -49C${f(x + 2.4)} -46.6 ${f(x + 3.4)} -45.4 ${f(x + 3.9)} -43Z`, C.stoneD, 1.2);
  if (p.full) { fill(p.G, arch(x, 0.5, 44, 45.2), p.T(C.glass)); }
  many(p, R(x - 2.6, x + 2.6, 49, 49.7), C.stoneL, 0.5);
  wall(p, R(x - 1.9, x + 1.9, 49.7, 54), C.stoneL, 0.7, 0.8);
  fill(p.G, [-0.95, 0.35].map((q) => arch(x + q + 0.3, 0.38, 50.4, 52.8)).join(''), p.T(C.glass));
  wall(p, `M${f(x - 2.2)} -54C${f(x - 1.9)} -56 ${f(x - 0.7)} -57 ${f(x)} -58.4C${f(x + 0.7)} -57 ${f(x + 1.9)} -56 ${f(x + 2.2)} -54Z`, C.stoneD, 0.8, 0.8);
  finial(p, x, 58, 3.6);
}
/** Classical wing wall between x0 and x1, 21.8 m to the cornice. */
function wing(p: Pen, x0: number, x1: number, lit: SVGPathElement[]) {
  fill(p.G, R(x0, x1, 22.6, 24.2), p.T(C.slate)); thin(p, `M${f(x0)} -24.2H${f(x1)}`, 1.4, C.slate);
  wall(p, R(x0, x1, 0, 21.8), C.stone, 0);
  const n = Math.max(1, Math.round((x1 - x0) / 5.9)), bay = (x1 - x0) / n;
  let panels = '', pil = '', win = '', orn = '';
  for (let i = 0; i < n; i++) {
    const a = x0 + i * bay, m = a + bay / 2;
    panels += R(a + 0.9, a + bay - 0.9, 10.6, 18);
    orn += `M${f(m - 1.5)} -19.2Q${f(m)} -20.2 ${f(m + 1.5)} -19.2M${f(m - 0.5)} -19h1`;
    win += [-1.15, 0, 1.15].map((q) => R(m + q - 0.45, m + q + 0.45, 5.9, 8.1)).join('');
    if (i) pil += R(a - 0.45, a + 0.45, 9.8, 20.6);
  }
  fill(p.G, panels, p.T(mix(C.stone, C.stoneD, 0.42)));
  if (p.full) { thin(p, panels, 0.8); thin(p, orn, 0.8); }
  many(p, pil, C.stoneL, 0.4);
  lit.push(many(p, win, C.lit, 0.35) as SVGPathElement);
  many(p, R(x0, x1, 9, 9.7), C.stoneL, 0.4);
  if (p.full) thin(p, `M${f(x0)} -2H${f(x1)}M${f(x0)} -4.4H${f(x1)}`, 0.8);
  cornice(p, x0, x1, 21, 0.9, 0);
  if (p.full) thin(p, Array.from({ length: Math.floor((x1 - x0) / 1.5) }, (_, i) => `M${f(x0 + 0.7 + i * 1.5)} -21.9v-0.8`).join('') + `M${f(x0)} -22.7H${f(x1)}`, 0.9);
}
/** Corner pavilion front with pediment, lunette and tall window. */
function pavilion(p: Pen, x: number, w: number, lit: SVGPathElement[]) {
  wall(p, R(x - w, x + w, 0, 21.8), C.stone, 1.4);
  many(p, [-w + 0.8, -w + 2.6, w - 2.6, w - 0.8].map((q) => R(x + q - 0.5, x + q + 0.5, 9.8, 20.6)).join(''), C.stoneL, 0.4);
  lit.push(many(p, `M${f(x - 2.5)} -15.8A2.5 2.5 0 0 1 ${f(x + 2.5)} -15.8Z` + R(x - 1.2, x + 1.2, 10.2, 14.2), C.lit, 0.5) as SVGPathElement);
  thin(p, `M${f(x - 0.8)} -15.8v-2.3M${f(x + 0.8)} -15.8v-2.3M${f(x)} -10.2v-4M${f(x - 1.9)} -14.6L${f(x)} -15.5L${f(x + 1.9)} -14.6`);
  many(p, R(x - w, x + w, 9, 9.7), C.stoneL, 0.4);
  fill(p.G, [-3.2, 0, 3.2].map((q) => R(x + q - 0.6, x + q + 0.6, 4.6, 7)).join(''), p.T(C.glass));
  cornice(p, x - w, x + w, 21, 0.9, 0.5);
  wall(p, `M${f(x - w - 0.5)} -21.9L${f(x)} -25.6L${f(x + w + 0.5)} -21.9Z`, C.stoneL, 1.6, 0.9);
  thin(p, `M${f(x - w + 1.6)} -22.5L${f(x)} -24.7L${f(x + w - 1.6)} -22.5Z`);
}
/** Front of the central body: thermal window block, loggia with three great arches, two flanking pavilions. */
function centreFront(p: Pen, lit: SVGPathElement[]) {
  // thermal-window block with its pediment, statues on the shoulders
  wall(p, 'M-13.4 -21L-13.4 -31.2L-9.6 -31.2L0 -35.4L9.6 -31.2L13.4 -31.2L13.4 -21Z', C.stone, 2.4);
  many(p, 'M-14 -31.2L-14 -32L-9.8 -32L0 -36.4L9.8 -32L14 -32L14 -31.2L9.5 -31.2L0 -35.3L-9.5 -31.2Z', C.stoneL, 0.6);
  many(p, 'M-6.9 -24.4A6.9 6.9 0 0 1 6.9 -24.4L5.5 -24.4A5.5 5.5 0 0 0 -5.5 -24.4Z', C.stoneL, 0.5);
  lit.push(many(p, 'M-5.4 -24.4A5.4 5.4 0 0 1 5.4 -24.4Z', C.lit, 0.5) as SVGPathElement);
  many(p, R(-2.4, -1.9, 24.4, 29.2) + R(1.9, 2.4, 24.4, 29.2), C.stoneL, 0.35);
  if (p.full) {
    thin(p, [-4.2, -3.2, -1.2, 0, 1.2, 3.2, 4.2].map((q) => `M${f(q - 0.9)} -24.4L${f(q + 0.9)} -${f(24.4 + Math.sqrt(Math.max(0, 28 - q * q)) * 0.86)}M${f(q + 0.9)} -24.4L${f(q - 0.9)} -${f(24.4 + Math.sqrt(Math.max(0, 28 - q * q)) * 0.86)}`).join(''), 0.8, C.lit);
    many(p, [-12.4, -10.4, 10.4, 12.4].map((q) => R(q - 0.45, q + 0.45, 24.4, 30.4)).join(''), C.stoneL, 0.35);
  }
  for (const s of [-1, 1]) { wall(p, R(s * 12.4 - 1.1, s * 12.4 + 1.1, 32, 34), C.brick, 0.4, 0.7); fill(p.G, `M${f(s * 12.4 - 0.5)} -34L${f(s * 12.4 - 0.35)} -36.2L${f(s * 12.4 + s * 0.6)} -38L${f(s * 12.4 + 0.35)} -36L${f(s * 12.4 + 0.5)} -34Z`, p.c.out); }
  // recessed loggia
  wall(p, R(-12.1, 12.1, 0, 21.8), mix(C.stone, C.stoneD, 0.3), 0);
  lit.push(many(p, arch(0, 2.6, 10.8, 15) + arch(-8.6, 2.1, 10.8, 15) + arch(8.6, 2.1, 10.8, 15), C.lit, 0.7) as SVGPathElement);
  thin(p, 'M0 -10.8v6.8M-2.6 -14.4H2.6M-8.6 -10.8v6.3M8.6 -10.8v6.3M-10.7 -14.4h4.2M6.5 -14.4h4.2'.replace(/v6/g, 'v-6'), 1, C.lit);
  many(p, [-11.4, -5.9, -3.6, 3.6, 5.9, 11.4].map((q) => R(q - 0.45, q + 0.45, 10.2, 19.6) + R(q - 0.7, q + 0.7, 19.2, 19.8)).join(''), C.stoneL, 0.5);
  fill(p.G, [-4.75, 4.75].map((q) => `M${f(q - 0.55)} -10.6L${f(q - 0.4)} -12.8Q${f(q)} -14 ${f(q + 0.4)} -12.8L${f(q + 0.55)} -10.6Z`).join(''), p.T('#B79A7E'));
  many(p, R(-12.1, 12.1, 8.6, 10.2), C.stoneL, 0.6);
  thin(p, Array.from({ length: p.full ? 24 : 12 }, (_, i) => `M${f(-11.5 + i * (p.full ? 1 : 2))} -8.8v-1.2`).join(''));
  lit.push(many(p, R(-3.1, 3.1, 0, 5.8) + R(-10.8, -6.6, 0, 5.8) + R(6.6, 10.8, 0, 5.8), mix(C.lit, '#FFC98A', 0.35), 0.6) as SVGPathElement);
  thin(p, 'M-1 0v-5.8M1 0v-5.8M-3.1 -4.4H3.1M-8.7 0v-5.8M8.7 0v-5.8M-10.8 -4.4h4.2M6.6 -4.4h4.2', 1, C.lit);
  cornice(p, -12.1, 12.1, 21, 0.9, 0.3);
  many(p, R(-12.1, 12.1, 21.9, 23.4), C.stoneL, 0.5);
  // flanking pavilions
  for (const s of [-1, 1]) {
    const x = s * 17.7;
    wall(p, R(x - 5.6, x + 5.6, 0, 21.8), C.stone, 1.3);
    if (p.full) many(p, [-4.9, -3.4, 3.4, 4.9].map((q) => R(x + q - 0.35, x + q + 0.35, 9.8, 20.4)).join(''), C.stoneL, 0.32);
    lit.push(many(p, `M${f(x - 2.3)} -16.6A2.3 2.3 0 0 1 ${f(x + 2.3)} -16.6Z` + R(x - 1.2, x + 1.2, 11, 15.4), C.lit, 0.5) as SVGPathElement);
    thin(p, `M${f(x - 1.7)} -15.8L${f(x)} -16.5L${f(x + 1.7)} -15.8M${f(x)} -11v-4.4M${f(x - 0.7)} -16.6v-2.1M${f(x + 0.7)} -16.6v-2.1`);
    many(p, R(x - 5.6, x + 5.6, 9, 9.7), C.stoneL, 0.4);
    fill(p.G, [-3.3, 0, 3.3].map((q) => R(x + q - 0.55, x + q + 0.55, 6, 8.2)).join('') + arch(x, 0.9, 0, 2.6), p.T(C.glass));
    cornice(p, x - 5.6, x + 5.6, 21, 0.9, 0.5);
    wall(p, R(x - 4.5, x + 4.5, 21.9, 27.2), C.stone, 1.1);
    lit.push(many(p, arch(x, 0.8, 22.6, 24.4), C.lit, 0.4) as SVGPathElement);
    wall(p, `M${f(x - 5.1)} -27.2L${f(x)} -29.8L${f(x + 5.1)} -27.2Z`, C.stoneL, 1, 0.8);
  }
}
export interface PlaceO { x: number; y: number; ppm: number; line?: number; fade?: Fade }
export function palauNacional(parent: Element, defs: D, o: PlaceO & { detail?: 'full' | 'small'; lit?: number }) {
  const full = (o.detail ?? 'full') === 'full', G = metreGroup(parent, o.x, o.y, o.ppm), T = tint(o.fade), lit: SVGPathElement[] = [];
  const out = mix('#5A4A40', C.stoneD, o.fade ? 0.3 + o.fade[1] * 0.4 : 0.12), c = ctx(defs, o.ppm, o.line ?? (full ? 1 : 0.75), out);
  const p: Pen = { G, c, T, full }, pf: Pen = { ...p, T: (q) => T(mix(q, '#E9C3B4', 0.32)) };   // back plane, hazier
  for (const s of [-1, 1]) tallTower({ ...pf, G: g(G, { transform: `translate(${f(s * 37)} 0) scale(0.92)` }) }, 0, lit);
  for (const s of [-1, 1]) { wall(p, `M${f(s * 36)} -22L${f(s * 16)} -29.6L${f(s * 12)} -30.8L${f(s * 12)} -22Z`, C.slate, 0, 0.8); if (full) thin(p, `M${f(s * 30)} -22L${f(s * 13)} -30M${f(s * 24)} -22L${f(s * 12.6)} -27`, 1, C.slate); tallTower(p, s * 44.7, lit); cornerDome(p, s * 78, 23.6, lit); }
  greatDome(p, 0, 32, lit);
  for (const s of [-1, 1]) { wing(p, Math.min(s * 23.3, s * 71), Math.max(s * 23.3, s * 71), lit); wall(p, R(s * 87.4 - 2, s * 87.4 + 2, 0, 20), C.stoneD, 0.6); pavilion(p, s * 78.6, 7.6, lit); }
  centreFront(p, lit);
  // warm floodlight rising from the terrace (stays inside the façade)
  const wash = el('path', { d: R(-86, 86, 0, 21.5), fill: linGrad(defs, [[0, '#FFC46E', 0], [1, '#FFB65C', 0.42]]) }, G);
  const set = (u: number) => { wash.setAttribute('opacity', f(0.55 + 0.45 * u)); lit.forEach((w) => w.setAttribute('fill', T(mix(C.lit, '#FFF6DC', clamp(u, 0, 1) * 0.6)))); };
  set(o.lit ?? 0.5);
  return { G, lit: set };
}
export function palauDome(parent: Element, defs: D, o: PlaceO) {
  const G = metreGroup(parent, o.x, o.y, o.ppm), lit: SVGPathElement[] = [];
  greatDome({ G, c: ctx(defs, o.ppm, o.line ?? 1.3, '#5A4A40'), T: tint(o.fade), full: true }, 0, 0, lit);
  return { G, lit: (u: number) => lit.forEach((w) => w.setAttribute('fill', mix(C.lit, '#FFF6DC', clamp(u, 0, 1) * 0.6))) };
}
export function palauSide(parent: Element, defs: D, o: PlaceO) {
  const G = metreGroup(parent, o.x, o.y, o.ppm), full = o.ppm > 1.2, lit: SVGPathElement[] = [];
  const p: Pen = { G, c: ctx(defs, o.ppm, o.line ?? 0.9, '#5A4A40'), T: tint(o.fade), full };
  wall(p, 'M36 -22L52 -31L88 -31L104 -22Z', C.slate, 0, 0.8);
  tallTower(p, 46, lit); tallTower(p, 94, lit);
  wall(p, R(8, 38, 21, 32), C.stone, 3); cornice(p, 8, 38, 32, 0.9, 0.5);
  greatDome(p, 24, 32.9, lit);
  cornerDome(p, 8, 23.6, lit); cornerDome(p, 110, 23.6, lit);
  wing(p, 15, 103, lit); pavilion(p, 7.6, 7.6, lit); pavilion(p, 110.4, 7.6, lit);
  el('path', { d: R(0, 118, 0, 21.5), fill: linGrad(defs, [[0, '#FFC46E', 0], [1, '#FFB65C', 0.4]]) }, G);
  return { G };
}
export function palauSilhouette(parent: Element, o: { x: number; y: number; ppm: number; colour: string; side?: boolean }) {
  const G = metreGroup(parent, o.x, o.y, o.ppm);
  const dome = (x: number, h: number, w: number, H: number, tip: number) => `M${f(x - w)} ${f(-h)}C${f(x - w)} ${f(-h - H * 0.7)} ${f(x - w * 0.5)} ${f(-h - H)} ${f(x - w * 0.22)} ${f(-h - H)}L${f(x)} ${f(-tip)}L${f(x + w * 0.22)} ${f(-h - H)}C${f(x + w * 0.5)} ${f(-h - H)} ${f(x + w)} ${f(-h - H * 0.7)} ${f(x + w)} ${f(-h)}Z`;
  const tw = (x: number) => [R(x - 5.8, x + 5.8, 0, 32.8), `M${f(x - 4.5)} -32L${f(x - 4.3)} -42.5L${f(x - 2)} -49L${f(x - 1.9)} -54L${f(x)} -61L${f(x + 1.9)} -54L${f(x + 2)} -49L${f(x + 4.3)} -42.5L${f(x + 4.5)} -32Z`];
  const parts = o.side
    ? [R(0, 118, 0, 23), ...tw(46), ...tw(94), R(8, 38, 0, 33), R(13.6, 34.4, 32, 49), dome(24, 48.5, 8.8, 11.5, 72), R(2.6, 13.4, 20, 32), dome(8, 31.5, 5, 7, 46), R(104.6, 115.4, 20, 32), dome(110, 31.5, 5, 7, 46)]
    : [R(-87, 87, 0, 23), ...[-1, 1].flatMap((s) => [...tw(s * 44.7), R(s * 78 - 5.4, s * 78 + 5.4, 20, 32), dome(s * 78, 31.5, 5, 7, 46), R(s * 17.7 - 5, s * 17.7 + 5, 20, 28.5)]), 'M-14 -20L-14 -32L0 -36.4L14 -32L14 -20Z', R(-10.4, 10.4, 30, 48.5), dome(0, 48.4, 8.8, 11.5, 72)];
  parts.forEach((d) => el('path', { d, fill: o.colour }, G));
  return G;
}

// =====================================================================================
// VENETIAN TOWER (47 m)
// =====================================================================================
export function venetianTower(parent: Element, defs: D, o: PlaceO & { side?: { vx: number; vy: number; depth?: number } }) {
  const T = tint(o.fade), c = ctx(defs, o.ppm, o.line ?? 1.2, mix('#5B3F36', C.brick, o.fade ? 0.3 : 0.05)), G = metreGroup(parent, o.x, o.y, o.ppm);
  const p: Pen = { G, c, T, full: true };
  const v: P | null = o.side ? [(o.side.vx - o.x) / o.ppm, (o.side.vy - o.y) / o.ppm] : null, k = 1 - (o.side?.depth ?? 0.035), e = v && v[0] < 0 ? -1 : 1;
  const back = (q: P): P => (v ? [v[0] + (q[0] - v[0]) * k, v[1] + (q[1] - v[1]) * k] : q);
  const sideFace = (h0: number, w0: number, h1: number, w1: number, col: string) => { if (!v) return; const a: P = [e * w0, -h0], b: P = [e * w1, -h1]; shape(G, c, poly([a, b, back(b), back(a)]), T(col), null, [0, 0], wMain(c) * 0.8); };
  const onSide = (u: number, w: number, h: number): P => { const a: P = [e * w, -h], b = back(a); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
  const brickD = mix(C.brickD, '#8E5A56', 0.35), stoneS = mix(C.stoneD, '#A98F86', 0.4);
  // side faces, dusk shadow
  sideFace(0, 4.4, 0.9, 4.4, stoneS); sideFace(0.9, 4.15, 4.2, 3.85, stoneS);
  sideFace(4.2, 3.6, 32.2, 3.6, brickD);
  if (v) line(G, [0.2, 0.42, 0.58, 0.8].map((u) => { const a = onSide(u, 3.6, 5.4), b = onSide(u, 3.6, 31); return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; }).join(''), wDet(c), T(mix(brickD, '#5B3F36', 0.45)));
  sideFace(32.2, 3.6, 34, 5, stoneS); sideFace(34, 5, 35.6, 5, stoneS); sideFace(35.6, 4.4, 40.4, 4.4, stoneS);
  if (v) fill(G, [0.22, 0.4, 0.58, 0.76].map((u) => { const a = onSide(u - 0.05, 4.4, 36.2), b = onSide(u - 0.05, 4.4, 39.6), d = onSide(u + 0.05, 4.4, 39.6), h = onSide(u + 0.05, 4.4, 36.2); return poly([a, b, d, h]); }).join(''), T('#8B7A86'));
  sideFace(40.4, 4.95, 41.3, 4.95, stoneS);
  // stone foot with a door
  wall(p, 'M-4.4 0L-4.4 -0.9L4.4 -0.9L4.4 0Z', C.stoneD, 0.8, 0.8); wall(p, 'M-4.15 -0.9L-3.85 -4.2L3.85 -4.2L4.15 -0.9Z', C.stone, 1.2);
  thin(p, 'M-4.05 -2H4.05M-3.95 -3.1H3.95M-2.4 -2v-1.1M2.2 -2v-1.1M-3 -0.9v-1.1M3 -0.9v-1.1M-3 -3.1v-1.1M3 -3.1v-1.1');
  many(p, R(-0.55, 0.55, 0.9, 3), '#7C5B4E', 0.5); many(p, R(-4.05, 4.05, 4.2, 4.7), C.stoneL, 0.6);
  // brick shaft: three tall blind strips with double arches, slit windows on four levels, coursing
  shape(G, c, R(-3.6, 3.6, 4.7, 32.2), T(C.brick), T(C.brickD), [0.55, 0]);
  const st = [-2.15, 0, 2.15];
  fill(G, st.map((x) => arch(x, 0.72, 5.8, 30.3)).join(''), T(mix(C.brick, C.brickD, 0.42)));
  fill(G, st.map((x) => arch(x + 0.12, 0.6, 5.8, 30.2)).join(''), T(C.brickL));
  line(G, st.map((x) => arch(x, 0.72, 5.8, 30.3) + arch(x, 0.46, 5.8, 30.1)).join(''), wDet(c) * 1.1, T(mix(C.brickD, '#5B3F36', 0.35)));
  let course = ''; for (let h = 5.6; h < 31.8; h += 0.95) { const s = Math.round(h * 7) % 5; course += `M${f(-3.4 + s * 0.12)} ${f(-h)}h${f(0.34)}M${f(3.05)} ${f(-h - 0.4)}h0.36M${f(-1.3 + (s % 3) * 0.05)} ${f(-h - 0.2)}h0.32M${f(0.86)} ${f(-h - 0.5)}h0.34`; }
  if (o.ppm > 3.5) line(G, course, wDet(c) * 0.7, T(mix(C.brickD, C.brick, 0.25)));
  fill(G, st.map((x) => [8.2, 15, 21.8, 28].map((h) => R(x - 0.17, x + 0.17, h, h + 1.5)).join('')).join(''), T('#6B4640'));
  // corbel table flaring out to the balcony
  wall(p, 'M-3.6 -32.2L-5 -34L5 -34L3.6 -32.2Z', C.stoneD, 0.7);
  thin(p, Array.from({ length: 11 }, (_, i) => { const u = -1 + (i * 2) / 10; return `M${f(u * 3.5)} -32.3Q${f(u * 3.9)} -33.4 ${f(u * 4.85)} -33.9`; }).join(''), 1.1, C.stoneD);
  // white arcade
  shape(G, c, R(-4.4, 4.4, 35.4, 40.6), T(C.white), T(C.stoneD), [0.6, 0]);
  const ax = [-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3];
  fill(G, ax.map((x) => arch(x, 0.37, 35.4, 38.9)).join(''), T('#8E86A8'));
  fill(G, ax.map((x) => arch(x, 0.37, 35.4, 38.9).replace(/^M[^L]*/, `M${f(x - 0.1)} -35.4`).replace(/L[^A]*A/, `L${f(x - 0.1)} -39.1A`)).join(''), T('#C9A7B8'), { opacity: 0.7 });
  line(G, ax.map((x) => arch(x, 0.37, 35.4, 38.9)).join(''), wDet(c) * 1.1, T('#7A6A66'));
  thin(p, ax.slice(0, -1).map((x) => `M${f(x + 0.38)} -38.9h0.34M${f(x + 0.55)} -36v-2.7`).join('') + 'M-4.4 -39.9H4.4', 1, C.stoneD);
  many(p, R(-5, 5, 34, 34.45), C.white, 0.6); many(p, R(-4.85, 4.85, 34.45, 35.5), C.white, 0.6);
  thin(p, Array.from({ length: 17 }, (_, i) => `M${f(-4.5 + i * 0.5625)} -34.6v-0.72`).join(''), 1.1, C.stoneD);
  many(p, R(-5, 5, 35.5, 35.85), C.white, 0.6);
  many(p, R(-4.95, 4.95, 40.6, 41.4), C.white, 0.7); fill(G, R(-4.4, 4.4, 40.25, 40.6), T(C.stoneD));
  // copper pyramid roof
  const m0 = back([0, -47]), apex: P = v ? [m0[0] / 2, (-47 + m0[1]) / 2] : [0, -47];
  if (v) shape(G, c, poly([[e * 4.6, -41.4], back([e * 4.6, -41.4]), apex]), T(C.copperD), null);
  shape(G, c, poly([[-4.6, -41.4], [4.6, -41.4], apex]), T(C.copper), T(mix(C.copper, C.copperD, 0.7)), [0.7, 0]);
  thin(p, [-3, -1.5, 0, 1.5, 3].map((x) => `M${f(x)} -41.6L${f(lerp(x, apex[0], 0.82))} ${f(lerp(-41.6, apex[1], 0.82))}`).join('') + 'M-4.1 -42H4.1', 1.1, C.copper);
  line(G, `M${f(apex[0])} ${f(apex[1])}v-1.1`, wMain(c), c.out); fill(G, ell(apex[0], apex[1] - 1.2, 0.2, 0.2), c.out);
  return { G };
}

export function fourColumns(parent: Element, defs: D, o: PlaceO & { gap?: number }) {
  const G = metreGroup(parent, o.x, o.y, o.ppm), T = tint(o.fade), p: Pen = { G, c: ctx(defs, o.ppm, o.line ?? 0.9, '#6B594C'), T, full: true }, gap = o.gap ?? 8;
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const x = i * gap;
    shape(G, p.c, `M${f(x - 1.25)} -0.8L${f(x - 1.05)} -18.4L${f(x + 1.05)} -18.4L${f(x + 1.25)} -0.8Z`, T(C.white), T(C.stoneD), [0.75, 0]);
    thin(p, `M${f(x - 0.4)} -1.4L${f(x - 0.34)} -18M${f(x + 0.25)} -1.4L${f(x + 0.2)} -18` + [5, 9.4, 13.8].map((h) => `M${f(x - 1.18)} ${f(-h)}H${f(x + 1.18)}`).join(''), 0.9, C.stone);
    many(p, R(x - 1.65, x + 1.65, 0, 0.8), C.stoneL, 0.6);
    many(p, R(x - 1.7, x + 1.7, 19.3, 20) + ell(x - 1.35, -18.8, 0.6, 0.6) + ell(x + 1.35, -18.8, 0.6, 0.6) + R(x - 1.3, x + 1.3, 18.4, 19.3), C.white, 0.6);
    thin(p, `M${f(x - 1.35)} -18.8h0.2M${f(x + 1.15)} -18.8h0.2`, 1.4);
  }
  return { G };
}

/** Front view of the climb to the palace: retaining walls with arches, balustrades and a central stair. y = foot, h = total rise. */
export function cascadeStairs(parent: Element, defs: D, o: { x: number; y: number; w: number; h: number; wTop?: number; flights?: number; line?: number; fade?: Fade }) {
  const G = g(parent), T = tint(o.fade), c = ctx(defs, 1, o.line ?? 0.8, '#6B594C'), p: Pen = { G, c, T, full: true }, n = o.flights ?? 4, wt = o.wTop ?? o.w * 0.72;
  for (let i = n - 1; i >= 0; i--) {
    const y1 = o.y - (o.h * i) / n, y0 = y1 - o.h / n, w = lerp(o.w, wt, i / Math.max(1, n - 1)) / 2, s = lerp(o.w * 0.15, wt * 0.13, i / n), hh = y1 - y0;
    shape(G, c, `M${f(o.x - w)} ${f(y1)}V${f(y0)}H${f(o.x + w)}V${f(y1)}Z`, T(mix(C.stone, C.brick, i % 2 ? 0.12 : 0.26)), null, [0, 0], 0.7);
    let a = ''; for (const sd of [-1, 1]) for (let q = s + hh * 0.75; q < w - hh * 0.4; q += hh * 1.25) a += `M${f(o.x + sd * q - hh * 0.32)} ${f(y1)}V${f(y1 - hh * 0.32)}A${f(hh * 0.32)} ${f(hh * 0.32)} 0 0 1 ${f(o.x + sd * q + hh * 0.32)} ${f(y1 - hh * 0.32)}V${f(y1)}Z`;
    fill(G, a, T(mix(C.brickD, C.stoneD, 0.45)));
    shape(G, c, `M${f(o.x - s * 1.06)} ${f(y1)}L${f(o.x - s)} ${f(y0)}H${f(o.x + s)}L${f(o.x + s * 1.06)} ${f(y1)}Z`, T(C.stoneL), null, [0, 0], 0.6);
    let st = ''; for (let k = 1; k < 6; k++) st += `M${f(o.x - s)} ${f(lerp(y1, y0, k / 6))}H${f(o.x + s)}`;
    detail(G, c, st, T(C.stoneD), 0.8);
    el('path', { d: `M${f(o.x - w - 1.5)} ${f(y0 + 0.6)}V${f(y0 - 1.6)}H${f(o.x - s)}V${f(y0 + 0.6)}ZM${f(o.x + s)} ${f(y0 + 0.6)}V${f(y0 - 1.6)}H${f(o.x + w + 1.5)}V${f(y0 + 0.6)}Z`, fill: T(C.stoneL), stroke: c.out, 'stroke-width': 0.5 }, G);
  }
  return { G };
}

// =====================================================================================
// GREENERY
// =====================================================================================
/** Scalloped crown outline round (0, 0). */
function crown(rx: number, ry: number, n: number, r: (a?: number, b?: number) => number, flat = 0): string {
  const pts: P[] = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = r(0.9, 1.06); return [Math.cos(a) * rx * k, Math.min(Math.sin(a) * ry * k, ry * (1 - flat))]; });
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i % n], q = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.58; d += `A${f(q)} ${f(q)} 0 0 1 ${f(b[0])} ${f(b[1])}`; }
  return d + 'Z';
}
function crownDraw(G: Element, c: Ctx, x: number, y: number, rx: number, ry: number, r: ReturnType<typeof seeded>, col: string, dark: string, light: string, flat = 0) {
  const Q = g(G, { transform: `translate(${f(x)} ${f(y)})` });
  shape(Q, c, crown(rx, ry, Math.max(8, Math.round(9 + r(0, 4))), r, flat), col, dark, [rx * 0.22, ry * 0.3], wMain(c) * 0.9);
  let d = ''; for (let i = 0; i < 5; i++) { const a = r(-0.6, 0.5) * rx, b = r(-0.6, 0.45) * ry, w = r(0.14, 0.24) * rx; d += `M${f(a - w)} ${f(b)}Q${f(a - w * 0.4)} ${f(b - w * 0.8)} ${f(a)} ${f(b - w * 0.1)}Q${f(a + w * 0.5)} ${f(b - w * 0.7)} ${f(a + w)} ${f(b + w * 0.1)}`; }
  line(Q, d, wDet(c), dark);
  fill(Q, ell(-rx * 0.35, -ry * 0.42, rx * 0.3, ry * 0.2), light, { opacity: 0.55 });
}
export function tree(parent: Element, defs: D, o: PlaceO & { kind?: 'oak' | 'pine' | 'cypress' | 'palm'; h?: number; seed?: number }) {
  const kind = o.kind ?? 'oak', T = tint(o.fade), G = metreGroup(parent, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? 1.1, mix('#4B5448', C.leafD, o.fade ? 0.4 : 0.05)), r = seeded(o.seed ?? 3);
  const h = o.h ?? { oak: 9, pine: 13, cypress: 11, palm: 10 }[kind], [a, b, l] = [T(C.leaf), T(C.leafD), T(C.leafL)], tk = T(C.trunk);
  contactShadow(G, defs, h * 0.06, 0, h * 0.26, h * 0.028, 0.26);
  if (kind === 'cypress') {
    shape(G, c, R(-0.18, 0.18, 0, 1.2), tk, null);
    shape(G, c, `M0 ${f(-h)}C${f(h * 0.05)} ${f(-h * 0.86)} ${f(h * 0.105)} ${f(-h * 0.55)} ${f(h * 0.095)} ${f(-h * 0.24)}Q${f(h * 0.08)} -0.6 0 -0.6Q${f(-h * 0.08)} -0.6 ${f(-h * 0.095)} ${f(-h * 0.24)}C${f(-h * 0.105)} ${f(-h * 0.55)} ${f(-h * 0.05)} ${f(-h * 0.86)} 0 ${f(-h)}Z`, a, b, [h * 0.045, 0]);
    line(G, [-0.05, 0, 0.045].map((q, i) => `M${f(q * h)} ${f(-h * 0.16)}Q${f(q * h * 1.3)} ${f(-h * 0.45)} ${f(q * h * 0.4)} ${f(-h * (0.72 + i * 0.06))}`).join(''), wDet(c), b);
  } else if (kind === 'palm') {
    shape(G, c, tube([[0, 0], [h * 0.02, -h * 0.45], [h * 0.01, -h * 0.84]], [0.5, 0.36, 0.32], false, false), tk, T('#6E5344'), [0.1, 0]);
    detail(G, c, Array.from({ length: 12 }, (_, i) => `M${f(h * 0.018 - 0.17)} ${f(-h * (0.06 + i * 0.062))}q0.18 0.12 0.36 0`).join(''), tk);
    for (const q of [-168, -146, -120, -92, -62, -36, -12, 8, -188]) { const an = (q * Math.PI) / 180, L = h * 0.3, ex = Math.cos(an) * L, ey = Math.sin(an) * L * 0.72 + L * 0.34; shape(G, c, `M${f(h * 0.01)} ${f(-h * 0.84)}Q${f(ex * 0.55 + h * 0.01)} ${f(-h * 0.84 + Math.sin(an) * L * 0.95)} ${f(ex)} ${f(-h * 0.84 + ey)}Q${f(ex * 0.45)} ${f(-h * 0.84 + Math.sin(an) * L * 0.5)} ${f(h * 0.01)} ${f(-h * 0.84)}Z`, q % 4 ? a : b, b, [0, 0.08], wMain(c) * 0.7); }
  } else {
    const pine = kind === 'pine';
    shape(G, c, tube([[0, 0], [h * 0.012, -h * 0.3], [0, -h * (pine ? 0.72 : 0.55)]], [h * 0.05, h * 0.036, h * 0.026], false, false), tk, T('#6E5344'), [h * 0.012, 0]);
    line(G, `M0 ${f(-h * (pine ? 0.58 : 0.4))}L${f(-h * 0.13)} ${f(-h * (pine ? 0.74 : 0.56))}M0 ${f(-h * (pine ? 0.62 : 0.44))}L${f(h * 0.13)} ${f(-h * (pine ? 0.76 : 0.6))}`, wMain(c) * 1.6, T('#6E5344'));
    const cr: number[][] = pine ? [[-0.17, -0.8, 0.2, 0.1], [0.18, -0.8, 0.2, 0.1], [0, -0.88, 0.24, 0.115]] : [[-0.17, -0.55, 0.2, 0.19], [0.18, -0.56, 0.2, 0.18], [0.0, -0.72, 0.25, 0.25]];
    cr.forEach(([x, y, rx, ry]) => crownDraw(G, c, x * h, y * h, rx * h, ry * h, r, a, b, l, pine ? 0.4 : 0));
  }
  return { G };
}
export function foliage(parent: Element, defs: D, o: { x0: number; x1: number; y: number; size: number; seed?: number; fade?: Fade; line?: number; rise?: (x: number) => number }) {
  const G = g(parent), T = tint(o.fade), r = seeded(o.seed ?? 17), c = ctx(defs, 1, o.line ?? 0.9, mix('#4B5448', C.leafD, o.fade ? 0.45 : 0.15));
  const items: number[][] = [];
  for (let x = o.x0; x <= o.x1; x += o.size * r(0.75, 1.15)) items.push([x, o.y - (o.rise?.(x) ?? 0) + r(-0.18, 0.18) * o.size, o.size * r(0.62, 0.95)]);
  items.sort((a, b) => a[1] - b[1]).forEach(([x, y, s]) => { const m = r(0, 0.5); crownDraw(G, c, x, y, s, s * r(0.72, 0.92), r, T(mix(C.leaf, C.leafD, m)), T(mix(C.leafD, '#5B7468', m)), T(C.leafL)); });
  return { G };
}

// =====================================================================================
// STREET THINGS
// =====================================================================================
export function clockFace(parent: Element, defs: D, o: { x: number; y: number; r: number; numerals?: boolean; line?: number; rim?: string }) {
  const G = g(parent, { transform: `translate(${f(o.x)} ${f(o.y)})` }), r = o.r, c = ctx(defs, 1, o.line ?? clamp(r * 0.07, 0.9, 2.4));
  shape(G, c, ell(0, 0, r * 1.14, r * 1.14), o.rim ?? C.iron, shadeOf(o.rim ?? C.iron, 0.4), [r * 0.05, r * 0.05]);
  shape(G, c, ell(0, 0, r, r), '#FFFAEE', '#EBDCC4', [r * 0.06, r * 0.08], c.line * 0.7);
  let tick = '', small = '';
  for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, s = Math.sin(a), q = -Math.cos(a), big = i % 5 === 0; if (big) tick += `M${f(s * r * (o.numerals ? 0.86 : 0.74))} ${f(q * r * (o.numerals ? 0.86 : 0.74))}L${f(s * r * 0.94)} ${f(q * r * 0.94)}`; else if (r > 26) small += `M${f(s * r * 0.89)} ${f(q * r * 0.89)}L${f(s * r * 0.94)} ${f(q * r * 0.94)}`; }
  line(G, tick, c.line * (r < 26 ? 1 : 1.2), OUT); line(G, small, c.line * 0.4, OUT);
  if (o.numerals) for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6, t = el('text', { x: f(Math.sin(a) * r * 0.7), y: f(-Math.cos(a) * r * 0.7), 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Bricolage', 'font-weight': 700, 'font-size': f(r * 0.22), fill: OUT }, G); t.textContent = String(i); }
  const H = g(G), M = g(G);
  fill(H, `M${f(-r * 0.055)} ${f(r * 0.12)}L${f(-r * 0.065)} ${f(-r * 0.34)}L0 ${f(-r * 0.54)}L${f(r * 0.065)} ${f(-r * 0.34)}L${f(r * 0.055)} ${f(r * 0.12)}Z`, OUT);
  fill(M, `M${f(-r * 0.038)} ${f(r * 0.17)}L${f(-r * 0.045)} ${f(-r * 0.6)}L0 ${f(-r * 0.86)}L${f(r * 0.045)} ${f(-r * 0.6)}L${f(r * 0.038)} ${f(r * 0.17)}Z`, OUT);
  fill(G, ell(0, 0, r * 0.09, r * 0.09), BCN.warn);
  return { G, set(h: number, m: number) { M.setAttribute('transform', `rotate(${f(m * 6)})`); H.setAttribute('transform', `rotate(${f(((h % 12) + m / 60) * 30)})`); } };
}
export function streetClock(parent: Element, defs: D, o: PlaceO & { h?: number; dial?: number }) {
  const h = o.h ?? 3.9, dr = (o.dial ?? 0.95) / 2, G0 = g(parent), G = metreGroup(G0, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? 1.3), i = C.iron, id2 = shadeOf(i, 0.4), cy = -(h - dr * 1.3);
  contactShadow(G, defs, 0.12, 0, 0.55, 0.06, 0.3);
  shape(G, c, rr2(-0.27, -0.16, 0.54, 0.16, 0.03, 0.01), i, id2, [0.08, 0]);
  shape(G, c, `M-0.2 -0.16L-0.17 -0.62Q-0.16 -0.7 -0.1 -0.74L0.1 -0.74Q0.16 -0.7 0.17 -0.62L0.2 -0.16Z`, C.ironL, i, [0.09, 0]);
  shape(G, c, `M-0.065 -0.74L-0.05 ${f(cy + dr * 1.35)}L0.05 ${f(cy + dr * 1.35)}L0.065 -0.74Z`, C.ironL, i, [0.04, 0]);
  shape(G, c, rr(-0.1, -0.86, 0.2, 0.09, 0.04) + rr(-0.085, -1.75, 0.17, 0.07, 0.03), i, id2, [0.05, 0]);
  shape(G, c, `M-0.05 ${f(cy + dr * 1.6)}Q-0.24 ${f(cy + dr * 1.5)} -0.26 ${f(cy + dr * 1.02)}L0.26 ${f(cy + dr * 1.02)}Q0.24 ${f(cy + dr * 1.5)} 0.05 ${f(cy + dr * 1.6)}Z`, i, id2, [0.06, 0]);
  const F = clockFace(G0, defs, { x: o.x, y: o.y + cy * o.ppm, r: dr * o.ppm, line: o.line });
  const Tp = metreGroup(G0, o.x, o.y, o.ppm);
  shape(Tp, c, `M-0.16 ${f(cy - dr * 1.08)}Q-0.1 ${f(cy - dr * 1.4)} 0 ${f(cy - dr * 1.46)}Q0.1 ${f(cy - dr * 1.4)} 0.16 ${f(cy - dr * 1.08)}Q0 ${f(cy - dr * 1.22)} -0.16 ${f(cy - dr * 1.08)}Z`, i, id2, [0.05, 0]);
  fill(Tp, ell(0, cy - dr * 1.55, 0.045, 0.055), i);
  return { G: G0, set: F.set, dial: [o.x, o.y + cy * o.ppm, dr * o.ppm] as [number, number, number] };
}
/** Barcelona's black iron lamp post with one or three crowned lanterns. */
export function lampPost(parent: Element, defs: D, o: PlaceO & { heads?: 1 | 3; h?: number; lit?: number }) {
  const h = o.h ?? 5.2, T = tint(o.fade), G = metreGroup(parent, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? 1, mix(OUT, T(C.iron), 0.2)), i = T(C.ironL), i2 = T(C.iron), hs = (o.heads ?? 3) === 3;
  contactShadow(G, defs, 0.1, 0, 0.5, 0.06, 0.28);
  shape(G, c, `M-0.26 0L-0.24 -0.16L-0.15 -0.24L-0.13 -0.9L0.13 -0.9L0.15 -0.24L0.24 -0.16L0.26 0Z`, i, i2, [0.12, 0]);
  shape(G, c, `M-0.075 -0.9L-0.05 ${f(-h + 0.9)}L0.05 ${f(-h + 0.9)}L0.075 -0.9Z`, i, i2, [0.05, 0]);
  if (hs) line(G, `M0 ${f(-h + 1.7)}C-0.2 ${f(-h + 1.55)} -0.42 ${f(-h + 1.75)} -0.5 ${f(-h + 1.4)}M0 ${f(-h + 1.7)}C0.2 ${f(-h + 1.55)} 0.42 ${f(-h + 1.75)} 0.5 ${f(-h + 1.4)}`, 0.07, i2);
  const L = g(G, { style: 'mix-blend-mode:screen' }), glows: SVGElement[] = [];
  const head = (x: number, y: number) => {
    glows.push(el('circle', { cx: f(x), cy: f(y - 0.33), r: 0.85, fill: radGrad(defs, [[0, '#FFE9B0', 0.75], [0.4, '#FFDDA0', 0.3], [1, '#FFD9A0', 0]]) }, L));
    shape(G, c, `M${f(x - 0.1)} ${f(y)}L${f(x - 0.2)} ${f(y - 0.52)}L${f(x + 0.2)} ${f(y - 0.52)}L${f(x + 0.1)} ${f(y)}Z`, C.lamp, '#FFDDA0', [0.1, 0], wMain(c) * 0.8);
    line(G, `M${f(x - 0.03)} ${f(y - 0.02)}L${f(x - 0.06)} ${f(y - 0.5)}M${f(x + 0.03)} ${f(y - 0.02)}L${f(x + 0.06)} ${f(y - 0.5)}`, wDet(c), i2);
    shape(G, c, `M${f(x - 0.25)} ${f(y - 0.52)}Q${f(x - 0.16)} ${f(y - 0.74)} ${f(x - 0.07)} ${f(y - 0.76)}L${f(x - 0.09)} ${f(y - 0.88)}L${f(x - 0.03)} ${f(y - 0.82)}L${f(x)} ${f(y - 0.93)}L${f(x + 0.03)} ${f(y - 0.82)}L${f(x + 0.09)} ${f(y - 0.88)}L${f(x + 0.07)} ${f(y - 0.76)}Q${f(x + 0.16)} ${f(y - 0.74)} ${f(x + 0.25)} ${f(y - 0.52)}Z`, i2, null, [0, 0], wMain(c) * 0.7);
    shape(G, c, `M${f(x - 0.11)} ${f(y)}L${f(x + 0.11)} ${f(y)}L${f(x + 0.04)} ${f(y + 0.12)}L${f(x - 0.04)} ${f(y + 0.12)}Z`, i2, null, [0, 0], wMain(c) * 0.7);
  };
  if (hs) { head(-0.5, -h + 1.3); head(0.5, -h + 1.3); }
  head(0, -h + 0.85);
  G.appendChild(L);
  const lit = (u: number) => glows.forEach((q) => q.setAttribute('opacity', f(u))); lit(o.lit ?? 0.8);
  return { G, lit };
}

export function hillGate(parent: Element, defs: D, o: PlaceO & { left?: number; right?: number }) {
  const G0 = g(parent), G = metreGroup(G0, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? 1.3), H = 2.4, W = 2.2, pid = id('mesh');
  const pt = el('pattern', { id: pid, width: 0.12, height: 0.12, patternUnits: 'userSpaceOnUse' }, defs);
  el('path', { d: 'M0 0L0.12 0.12M0.12 0L0 0.12', stroke: '#7C8296', 'stroke-width': f(wDet(c) * 0.9), fill: 'none' }, pt);
  const post = (x: number, h = H + 0.12) => { contactShadow(G, defs, x + 0.05, 0, 0.18, 0.03, 0.3); shape(G, c, rr(x - 0.045, -h, 0.09, h, 0.02), C.steel, '#8388A0', [0.03, 0]); shape(G, c, rr(x - 0.06, -h - 0.03, 0.12, 0.06, 0.03), C.steel, null); };
  const panel = (x0: number, x1: number) => {
    fill(G, R(x0, x1, 0.08, H), '#E9E4EA', { opacity: 0.16 }); fill(G, R(x0, x1, 0.08, H), `url(#${pid})`);
    line(G, `M${f(x0)} ${f(-H)}H${f(x1)}M${f(x0)} -0.08H${f(x1)}`, 0.05, c.out); line(G, `M${f(x0)} ${f(-H)}H${f(x1)}M${f(x0)} -0.08H${f(x1)}`, 0.028, C.steel);
    line(G, `M${f(x0)} ${f(-H * 0.5)}H${f(x1)}`, wMain(c) * 0.7, '#7C8296');
  };
  const L = o.left ?? 3, Rn = o.right ?? 3;
  for (let i = 0; i < L; i++) panel(-2.5 * (i + 1), -2.5 * i);
  for (let i = 0; i < Rn; i++) panel(W + 2.5 * i, W + 2.5 * (i + 1));
  for (let i = L; i > 0; i--) post(-2.5 * i); for (let i = 1; i <= Rn; i++) post(W + 2.5 * i);
  const leaf = g(G); post(0, H + 0.25); post(W, H + 0.25);
  const lockG = g(G), lp: P = [W - 0.13, -1.12];
  const set = (s: { open?: number; lock?: number }) => {
    const op = clamp(s.open ?? 0, 0, 1), lk = clamp(s.lock ?? 1, 0, 1), a = op * 1.15, w = (W - 0.09) * Math.cos(a), dz = Math.sin(a) * 0.2;
    leaf.textContent = ''; lockG.textContent = '';
    const q = (u: number, v: number): P => [0.05 + w * u, lerp(-0.1 + dz * 0.5 * u, -H + 0.02 - dz * u, v)];
    const P4 = (u0: number, u1: number, v0: number, v1: number) => poly([q(u0, v0), q(u0, v1), q(u1, v1), q(u1, v0)]);
    fill(leaf, P4(0, 1, 0, 1), '#EFE7EA', { opacity: 0.24 });
    let d = ''; const n = 18; for (let i = -n; i < n * 1; i++) for (const sg of [1, -1]) { const u0 = sg > 0 ? i / n : 1 - i / n, pts: P[] = []; for (const [uu, vv] of [[u0, 0], [u0 + sg * 1.1, 1]]) pts.push([uu, vv]); const cl = (uv: P[]): P[] | null => { let [A, B] = uv; const cut = (X: number) => { const k = (X - A[0]) / (B[0] - A[0]); return [X, A[1] + (B[1] - A[1]) * k] as P; }; const lo = Math.min(A[0], B[0]), hi = Math.max(A[0], B[0]); if (hi <= 0 || lo >= 1) return null; if (A[0] < 0) A = cut(0); if (A[0] > 1) A = cut(1); if (B[0] < 0) B = cut(0); if (B[0] > 1) B = cut(1); return [A, B]; }; const e = cl(pts); if (e) { const A = q(e[0][0], e[0][1]), B = q(e[1][0], e[1][1]); d += `M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}`; } }
    line(leaf, d, wDet(c) * 0.9, '#7C8296');
    const e = 0.035;
    for (const b of [P4(0, 1, 0, e), P4(0, 1, 1 - e, 1), P4(0, 1, 0.5 - e / 2, 0.5 + e / 2), P4(0, e, 0, 1), P4(1 - e, 1, 0, 1)]) el('path', { d: b, fill: C.steel, stroke: c.out, 'stroke-width': f(wMain(c) * 0.75), 'stroke-linejoin': 'round' }, leaf);
    const hx = q(0, 0.2), hy = q(0, 0.82); fill(leaf, rr(hx[0] - 0.07, hx[1] - 0.05, 0.12, 0.1, 0.02) + rr(hy[0] - 0.07, hy[1] - 0.05, 0.12, 0.1, 0.02), c.out);
    // blank round no-entry sign wired to the mesh
    const m = q(0.5, 0.74), sx = Math.max(0.2, Math.cos(a)); const SG = g(leaf, { transform: `translate(${f(m[0])} ${f(m[1])}) scale(${f(sx)} 1)` });
    shape(SG, c, ell(0, 0, 0.24, 0.24), BCN.warn, shadeOf(BCN.warn, 0.2), [0.03, 0.03]); fill(SG, rr(-0.15, -0.045, 0.3, 0.09, 0.02), '#FFF6E6');
    if (op < 0.04) {
      // chain round the post and frame, padlock hanging from it
      const CH = g(lockG, { transform: `translate(${f(lp[0])} ${f(lp[1])})` });
      for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(-0.13, 0.2, u), y = Math.sin(u * Math.PI) * 0.07 - 0.09; line(CH, ell(x, y, i % 2 ? 0.022 : 0.036, i % 2 ? 0.036 : 0.022), 0.03, c.out); line(CH, ell(x, y, i % 2 ? 0.022 : 0.036, i % 2 ? 0.036 : 0.022), 0.014, C.steel); }
      const up = (1 - lk) * 0.07, S = `M-0.05 ${f(0.09 + (1 - lk) * 0)}V${f(0.02 - up)}A0.05 0.055 0 0 1 0.05 ${f(0.02 - up)}V${f(0.09 - up)}`;
      line(CH, S, 0.046, c.out); line(CH, S, 0.024, '#C9CEDA');
      shape(CH, c, rr(-0.095, 0.07, 0.19, 0.17, 0.028), '#8C93AC', '#6C7391', [0.03, 0.02]);
      fill(CH, ell(0, 0.14, 0.02, 0.02) + 'M-0.009 0.145L0.009 0.145L0.014 0.195L-0.014 0.195Z', c.out); detail(CH, c, 'M-0.07 0.095H0.05', '#8C93AC');
    }
  };
  set({ open: 0, lock: 1 });
  return { G: G0, set, lockAt: [o.x + lp[0] * o.ppm, o.y + (lp[1] + 0.14) * o.ppm] as P };
}

// =====================================================================================
// THE SHOW
// =====================================================================================
export const FW = { sun: '#FFD84F', tang: '#FF7429', white: '#FFFDF4', rose: '#F2557F' };
export interface Burst { t0: number; x: number; y: number; r: number; col: string; col2?: string; kind?: 'peony' | 'chrys' | 'willow' | 'palm' | 'ring' | 'crackle'; n?: number; life?: number; seed?: number; from?: P; climb?: number; smoke?: boolean }
export function fireworks(parent: Element, defs: D, list: Burst[], o: { pw?: number; smoke?: boolean } = {}) {
  const pw = o.pw ?? 1, SM = g(parent), GL = g(parent), FG = g(parent);
  const items = list.map((b, bi) => {
    const kind = b.kind ?? 'peony', r = seeded(b.seed ?? 97 + bi * 53), n = b.n ?? { peony: 130, chrys: 104, willow: 76, palm: 15, ring: 46, crackle: 120 }[kind];
    const life = b.life ?? { peony: 2.0, chrys: 2.3, willow: 3.0, palm: 2.3, ring: 1.8, crackle: 1.7 }[kind];
    const ps = Array.from({ length: n }, (_, i) => {
      if (kind === 'ring') { const a = (i / n) * 6.2832, x = Math.cos(a), y = Math.sin(a) * 0.42; return { x: x * 0.95 - y * 0.35, y: x * 0.35 + y * 0.95, ph: r(0, 6.3), in: false }; }
      if (kind === 'palm') { const a = (i / n) * 6.2832 + r(-0.12, 0.12), s = r(0.86, 1.04); return { x: Math.cos(a) * s, y: Math.sin(a) * s, ph: r(0, 6.3), in: false }; }
      // even points on a sphere, projected: a full round shell, dense at the rim
      const z = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r(-0.16, 0.16), q = Math.sqrt(1 - z * z) * r(0.95, 1.04);
      return { x: Math.cos(a) * q, y: Math.sin(a) * q, ph: r(0, 6.3), in: !!b.col2 && i % 3 === 0 };
    });
    const G = g(FG), P0 = (w: number, col: string, op = 1) => el('path', { fill: 'none', stroke: col, 'stroke-width': f(w * pw), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: op }, G);
    const th = kind === 'palm' ? 1.9 : kind === 'willow' ? 0.8 : 0.92;
    const c2 = b.col2 ?? b.col, white = (q: string) => mix(q, '#FFFFFF', 0.55);
    const paths = { tail: P0(0.8 * th, b.col, 0.42), mid: P0(1.15 * th, b.col, 0.85), tail2: P0(0.8 * th, c2, 0.42), mid2: P0(1.15 * th, c2, 0.9), head: P0(kind === 'crackle' ? 1.1 : 1.9 * (kind === 'palm' ? 1.4 : 1), white(b.col)), head2: P0(1.9, white(c2)) };
    const rk = el('path', { fill: 'none', stroke: FW.white, 'stroke-width': f(1.3 * pw), 'stroke-linecap': 'round' }, FG), rk2 = el('path', { fill: 'none', stroke: FW.tang, 'stroke-width': f(0.8 * pw), 'stroke-linecap': 'round', opacity: 0.5 }, FG);
    const core = glow(GL, defs, b.x, b.y, b.r * 1.15, mix(b.col, '#FFF1DC', 0.6), 0.6);
    const puffs = o.smoke === false || b.smoke === false ? [] : Array.from({ length: 6 }, () => ({ e: glow(SM, defs, 0, 0, 10, '#FFF3EE', 0.5), a: r(0, 6.28), d: r(0.15, 0.62), s: r(0.5, 0.85), v: r(4, 9) }));
    return { b, kind, ps, life, G, paths, rk, rk2, core, puffs };
  });
  return (t: number): number => {
    let flash = 0;
    for (const { b, kind, ps, life, G, paths, rk, rk2, core, puffs } of items) {
      const tau = t - b.t0, climb = b.climb ?? 0.6;
      if (b.from && tau < 0 && tau > -climb) {
        const e = (u: number) => 1 - (1 - clamp(u, 0, 1)) ** 2, u = 1 + tau / climb, at = (q: number): string => `${f(lerp(b.from![0], b.x, e(q)) + Math.sin(q * 9) * 0.8)} ${f(lerp(b.from![1], b.y, e(q)))}`;
        rk.setAttribute('d', `M${at(u - 0.09)}L${at(u)}`); rk2.setAttribute('d', `M${at(u - 0.32)}L${at(u - 0.2)}L${at(u - 0.09)}`);
      } else { rk.setAttribute('d', ''); rk2.setAttribute('d', ''); }
      const on = tau >= 0 && tau <= life; G.setAttribute('display', on ? 'inline' : 'none');
      const sm = clamp((tau - 0.15) / 0.7, 0, 1) * clamp(1 - (tau - 1.2) / 2.6, 0, 1);
      for (const p of puffs) { p.e.setAttribute('opacity', f(sm * 0.13)); p.e.setAttribute('cx', f(b.x + Math.cos(p.a) * b.r * p.d + p.v * Math.max(0, tau))); p.e.setAttribute('cy', f(b.y + Math.sin(p.a) * b.r * p.d * 0.8 + 3 * Math.max(0, tau))); const s = b.r * p.s * (0.7 + 0.3 * clamp(tau, 0, 2)); p.e.setAttribute('rx', f(s)); p.e.setAttribute('ry', f(s * 0.72)); }
      const fl = tau < 0 ? 0 : Math.exp(-tau * 2.1) * clamp(tau / 0.05, 0, 1); core.setAttribute('opacity', f(fl)); flash = Math.max(flash, fl * clamp(b.r / 60, 0.3, 1));
      if (!on) continue;
      const K = kind === 'willow' ? 2.2 : kind === 'palm' ? 2.6 : 3.3, gr = b.r * (kind === 'willow' ? 0.22 : kind === 'palm' ? 0.13 : 0.06), span = { peony: 0.3, chrys: 0.9, willow: 1.5, palm: 0.8, ring: 0.22, crackle: 0.1 }[kind], late = tau / life;
      const pos = (p: { x: number; y: number }, q: number, sc: number): string => { const e = (1 - Math.exp(-K * q)) * b.r * sc; return `${f(b.x + p.x * e)} ${f(b.y + p.y * e + gr * q * q)}`; };
      const d = { tail: '', mid: '', tail2: '', mid2: '', head: '', head2: '' };
      for (const p of ps) {
        const sc = p.in ? 0.6 : 1, q0 = Math.max(0, tau - span), qm = Math.max(0, tau - span * 0.45), z = p.in ? '2' : '';
        if (late > 0.62 && Math.sin(tau * 22 + p.ph * 4) < (late - 0.62) * 3.4 - 0.9) continue;   // stars go out one by one
        const steps = kind === 'willow' || kind === 'palm' ? 4 : 2; let a = 'M' + pos(p, q0, sc), m = 'M' + pos(p, qm, sc);
        for (let i = 1; i <= steps; i++) { a += 'L' + pos(p, lerp(q0, qm, i / steps), sc); m += 'L' + pos(p, lerp(qm, tau, i / steps), sc); }
        if (kind !== 'crackle') { (d as any)['tail' + z] += a; (d as any)['mid' + z] += m; }
        if (kind !== 'crackle' || Math.sin(tau * 30 + p.ph * 5) > -0.25) (d as any)['head' + z] += 'M' + pos(p, tau, sc) + (kind === 'crackle' && p.ph > 3 ? 'm-1.6 0h3.2m-1.6 -1.6v3.2' : 'h0.01');
      }
      for (const k in d) (paths as any)[k].setAttribute('d', (d as any)[k]);
      G.setAttribute('opacity', f(clamp(tau / 0.06, 0, 1) * clamp((1 - late) / 0.42, 0, 1)));
    }
    return clamp(flash, 0, 1);
  };
}
const alongPoly = (v: P[], n: number): P[] => { const seg = v.map((a, i) => { const b = v[(i + 1) % v.length]; return { a, b, l: Math.hypot(b[0] - a[0], b[1] - a[1]) }; }), L = seg.reduce((s, q) => s + q.l, 0); return Array.from({ length: n }, (_, i) => { let q = (i / n) * L; for (const s of seg) { if (q <= s.l) return [lerp(s.a[0], s.b[0], q / s.l), lerp(s.a[1], s.b[1], q / s.l)] as P; q -= s.l; } return v[0]; }); };
const starV = (k: number, cx: number, cy: number, R1: number, R2: number): P[] => Array.from({ length: k * 2 }, (_, i) => { const a = (i * Math.PI) / k - Math.PI / 2, r = i % 2 ? R2 : R1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
export const dronePoints = {
  star: (n: number, cx: number, cy: number, r: number) => alongPoly(starV(5, cx, cy, r, r * 0.42), n),
  sparkle: (n: number, cx: number, cy: number, r: number) => alongPoly(starV(4, cx, cy, r, r * 0.3), n),
  ring: (n: number, cx: number, cy: number, r: number): P[] => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 6.2832) * r, cy + Math.sin((i / n) * 6.2832) * r]),
  cloud: (n: number, cx: number, cy: number, rx: number, ry: number, seed = 8): P[] => { const r = seeded(seed); return Array.from({ length: n }, () => { const a = r(0, 6.2832), q = Math.sqrt(r()); return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; }); },
};
/** Little light drones. size = span of one drone in scene units (≥ 5 shows the body and rotors). */
export function drones(parent: Element, defs: D, o: { from: P[]; to: P[]; cols?: string[]; size?: number; seed?: number }) {
  const s = o.size ?? 3, r = seeded(o.seed ?? 21), cols = o.cols ?? [FW.white, FW.sun, FW.white, '#FFC3A0'], body = s >= 5, G = g(parent);
  const gr = cols.map((q) => radGrad(defs, [[0, q, 0.95], [0.35, q, 0.4], [1, q, 0]]));
  const it = o.from.map((a, i) => {
    const D1 = g(G), k = i % cols.length, halo = el('circle', { r: f(s * 1.5), fill: gr[k] }, D1);
    if (body) { line(D1, `M${f(-s * 0.5)} ${f(-s * 0.14)}H${f(s * 0.5)}M${f(-s * 0.3)} ${f(s * 0.16)}L${f(-s * 0.18)} 0M${f(s * 0.3)} ${f(s * 0.16)}L${f(s * 0.18)} 0`, 0.6, OUT); line(D1, `M${f(-s * 0.72)} ${f(-s * 0.24)}h${f(s * 0.44)}M${f(s * 0.28)} ${f(-s * 0.24)}h${f(s * 0.44)}`, 0.5, '#6C6E80'); fill(D1, rr(-s * 0.22, -s * 0.2, s * 0.44, s * 0.24, s * 0.08), C.iron); }
    fill(D1, ell(0, body ? s * 0.1 : 0, s * 0.2, s * 0.2), '#FFFFFF');
    return { D1, halo, a, b: o.to[i % o.to.length], ph: r(0, 6.3), dl: r(0, 0.22) };
  });
  return (t: number, u: number) => it.forEach((q) => { const w = clamp((u - q.dl) / (1 - 0.22), 0, 1), e = w * w * (3 - 2 * w), bow = Math.sin(e * Math.PI) * 9; const x = lerp(q.a[0], q.b[0], e) + Math.sin(t * 1.7 + q.ph) * 0.9 + bow * Math.sin(q.ph), y = lerp(q.a[1], q.b[1], e) + Math.cos(t * 1.4 + q.ph) * 0.8 - bow * 0.5; q.D1.setAttribute('transform', `translate(${f(x)} ${f(y)})`); q.halo.setAttribute('opacity', f(0.75 + 0.25 * Math.sin(t * 5 + q.ph))); });
}

// =====================================================================================
// PEOPLE IN WINTER CLOTHES
// =====================================================================================
export interface Winter { skin: string; hair: string; style: HairStyle; coat: string; trousers: string; shoes: string; hat?: string; pom?: boolean; scarf?: string; bag?: string; long?: number; eyes?: 'open' | 'closed'; mouth?: 'smile' | 'neutral' }
/** The traveller: slate-blue coat, sun-yellow scarf, chestnut bun, tan cross-body bag. */
export const HERO: Winter = { skin: '#E9B693', hair: '#5A3B2C', style: 'bun', coat: '#54709B', trousers: '#454C68', shoes: '#7A5240', scarf: BCN.hero, bag: '#C08F63', long: 0.62, mouth: 'smile' };
export const CROWD: Winter[] = [
  { skin: '#E3AE8B', hair: '#3E2C24', style: 'short', coat: '#8C94B4', trousers: '#565C76', shoes: '#4A4048', scarf: '#C98F7C' },
  { skin: '#C98E69', hair: '#2E2320', style: 'long', coat: '#B98473', trousers: '#5B5468', shoes: '#4A3C38', long: 0.5, hat: '#EADBC8', pom: true },
  { skin: '#F0C5A4', hair: '#A87C54', style: 'ponytail', coat: '#D9BFA6', trousers: '#6B7192', shoes: '#6B5146', scarf: '#8C94B4', long: 0.58 },
  { skin: '#8E5F47', hair: '#241C1A', style: 'buzz', coat: '#747C9C', trousers: '#4C5068', shoes: '#3F3B44', hat: '#B07A6A' },
  { skin: '#EBC0A0', hair: '#B9B4B4', style: 'curly', coat: '#A9788A', trousers: '#5E6480', shoes: '#4F4548', scarf: '#EADBC8', long: 0.52 },
  { skin: '#D7A07A', hair: '#4F362A', style: 'bob', coat: '#C9A08E', trousers: '#50566F', shoes: '#5A463E', hat: '#747C9C', long: 0.6 },
];
export const winterLook = (i: number): Winter => CROWD[((i % CROWD.length) + CROWD.length) % CROWD.length];
const asLook = (w: Winter): Look => ({ skin: w.skin, hair: w.hair, style: w.style, top: w.coat, bottom: w.trousers, shoes: w.shoes, eyes: w.eyes, mouth: w.mouth ?? 'neutral' });
interface PO { x: number; y: number; ppm: number; look: Winter; h?: number; line?: number }
/** A figure redrawn on every draw(): its clips live inside its own group, so nothing piles up. */
function figure(parent: Element) {
  const G = g(parent);
  return { G, start(x: number, y: number, s: number, dir: 1 | -1 = 1) { G.textContent = ''; const defs = el('defs', {}, G) as D; return { defs, M: metreGroup(G, x, y, s, dir) }; } };
}
const fringe = (a: P, b: P, dir: P, n: number, L: number) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return `M${f(lerp(a[0], b[0], u))} ${f(lerp(a[1], b[1], u))}l${f(dir[0] * L)} ${f(dir[1] * L)}`; }).join('');

// ---- back view ----
export type BackArm = 'down' | 'pocket' | 'phone' | 'up';
export interface BackPose { x?: number; y?: number; ppm?: number; l?: BackArm; r?: BackArm; walk?: number; sway?: number; turn?: number; scarf?: number }
export function personBack(parent: Element, o: PO) {
  const F = figure(parent), w = o.look, k = (o.h ?? 1.72) / 1.72;
  const draw = (q: BackPose = {}) => {
    const s = (q.ppm ?? o.ppm) * k, { defs, M } = F.start(q.x ?? o.x, q.y ?? o.y, s), c = ctx(defs, s, o.line ?? clamp(s * 0.022 + 0.18, 0.45, 1.35)), hi = s > 20;
    const wk = q.walk, a = (wk ?? 0) * Math.PI * 2, sw = wk == null ? 0 : Math.sin(a), sy = q.sway ?? 0, L = w.long ?? 0.72, coatD = shadeOf(w.coat, 0.2);
    contactShadow(M, defs, 0.05, 0.0, 0.34, 0.05, 0.36);
    const bob = wk == null ? 0 : -Math.abs(Math.cos(a)) * 0.02;
    // legs: the trailing foot lifts and shows its sole, the leading one lands a little farther away
    for (const sd of [sw > 0 ? -1 : 1, sw > 0 ? 1 : -1]) {
      const ph = wk == null ? 0 : Math.sin(a) * sd, lift = Math.max(0, ph) * 0.17, far = Math.max(0, -ph) * 0.035, x = sd * (wk == null ? 0.1 : 0.075), fy = -0.075 - lift - far;
      const kx = x + sd * 0.012, sh = shadeOf(w.trousers, 0.22);
      if (lift > 0.05) { shape(M, c, rr2(x - 0.052, fy - 0.045, 0.104, 0.15, 0.03, 0.05), shadeOf(w.shoes, 0.25), null); if (hi) detail(M, c, `M${f(x - 0.035)} ${f(fy + 0.0)}h0.07M${f(x - 0.035)} ${f(fy + 0.045)}h0.07`, w.shoes); }
      else { shape(M, c, `M${f(x - 0.05)} ${f(fy - 0.04)}L${f(x + 0.05)} ${f(fy - 0.04)}L${f(x + 0.058)} ${f(-far - 0.02)}Q${f(x + 0.058)} ${f(-far)} ${f(x + 0.04)} ${f(-far)}L${f(x - 0.04)} ${f(-far)}Q${f(x - 0.058)} ${f(-far)} ${f(x - 0.058)} ${f(-far - 0.02)}Z`, w.shoes, shadeOf(w.shoes, 0.25), [0.02, 0]); if (hi) detail(M, c, `M${f(x - 0.055)} ${f(-far - 0.028)}h0.11`, w.shoes, 1.2); }
      shape(M, c, tube([[sd * 0.085, -0.92], [kx, -0.5], [x, fy - 0.02]], [0.185, 0.15, 0.118], false, false), w.trousers, sh, [0.03, 0]);
      if (hi) detail(M, c, `M${f(kx - 0.04)} ${f(-0.5 - lift * 0.4)}q0.04 0.022 0.08 0M${f(x - 0.045)} ${f(fy - 0.055)}q0.04 0.016 0.08 -0.004`, w.trousers);
    }
    const U = g(M, { transform: `translate(${f(sy * 0.02)} ${f(bob)}) rotate(${f(sy * 1.2 + sw * 0.9)} 0 -0.9)` });
    // arms that pass behind the body line are drawn first, raised ones after
    const arm = (sd: 1 | -1, kind: BackArm) => {
      const S: P = [sd * 0.178, -1.375], swing = wk == null ? 0 : -Math.sin(a) * sd;
      let E: P, W: P;
      if (kind === 'phone') { E = [sd * 0.365, -1.29]; W = [sd * 0.3, -1.545]; }
      else if (kind === 'up') { E = [sd * 0.33, -1.5]; W = [sd * 0.29, -1.76]; }
      else if (kind === 'pocket') { E = [sd * 0.275, -1.1]; W = [sd * 0.205, -0.9]; }
      else { E = [sd * (0.25 + 0.015 * Math.abs(swing)), -1.12 - Math.max(0, swing) * 0.03]; W = [sd * (0.25 - Math.max(0, swing) * 0.05), -0.875 - Math.max(0, swing) * 0.13]; }
      const up = kind === 'phone' || kind === 'up';
      if (kind === 'down') hand(U, c, { pose: 'front', at: [W[0], W[1] + 0.03], ang: sd * -4, skin: w.skin, flip: false, scale: sd > 0 ? 0.86 : 0.86 });
      if (up) {
        if (kind === 'phone') { const PH = g(U, { transform: `translate(${f(W[0] - sd * 0.01)} ${f(W[1] - 0.135)}) rotate(${sd * -5})` }); shape(PH, c, rr(-0.045, -0.085, 0.09, 0.17, 0.014), '#4B4F66', null); fill(PH, rr(-0.036, -0.073, 0.072, 0.146, 0.008), '#FFF0CE'); if (hi) { fill(PH, 'M-0.036 0.073L-0.036 0.03L-0.012 0.03L0 0.0L0.012 0.03L0.036 0.03L0.036 0.073Z', '#D9A98A'); line(PH, 'M0 -0.05v0.022M-0.02 -0.036l0.01 0.01M0.02 -0.036l-0.01 0.01', wDet(c), FW.tang); } }
        // closed hand: fist, finger rows at the outer edge, thumb over the phone's side
        const H = g(U, { transform: `translate(${f(W[0])} ${f(W[1])})` }), sk = w.skin, sk2 = shadeOf(sk, 0.14), ch: Ctx = { ...c, line: c.line * 0.8 };
        shape(H, ch, 'M-0.034 0.02C-0.046 -0.01 -0.05 -0.05 -0.042 -0.072Q-0.02 -0.088 0.02 -0.084Q0.046 -0.076 0.046 -0.046Q0.044 -0.006 0.034 0.02Z', sk, sk2, [0.01, 0.01]);
        shape(H, ch, sd > 0 ? 'M-0.038 -0.02Q-0.058 -0.06 -0.044 -0.098Q-0.03 -0.106 -0.024 -0.09Q-0.024 -0.06 -0.012 -0.036Z' : 'M0.038 -0.02Q0.058 -0.06 0.044 -0.098Q0.03 -0.106 0.024 -0.09Q0.024 -0.06 0.012 -0.036Z', sk, sk2, [0.004, 0]);
        if (hi) detail(H, ch, sd > 0 ? 'M0.016 -0.064h0.028M0.014 -0.044h0.032M0.014 -0.024h0.028' : 'M-0.016 -0.064h-0.028M-0.014 -0.044h-0.032M-0.014 -0.024h-0.028', sk);
      }
      const mE: P = [lerp(S[0], E[0], 0.5) + sd * 0.012, lerp(S[1], E[1], 0.5)], mW: P = [lerp(E[0], W[0], 0.5) + (up ? sd * 0.012 : 0), lerp(E[1], W[1], 0.5)];
      shape(U, c, tube([S, mE, E, mW, W], [0.115, 0.112, 0.1, 0.09, 0.08], true, false), w.coat, coatD, [sd > 0 ? 0.026 : 0.012, 0]);
      if (hi) detail(U, c, `M${f(E[0] - sd * 0.045)} ${f(E[1] + (up ? 0.0 : -0.018))}q${f(sd * 0.03)} ${up ? -0.02 : 0.02} ${f(sd * 0.055)} 0.004` + (kind === 'pocket' ? '' : `M${f(W[0] - 0.036)} ${f(W[1] + (up ? 0.028 : -0.028))}h0.072`), w.coat, 1.1);
    };
    const la = q.l ?? 'down', ra = q.r ?? 'down';
    if (la !== 'phone' && la !== 'up') arm(-1, la); if (ra !== 'phone' && ra !== 'up') arm(1, ra);
    // coat: sloping shoulders, waist, flared hem swinging with the step
    const hs = sw * 0.018;
    const coat = `M-0.055 -1.485C-0.1 -1.462 -0.165 -1.45 -0.2 -1.405C-0.222 -1.36 -0.2 -1.25 -0.185 -1.1C-0.186 -1.0 -0.205 -0.86 ${f(-0.222 + hs)} ${f(-L)}Q${f(hs)} ${f(-L + 0.035)} ${f(0.222 + hs)} ${f(-L)}C0.205 -0.86 0.186 -1.0 0.185 -1.1C0.2 -1.25 0.222 -1.36 0.2 -1.405C0.165 -1.45 0.1 -1.462 0.055 -1.485Z`;
    shape(U, c, coat, w.coat, coatD, [0.055, 0]);
    detail(U, c, `M0 -1.42V-1.07M${f(hs * 0.6)} -0.93L${f(hs)} ${f(-L + 0.02)}`, w.coat, 1.15);
    if (hi) {
      detail(U, c, `M-0.155 -1.2Q-0.13 -1.14 -0.15 -1.02M0.155 -1.2Q0.13 -1.14 0.15 -1.02M${f(-0.1 + hs)} ${f(-L - 0.02)}Q-0.1 -0.85 -0.12 -0.95M${f(0.11 + hs)} ${f(-L - 0.02)}Q0.1 -0.85 0.12 -0.95`, w.coat);
      shape(U, c, rr(-0.095, -1.075, 0.19, 0.05, 0.02), w.coat, coatD, [0, 0.012], wMain(c) * 0.6); fill(U, ell(-0.07, -1.05, 0.009, 0.009) + ell(0.07, -1.05, 0.009, 0.009), c.out);
    }
    if (w.bag) {
      const bd = shadeOf(w.bag, 0.25);
      shape(U, c, poly([[0.105, -1.455], [0.135, -1.435], [-0.17, -0.955], [-0.198, -0.975]]), w.bag, bd, [0.006, 0], wMain(c) * 0.6);
      const B = g(U, { transform: `rotate(${f(sw * 5)} -0.18 -0.98)` });
      shape(B, c, rr2(-0.305, -0.985, 0.21, 0.165, 0.03, 0.04), w.bag, bd, [0.03, 0.02]);
      shape(B, c, 'M-0.305 -0.955Q-0.305 -0.985 -0.275 -0.985L-0.125 -0.985Q-0.095 -0.985 -0.095 -0.955L-0.1 -0.91Q-0.2 -0.875 -0.3 -0.91Z', lightOf(w.bag, 0.15), bd, [0.02, 0.01], wMain(c) * 0.7); fill(B, rr(-0.212, -0.905, 0.024, 0.03, 0.006), c.out);
    }
    if (la === 'phone' || la === 'up') arm(-1, la); if (ra === 'phone' || ra === 'up') arm(1, ra);
    const collar = () => shape(U, c, 'M-0.082 -1.508Q-0.098 -1.47 -0.085 -1.452Q0 -1.43 0.085 -1.452Q0.098 -1.47 0.082 -1.508Q0 -1.485 -0.082 -1.508Z', lightOf(w.coat, 0.12), coatD, [0.025, 0.006], wMain(c) * 0.8);
    const loose = w.style === 'long' || w.style === 'bob'; if (!w.scarf && loose) collar();
    // neck, then head seen from behind
    const HG = g(U, { transform: `translate(${f((q.turn ?? 0) * 0.012)} 0) rotate(${f((q.turn ?? 0) * 5)} 0 -1.48)` }), h2 = shadeOf(w.hair, 0.24), sk2 = shadeOf(w.skin, 0.14);
    shape(HG, c, 'M-0.048 -1.56L-0.055 -1.45L0.055 -1.45L0.048 -1.56Z', w.skin, sk2, [0.03, 0]);
    if (w.style !== 'long' && w.style !== 'bob') for (const sd of [-1, 1]) shape(HG, c, ell(sd * 0.086, -1.6, 0.016, 0.027), w.skin, sk2, [0.004, 0], wMain(c) * 0.8);
    const skull = w.style === 'long' ? 'M-0.092 -1.62C-0.098 -1.72 -0.05 -1.745 0 -1.745C0.05 -1.745 0.098 -1.72 0.092 -1.62C0.096 -1.52 0.106 -1.42 0.1 -1.32Q0.0 -1.285 -0.1 -1.32C-0.106 -1.42 -0.096 -1.52 -0.092 -1.62Z'
      : w.style === 'bob' ? 'M-0.092 -1.62C-0.098 -1.72 -0.05 -1.745 0 -1.745C0.05 -1.745 0.098 -1.72 0.092 -1.62C0.1 -1.57 0.105 -1.52 0.092 -1.49Q0 -1.47 -0.092 -1.49C-0.105 -1.52 -0.1 -1.57 -0.092 -1.62Z'
      : w.style === 'curly' ? crown(0.098, 0.115, 13, seeded(4)) : 'M-0.082 -1.6C-0.09 -1.71 -0.05 -1.742 0 -1.742C0.05 -1.742 0.09 -1.71 0.082 -1.6C0.08 -1.555 0.062 -1.522 0.045 -1.515Q0 -1.503 -0.045 -1.515C-0.062 -1.522 -0.08 -1.555 -0.082 -1.6Z';
    if (w.style === 'curly') { const Q = g(HG, { transform: 'translate(0 -1.625)' }); shape(Q, c, skull, w.hair, h2, [0.03, 0.01]); }
    else shape(HG, c, skull, w.hair, h2, [0.032, 0]);
    if (hi) detail(HG, c, w.style === 'long' ? 'M-0.02 -1.72Q-0.06 -1.55 -0.05 -1.34M0.03 -1.72Q0.05 -1.55 0.045 -1.34' : 'M-0.03 -1.725Q-0.058 -1.64 -0.045 -1.55M0.03 -1.725Q0.058 -1.64 0.045 -1.55M0 -1.7V-1.62', w.hair, 1.1);
    if (w.style === 'ponytail' && !w.hat) { shape(HG, c, 'M-0.024 -1.66Q-0.05 -1.55 -0.03 -1.4Q0 -1.35 0.03 -1.4Q0.05 -1.55 0.024 -1.66Z', w.hair, h2, [0.016, 0]); shape(HG, c, rr(-0.026, -1.672, 0.052, 0.026, 0.01), w.scarf ?? w.coat, null); }
    if (w.style === 'bun' && !w.hat) { shape(HG, c, ell(0, -1.752, 0.052, 0.048), w.hair, h2, [0.018, 0.01]); if (hi) detail(HG, c, 'M-0.034 -1.756Q-0.01 -1.79 0.028 -1.772M-0.028 -1.732Q0.005 -1.712 0.034 -1.739M-0.012 -1.752q0.012 -0.012 0.022 0.002', w.hair, 1.1); }
    if (w.hat) {
      const d2 = shadeOf(w.hat, 0.2);
      if (w.pom) shape(HG, c, crown(0.04, 0.04, 9, seeded(6)).replace(/^/, ''), lightOf(w.hat, 0.35), d2, [0.01, 0.008]).setAttribute('transform', 'translate(0 -1.785)');
      shape(HG, c, 'M-0.094 -1.63C-0.1 -1.73 -0.055 -1.768 0 -1.768C0.055 -1.768 0.1 -1.73 0.094 -1.63Z', w.hat, d2, [0.034, 0]);
      if (hi) detail(HG, c, 'M-0.05 -1.66Q-0.052 -1.72 -0.026 -1.755M0 -1.66V-1.762M0.05 -1.66Q0.052 -1.72 0.026 -1.755', w.hat);
      shape(HG, c, rr(-0.1, -1.655, 0.2, 0.052, 0.02), lightOf(w.hat, 0.16), d2, [0.03, 0]);
    }
    if (w.scarf) {
      const sc = w.scarf, s2 = mix(sc, '#C8772A', sc === BCN.hero ? 0.34 : 0.2), fl = q.scarf ?? 0, ex = 0.085 + fl * 0.13 + sy * 0.01, ey = -1.06 - Math.abs(fl) * 0.08;
      const tail = tube([[0.035, -1.44], [0.06 + fl * 0.03, -1.3], [0.07 + fl * 0.1, -1.18], [ex, ey]], [0.085, 0.092, 0.096, 0.1], false, false);
      line(U, fringe([ex - 0.045, ey], [ex + 0.045, ey - fl * 0.02], [fl * 0.4, 1], 5, 0.045), wDet(c) * 2.2, s2);
      shape(U, c, tail, sc, s2, [0.026, 0]);
      if (hi) { detail(U, c, `M${f(ex - 0.046)} ${f(ey - 0.04)}L${f(ex + 0.046)} ${f(ey - 0.04 - fl * 0.02)}M0.05 -1.38Q0.045 -1.28 0.06 -1.2`, s2, 1.2); }
      shape(U, c, 'M-0.098 -1.515Q-0.12 -1.46 -0.09 -1.432Q0 -1.4 0.09 -1.432Q0.12 -1.46 0.098 -1.515Q0 -1.482 -0.098 -1.515Z', sc, s2, [0.03, 0.012]);
      if (hi) detail(U, c, 'M-0.095 -1.478Q0 -1.442 0.098 -1.476M-0.06 -1.442Q-0.02 -1.43 0.02 -1.432', s2, 1.1);
    } else if (!loose) collar();
  };
  draw();
  return { G: F.G, draw };
}

// ---- side view ----
export type ArmSpec = 'down' | 'swing' | 'pocket' | 'hip' | 'strap' | 'phone' | 'hold' | 'clasp' | 'lap' | { to: P; hand?: HandPose; ang?: number };
export interface SidePose { x?: number; y?: number; ppm?: number; legs?: 'stand' | 'walk' | 'run' | 'sit'; u?: number; near?: ArmSpec; far?: ArmSpec; lean?: number; head?: number; wind?: number; t?: number }
/** Ground covered per gait cycle, metres. */
export const STRIDE = { walk: 1.24, run: 2.3 };
const frac = (x: number) => x - Math.floor(x);
export function personSide(parent: Element, o: PO & { dir?: 1 | -1 }) {
  const F = figure(parent), w = o.look, k = (o.h ?? 1.72) / 1.72;
  const api = { G: F.G, handAt: [0, 0] as P, draw };
  function draw(q: SidePose = {}) {
    const dir = o.dir ?? 1, s = (q.ppm ?? o.ppm) * k, { defs, M } = F.start(q.x ?? o.x, q.y ?? o.y, s, dir), c = ctx(defs, s, o.line ?? clamp(s * 0.022 + 0.18, 0.45, 1.35)), hi = s > 20;
    const legs = q.legs ?? 'stand', u = q.u ?? 0, t = q.t ?? 0, wind = q.wind ?? (legs === 'run' ? 0.9 : legs === 'walk' ? 0.35 : 0), L1 = 0.43, L2 = 0.41;
    const coatD = shadeOf(w.coat, 0.2), sit = legs === 'sit', run = legs === 'run';
    // ---- feet: [ankle, pitch in degrees (toe down +)] ----
    const foot = (ph: number): { a: P; r: number; st: boolean } => {
      const p = frac(ph);
      if (legs === 'walk') {
        if (p < 0.6) { const v = p / 0.6, x = lerp(0.31, -0.313, v), heel = clamp((v - 0.68) / 0.32, 0, 1), toe = clamp((0.16 - v) / 0.16, 0, 1); return { a: [x + heel * 0.03, -0.085 - heel * 0.075], r: heel * 30 - toe * 18, st: true }; }
        const v = (p - 0.6) / 0.4, e = v * v * (3 - 2 * v); return { a: [lerp(-0.283, 0.31, e), -0.085 - Math.sin(Math.PI * Math.min(1, v * 0.96 + 0.04)) * 0.035 - (1 - v) * 0.075], r: lerp(38, -18, e), st: false };
      }
      if (run) {
        if (p < 0.34) { const v = p / 0.34; return { a: [lerp(0.3, -0.48, v), -0.09 - Math.max(0, v - 0.5) * 0.2], r: lerp(-6, 42, v), st: v < 0.72 }; }
        const v = (p - 0.34) / 0.66; return { a: [lerp(-0.48, 0.3, v * v * (3 - 2 * v)) - Math.sin(v * Math.PI) * 0.1, -0.19 * (1 - v) - 0.09 * v - Math.sin(Math.PI * Math.pow(v, 0.78)) * 0.36], r: lerp(74, -8, Math.pow(v, 0.8)), st: false };
      }
      return { a: [0, -0.085], r: 0, st: true };
    };
    let fn = foot(u), ff = foot(u + 0.5);
    if (legs === 'stand') { fn = { a: [-0.015, -0.085], r: 0, st: true }; ff = { a: [0.06, -0.085], r: 0, st: true }; }
    if (sit) { fn = { a: [0.45, -0.085], r: 0, st: true }; ff = { a: [0.52, -0.085], r: 0, st: true }; }
    const reach = (a: P) => a[1] - Math.sqrt(Math.max(0.05, (L1 + L2 - (legs === 'stand' ? 0.002 : 0.003)) ** 2 - a[0] ** 2));
    let hy = sit ? -0.54 : Math.max(...[fn, ff].filter((z) => z.st).map((z) => reach(z.a)), -0.93);
    if (run) hy = -0.86 - 0.045 * Math.cos((u * 2 - 0.34) * Math.PI * 2 + Math.PI);
    const hip: P = [0, hy], dy = hy + 0.915;   // whole upper body rides on the hips
    contactShadow(M, defs, sit ? 0.5 : 0.04, 0, run ? 0.42 : 0.32, 0.03, run ? 0.24 : 0.32);
    const lean = q.lean ?? (run ? 13 : legs === 'walk' ? 3 : 0), th = (lean * Math.PI) / 180;
    const up = (x: number, y: number): P => { const X = x, Y = y + 0.915; return [hip[0] + X * Math.cos(th) - Y * Math.sin(th), hip[1] + X * Math.sin(th) + Y * Math.cos(th)]; };
    // ---- arms (upper-body metres; the shoulder is at (-0.005, -1.385)) ----
    const S0: P = [-0.005, -1.385];
    const armOf = (sp: ArmSpec, near: boolean) => {
      const ph = Math.sin((u + (near ? 0 : 0.5)) * Math.PI * 2 + (run ? 0.5 : 0.95));   // opposite to the same side's leg
      let W: P, h: HandPose | null = 'hang', bend: 1 | -1 = -1, ang: number | null = null;
      if (typeof sp === 'object') { W = [sp.to[0], sp.to[1]]; h = sp.hand ?? 'rest'; ang = sp.ang ?? null; }
      else if (sp === 'swing' && run) { const a1 = (-ph * 42 - 8) * (Math.PI / 180), E: P = [S0[0] + Math.sin(a1) * 0.28, S0[1] + Math.cos(a1) * 0.28], a2 = a1 + (92 * Math.PI) / 180; return { E, W: [E[0] + Math.sin(a2) * 0.25, E[1] + Math.cos(a2) * 0.25] as P, h: 'lap' as HandPose, ang: null }; }
      else if (sp === 'swing') { const a1 = (-ph * 21) * (Math.PI / 180), E: P = [S0[0] + Math.sin(a1) * 0.28, S0[1] + Math.cos(a1) * 0.28], a2 = a1 + ((14 + Math.max(0, -ph) * 16) * Math.PI) / 180; return { E, W: [E[0] + Math.sin(a2) * 0.25, E[1] + Math.cos(a2) * 0.25] as P, h: 'lap' as HandPose, ang: null }; }
      else if (sp === 'pocket') { W = [0.09, -0.955]; h = null; }
      else if (sp === 'hip') { W = [0.045, -1.0]; h = 'lap'; ang = 24; return { E: [-0.215, -1.17] as P, W, h, ang }; }
      else if (sp === 'strap') { W = [0.105, -1.245]; h = 'lap'; ang = -62; }
      else if (sp === 'phone') { W = [0.225, -1.27]; h = 'lap'; ang = -34; }
      else if (sp === 'hold') { W = [0.2, -1.19]; h = 'lap'; ang = -20; }
      else if (sp === 'clasp') { W = [0.17, -1.0]; h = 'lap'; ang = 6; }
      else if (sp === 'lap') { W = [0.21, -1.02]; h = 'lap'; ang = 8; }
      else { W = [0.045, -0.875]; h = 'hang'; }
      const E = joint(S0, W, 0.285, 0.255, bend) as P; return { E, W, h, ang };
    };
    const drawArm = (sp: ArmSpec, near: boolean) => {
      const a = armOf(sp, near), Q = (z: P) => up(z[0], z[1]), S = Q(near ? S0 : [S0[0] + 0.03, S0[1]]), E = Q(near ? a.E : [a.E[0] + 0.03, a.E[1]]), W = Q(near ? a.W : [a.W[0] + 0.03, a.W[1]]);
      const base = near ? w.coat : coatD, sh = near ? coatD : shadeOf(coatD, 0.14), G2 = g(M), deg = (Math.atan2(W[1] - E[1], W[0] - E[0]) * 180) / Math.PI, fr = a.ang == null ? deg : a.ang + lean;
      if (sp === 'phone') { const PH = g(G2, { transform: `translate(${f(W[0] + 0.085)} ${f(W[1] - 0.115)}) rotate(${f(10 + lean)})` }); shape(PH, c, rr(-0.009, -0.082, 0.018, 0.164, 0.006), '#4B4F66', null, [0, 0], wMain(c) * 0.7); line(PH, 'M-0.012 -0.07V0.07', wDet(c) * 1.4, '#FFF0CE'); }
      if (a.h) { hand(G2, c, { pose: a.h, at: [W[0] - Math.cos((fr * Math.PI) / 180) * 0.012, W[1] - Math.sin((fr * Math.PI) / 180) * 0.012], ang: fr, skin: w.skin, far: !near, scale: 0.92 }); }
      shape(G2, c, tube([S, [lerp(S[0], E[0], 0.5), lerp(S[1], E[1], 0.5)], E, [lerp(E[0], W[0], 0.5), lerp(E[1], W[1], 0.5)], W], [0.118, 0.112, 0.1, 0.09, 0.08], true, false), base, sh, [-0.024, 0.012]);
      if (near && hi) {
        const nx = -(W[1] - E[1]), ny = W[0] - E[0], l = Math.hypot(nx, ny) || 1, cu: P = [lerp(E[0], W[0], 0.86), lerp(E[1], W[1], 0.86)];
        detail(G2, c, `M${f(cu[0] + (nx / l) * 0.038)} ${f(cu[1] + (ny / l) * 0.038)}L${f(cu[0] - (nx / l) * 0.038)} ${f(cu[1] - (ny / l) * 0.038)}`, w.coat, 1.1);
        const br: P = [(S[0] + W[0]) / 2 - E[0], (S[1] + W[1]) / 2 - E[1]], bl = Math.hypot(br[0], br[1]) || 1; if (bl > 0.05) detail(G2, c, `M${f(E[0] + (br[0] / bl) * 0.045)} ${f(E[1] + (br[1] / bl) * 0.045)}l${f((-br[0] / bl) * 0.045 + (br[1] / bl) * 0.02)} ${f((-br[1] / bl) * 0.045 - (br[0] / bl) * 0.02)}`, w.coat, 1.2);
      }
      if (near) api.handAt = [(q.x ?? o.x) + dir * s * W[0], (q.y ?? o.y) + s * W[1]];
    };
    // ---- legs ----
    const hipAt = (near: boolean): P => (sit ? [near ? 0 : 0.03, hy] : [near ? -0.005 : 0.02, hy]);
    const knees: P[] = [];
    const leg = (z: { a: P; r: number }, near: boolean) => {
      const H = hipAt(near), K: P = legs === 'stand' ? [lerp(H[0], z.a[0], 0.52) + 0.016, lerp(H[1], z.a[1], 0.52)] : (joint(H, z.a, L1, L2, 1) as P); knees.push(K);
      const tr = near ? w.trousers : shadeOf(w.trousers, 0.24), sh = near ? w.shoes : shadeOf(w.shoes, 0.24), B = g(M, { transform: `translate(${f(z.a[0])} ${f(z.a[1])}) rotate(${f(z.r)})` });
      shape(B, c, 'M-0.05 -0.045L0.055 -0.045L0.066 -0.012C0.1 0.004 0.15 0.022 0.168 0.05Q0.176 0.07 0.166 0.074L-0.058 0.074Q-0.07 0.05 -0.064 0.01Z', sh, shadeOf(sh, 0.25), [0, 0.016]);
      shape(B, c, 'M-0.062 0.068L0.168 0.068Q0.178 0.085 0.162 0.087L-0.05 0.087Q-0.066 0.085 -0.062 0.068Z', near ? '#F3E6D6' : '#CDBFB4', null, [0, 0], wMain(c) * 0.7);
      if (hi && near) detail(B, c, 'M0.03 -0.03L0.074 -0.012M0.042 -0.008L0.086 0.004', sh);
      shape(M, c, tube([H, [lerp(H[0], K[0], 0.5), lerp(H[1], K[1], 0.5)], K, [lerp(K[0], z.a[0], 0.5) - 0.008, lerp(K[1], z.a[1], 0.5)], [z.a[0], z.a[1] - 0.012]], [0.2, 0.172, 0.142, 0.13, 0.118], true, false), tr, shadeOf(tr, 0.2), [-0.026, 0.008]);
      if (hi && near) detail(M, c, `M${f(K[0] - 0.06)} ${f(K[1] + 0.004)}q0.034 -0.006 0.056 0.014M${f(K[0] - 0.056)} ${f(K[1] + 0.03)}q0.03 -0.006 0.05 0.008M${f(z.a[0] - 0.045)} ${f(z.a[1] - 0.04)}q0.045 0.014 0.092 0`, w.trousers, 1.1);
    };
    const flying = w.scarf && wind > 0.1;
    const sc = w.scarf ?? '', s2 = mix(sc || '#888888', '#C8772A', sc === BCN.hero ? 0.34 : 0.2);
    if (flying) {   // the loose end streams behind
      const b = up(-0.06, -1.455), n = 7, len = lerp(0.34, 0.62, wind), pts: P[] = Array.from({ length: n }, (_, i) => { const v = i / (n - 1); return [b[0] - v * len * lerp(0.55, 1, wind), b[1] + v * lerp(0.36, 0.05, wind) + Math.sin(v * 5.2 - t * 9) * 0.045 * v * (0.5 + wind)]; });
      const e = pts[n - 1], d = pts[n - 2], dx = e[0] - d[0], dyy = e[1] - d[1], l = Math.hypot(dx, dyy) || 1, nx = -dyy / l, ny = dx / l;
      line(M, fringe([e[0] + nx * 0.045, e[1] + ny * 0.045], [e[0] - nx * 0.045, e[1] - ny * 0.045], [dx / l, dyy / l], 5, 0.05), wDet(c) * 2.2, s2);
      shape(M, c, tube(pts, [0.075, 0.085, 0.09, 0.094, 0.096, 0.098, 0.1], true, false), sc, s2, [0, 0.022]);
      if (hi) detail(M, c, `M${f(d[0] + nx * 0.046)} ${f(d[1] + ny * 0.046)}L${f(d[0] - nx * 0.046)} ${f(d[1] - ny * 0.046)}`, s2, 1.2);
    }
    drawArm(q.far ?? (legs === 'walk' || run ? 'swing' : sit ? 'lap' : 'down'), false);
    leg(ff, false); leg(fn, true);
    // ---- coat ----
    const Lh = w.long ?? 0.72, pts = (a: P[]) => a.map((z) => up(z[0], z[1]));
    const bk = pts([[-0.04, -1.48], [-0.112, -1.445], [-0.142, -1.35], [-0.14, -1.2], [-0.126, -1.05], [-0.132, -0.93]]), fr = pts([[0.134, -0.93], [0.134, -1.06], [0.148, -1.2], [0.138, -1.34], [0.098, -1.44], [0.045, -1.475]]);
    if (sit) fr.shift();   // the lap hides the coat below the waist
    let hem: string, hemB: P, hemF: P;
    if (sit) { hemB = [-0.135, hy + 0.1]; hemF = [0.3, hy - 0.075]; hem = `L${f(hemB[0])} ${f(hemB[1])}Q-0.12 ${f(hy + 0.122)} -0.05 ${f(hy + 0.122)}L0.285 ${f(hy + 0.112)}Q0.315 ${f(hy)} ${f(hemF[0])} ${f(hemF[1])}Q0.2 ${f(hy - 0.12)} ${f(fr[0][0])} ${f(fr[0][1])}`; }
    else {
      const yh = -Lh * (1 - 0) - dy * -1 - 0, at = (z: { a: P }, K: P, H: P) => { const y = hy + (0.915 - Lh); return y <= K[1] ? lerp(H[0], K[0], clamp((y - H[1]) / Math.max(0.05, K[1] - H[1]), 0, 1)) : lerp(K[0], z.a[0], clamp((y - K[1]) / Math.max(0.05, z.a[1] - K[1]), 0, 1)); };
      void yh; const xs = [at(ff, knees[0], hipAt(false)), at(fn, knees[1], hipAt(true))], y = hy + (0.915 - Lh);
      hemB = [clamp(Math.min(...xs) - 0.115 - wind * 0.07, -0.4, 0), y - wind * 0.05]; hemF = [clamp(Math.max(...xs) + 0.115, 0, 0.33), y - (run ? 0.03 : 0)];
      hem = `C${f(bk[5][0] - 0.012)} ${f(lerp(bk[5][1], y, 0.4))} ${f(hemB[0] + 0.03)} ${f(lerp(bk[5][1], y, 0.7))} ${f(hemB[0])} ${f(hemB[1])}Q${f((hemB[0] + hemF[0]) / 2)} ${f(y + 0.035)} ${f(hemF[0])} ${f(hemF[1])}C${f(hemF[0] - 0.012)} ${f(lerp(fr[0][1], y, 0.65))} ${f(fr[0][0] + 0.012)} ${f(lerp(fr[0][1], y, 0.35))} ${f(fr[0][0])} ${f(fr[0][1])}`;
    }
    const nk = [up(-0.03, -1.55), up(0.052, -1.55), up(0.062, -1.44), up(-0.03, -1.44)]; shape(M, c, poly(nk), shadeOf(w.skin, 0.12), null);
    shape(M, c, spline(bk, false) + hem + spline(fr, false).replace(/^M[^C]*/, '') + `L${f(bk[0][0])} ${f(bk[0][1])}Z`, w.coat, coatD, [-0.034, 0.004]);
    // front edge with buttons, pocket flap, folds
    if (hi) {
      const e = pts([[0.09, -1.43], [0.108, -1.3], [0.115, -1.15], [0.09, -1.0], [0.092, -0.93]]); detail(M, c, spline(e, false) + (sit ? '' : `L${f(hemF[0] - 0.045)} ${f(hemF[1] + 0.006)}`), w.coat, 1.1);
      for (const z of pts([[0.122, -1.26], [0.112, -1.14], [0.098, -1.02]])) fill(M, ell(z[0], z[1], 0.0085, 0.0085), c.out);
      const f1 = pts([[-0.12, -1.06], [-0.07, -1.04], [-0.02, -1.055]]); detail(M, c, spline(f1, false), w.coat);
      if (!sit) detail(M, c, `M${f(hemB[0] + 0.07)} ${f(hemB[1] - 0.005)}Q${f(hemB[0] + 0.1)} ${f(lerp(hy, hemB[1], 0.5))} ${f(-0.06)} ${f(hy + 0.03)}`, w.coat);
    }
    // cross-body bag at the back of the hip
    if (w.bag) {
      const a = up(0.075, -1.45), b = up(-0.115, -1.0), bd = shadeOf(w.bag, 0.25), sw = Math.sin(u * Math.PI * 4) * (run ? 9 : legs === 'walk' ? 4 : 0);
      shape(M, c, tube([a, [lerp(a[0], b[0], 0.5) + 0.02, lerp(a[1], b[1], 0.5)], b], [0.03, 0.03, 0.03], false, false), w.bag, bd, [0.006, 0], wMain(c) * 0.6);
      const B = g(M, { transform: `translate(${f(b[0])} ${f(b[1])}) rotate(${f(sw + lean * 0.5 + (run ? 10 : 0))})` });
      shape(B, c, rr2(-0.125, -0.012, 0.225, 0.165, 0.03, 0.045), w.bag, bd, [-0.03, 0.02]);
      shape(B, c, 'M-0.125 0.015Q-0.125 -0.012 -0.1 -0.012L0.075 -0.012Q0.1 -0.012 0.1 0.015L0.096 0.066Q-0.012 0.1 -0.121 0.066Z', lightOf(w.bag, 0.15), bd, [-0.015, 0.008], wMain(c) * 0.7); fill(B, rr(-0.024, 0.066, 0.024, 0.03, 0.006), c.out);
    }
    // head
    const hp = up(0.03, -1.605), HG = g(M, { transform: `translate(${f(hp[0])} ${f(hp[1])}) rotate(${f(lean * 0.35 + (q.head ?? 0))} 0 0.1)` });
    headProfile(HG, { ...c, line: c.line * 0.72 }, asLook(w));
    if (w.hat) {
      const d2 = shadeOf(w.hat, 0.2);
      if (w.pom) shape(HG, c, crown(0.04, 0.04, 9, seeded(6)), lightOf(w.hat, 0.35), d2, [-0.01, 0.008]).setAttribute('transform', 'translate(-0.03 -0.172)');
      shape(HG, c, 'M0.1 -0.064C0.094 -0.13 0.04 -0.156 -0.015 -0.156C-0.08 -0.154 -0.126 -0.11 -0.126 -0.03Z', w.hat, d2, [-0.03, 0.008]); shape(HG, c, 'M0.104 -0.09Q0.112 -0.062 0.102 -0.046Q-0.01 -0.052 -0.126 0.004Q-0.138 -0.018 -0.13 -0.046Q-0.02 -0.1 0.104 -0.09Z', lightOf(w.hat, 0.16), d2, [-0.03, 0.004]);
      if (hi) detail(HG, c, 'M0.03 -0.1Q0.03 -0.13 0.01 -0.15M-0.04 -0.08Q-0.05 -0.12 -0.045 -0.145M-0.09 -0.056Q-0.1 -0.09 -0.085 -0.12', w.hat);
    }
    // scarf wrapped at the neck, front end on the chest
    if (sc) {
      const Q = g(M, { transform: `translate(${f(hip[0])} ${f(hip[1])}) rotate(${f(lean)}) translate(0 0.915)` });
      if (!flying || wind < 0.6) { const e = Math.sin(t * 2) * 0.006; line(Q, fringe([0.055 + e, -1.2], [0.135 + e, -1.195], [0.05, 1], 5, 0.042), wDet(c) * 2.2, s2); shape(Q, c, tube([[0.06, -1.44], [0.09, -1.34], [0.096 + e, -1.2]], [0.075, 0.084, 0.088], false, false), sc, s2, [-0.024, 0]); if (hi) detail(Q, c, `M${f(0.053 + e)} -1.235L${f(0.138 + e)} -1.23M0.085 -1.39Q0.09 -1.32 0.088 -1.27`, s2, 1.2); }
      shape(Q, c, 'M-0.082 -1.53Q-0.112 -1.47 -0.085 -1.43Q0.0 -1.385 0.108 -1.4Q0.142 -1.43 0.122 -1.476Q0.05 -1.47 -0.02 -1.5Q-0.058 -1.515 -0.082 -1.53Z', sc, s2, [-0.026, 0.012]);
      if (hi) detail(Q, c, 'M-0.09 -1.485Q0.0 -1.43 0.128 -1.442M-0.04 -1.43Q0.01 -1.41 0.06 -1.412', s2, 1.1);
    } else { const Q = g(M, { transform: `translate(${f(hip[0])} ${f(hip[1])}) rotate(${f(lean)}) translate(0 0.915)` }); shape(Q, c, 'M-0.06 -1.525Q-0.085 -1.48 -0.07 -1.445Q0.02 -1.415 0.09 -1.425Q0.105 -1.46 0.085 -1.495Q0.0 -1.485 -0.06 -1.525Z', lightOf(w.coat, 0.12), coatD, [-0.02, 0.006], wMain(c) * 0.8); }
    drawArm(q.near ?? (legs === 'walk' || run ? 'swing' : sit ? 'lap' : 'down'), true);
  }
  draw();
  return api;
}

// ---- from above ----
export function personTop(parent: Element, defs: D, o: { x: number; y: number; ppm: number; look: Winter; rot?: number; phone?: boolean; line?: number }) {
  const w = o.look, G0 = metreGroup(parent, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? clamp(o.ppm * 0.035, 0.6, 1.4)), hi = o.ppm > 24;
  fill(G0, ell(0.1, 0.1, 0.3, 0.2), OUT, { opacity: 0.16 });   // short shadow, same direction for everybody
  const G = g(G0, { transform: `rotate(${f(o.rot ?? 0)})` }), cd = shadeOf(w.coat, 0.2), h2 = shadeOf(w.hair, 0.24);
  if (o.phone) { shape(G, c, tube([[0.18, -0.02], [0.2, -0.2], [0.07, -0.3]], [0.11, 0.1, 0.08]), w.coat, cd, [0.02, 0]); shape(G, c, rr(-0.045, -0.42, 0.09, 0.14, 0.014), '#4B4F66', null); fill(G, rr(-0.034, -0.41, 0.068, 0.11, 0.008), '#FFF0CE'); shape(G, c, ell(0.055, -0.33, 0.035, 0.045), w.skin, shadeOf(w.skin, 0.14), [0.008, 0]); }
  shape(G, c, 'M-0.245 0.02C-0.25 -0.07 -0.16 -0.115 0 -0.115C0.16 -0.115 0.25 -0.07 0.245 0.02C0.24 0.1 0.14 0.13 0 0.13C-0.14 0.13 -0.24 0.1 -0.245 0.02Z', w.coat, cd, [0.03, 0.03]);
  if (hi) detail(G, c, 'M-0.17 -0.075Q-0.13 0.0 -0.165 0.09M0.17 -0.075Q0.13 0.0 0.165 0.09', w.coat);
  if (w.bag) shape(G, c, 'M0.12 -0.105L0.15 -0.1L-0.14 0.128L-0.17 0.12Z', w.bag, null, [0, 0], wMain(c) * 0.6);
  if (w.scarf) { const s2 = mix(w.scarf, '#C8772A', w.scarf === BCN.hero ? 0.34 : 0.2); shape(G, c, ell(0, 0.0, 0.125, 0.118), w.scarf, s2, [0.02, 0.02]); shape(G, c, 'M0.02 0.08L0.1 0.06L0.13 0.24L0.045 0.255Z', w.scarf, s2, [0.02, 0]); if (hi) detail(G, c, 'M-0.1 0.05Q0 0.13 0.1 0.05', s2); }
  if (!w.hat) shape(G, c, 'M-0.012 -0.1Q0 -0.125 0.012 -0.1Z', w.skin, null, [0, 0], wMain(c) * 0.7);
  shape(G, c, ell(0, -0.012, 0.086, 0.1), w.hat ?? w.hair, shadeOf(w.hat ?? w.hair, 0.22), [0.022, 0.024]);
  if (w.hat) { if (hi) detail(G, c, 'M-0.086 -0.012H0.086M0 -0.112V0.088M-0.06 -0.08L0.06 0.06M0.06 -0.08L-0.06 0.06', w.hat); if (w.pom) shape(G, c, ell(0, -0.012, 0.034, 0.034), lightOf(w.hat, 0.35), null); }
  else { if (hi) detail(G, c, 'M0 -0.1Q0.01 -0.04 0 0.02M-0.045 -0.08Q-0.06 0.0 -0.04 0.06M0.045 -0.08Q0.06 0.0 0.04 0.06', w.hair, 1.1); if (w.style === 'bun') shape(G, c, ell(0, 0.055, 0.048, 0.046), w.hair, h2, [0.012, 0.012]); if (w.style === 'ponytail' || w.style === 'long') shape(G, c, 'M-0.03 0.06Q-0.05 0.15 0 0.2Q0.05 0.15 0.03 0.06Z', w.hair, h2, [0.012, 0]); }
  return G0;
}

type HeroO = Omit<PO, 'look'> & { look?: Partial<Winter> };
export function hero(parent: Element, o: HeroO & { view: 'back' }): ReturnType<typeof personBack>;
export function hero(parent: Element, o: HeroO & { view: 'side'; dir?: 1 | -1 }): ReturnType<typeof personSide>;
export function hero(parent: Element, o: HeroO & { view: 'top'; defs: D; rot?: number; phone?: boolean }): ReturnType<typeof personTop>;
export function hero(parent: Element, o: any): any {
  const look = { ...HERO, ...(o.look ?? {}) }, p = { h: 1.7, ...o, look };
  return o.view === 'back' ? personBack(parent, p) : o.view === 'side' ? personSide(parent, p) : personTop(parent, o.defs, p);
}

/** Rows of people from behind, far rows first. Everyone stands on their row's y; phones up here and there. */
export function crowdBack(parent: Element, o: { rows: { y: number; ppm: number; x0: number; x1: number; gap: number }[]; seed?: number; phones?: number; skip?: (x: number, y: number) => boolean; line?: number; fade?: (y: number) => Fade | undefined }) {
  const r = seeded(o.seed ?? 29), it: { G: SVGGElement; ph: number; a: number }[] = []; let last = -1;
  for (const w of [...o.rows].sort((a, b) => a.y - b.y)) for (let x = w.x0; x <= w.x1; x += w.gap * r(0.8, 1.35)) {
    const y = w.y + r(-0.12, 0.12) * w.ppm * 0.4; let i = Math.floor(r(0, CROWD.length)); if (i === last) i = (i + 1) % CROWD.length; const ph = r(), side = r() < 0.5, h = r(1.56, 1.84), sway = r(-1, 1), turn = r(-1, 1), pk = r();
    if (o.skip?.(x, y)) continue; last = i;
    const T = tint(o.fade?.(y)), q = CROWD[i], look: Winter = o.fade ? { ...q, skin: T(q.skin), hair: T(q.hair), coat: T(q.coat), trousers: T(q.trousers), shoes: T(q.shoes), hat: q.hat && T(q.hat), scarf: q.scarf && T(q.scarf) } : q;
    const G = g(parent), p = personBack(G, { x, y, ppm: w.ppm, look, h, line: o.line }), ar: BackArm = pk < 0.45 ? 'pocket' : 'down';
    p.draw({ l: ph < (o.phones ?? 0.25) && side ? 'phone' : ar, r: ph < (o.phones ?? 0.25) && !side ? 'phone' : ar, sway, turn });
    it.push({ G, ph: ph * 40, a: w.ppm * 0.012 });
  }
  return (t: number) => it.forEach((q) => q.G.setAttribute('transform', `translate(${f(Math.sin(t * 1.5 + q.ph) * q.a)} ${f(Math.min(0, Math.sin(t * 2.3 + q.ph * 1.7)) * q.a)})`));
}
