// parts/people.ts — people built to section 0 of reference/line-art-quality.md: hair as a shape with strand lines,
// ear, dot eye, brow, nose, mouth; visible neck and collar; sleeves with elbow folds and cuffs; trousers with knee
// creases and a shadow tone on the far/inner leg; hands with a thumb; shoes with sole and toe; soft contact shadows.
// All in metres (FIGURES.md sizes: adult 1.6–1.8 m standing, ~1.3 m seated, head 0.23 m), floor y = 0, up = -y.
//
//   seatedProfile  — fits seatSide(): same x/y/ppm, seat frame x = 0 where seat back meets cushion, facing +x
//   seatedFront    — fits seatRowFront(): x = the seat's centre line (scene), y = floor
//   standingProfile— x = under the ankles, y = floor, facing +x (dir -1 mirrors)
//   personTop      — seen from above, sitting in seatTop(): x/y = seat centre, facing -y, rot turns it
import { g, el, metreGroup, ctx, shape, detail, fill, line, contactShadow, rr, rr2, ell, tube, spline, shadeOf, mix, f, OUT, type Ctx, type P } from './core.ts';
import { hand, type HandPose } from './hands.ts';

export type HairStyle = 'short' | 'buzz' | 'bun' | 'ponytail' | 'bob' | 'curly' | 'long' | 'hijab';
export interface Look {
  skin: string; hair: string; style: HairStyle;
  top: string; bottom: string; shoes?: string;
  sleeve?: 'long' | 'short';
  collar?: 'crew' | 'shirt' | 'v';
  eyes?: 'open' | 'closed'; mouth?: 'smile' | 'neutral' | 'open';
  kid?: boolean;
}
export const LOOK_DEFAULT: Look = { skin: '#E8B895', hair: '#4A3628', style: 'short', top: '#9FA8C4', bottom: '#5E6680', shoes: '#4A4440', collar: 'crew', eyes: 'open', mouth: 'neutral' };
const withDefaults = (l: Partial<Look>): Look => ({ ...LOOK_DEFAULT, ...l });
const blush = (skin: string) => mix(skin, '#E07A64', 0.28);
const browCol = (l: Look) => mix(l.hair, OUT, 0.35);

interface PersonOpts { x: number; y: number; ppm: number; look: Partial<Look>; line?: number; out?: string }

// =====================================================================================
// HEADS
// =====================================================================================
/** Profile head, centre (0, 0), facing +x. */
export function headProfile(parent: Element, c: Ctx, l: Look) {
  const G = g(parent), sk2 = shadeOf(l.skin, 0.13), h2 = shadeOf(l.hair, 0.22);
  const face = 'M-0.05 0.085C-0.1 0.06 -0.118 -0.01 -0.105 -0.06C-0.09 -0.11 -0.04 -0.128 0.01 -0.125C0.06 -0.122 0.093 -0.09 0.097 -0.045L0.099 -0.018C0.104 -0.005 0.112 0.018 0.119 0.031Q0.121 0.041 0.104 0.042L0.104 0.05Q0.109 0.056 0.103 0.062Q0.108 0.068 0.101 0.076Q0.099 0.088 0.094 0.096Q0.088 0.113 0.065 0.112C0.04 0.11 0.02 0.1 0.0 0.085Z';
  // behind the head: bun, ponytail, long hair, hijab drape
  if (l.style === 'bun') { shape(G, c, ell(-0.112, -0.09, 0.05, 0.046), l.hair, h2, [0.01, 0.012]); detail(G, c, 'M-0.14 -0.1Q-0.115 -0.13 -0.085 -0.11M-0.135 -0.075Q-0.11 -0.06 -0.09 -0.07', l.hair); }
  if (l.style === 'ponytail') { shape(G, c, 'M-0.098 -0.075C-0.165 -0.06 -0.17 0.06 -0.15 0.15C-0.142 0.2 -0.122 0.23 -0.108 0.245C-0.112 0.18 -0.118 0.08 -0.082 -0.03Z', l.hair, h2, [0.012, 0]); detail(G, c, 'M-0.13 0.0Q-0.14 0.1 -0.125 0.2', l.hair); }
  if (l.style === 'long') shape(G, c, 'M-0.1 -0.06C-0.14 0.02 -0.14 0.16 -0.12 0.26L-0.04 0.26C-0.05 0.17 -0.05 0.08 -0.04 0.02Z', l.hair, h2, [0.012, 0]);
  shape(G, c, face, l.skin, sk2, [-0.02, 0.01]);
  fill(G, ell(0.062, 0.04, 0.02, 0.012), blush(l.skin), { opacity: 0.55 });
  // hair cap
  const caps: Record<string, string> = {
    short: 'M0.092 -0.068C0.075 -0.118 0.0 -0.142 -0.062 -0.122C-0.112 -0.102 -0.127 -0.03 -0.111 0.03C-0.102 0.06 -0.083 0.076 -0.066 0.075L-0.042 0.035Q-0.036 -0.01 -0.02 -0.03L0.018 -0.032Q0.03 -0.002 0.026 0.02L0.04 0.02Q0.044 -0.038 0.06 -0.054Q0.08 -0.06 0.092 -0.068Z',
    buzz: 'M0.088 -0.075C0.07 -0.118 0.0 -0.135 -0.06 -0.118C-0.108 -0.1 -0.12 -0.03 -0.106 0.03L-0.044 0.03Q-0.036 -0.012 -0.02 -0.03L0.02 -0.034Q0.06 -0.062 0.088 -0.075Z',
    bun: 'M0.094 -0.062C0.082 -0.116 0.01 -0.14 -0.052 -0.127C-0.102 -0.113 -0.123 -0.05 -0.112 0.02C-0.106 0.05 -0.09 0.07 -0.07 0.075L-0.044 0.035Q-0.038 -0.01 -0.02 -0.03L0.012 -0.035Q0.052 -0.058 0.094 -0.062Z',
    bob: 'M0.093 -0.068C0.074 -0.122 -0.01 -0.142 -0.072 -0.122C-0.122 -0.1 -0.134 -0.02 -0.124 0.06C-0.118 0.092 -0.1 0.104 -0.07 0.104L-0.026 0.098Q-0.038 0.05 -0.028 0.0L0.016 -0.036Q0.056 -0.062 0.093 -0.068Z',
    long: 'M0.093 -0.068C0.074 -0.122 -0.01 -0.142 -0.072 -0.122C-0.122 -0.1 -0.134 -0.02 -0.124 0.06L-0.05 0.08Q-0.04 0.04 -0.03 0.0L0.016 -0.036Q0.056 -0.062 0.093 -0.068Z',
    ponytail: 'M0.094 -0.062C0.082 -0.116 0.01 -0.14 -0.052 -0.127C-0.102 -0.113 -0.123 -0.05 -0.112 0.02C-0.106 0.05 -0.09 0.07 -0.07 0.075L-0.044 0.035Q-0.038 -0.01 -0.02 -0.03L0.012 -0.035Q0.052 -0.058 0.094 -0.062Z',
    curly: 'M0.09 -0.06A0.03 0.03 0 0 0 0.07 -0.11A0.03 0.03 0 0 0 0.03 -0.14A0.032 0.032 0 0 0 -0.02 -0.148A0.032 0.032 0 0 0 -0.068 -0.13A0.032 0.032 0 0 0 -0.105 -0.1A0.03 0.03 0 0 0 -0.125 -0.055A0.03 0.03 0 0 0 -0.125 -0.005A0.028 0.028 0 0 0 -0.11 0.045L-0.07 0.07L-0.044 0.035Q-0.036 -0.01 -0.02 -0.03L0.016 -0.036Q0.05 -0.05 0.09 -0.06Z',
    hijab: 'M0.1 -0.058C0.09 -0.135 -0.02 -0.162 -0.09 -0.125C-0.142 -0.088 -0.145 0.03 -0.128 0.12C-0.115 0.19 -0.06 0.235 0.03 0.236L0.105 0.22C0.105 0.17 0.09 0.13 0.07 0.118Q0.045 0.1 0.036 0.06Q0.03 0.0 0.05 -0.048Q0.072 -0.058 0.1 -0.058Z',
  };
  shape(G, c, caps[l.style], l.hair, h2, [-0.02, 0.012]);
  if (l.style !== 'bob' && l.style !== 'hijab' && l.style !== 'long') {
    shape(G, c, ell(-0.014, 0.014, 0.018, 0.029), l.skin, sk2, [-0.006, 0.004]);   // ear, over the hair edge
    detail(G, c, 'M-0.006 -0.003Q-0.024 0.01 -0.01 0.03', l.skin);
  }
  const strands: Record<string, string> = {
    short: 'M0.06 -0.1Q0.0 -0.12 -0.07 -0.092M-0.03 -0.112Q-0.09 -0.08 -0.1 -0.02',
    buzz: 'M0.04 -0.1Q-0.02 -0.11 -0.08 -0.08',
    bun: 'M0.07 -0.09Q0.0 -0.122 -0.08 -0.1M0.03 -0.062Q-0.03 -0.092 -0.095 -0.075',
    ponytail: 'M0.07 -0.09Q0.0 -0.122 -0.08 -0.1M0.03 -0.062Q-0.03 -0.092 -0.095 -0.075',
    bob: 'M0.06 -0.1Q-0.02 -0.12 -0.09 -0.08M-0.08 -0.04Q-0.1 0.02 -0.09 0.08',
    long: 'M0.06 -0.1Q-0.02 -0.12 -0.09 -0.08M-0.08 -0.04Q-0.1 0.02 -0.09 0.06',
    curly: 'M0.03 -0.11Q0.0 -0.1 -0.02 -0.115M-0.06 -0.09Q-0.08 -0.07 -0.1 -0.075M-0.09 -0.02Q-0.1 0.0 -0.11 0.0',
    hijab: 'M0.06 -0.11Q-0.04 -0.13 -0.11 -0.06M-0.1 0.06Q-0.08 0.16 0.0 0.2',
  };
  detail(G, c, strands[l.style], l.hair, 1.1);
  // eye, brow, mouth
  if ((l.eyes ?? 'open') === 'open') fill(G, ell(0.069, -0.004, 0.0085, 0.0098), OUT);
  else line(G, 'M0.058 -0.002Q0.068 0.006 0.08 -0.001', c.line * 0.55 / c.ppm, OUT);
  line(G, 'M0.052 -0.03Q0.068 -0.038 0.088 -0.031', c.line * 0.62 / c.ppm, browCol(l));
  detail(G, c, l.mouth === 'smile' ? 'M0.086 0.058Q0.094 0.068 0.104 0.062' : 'M0.088 0.063L0.104 0.062', l.skin, 1.2);
  detail(G, c, 'M0.104 0.04Q0.096 0.036 0.098 0.028', l.skin);
  return G;
}

/** Front head, centre (0, 0). gaze -1..1 turns the face toward the viewer's left/right. */
export function headFront(parent: Element, c: Ctx, l: Look, gaze = 0, upLook = 0) {
  const G = g(parent), sk2 = shadeOf(l.skin, 0.13), h2 = shadeOf(l.hair, 0.22), gx = gaze * 0.022;
  const face = 'M-0.08 -0.03C-0.082 -0.095 -0.045 -0.125 0 -0.125C0.045 -0.125 0.082 -0.095 0.08 -0.03C0.079 0.03 0.06 0.09 0.0 0.112C-0.06 0.09 -0.079 0.03 -0.08 -0.03Z';
  if (l.style === 'bun') { shape(G, c, ell(0, -0.148, 0.048, 0.042), l.hair, h2, [0.01, 0.01]); detail(G, c, 'M-0.03 -0.16Q0 -0.18 0.03 -0.158', l.hair); }
  if (l.style === 'long' || l.style === 'bob') shape(G, c, l.style === 'long' ? 'M-0.095 -0.05C-0.11 0.05 -0.11 0.17 -0.12 0.25L0.12 0.25C0.11 0.17 0.11 0.05 0.095 -0.05Z' : 'M-0.1 -0.04C-0.112 0.03 -0.105 0.09 -0.09 0.11L0.09 0.11C0.105 0.09 0.112 0.03 0.1 -0.04Z', l.hair, h2, [0.0, 0.02]);
  if (l.style === 'hijab') shape(G, c, 'M-0.12 -0.05C-0.13 -0.15 -0.06 -0.17 0 -0.17C0.06 -0.17 0.13 -0.15 0.12 -0.05C0.12 0.08 0.11 0.18 0.16 0.24L-0.16 0.24C-0.11 0.18 -0.12 0.08 -0.12 -0.05Z', l.hair, h2, [0.02, 0.01]);
  if (l.style !== 'bob' && l.style !== 'hijab' && l.style !== 'long') for (const s of [-1, 1]) {
    const ex = s * 0.081 - gaze * 0.01;
    shape(G, c, ell(ex, 0.002, 0.016, 0.027), l.skin, sk2, [s * 0.004, 0.004]);
  }
  shape(G, c, face, l.skin, sk2, [gaze >= 0 ? -0.014 : 0.014, 0.012]);
  for (const s of [-1, 1]) fill(G, ell(s * 0.045 + gx, 0.04, 0.016, 0.01), blush(l.skin), { opacity: 0.5 });
  const caps: Record<string, string> = {
    short: 'M-0.087 0.0C-0.097 -0.09 -0.05 -0.142 0.0 -0.142C0.056 -0.142 0.097 -0.09 0.087 0.0L0.078 -0.022Q0.07 -0.07 0.03 -0.086Q-0.02 -0.074 -0.05 -0.09Q-0.074 -0.07 -0.078 -0.022Z',
    buzz: 'M-0.083 -0.03C-0.09 -0.1 -0.045 -0.134 0.0 -0.134C0.045 -0.134 0.09 -0.1 0.083 -0.03Q0.07 -0.085 0.0 -0.092Q-0.07 -0.085 -0.083 -0.03Z',
    bun: 'M-0.087 0.0C-0.097 -0.095 -0.05 -0.138 0 -0.138C0.05 -0.138 0.097 -0.095 0.087 0.0L0.079 -0.03Q0.066 -0.08 0.0 -0.09Q-0.066 -0.08 -0.079 -0.03Z',
    ponytail: 'M-0.087 0.0C-0.097 -0.095 -0.05 -0.138 0 -0.138C0.05 -0.138 0.097 -0.095 0.087 0.0L0.079 -0.03Q0.06 -0.085 -0.02 -0.088Q-0.07 -0.075 -0.079 -0.03Z',
    bob: 'M-0.1 0.1C-0.11 -0.02 -0.1 -0.142 0 -0.142C0.1 -0.142 0.11 -0.02 0.1 0.1L0.08 0.1Q0.085 0.0 0.07 -0.06Q0.0 -0.075 -0.05 -0.09Q-0.085 -0.04 -0.08 0.1Z',
    long: 'M-0.1 0.04C-0.11 -0.05 -0.1 -0.142 0 -0.142C0.1 -0.142 0.11 -0.05 0.1 0.04L0.08 0.02Q0.08 -0.05 0.06 -0.08Q0.0 -0.09 -0.02 -0.088Q-0.08 -0.06 -0.08 0.02Z',
    curly: 'M-0.09 0.0A0.03 0.03 0 0 1 -0.1 -0.05A0.032 0.032 0 0 1 -0.08 -0.105A0.034 0.034 0 0 1 -0.03 -0.145A0.034 0.034 0 0 1 0.03 -0.145A0.034 0.034 0 0 1 0.08 -0.105A0.032 0.032 0 0 1 0.1 -0.05A0.03 0.03 0 0 1 0.09 0.0L0.078 -0.03Q0.05 -0.08 0.0 -0.085Q-0.05 -0.08 -0.078 -0.03Z',
    hijab: 'M-0.09 0.02C-0.1 -0.1 -0.05 -0.15 0 -0.15C0.05 -0.15 0.1 -0.1 0.09 0.02Q0.085 -0.07 0.0 -0.09Q-0.085 -0.07 -0.09 0.02Z',
  };
  shape(G, c, caps[l.style], l.hair, h2, [0.014, 0.012]);
  const strands: Record<string, string> = {
    short: 'M-0.01 -0.13Q0.03 -0.112 0.05 -0.09M-0.05 -0.12Q-0.07 -0.09 -0.075 -0.05',
    buzz: 'M-0.03 -0.12Q0.0 -0.11 0.03 -0.12',
    bun: 'M-0.04 -0.124Q-0.02 -0.1 0.0 -0.09M0.04 -0.124Q0.02 -0.1 0.0 -0.09',
    ponytail: 'M-0.03 -0.13Q-0.04 -0.1 -0.02 -0.088M0.04 -0.12Q0.07 -0.09 0.075 -0.04',
    bob: 'M-0.05 -0.12Q-0.09 -0.06 -0.09 0.06M0.05 -0.12Q0.09 -0.06 0.09 0.06',
    long: 'M-0.05 -0.12Q-0.09 -0.06 -0.09 0.03M0.05 -0.12Q0.09 -0.06 0.09 0.03',
    curly: 'M-0.05 -0.12Q-0.04 -0.11 -0.03 -0.12M0.03 -0.125Q0.045 -0.11 0.06 -0.12',
    hijab: 'M-0.06 -0.13Q0.0 -0.15 0.06 -0.13',
  };
  detail(G, c, strands[l.style], l.hair, 1.1);
  // features
  const ey = -0.004 - upLook * 0.009;
  for (const s of [-1, 1]) {
    const ex = s * 0.031 + gx;
    if ((l.eyes ?? 'open') === 'open') fill(G, ell(ex, ey, 0.0085, 0.0098), OUT);
    else line(G, `M${f(ex - 0.012)} ${f(ey)}Q${f(ex)} ${f(ey + 0.008)} ${f(ex + 0.012)} ${f(ey)}`, c.line * 0.55 / c.ppm, OUT);
    line(G, `M${f(ex - 0.014)} ${f(ey - 0.024 - upLook * 0.004)}Q${f(ex)} ${f(ey - 0.033 - upLook * 0.006)} ${f(ex + 0.014)} ${f(ey - 0.025 - upLook * 0.004)}`, c.line * 0.6 / c.ppm, browCol(l));
  }
  const nx = gaze * 0.028;
  detail(G, c, `M${f(nx - 0.002)} 0.008Q${f(nx + 0.012 * (gaze >= 0 ? 1 : -1))} 0.036 ${f(nx)} 0.041`, l.skin, 1.2);
  const mx = gaze * 0.018;
  detail(G, c, l.mouth === 'smile' ? `M${f(mx - 0.019)} 0.063Q${f(mx)} 0.077 ${f(mx + 0.019)} 0.063` : `M${f(mx - 0.013)} 0.067L${f(mx + 0.013)} 0.067`, l.skin, 1.3);
  if (l.mouth === 'open') fill(G, ell(mx, 0.07, 0.011, 0.009), mix(OUT, l.skin, 0.35));
  return G;
}

// =====================================================================================
// SEATED, FRONT VIEW
// =====================================================================================
export interface SeatedFront {
  body: SVGGElement; arms: SVGGElement; head: SVGGElement;
  /** upper body (torso, arms, head) in the arms layer: transform it for breathing or a shrug; pivot (0, -0.6) metres */
  upper: SVGGElement;
  setHead(gazeTilt: { tilt?: number; dy?: number }): void;
}
/**
 * One arm's pose in the front view (viewer's left/right).
 *   armrest  elbow on the armrest, forearm along it toward you, hand relaxed over its front end
 *   spread   elbow pushed out over the armrest (taking it), forearm back in, hands folded on the belly
 *   belly    elbow on the armrest edge, hands folded on the belly
 *   lap      hand resting on the thigh above the knee
 *   tuck     elbows tight against the body, hands clasped low on the lap (making yourself small)
 *   fold     arms folded across the chest
 *   phone    both hands holding a phone low in front of the chest
 */
export type FrontArm = 'armrest' | 'spread' | 'belly' | 'lap' | 'tuck' | 'fold' | 'phone';

/** Points either side of a polyline (the two edges of a tube), for outlines drawn piece by piece. */
function tubeEdges(pts: P[], widths: number[]): { L: P[]; R: P[] } {
  const n = pts.length, L: P[] = [], R: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const h = widths[i] / 2;
    L.push([pts[i][0] - dy * h, pts[i][1] + dx * h]); R.push([pts[i][0] + dy * h, pts[i][1] - dx * h]);
  }
  return { L, R };
}
/** Stroke-behind union: every path's outline at double width first, then every fill (two tones) on top, so pieces that
 *  overlap (torso and upper arms) share ONE outline round the outside and no seam where they join. */
function union(parent: Element, c: Ctx, parts: { d: string; base: string; shade: string | null; off: P }[]) {
  const G = g(parent);
  for (const p of parts) line(G, p.d, wMainOf(c) * 2, c.out);
  for (const p of parts) shape(G, c, p.d, p.base, p.shade, p.off, 0);
  return G;
}
const wMainOf = (c: Ctx) => c.line / c.ppm;
/** A mask that hides everything inside the given circles (metres); used to drop the outline where a forearm leaves the elbow. */
function holeMask(defs: SVGDefsElement, holes: [number, number, number][]) {
  const id = 'hm' + Math.random().toString(36).slice(2, 9);
  const m = el('mask', { id, maskUnits: 'userSpaceOnUse', x: -3, y: -3, width: 6, height: 6 }, defs);
  el('rect', { x: -3, y: -3, width: 6, height: 6, fill: '#fff' }, m);
  for (const [cx, cy, r] of holes) el('circle', { cx: f(cx), cy: f(cy), r: f(r), fill: '#000' }, m);
  return `url(#${id})`;
}

/**
 * A person seen from the front, sitting in a seat drawn with seatRowFront (seat back 0.43 m wide, top 1.25 m; cushion
 * 0.45 m wide, front at 0.45-0.5 m; armrests at ±0.25 m, top 0.67 m). Built to bar section 0:
 *  - fitted: back against the seat back (a soft shadow on it round the shoulders), hips at the back of the cushion,
 *    thighs coming toward you along the cushion to rounded knees at its front edge, shins down to shoes flat on the floor
 *  - torso and upper arms are ONE silhouette (stroke-behind union), so the shoulder flows into the sleeve; the inner arm
 *    contour starts at the armpit; forearms leave the elbow with no seam line, an elbow fold and a cuff
 *  - hands with a thumb and finger splits; shoes with a toe cap, laces and a sole; trousers with a knee shadow and hem
 * Options: build (1 = average, 1.2-1.3 = big, spreads into the armrests), shrug (0..1 shoulders up, making yourself small),
 * knees ('together' | 'apart' | 'wide'), gaze (-1..1), up (eyes raised), tilt (head, degrees), lean (upper body, degrees),
 * arms { left, right } or `hands` for both (FrontArm), pillow (neck-pillow colour), prop (phone colour), belt (seatbelt
 * across the lap: [strap, buckle] colours). L.body goes between the seat back and the armrests (legs and the shadow on the
 * seat), L.arms above the armrests (everything else, so elbows can rest on them).
 */
export function seatedFront(L: { body: Element; arms: Element }, defs: SVGDefsElement, o: PersonOpts & {
  gaze?: number; up?: number; tilt?: number; lean?: number; hands?: FrontArm; arms?: { left?: FrontArm; right?: FrontArm };
  pillow?: string; prop?: string; build?: number; shrug?: number; knees?: 'together' | 'apart' | 'wide'; belt?: [string, string] | false;
}): SeatedFront {
  const l = withDefaults(o.look), c = ctx(defs, o.ppm, o.line ?? 1.5, o.out ?? OUT);
  const kid = !!l.kid, k = kid ? 0.74 : 1, bw = kid ? 0.85 : (o.build ?? 1), shrug = o.shrug ?? 0;
  const B = metreGroup(L.body, o.x, o.y, o.ppm), A = metreGroup(L.arms, o.x, o.y, o.ppm);
  const kidT = (G: Element) => (kid ? g(G, { transform: `translate(0 -0.47) scale(${k}) translate(0 0.47)` }) : g(G));
  const top = l.top, top2 = shadeOf(top, 0.17), bot = l.bottom, bot2 = shadeOf(bot, 0.2), bot3 = shadeOf(bot, 0.36);
  const sk = l.skin, sk2 = shadeOf(sk, 0.13), shoes = l.shoes ?? '#4A4440';
  const arm = (side: -1 | 1): FrontArm => (side < 0 ? o.arms?.left : o.arms?.right) ?? o.hands ?? 'armrest';
  const W = wMainOf(c);
  const big = Math.max(0, bw - 1);

  // ---- the person's shadow on the seat back and cushion (fits them INTO the seat) ----
  const SH = kidT(B);
  contactShadow(SH, defs, 0.018, -0.86 + shrug * 0.01, 0.2 * bw + 0.02, 0.3, 0.2);
  contactShadow(SH, defs, 0.0, -0.5, 0.2 * bw + 0.03, 0.06, 0.22);

  // ---- legs: shins from under the knees to shoes flat on the floor; thighs toward you, rounded knees at the cushion front ----
  const LG = kid ? g(B, { transform: 'translate(0 -0.2) scale(0.8 0.72) translate(0 0.2)' }) : g(B);
  const spread = o.knees ?? (big > 0.08 ? 'wide' : 'together');
  const kx = (spread === 'wide' ? 0.098 : spread === 'apart' ? 0.084 : 0.07) * Math.min(1.12, bw);   // knee centre
  const fx = kx + (spread === 'wide' ? 0.03 : spread === 'apart' ? 0.014 : 0.004);                    // foot centre
  const thW = 0.068 * Math.min(1.2, bw), shinT = 0.054 * Math.min(1.15, bw), shinB = 0.043;
  const ankle = -0.088, kneeY = -0.46;
  for (const s of [-1, 1] as const) {
    const xk = s * kx, xf = s * fx;
    contactShadow(LG, defs, xf, -0.003, 0.075, 0.016, 0.36);
    // shin: trousers from behind the knee down to the ankle, inner side in shade, a crease, the hem breaking on the shoe
    const shin = `M${f(xk - shinT)} ${f(kneeY + 0.01)}L${f(xk + shinT)} ${f(kneeY + 0.01)}L${f(xf + shinB + 0.004)} ${f(ankle)}Q${f(xf)} ${f(ankle + 0.012)} ${f(xf - shinB - 0.004)} ${f(ankle)}Z`;
    shape(LG, c, shin, bot, bot2, [-s * 0.024, 0]);
    fill(LG, `M${f(xk - shinT + 0.004)} ${f(kneeY + 0.012)}L${f(xk + shinT - 0.004)} ${f(kneeY + 0.012)}L${f(xk + shinT - 0.006)} ${f(kneeY + 0.075)}Q${f(xk)} ${f(kneeY + 0.09)} ${f(xk - shinT + 0.006)} ${f(kneeY + 0.075)}Z`, bot3, { opacity: 0.9 });   // the shin's top, in the knee's shadow
    detail(LG, c, `M${f(xk + s * 0.016)} ${f(kneeY + 0.1)}L${f(xf + s * 0.013)} ${f(ankle - 0.05)}`, bot);
    detail(LG, c, `M${f(xf - shinB + 0.006)} ${f(ankle - 0.022)}Q${f(xf)} ${f(ankle - 0.008)} ${f(xf + shinB - 0.006)} ${f(ankle - 0.022)}`, bot, 1.1);   // hem break
    // shoe seen from the front: upper with a toe cap, laces, a lighter sole
    const sy = 0, sw = 0.054;
    shape(LG, c, `M${f(xf - sw)} ${f(sy - 0.018)}C${f(xf - sw - 0.004)} ${f(sy - 0.06)} ${f(xf - 0.03)} ${f(sy - 0.088)} ${f(xf)} ${f(sy - 0.088)}C${f(xf + 0.03)} ${f(sy - 0.088)} ${f(xf + sw + 0.004)} ${f(sy - 0.06)} ${f(xf + sw)} ${f(sy - 0.018)}Z`, shoes, shadeOf(shoes, 0.28), [s * 0.012, 0.01]);
    detail(LG, c, `M${f(xf - 0.04)} ${f(sy - 0.042)}Q${f(xf)} ${f(sy - 0.054)} ${f(xf + 0.04)} ${f(sy - 0.042)}`, shoes, 1.2);          // toe cap
    detail(LG, c, `M${f(xf - 0.014)} ${f(sy - 0.07)}L${f(xf + 0.014)} ${f(sy - 0.07)}M${f(xf - 0.012)} ${f(sy - 0.06)}L${f(xf + 0.012)} ${f(sy - 0.06)}`, mix(shoes, '#ffffff', 0.25), 1.1);   // laces
    fill(LG, ell(xf - s * 0.012, sy - 0.07, 0.012, 0.006), mix(shoes, '#ffffff', 0.22), { opacity: 0.7 });                            // shine
    shape(LG, c, rr(xf - sw - 0.006, sy - 0.02, 2 * sw + 0.012, 0.02, 0.008), mix(shoes, '#F3EEE4', 0.55), null);                        // sole
  }
  // thighs: a lap band from the hips (under the hem) to two rounded knees that sit on the cushion's front edge
  const hipY = -0.615, hipX = 0.15 * bw;
  fill(LG, `M${f(-kx + 0.02)} ${f(hipY)}L${f(kx - 0.02)} ${f(hipY)}L${f(kx - 0.03)} ${f(kneeY - 0.02)}L${f(-kx + 0.03)} ${f(kneeY - 0.02)}Z`, bot3);   // between the legs
  for (const s of [-1, 1] as const) {
    const xk = s * kx, xo = s * hipX, xi = s * 0.006;
    const th = spline([[xi, hipY - 0.004], [xo, hipY - 0.01], [s * (hipX + 0.004), hipY + 0.05], [xk + s * thW, kneeY - 0.035], [xk + s * thW * 0.8, kneeY + 0.002], [xk, kneeY + 0.014], [xk - s * thW * 0.85, kneeY + 0.002], [xk - s * thW, kneeY - 0.04], [s * 0.012, hipY + 0.06]], true, 0.9);
    const lap = mix(bot, '#ffffff', 0.17);                       // the thigh tops face up into the light: the lap reads
    shape(LG, c, th, lap, bot, [-s * 0.026, 0.014]);
    fill(LG, ell(xk + s * 0.006, kneeY - 0.016, thW * 0.55, 0.02), mix(bot, '#ffffff', 0.32), { opacity: 0.85 });   // kneecap catching light
    fill(LG, `M${f(xk - thW * 0.9)} ${f(kneeY - 0.02)}Q${f(xk)} ${f(kneeY + 0.03)} ${f(xk + thW * 0.9)} ${f(kneeY - 0.02)}Q${f(xk)} ${f(kneeY + 0.006)} ${f(xk - thW * 0.9)} ${f(kneeY - 0.02)}Z`, bot2, { opacity: 0.6 });   // underside of the knee
    detail(LG, c, `M${f(xk - thW * 0.7)} ${f(kneeY - 0.012)}Q${f(xk)} ${f(kneeY + 0.004)} ${f(xk + thW * 0.7)} ${f(kneeY - 0.012)}`, bot);   // knee crease
    detail(LG, c, `M${f(xk - s * 0.03)} ${f(hipY + 0.05)}Q${f(xk - s * 0.012)} ${f(hipY + 0.09)} ${f(xk - s * 0.02)} ${f(kneeY - 0.05)}`, bot);   // thigh fold
  }

  // ---- upper body, all in the arms layer: torso and upper arms as one silhouette, then forearms, hands, head ----
  const UG = g(kidT(A), { transform: `rotate(${f(o.lean ?? 0)} 0 -0.6)` });
  const upper = g(UG);
  const sy = -0.942 - shrug * 0.03, sxJ = 0.162 * bw - shrug * 0.012;               // shoulder joint
  const neckY = -1.042 - shrug * 0.01;
  // torso: neckline, shoulders sloping down to the top of each upper arm (so shoulder and sleeve are one curve), the
  // side under the arm, waist, a belly on bigger builds, hem at the hips
  const aw0 = 0.09 * Math.min(1.25, bw);
  const sideOf = (s: number): P[] => [[s * (sxJ - 0.012), sy + 0.06], [s * (0.15 * bw), -0.83], [s * (0.142 * bw + big * 0.06), -0.72],
    [s * (0.15 * bw + big * 0.09), -0.65], [s * (0.152 * bw + big * 0.05), -0.592], [s * 0.08 * bw, -0.574], [0, -0.572]];
  const half = (s: number) => `C${f(s * 0.075)} ${f(neckY + 0.018)} ${f(s * (sxJ - 0.05))} ${f(sy - aw0 / 2 - 0.006)} ${f(s * sxJ)} ${f(sy - aw0 / 2)}L${f(s * (sxJ - 0.01))} ${f(sy)}`;
  const torsoD = `M0.048 ${f(neckY + 0.004)}${half(1)}L${f(sxJ - 0.012)} ${f(sy + 0.06)}` + spline([[sxJ - 0.012, sy + 0.06], ...sideOf(1).slice(1)], false, 0.8).replace(/^M[^C]*/, '')
    + spline([[0, -0.572], ...sideOf(-1).reverse().slice(1)], false, 0.8).replace(/^M[^C]*/, '')
    + `L${f(-sxJ + 0.01)} ${f(sy)}L${f(-sxJ)} ${f(sy - aw0 / 2)}C${f(-(sxJ - 0.05))} ${f(sy - aw0 / 2 - 0.006)} -0.075 ${f(neckY + 0.018)} -0.048 ${f(neckY + 0.004)}Z`;
  // arm geometry
  type Geo = { pose: FrontArm; S: P; E: P; W: P; up: string; fore: string | null; uw: number[]; fw: number[] };
  const geo = (s: -1 | 1): Geo => {
    const pose = arm(s), S: P = [s * sxJ, sy];
    let E: P, Wr: P;
    switch (pose) {
      case 'armrest': E = [s * (0.226 + big * 0.06), -0.712]; Wr = [s * (0.236 + big * 0.06), -0.664]; break;
      case 'spread': E = [s * (0.268 + big * 0.12), -0.712]; Wr = [s * 0.07, -0.69]; break;
      case 'belly': E = [s * (0.214 + big * 0.06), -0.726]; Wr = [s * 0.07, -0.69]; break;
      case 'lap': E = [s * (0.19 + big * 0.05), -0.74]; Wr = [s * (kx + 0.02), -0.6]; break;
      case 'tuck': E = [s * (0.148 + big * 0.04), -0.752]; Wr = [s * 0.045, -0.625]; break;
      case 'fold': E = [s * (0.192 + big * 0.05), -0.78]; Wr = [-s * 0.11, s < 0 ? -0.825 : -0.8]; break;
      default: E = [s * (0.172 + big * 0.05), -0.75]; Wr = [s * 0.05, -0.672];                     // phone
    }
    const uw = [0.09, 0.078, 0.068].map((v) => v * Math.min(1.25, bw));
    const fw = [0.066, 0.06, 0.05].map((v) => v * Math.min(1.2, bw));
    const um: P = [(S[0] + E[0]) / 2 + s * 0.006, (S[1] + E[1]) / 2];
    const sl = l.sleeve === 'short';
    return { pose, S, E, W: Wr, up: tube([S, um, E], uw), fore: null, uw, fw, ...(sl ? {} : {}) };
  };
  const G2 = [geo(-1), geo(1)];
  // 1. union: torso + both upper arms (short sleeves: the sleeve stops above the elbow and skin carries on below)
  const shortSl = l.sleeve === 'short';
  const pieces = [{ d: torsoD, base: top, shade: top2, off: [0.03, 0.0] as P }];
  for (const a of G2) pieces.push({ d: a.up, base: top, shade: top2, off: [Math.sign(a.S[0]) * 0.018, 0] });
  if (l.style === 'ponytail' || l.style === 'long') {
    const sx = (o.gaze ?? 0) >= 0 ? -1 : 1;
    shape(upper, c, `M${f(sx * 0.05)} -1.2C${f(sx * 0.11)} -1.17 ${f(sx * 0.125)} -1.06 ${f(sx * 0.115)} -0.95L${f(sx * 0.06)} -0.96C${f(sx * 0.068)} -1.05 ${f(sx * 0.058)} -1.12 ${f(sx * 0.03)} -1.16Z`, l.hair, shadeOf(l.hair, 0.22), [0, 0]);
    detail(upper, c, `M${f(sx * 0.085)} -1.12Q${f(sx * 0.1)} -1.05 ${f(sx * 0.09)} -0.98`, l.hair, 1.1);
  }
  const TU = union(upper, c, pieces);
  // shade under the chest and down the far side, folds where the arms meet the body, the hem band
  for (const a of G2) {
    const s = Math.sign(a.S[0]) as -1 | 1;
    // inner arm contour from the armpit down to the elbow (the arm is in front of the torso there)
    const ed = tubeEdges([a.S, [(a.S[0] + a.E[0]) / 2 + s * 0.006, (a.S[1] + a.E[1]) / 2], a.E], a.uw);
    const inner = (s > 0 ? ed.L : ed.R).filter((p) => p[1] > sy + 0.05);
    if (inner.length >= 2) line(TU, spline(inner, false, 0.8), W * 0.78, c.out);
    detail(TU, c, `M${f(s * 0.115 * bw)} ${f(-0.665)}Q${f(s * 0.09 * bw)} ${f(-0.652)} ${f(s * 0.065 * bw)} ${f(-0.658)}`, top);                                // waist fold
    detail(TU, c, `M${f(s * (sxJ + 0.02))} ${f(sy - 0.012)}Q${f(s * (sxJ + 0.035))} ${f(sy + 0.04)} ${f(s * (sxJ + 0.03))} ${f(sy + 0.08)}`, top);   // sleeve-head seam
    if (shortSl) {
      // sleeve hem a third of the way down, bare upper arm below it to the elbow
      const hp = 0.45, hx = a.S[0] + (a.E[0] - a.S[0]) * hp, hy = a.S[1] + (a.E[1] - a.S[1]) * hp;
      const sk0 = tube([[hx, hy], a.E], [a.uw[1] * 0.86, a.uw[2] * 0.92]);
      shape(TU, c, sk0, sk, sk2, [s * 0.01, 0]);
      shape(TU, c, rr2(hx - a.uw[1] / 2 - 0.004, hy - 0.03, a.uw[1] + 0.008, 0.036, 0.01, 0.014), top, top2, [s * 0.01, 0.006]);
    }
  }
  detail(TU, c, `M${f(-0.135 * bw - big * 0.03)} -0.61Q0 -0.598 ${f(0.135 * bw + big * 0.03)} -0.61`, top, 1.1);                    // hem band
  if (big > 0.05) detail(TU, c, `M${f(-0.1 * bw)} -0.7Q0 -0.672 ${f(0.1 * bw)} -0.7`, top);                                          // belly line
  // neckline / collar (on top of the union)
  const col = l.collar ?? 'crew';
  if (col === 'shirt') {
    const cl = mix(top, '#ffffff', 0.32);
    shape(upper, c, `M-0.052 ${f(neckY + 0.004)}L0 ${f(neckY + 0.058)}L-0.016 ${f(neckY + 0.09)}L-0.068 ${f(neckY + 0.03)}Z`, cl, shadeOf(cl, 0.1), [0.005, 0.005]);
    shape(upper, c, `M0.052 ${f(neckY + 0.004)}L0 ${f(neckY + 0.058)}L0.016 ${f(neckY + 0.09)}L0.068 ${f(neckY + 0.03)}Z`, cl, shadeOf(cl, 0.1), [-0.005, 0.005]);
    detail(upper, c, `M0 ${f(neckY + 0.06)}L0 -0.62`, top, 1.1);
    for (const by of [-0.9, -0.8, -0.7]) fill(upper, ell(0.012, by, 0.006, 0.006), shadeOf(top, 0.3));
  } else if (col === 'v') {
    fill(upper, `M-0.046 ${f(neckY + 0.002)}L0 ${f(neckY + 0.07)}L0.046 ${f(neckY + 0.002)}Z`, sk2);
    line(upper, `M-0.05 ${f(neckY)}L0 ${f(neckY + 0.074)}L0.05 ${f(neckY)}`, W * 0.8, c.out);
  } else {
    fill(upper, `M-0.046 ${f(neckY + 0.002)}Q0 ${f(neckY + 0.05)} 0.046 ${f(neckY + 0.002)}Z`, sk2);
    line(upper, `M-0.05 ${f(neckY)}Q0 ${f(neckY + 0.056)} 0.05 ${f(neckY)}`, W * 0.8, c.out);
    detail(upper, c, `M-0.062 ${f(neckY + 0.004)}Q0 ${f(neckY + 0.074)} 0.062 ${f(neckY + 0.004)}`, top, 1.1);                        // rib collar
  }
  // seatbelt across the lap, over the hem, under the hands
  if (o.belt) {
    const [bc, bk] = o.belt, by = -0.585, bwb = Math.min(1, bw);
    shape(upper, c, `M${f(-0.205 * bwb)} ${f(by - 0.02)}Q0 ${f(by - 0.002)} ${f(0.205 * bwb)} ${f(by - 0.02)}L${f(0.205 * bwb)} ${f(by + 0.016)}Q0 ${f(by + 0.034)} ${f(-0.205 * bwb)} ${f(by + 0.016)}Z`, bc, shadeOf(bc, 0.2), [0, 0.008]);
    shape(upper, c, rr(-0.042, by - 0.018, 0.084, 0.05, 0.012), bk, shadeOf(bk, 0.2), [0.006, 0.008]);
    detail(upper, c, `M-0.022 ${f(by + 0.004)}L0.022 ${f(by + 0.004)}`, bk, 1.2);
  }
  // 2. forearms: no seam at the elbow (outline masked there), a fold on the crook, a cuff at the wrist
  const phoneCol = o.prop ?? '#3E4256';
  const handG = g(upper);
  const drawFore = (a: Geo, s: -1 | 1) => {
    const E = a.E, Wr = a.W, mid: P = [(E[0] + Wr[0]) / 2, (E[1] + Wr[1]) / 2 + 0.006];
    const foreCol = shortSl ? sk : top, fore2 = shortSl ? sk2 : top2;
    const isRest = a.pose === 'armrest';
    const pts: P[] = isRest ? [E, Wr] : [E, mid, Wr];
    const wd = isRest ? [a.fw[0] * 1.06, a.fw[0] * 1.02] : a.fw;
    const d = tube(pts, wd);
    const FG = g(upper);
    shape(FG, c, d, foreCol, fore2, [s * 0.01, 0.012], 0);
    line(FG, d, W, c.out, { mask: holeMask(defs, [[E[0], E[1], a.uw[2] / 2 + W * 1.3]]) });
    // elbow fold lines on the sleeve
    if (!shortSl) {
      const dx = Wr[0] - E[0], dy = Wr[1] - E[1], ln = Math.hypot(dx, dy) || 1, ux = dx / ln, uy = dy / ln;
      const px = -uy, py = ux;
      detail(FG, c, `M${f(E[0] + px * 0.022 + ux * 0.012)} ${f(E[1] + py * 0.022 + uy * 0.012)}Q${f(E[0] + ux * 0.03)} ${f(E[1] + uy * 0.03)} ${f(E[0] - px * 0.018 + ux * 0.02)} ${f(E[1] - py * 0.018 + uy * 0.02)}`, top, 1.1);
      {
        // cuff near the wrist
        const cx = Wr[0] - ux * 0.03, cy = Wr[1] - uy * 0.03, hw = a.fw[2] / 2;
        detail(FG, c, `M${f(cx + px * hw)} ${f(cy + py * hw)}L${f(cx - px * hw)} ${f(cy - py * hw)}`, top, 1.2);
      }
    }
    if (isRest) {
      // sleeve end seen end-on: a darker opening, then the hand curls over the armrest front
      const HG = s > 0 ? g(handG, { transform: 'scale(-1 1)' }) : handG;
      hand(HG, c, { pose: 'front', at: [s > 0 ? -Wr[0] : Wr[0], Wr[1] - 0.002], ang: 0, skin: sk, scale: 1.05 * Math.min(1.1, bw) });
    }
  };
  // draw order: the fold pose stacks one forearm over the other; others side by side
  const order = G2[0].pose === 'fold' && G2[1].pose === 'fold' ? [0, 1] : [0, 1];
  for (const i of order) drawFore(G2[i], (i === 0 ? -1 : 1));
  // hands
  const P0 = G2[0], P1 = G2[1];
  const meet = (p: FrontArm) => p === 'spread' || p === 'belly' || p === 'tuck';
  if (meet(P0.pose) && meet(P1.pose)) {
    const hy = P0.pose === 'tuck' ? -0.618 : -0.69;
    hand(handG, c, { pose: 'frontClasp', at: [0.014, hy], ang: 0, skin: sk, scale: 1.12 * Math.min(1.15, bw) });
  } else if (P0.pose === 'phone' || P1.pose === 'phone') {
    shape(handG, c, rr(-0.042, -0.7, 0.084, 0.13, 0.014), phoneCol, shadeOf(phoneCol, 0.25), [0.01, 0]);
    fill(handG, rr(-0.032, -0.69, 0.064, 0.105, 0.008), '#A9BBEA', { opacity: 0.85 });
    for (const s of [-1, 1] as const) { const HG = s > 0 ? g(handG, { transform: 'scale(-1 1)' }) : handG; hand(HG, c, { pose: 'front', at: [-0.045, -0.66], ang: -28, skin: sk, scale: 1.0 }); }
  } else {
    for (const [a, s] of [[P0, -1], [P1, 1]] as [Geo, -1 | 1][]) {
      if (a.pose === 'armrest') continue;
      const HG = s > 0 ? g(handG, { transform: 'scale(-1 1)' }) : handG;
      if (a.pose === 'fold') hand(HG, c, { pose: 'front', at: [s > 0 ? -a.W[0] : a.W[0], a.W[1] - 0.012], ang: 100, skin: sk, scale: 1.0 });   // fingers wrap the other arm
      else if (meet(a.pose)) hand(HG, c, { pose: 'front', at: [s > 0 ? -a.W[0] : a.W[0], a.W[1]], ang: -30, skin: sk, scale: 1.05 });
      else hand(HG, c, { pose: 'front', at: [s > 0 ? -a.W[0] : a.W[0], a.W[1]], ang: 8, skin: sk, scale: 1.05 * Math.min(1.1, bw) });
    }
  }
  // ---- neck (behind the head, over the collar fill), hair behind a shoulder, neck pillow, head ----
  const NG = g(upper);
  shape(NG, c, `M-0.042 ${f(neckY - 0.1)}L0.042 ${f(neckY - 0.1)}L0.047 ${f(neckY + 0.02)}Q0 ${f(neckY + 0.04)} -0.047 ${f(neckY + 0.02)}Z`, sk, sk2, [0.012, 0]);
  fill(NG, `M-0.034 ${f(neckY - 0.03)}Q0 ${f(neckY - 0.005)} 0.034 ${f(neckY - 0.03)}L0.034 ${f(neckY - 0.06)}Q0 ${f(neckY - 0.035)} -0.034 ${f(neckY - 0.06)}Z`, sk2, { opacity: 0.8 });   // chin shadow
  if (o.pillow) {
    shape(NG, c, `M-0.122 ${f(neckY - 0.09)}C-0.145 ${f(neckY + 0.02)} -0.06 ${f(neckY + 0.045)} 0 ${f(neckY + 0.045)}C0.06 ${f(neckY + 0.045)} 0.145 ${f(neckY + 0.02)} 0.122 ${f(neckY - 0.09)}L0.07 ${f(neckY - 0.075)}C0.078 ${f(neckY - 0.012)} 0.04 ${f(neckY + 0.002)} 0 ${f(neckY + 0.002)}C-0.04 ${f(neckY + 0.002)} -0.078 ${f(neckY - 0.012)} -0.07 ${f(neckY - 0.075)}Z`, o.pillow, shadeOf(o.pillow, 0.16), [0, 0.016]);
    detail(NG, c, `M-0.1 ${f(neckY - 0.02)}Q-0.06 ${f(neckY + 0.016)} 0 ${f(neckY + 0.02)}M0.06 ${f(neckY + 0.016)}Q0.09 ${f(neckY)} 0.1 ${f(neckY - 0.03)}`, o.pillow);
  }
  const HG = g(upper);
  headFront(g(HG), c, l, o.gaze ?? 0, o.up ?? 0);
  const headY = -1.182 - shrug * 0.03;
  const setHead = ({ tilt = o.tilt ?? 0, dy = 0 }: { tilt?: number; dy?: number }) => HG.setAttribute('transform', `translate(0 ${f(headY + dy)}) rotate(${f(tilt)} 0 0.1)`);
  setHead({});
  // the pillow sits over the neck but under the chin: move it above the head group if the head is tilted onto it
  return { body: B, arms: A, head: HG, upper: UG, setHead };
}
const lightOfFill = (c: string) => mix(c, '#FFFFFF', 0.22);

// =====================================================================================
// SEATED, PROFILE (side view) — same frame as seatSide()
// =====================================================================================
export function seatedProfile(L: { body: Element; arms: Element; far?: Element }, defs: SVGDefsElement, o: PersonOpts & { dir?: 1 | -1; hands?: 'lap' | 'armrest' | 'phone' | 'book'; prop?: string; headTilt?: number; lookBack?: boolean }) {
  const l = withDefaults(o.look), c = ctx(defs, o.ppm, o.line ?? 1.5, o.out ?? OUT), dir = o.dir ?? 1;
  const B = metreGroup(L.body, o.x, o.y, o.ppm, dir), A = metreGroup(L.arms, o.x, o.y, o.ppm, dir), FB = metreGroup(L.far ?? L.body, o.x, o.y, o.ppm, dir);
  const top2 = shadeOf(l.top, 0.16), bot2 = shadeOf(l.bottom, 0.2), shoes = l.shoes ?? '#4A4440';
  const leg = 'M-0.035 -0.62L0.16 -0.6C0.3 -0.605 0.46 -0.6 0.53 -0.585C0.575 -0.575 0.585 -0.53 0.575 -0.49C0.57 -0.38 0.565 -0.22 0.565 -0.09L0.465 -0.09C0.465 -0.22 0.46 -0.36 0.455 -0.43Q0.45 -0.455 0.42 -0.455L0.03 -0.455C-0.02 -0.455 -0.045 -0.5 -0.04 -0.56Z';
  const shoe = 'M0.455 -0.088L0.575 -0.088C0.62 -0.078 0.68 -0.058 0.702 -0.032Q0.716 -0.006 0.692 0.0L0.46 0.0Q0.444 0.0 0.447 -0.02Z';
  // far leg and shoe, a step forward and in the shadow tone
  const FL = g(FB, { transform: 'translate(0.035 0.004)' });
  shape(FL, c, leg, bot2, shadeOf(bot2, 0.12), [0, 0.02]);
  shape(FL, c, shoe, shadeOf(shoes, 0.2), null);
  contactShadow(B, defs, 0.6, -0.003, 0.17, 0.018, 0.3);
  // far hand (just visible beyond the near one) — drawn with the body
  // torso, leaning back against the seat back
  shape(B, c, 'M-0.012 -1.06L0.05 -1.065L0.07 -0.99L0.0 -0.985Z', shadeOf(l.skin, 0.12), null);   // neck
  const torso = 'M-0.03 -1.02C-0.075 -1.01 -0.105 -0.985 -0.118 -0.94C-0.135 -0.85 -0.11 -0.7 -0.06 -0.56L-0.04 -0.52L0.165 -0.55C0.172 -0.62 0.175 -0.7 0.165 -0.8C0.158 -0.88 0.135 -0.96 0.09 -1.0Q0.072 -1.0 0.06 -0.995Q0.02 -1.0 -0.03 -1.02Z';
  shape(B, c, torso, l.top, top2, [-0.024, 0]);
  if ((l.collar ?? 'crew') === 'shirt') shape(B, c, 'M0.02 -1.01L0.075 -0.995L0.06 -0.955Z', mix(l.top, '#ffffff', 0.3), null);
  else detail(B, c, 'M-0.02 -1.012Q0.03 -0.985 0.072 -0.995', l.top, 1.2);
  detail(B, c, 'M0.06 -0.6Q0.1 -0.585 0.15 -0.6', l.top);
  // near leg: thigh along the cushion, knee at its front edge, shin down, shoe flat on the floor
  shape(B, c, leg, l.bottom, bot2, [0, 0.022]);
  detail(B, c, 'M0.5 -0.578Q0.532 -0.535 0.526 -0.5M0.452 -0.47Q0.47 -0.482 0.485 -0.464M0.47 -0.1L0.56 -0.1', l.bottom);
  shape(B, c, shoe, shoes, shadeOf(shoes, 0.25), [0, 0.014]);
  shape(B, c, 'M0.452 -0.016L0.697 -0.016Q0.71 -0.006 0.692 0.0L0.46 0.0Q0.448 0.0 0.452 -0.016Z', mix(shoes, '#ffffff', 0.22), null);
  detail(B, c, 'M0.62 -0.074Q0.64 -0.05 0.665 -0.042', shoes);
  // head
  const HG = g(B, { transform: `translate(${o.lookBack ? 0.025 : 0.035} -1.152) rotate(${f(o.headTilt ?? 0)} 0 0.1)${o.lookBack ? ' scale(-1 1)' : ''}` });   // lookBack: head turned to look behind
  headProfile(HG, c, l);
  // near arm (over the armrest): sleeve with elbow fold and cuff, forearm forward to the hands
  const hands = o.hands ?? 'lap';
  const S: P = [-0.03, -0.955], E: P = hands === 'armrest' ? [-0.035, -0.705] : [0.0, -0.69];
  const W: P = hands === 'armrest' ? [0.18, -0.688] : hands === 'phone' || hands === 'book' ? [0.2, -0.7] : [0.2, -0.63];
  const sl = l.sleeve === 'short';
  // far hand peeking beyond the near hand
  if (hands === 'lap') hand(A, c, { pose: 'lap', at: [W[0] + 0.035, W[1] - 0.018], ang: 8, skin: l.skin, far: true });
  shape(A, c, tube([E, [(E[0] + W[0]) / 2, (E[1] + W[1]) / 2 + 0.008], W], [0.074, 0.068, 0.058]), sl ? l.skin : l.top, sl ? shadeOf(l.skin, 0.13) : top2, [0, 0.016]);
  shape(A, c, tube([S, [-0.03, -0.83], E], [0.095, 0.086, 0.078]), l.top, top2, [-0.018, 0]);
  if (sl) shape(A, c, tube([[-0.03, -0.82], E], [0.08, 0.076]), l.skin, shadeOf(l.skin, 0.13), [-0.014, 0]);
  else {
    detail(A, c, `M${f(E[0] + 0.01)} ${f(E[1] - 0.03)}Q${f(E[0] + 0.03)} ${f(E[1] - 0.012)} ${f(E[0] + 0.02)} ${f(E[1] + 0.012)}`, l.top, 1.1);
    detail(A, c, `M${f(W[0] - 0.012)} ${f(W[1] - 0.03)}L${f(W[0] - 0.02)} ${f(W[1] + 0.026)}`, l.top, 1.1);
  }
  const pose: HandPose = hands === 'armrest' ? 'rest' : hands === 'phone' ? 'phone' : hands === 'book' ? 'book' : 'lap';
  hand(A, c, { pose, at: W, ang: hands === 'armrest' ? 0 : hands === 'lap' ? 6 : -12, skin: l.skin, prop: o.prop });
  return { body: B, arms: A, head: HG };
}

// =====================================================================================
// STANDING, PROFILE
// =====================================================================================
export function standingProfile(parent: Element, defs: SVGDefsElement, o: PersonOpts & { dir?: 1 | -1; pose?: 'clasp' | 'side' | 'phone' | 'offer'; lean?: number; headTilt?: number; step?: number; prop?: string }) {
  const l = withDefaults(o.look), c = ctx(defs, o.ppm, o.line ?? 1.5, o.out ?? OUT), dir = o.dir ?? 1;
  const G = metreGroup(parent, o.x, o.y, o.ppm, dir);
  const top2 = shadeOf(l.top, 0.16), bot2 = shadeOf(l.bottom, 0.2), shoes = l.shoes ?? '#4A4440', step = o.step ?? 0.05;
  contactShadow(G, defs, 0.07, -0.003, 0.2, 0.022, 0.3);
  const legD = 'M-0.094 -0.94L0.116 -0.94C0.122 -0.8 0.104 -0.64 0.096 -0.52C0.09 -0.38 0.082 -0.22 0.078 -0.09L-0.042 -0.09C-0.046 -0.22 -0.052 -0.36 -0.058 -0.48C-0.072 -0.62 -0.1 -0.78 -0.094 -0.94Z';
  const shoeD = 'M-0.052 -0.088L0.07 -0.088C0.12 -0.08 0.178 -0.06 0.2 -0.032Q0.214 -0.006 0.19 0.0L-0.046 0.0Q-0.062 0.0 -0.06 -0.02Z';
  const FL = g(G, { transform: `translate(${f(step)} 0)` });
  shape(FL, c, legD, bot2, shadeOf(bot2, 0.12), [0, 0]);
  shape(FL, c, shoeD, shadeOf(shoes, 0.2), null);
  shape(G, c, legD, l.bottom, bot2, [-0.022, 0]);
  detail(G, c, 'M0.07 -0.56Q0.085 -0.52 0.07 -0.48M-0.03 -0.1L0.07 -0.1', l.bottom);
  detail(G, c, 'M0.02 -0.53Q0.06 -0.505 0.096 -0.52M0.03 -0.49Q0.06 -0.475 0.09 -0.485', l.bottom, 1.2);   // knee creases
  shape(G, c, shoeD, shoes, shadeOf(shoes, 0.25), [0, 0.014]);
  shape(G, c, 'M-0.056 -0.016L0.195 -0.016Q0.21 -0.006 0.19 0.0L-0.046 0.0Q-0.06 0.0 -0.056 -0.016Z', mix(shoes, '#ffffff', 0.22), null);
  // upper body leans about the hips
  const U = g(G, { transform: `rotate(${f(o.lean ?? 0)} 0.01 -0.93)` });
  const pose = o.pose ?? 'clasp';
  // far arm (behind the torso): only the far hand shows in front for the clasp
  if (pose === 'side') shape(U, c, tube([[0.01, -1.38], [0.03, -1.13], [0.06, -0.9]], [0.08, 0.072, 0.06]), top2, shadeOf(top2, 0.1), [0, 0]);
  shape(U, c, 'M-0.014 -1.52L0.05 -1.525L0.06 -1.44L-0.02 -1.44Z', shadeOf(l.skin, 0.12), null);
  const torso = 'M-0.035 -1.475C-0.1 -1.465 -0.135 -1.435 -0.142 -1.37C-0.15 -1.25 -0.13 -1.1 -0.108 -0.96L-0.1 -0.9L0.124 -0.9C0.136 -0.96 0.158 -1.06 0.164 -1.18C0.168 -1.3 0.14 -1.39 0.09 -1.452Q0.06 -1.475 0.036 -1.475Q0.0 -1.46 -0.035 -1.475Z';
  shape(U, c, torso, l.top, top2, [-0.026, 0]);
  if ((l.collar ?? 'crew') === 'shirt') shape(U, c, 'M0.0 -1.462L0.06 -1.452L0.05 -1.41Z', mix(l.top, '#ffffff', 0.3), null);
  else detail(U, c, 'M-0.02 -1.462Q0.02 -1.44 0.06 -1.455', l.top, 1.2);
  detail(U, c, 'M0.105 -0.94L-0.085 -0.94M0.03 -1.05Q0.07 -1.03 0.1 -1.05', l.top);
  const HG = g(U, { transform: `translate(0.03 -1.605) rotate(${f(o.headTilt ?? 0)} 0 0.1)` });
  headProfile(HG, c, l);
  // near arm
  const S: P = [-0.005, -1.4];
  const E: P = pose === 'side' ? [0.0, -1.13] : pose === 'offer' ? [0.03, -1.0] : [0.015, -1.13];
  const W: P = pose === 'side' ? [0.035, -0.89] : pose === 'phone' ? [0.17, -1.17] : pose === 'offer' ? [0.15, -1.17] : [0.16, -0.99];
  if (pose === 'clasp') hand(U, c, { pose: 'lap', at: [W[0] + 0.03, W[1] - 0.012], ang: 10, skin: l.skin, far: true });
  shape(U, c, tube([E, [(E[0] + W[0]) / 2, (E[1] + W[1]) / 2 + 0.01], W], [0.072, 0.066, 0.056]), l.sleeve === 'short' ? l.skin : l.top, l.sleeve === 'short' ? shadeOf(l.skin, 0.13) : top2, [0, 0.014]);
  shape(U, c, tube([S, [0.01, -1.27], E], [0.105, 0.094, 0.082]), l.top, top2, [-0.018, 0]);
  if (l.sleeve === 'short') shape(U, c, tube([[0.003, -1.26], E], [0.08, 0.075]), l.skin, shadeOf(l.skin, 0.13), [-0.014, 0]);
  else detail(U, c, `M${f(E[0] + 0.012)} ${f(E[1] - 0.03)}Q${f(E[0] + 0.03)} ${f(E[1] - 0.01)} ${f(E[0] + 0.018)} ${f(E[1] + 0.014)}`, l.top, 1.1);
  if (pose === 'offer') hand(U, c, { pose: 'rest', at: W, ang: -12, skin: l.skin, flip: true, scale: 1.1 });   // open palm up, held in the air
  else hand(U, c, { pose: pose === 'side' ? 'hang' : pose === 'phone' ? 'phone' : 'lap', at: W, ang: pose === 'side' ? 82 : pose === 'phone' ? -30 : 10, skin: l.skin, prop: o.prop });
  return { G, upper: U, head: HG };
}

// =====================================================================================
// SEEN FROM ABOVE (sitting in seatTop) — facing -y
// =====================================================================================
export function personTop(parent: Element, defs: SVGDefsElement, o: PersonOpts & { rot?: number; hands?: 'lap' | 'armrest' | 'plane' | 'phone'; prop?: string }) {
  const l = withDefaults(o.look), c = ctx(defs, o.ppm, o.line ?? 1.5, o.out ?? OUT);
  const k = l.kid ? 0.72 : 1;
  const G0 = metreGroup(parent, o.x, o.y, o.ppm, 1, o.rot ? ` rotate(${o.rot})` : '');
  const G = g(G0, { transform: `translate(0 ${f(l.kid ? 0.05 : 0)}) scale(${k})` });
  const top2 = shadeOf(l.top, 0.16), bot2 = shadeOf(l.bottom, 0.2), shoes = l.shoes ?? '#4A4440', sk2 = shadeOf(l.skin, 0.13), h2 = shadeOf(l.hair, 0.22);
  // shoe toes beyond the knees, then thighs with an inner-leg shadow
  for (const s of [-1, 1]) {
    shape(G, c, rr(s * 0.082 - 0.045, -0.43, 0.09, 0.07, 0.035), shoes, shadeOf(shoes, 0.25), [0, -0.012]);
    shape(G, c, rr2(s * 0.082 - 0.062, -0.38, 0.124, 0.43, 0.06, 0.03), l.bottom, bot2, [-s * 0.022, 0]);
    detail(G, c, `M${f(s * 0.082 - 0.03)} -0.34Q${f(s * 0.082)} -0.33 ${f(s * 0.082 + 0.03)} -0.34`, l.bottom);
  }
  // shoulders and chest
  shape(G, c, 'M-0.205 0.12C-0.21 0.04 -0.13 0.0 0 0.0C0.13 0.0 0.21 0.04 0.205 0.12C0.2 0.2 0.12 0.225 0 0.225C-0.12 0.225 -0.2 0.2 -0.205 0.12Z', l.top, top2, [0, 0.03]);
  detail(G, c, 'M-0.06 0.02Q0 0.05 0.06 0.02', l.top);
  // arms: upper arm at the side, forearm forward to the hands
  const hands = o.hands ?? 'lap';
  for (const s of [-1, 1]) {
    const S: P = [s * 0.19, 0.1], E: P = hands === 'armrest' ? [s * 0.238, 0.13] : [s * 0.215, -0.04];
    const W: P = hands === 'armrest' ? [s * 0.248, -0.085] : hands === 'plane' || hands === 'phone' ? [s * 0.05, -0.19] : [s * 0.085, -0.15];
    shape(G, c, tube([E, W], [0.068, 0.058]), l.sleeve === 'short' ? l.skin : l.top, l.sleeve === 'short' ? sk2 : top2, [s * 0.012, 0]);
    shape(G, c, tube([S, E], [0.085, 0.074]), l.top, top2, [s * 0.014, 0]);
    detail(G, c, `M${f(E[0] - s * 0.03)} ${f(E[1])}L${f(E[0] + s * 0.02)} ${f(E[1] - 0.012)}`, l.top);
    if (hands !== 'plane' && hands !== 'phone') hand(G, c, { pose: 'top', at: W, ang: -90 - s * (hands === 'armrest' ? 0 : 8), skin: l.skin, scale: hands === 'armrest' ? 0.62 : 0.8, flip: s < 0 });   // palm down, thumb on the inner side
  }
  if (hands === 'plane') {
    // a toy plane held in both hands
    const PL = g(G, { transform: 'translate(0 -0.27)' });
    shape(PL, c, 'M0 -0.1Q0.014 -0.09 0.014 -0.06L0.012 0.05Q0.01 0.075 0 0.08Q-0.01 0.075 -0.012 0.05L-0.014 -0.06Q-0.014 -0.09 0 -0.1Z', '#F3F1EC', '#D9D5CB', [0.006, 0]);
    shape(PL, c, 'M-0.012 -0.02L-0.11 0.02L-0.11 0.035L-0.012 0.02ZM0.012 -0.02L0.11 0.02L0.11 0.035L0.012 0.02Z', o.prop ?? '#C7D0EE', null);
    shape(PL, c, 'M-0.01 0.05L-0.045 0.075L-0.045 0.085L0 0.075L0.045 0.085L0.045 0.075L0.01 0.05Z', o.prop ?? '#C7D0EE', null);
    for (const s of [-1, 1]) hand(G, c, { pose: 'top', at: [s * 0.04, -0.2], ang: -90 - s * 25, skin: l.skin, scale: 0.85, flip: s > 0 });
  }
  if (hands === 'phone') {
    shape(G, c, rr(-0.04, -0.32, 0.08, 0.15, 0.012), o.prop ?? '#3E4256', null);
    fill(G, rr(-0.032, -0.31, 0.064, 0.13, 0.008), '#B9C8EE');
    for (const s of [-1, 1]) hand(G, c, { pose: 'top', at: [s * 0.05, -0.2], ang: -90 - s * 20, skin: l.skin, scale: 0.85, flip: s > 0 });
  }
  // head from above: hair crown with a parting, ears, a little of the brow and nose in front
  const H = g(G, { transform: 'translate(0 0.1)' });
  if (l.style === 'ponytail' || l.style === 'long') shape(H, c, 'M-0.035 0.07Q-0.05 0.2 -0.01 0.3Q0.04 0.32 0.035 0.2Q0.03 0.12 0.035 0.07Z', l.hair, h2, [0.01, 0]);
  if (l.style !== 'hijab') for (const s of [-1, 1]) shape(H, c, ell(s * 0.086, 0.005, 0.016, 0.026), l.skin, sk2, [s * 0.004, 0]);
  shape(H, c, ell(0, -0.005, 0.08, 0.1), l.skin, sk2, [0, 0.01]);
  shape(H, c, 'M-0.008 -0.1Q0 -0.118 0.008 -0.1Z', l.skin, null);
  if (l.style === 'short') {
    // short crop from above: hairline sits back, so forehead and the top of the ears show; short texture marks, no parting
    shape(H, c, 'M-0.08 0.01C-0.08 -0.03 -0.05 -0.05 0 -0.052C0.05 -0.05 0.08 -0.03 0.08 0.01C0.08 0.07 0.05 0.104 0 0.106C-0.05 0.104 -0.08 0.07 -0.08 0.01Z', l.hair, h2, [0.01, 0.014]);
    detail(H, c, 'M-0.03 -0.03L-0.022 -0.012M0.0 -0.036L0.0 -0.016M0.03 -0.03L0.022 -0.012M-0.045 0.02L-0.034 0.03M0.045 0.02L0.034 0.03', l.hair, 1.1);
  } else {
    const capR = l.style === 'hijab' ? 0.1 : 0.084;
    shape(H, c, `M${f(-capR)} 0.0C${f(-capR)} -0.06 -0.05 -0.085 0 -0.088C0.05 -0.085 ${f(capR)} -0.06 ${f(capR)} 0.0C${f(capR)} 0.07 0.05 0.11 0 0.112C-0.05 0.11 ${f(-capR)} 0.07 ${f(-capR)} 0.0Z`, l.hair, h2, [0.012, 0.016]);
    detail(H, c, 'M0 -0.08L0 0.03M-0.04 -0.07Q-0.06 0.0 -0.05 0.06M0.04 -0.07Q0.06 0.0 0.05 0.06', l.hair, 1.1);
  }
  if (l.style === 'bun') { shape(H, c, ell(0, 0.075, 0.042, 0.04), l.hair, h2, [0.01, 0.01]); detail(H, c, 'M-0.025 0.07Q0 0.05 0.025 0.075', l.hair); }
  return { G: G0 };
}

export { el };
