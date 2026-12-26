// parts/seat.ts — the aircraft economy seat in four views: side (profile), front, top (plan) and three-quarter.
// One design everywhere: headrest cover, seat back with side panel and inner contour, armrest with pad and post,
// rounded cushion front, frame with legs, crossbar and floor rail, seatbelt from above, soft contact shadow.
// Real sizes (metres): cushion 0.45 wide × 0.48 deep, cushion top 0.45 above floor, seat back top 1.25,
// armrest top 0.66, armrest 0.05 wide. Coordinates: floor y = 0, up is negative y.
//   side view: x = 0 where the seat back meets the cushion, facing +x (mirror with dir = -1)
//   front view: x = 0 at the seat's centre line
//   top view: centre of the seat, facing up (-y); rot turns it
import { el, g, metreGroup, ctx, shape, detail, fill, line, contactShadow, rr, rr2, poly, spline, tube, shadeOf, lightOf, mix, f, wMain, OUT, type Ctx, type P } from './core.ts';

export type SeatKind = 'base' | 'hero' | 'warn';
export interface SeatPal { body: string; shade: string; panel: string; cover: string; coverShade: string; arm: string; pad: string; frame: string; frameShade: string; belt: string; buckle: string; warn: string }

/** Default palettes: base = soft periwinkle, hero = sun yellow (YOUR seat), warn = base with a tangerine outline/glow. */
export const SEAT_BASE: SeatPal = {
  body: '#C7D0EE', shade: '#A7B2DB', panel: '#D3DAF2', cover: '#FBF8F1', coverShade: '#E4DFD3', arm: '#B3BDE2', pad: '#D9DFF4',
  frame: '#C3C7D3', frameShade: '#9EA4B5', belt: '#8C92A6', buckle: '#DADDE6', warn: '#FF6A13',
};
export const SEAT_HERO: SeatPal = {
  ...SEAT_BASE, body: '#FFD23F', shade: '#EDB21C', panel: '#FFDE6B', cover: '#FFEFB8', coverShade: '#F3D884', arm: '#F4C02C', pad: '#FFE38A',
};

export interface SeatOpts {
  x: number; y: number; ppm: number;
  kind?: SeatKind;
  pal?: Partial<SeatPal>;
  /** Fade the whole seat toward a background colour (depth): [colour, 0..1]. */
  fade?: [string, number];
  line?: number; out?: string;
  dir?: 1 | -1;
  /** Seat-back recline in degrees (side and 3/4 views). */
  recline?: number;
  /** Top view: rotation in degrees. */
  rot?: number;
  shadow?: boolean;
}

export function seatPal(kind: SeatKind = 'base', over: Partial<SeatPal> = {}, fade?: [string, number]): SeatPal {
  const p: SeatPal = { ...(kind === 'hero' ? SEAT_HERO : SEAT_BASE), ...over };
  if (fade && fade[1] > 0) for (const k of Object.keys(p) as (keyof SeatPal)[]) if (k !== 'warn') p[k] = mix(p[k], fade[0], fade[1]);
  return p;
}
type Target = Element | { back: Element; front: Element; shadow?: Element };
const split = (t: Target) => (t instanceof Element ? { back: t, front: t, shadow: t } : { shadow: t.shadow ?? t.back, ...t });

/** Glow + tangerine outline along a seat's own shapes for a 'warn' seat. Returns a setter for its strength (0..1). */
function warnMark(gGlow: Element, gEdge: Element, c: Ctx, paths: string[], col: string) {
  const id = 'wb' + Math.random().toString(36).slice(2, 8);
  const fl = el('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, c.defs);
  el('feGaussianBlur', { stdDeviation: (5 / c.ppm).toFixed(4) }, fl);
  const glows = paths.map((d) => line(gGlow, d, 10 / c.ppm, col, { filter: `url(#${id})`, opacity: 0.5 }));
  const edges = paths.map((d) => line(gEdge, d, (c.line * 1.5) / c.ppm, col));
  return (u: number) => {
    glows.forEach((n) => n.setAttribute('opacity', (0.3 + 0.5 * u).toFixed(3)));
    edges.forEach((n) => n.setAttribute('stroke-width', ((c.line * (1.3 + 0.9 * u)) / c.ppm).toFixed(4)));
  };
}

// =====================================================================================
// SIDE VIEW
// =====================================================================================
export interface SeatSide { G: SVGGElement; pal: SeatPal; warn?: (u: number) => void; /** scene point of a seat-frame point */ at(x: number, y: number): P }

export function seatSide(target: Target, defs: SVGDefsElement, o: SeatOpts): SeatSide {
  const T = split(target), c = ctx(defs, o.ppm, o.line ?? 1.5, o.out ?? OUT), p = seatPal(o.kind, o.pal, o.fade), dir = o.dir ?? 1;
  const rec = o.recline ?? 7;
  const S = metreGroup(T.shadow, o.x, o.y, o.ppm, dir), B = metreGroup(T.back, o.x, o.y, o.ppm, dir), F = metreGroup(T.front, o.x, o.y, o.ppm, dir);
  if (o.shadow !== false) contactShadow(S, defs, 0.18, -0.005, 0.42, 0.035, 0.26);
  // frame: floor rail, legs, crossbar, beam
  shape(B, c, rr(-0.13, -0.024, 0.6, 0.024, 0.01), p.frameShade, null);
  shape(B, c, poly([[0.02, -0.31], [0.058, -0.31], [0.012, -0.02], [-0.028, -0.02]]), p.frame, p.frameShade, [0.008, 0]);
  shape(B, c, poly([[0.33, -0.31], [0.368, -0.31], [0.392, -0.02], [0.354, -0.02]]), p.frame, p.frameShade, [0.008, 0]);
  shape(B, c, rr(0.0, -0.16, 0.38, 0.022, 0.011), p.frame, p.frameShade, [0, 0.006]);
  shape(B, c, rr(-0.04, -0.335, 0.48, 0.034, 0.012), p.frame, p.frameShade, [0, 0.01]);
  // seat back: a slab pivoting at the cushion's rear, reclined `rec` degrees
  const BK = g(B, { transform: `translate(0 -0.4) rotate(${-rec})` });
  const slab = rr2(-0.13, -0.865, 0.135, 0.88, 0.065, 0.02);
  shape(BK, c, slab, p.body, p.shade, [-0.04, 0]);
  shape(BK, c, rr2(-0.098, -0.6, 0.06, 0.52, 0.03, 0.02), p.panel, null, [0, 0], 0);
  detail(BK, c, rr2(-0.098, -0.6, 0.06, 0.52, 0.03, 0.02), p.body);              // side panel / inner contour
  detail(BK, c, 'M-0.128 -0.5L-0.128 -0.2', p.shade);                              // tray table edge on the rear
  shape(BK, c, rr2(-0.072, -0.878, 0.092, 0.3, 0.055, 0.022), p.cover, p.coverShade, [-0.02, 0]);   // headrest cover
  detail(BK, c, 'M-0.06 -0.655Q-0.02 -0.664 0.014 -0.655', p.cover);
  // cushion: thick, rounded front, darker underside
  const cush = 'M-0.03 -0.445L0.43 -0.46Q0.505 -0.462 0.51 -0.41L0.51 -0.375Q0.505 -0.33 0.455 -0.328L-0.01 -0.325Q-0.05 -0.325 -0.05 -0.37L-0.05 -0.4Q-0.05 -0.44 -0.03 -0.445Z';
  shape(B, c, cush, p.body, p.shade, [0, 0.035]);
  detail(B, c, 'M0.0 -0.43L0.44 -0.443', p.body);
  // near armrest (front layer): post, bar, pad
  shape(F, c, rr(-0.07, -0.61, 0.044, 0.26, 0.016), p.arm, shadeOf(p.arm, 0.2), [0.012, 0]);
  shape(F, c, rr(-0.12, -0.655, 0.43, 0.052, 0.026), p.arm, shadeOf(p.arm, 0.2), [0, 0.016]);
  shape(F, c, rr(-0.1, -0.67, 0.37, 0.026, 0.013), p.pad, null);
  let warn: ((u: number) => void) | undefined;
  if (o.kind === 'warn') {
    const WB = g(S, { transform: `translate(0 -0.4) rotate(${-rec})` }), WE = g(B, { transform: `translate(0 -0.4) rotate(${-rec})` });
    const w1 = warnMark(WB, WE, c, [slab], p.warn), w2 = warnMark(S, B, c, [cush], p.warn);
    warn = (u) => { w1(u); w2(u); };
  }
  const G = B;
  return { G, pal: p, warn, at: (x, y) => [o.x + dir * x * o.ppm, o.y + y * o.ppm] };
}

// =====================================================================================
// FRONT VIEW — a block of seats sharing armrests (window … aisle)
// =====================================================================================
export const SEAT_W = 0.45, ARM_W = 0.05;
export interface RowFront {
  /** scene x of each seat's centre line */ cx: number[];
  /** seat-local x (metres) of each seat's centre, relative to the block's left edge */ lx: number[];
  width: number; G: SVGGElement; pal: SeatPal[]; warn: ((u: number) => void)[];
}

/**
 * A block of seats in front view (window … aisle), sharing armrests. Each seat: seat back with side edges in shade, a
 * lighter centre panel with stitching, headrest cover with a fold, a rounded cushion front with piping, the life-vest
 * pouch under it, frame legs with feet, crossbar and beam; armrests end-on with a pad and a recline button.
 * `empty[i]` drapes the seatbelt over that seat's cushion front (an unoccupied seat).
 */
export function seatRowFront(target: Target, defs: SVGDefsElement, o: Omit<SeatOpts, 'kind'> & { kinds: SeatKind[]; empty?: boolean[] }): RowFront {
  const T = split(target), c = ctx(defs, o.ppm, o.line ?? 1.5, o.out ?? OUT), n = o.kinds.length;
  const S = metreGroup(T.shadow, o.x, o.y, o.ppm), B = metreGroup(T.back, o.x, o.y, o.ppm), F = metreGroup(T.front, o.x, o.y, o.ppm);
  const width = n * SEAT_W + (n + 1) * ARM_W;
  const lx = o.kinds.map((_, i) => ARM_W + SEAT_W / 2 + i * (SEAT_W + ARM_W));
  const pals = o.kinds.map((k) => seatPal(k, o.pal, o.fade));
  const p0 = seatPal('base', o.pal, o.fade);
  if (o.shadow !== false) contactShadow(S, defs, width / 2, -0.004, width * 0.58, 0.05, 0.28);
  // frame: legs with feet and a crossbar, under the whole block
  const legX = [0.16, width - 0.16];
  if (n >= 3) legX.splice(1, 0, width / 2);
  shape(B, c, rr(0.06, -0.19, width - 0.12, 0.024, 0.012), p0.frame, p0.frameShade, [0, 0.007]);
  for (const x of legX) {
    shape(B, c, poly([[x - 0.022, -0.34], [x + 0.022, -0.34], [x + 0.03, -0.02], [x - 0.03, -0.02]]), p0.frame, p0.frameShade, [0.01, 0]);
    shape(B, c, rr(x - 0.065, -0.026, 0.13, 0.026, 0.01), p0.frameShade, null);
  }
  shape(B, c, rr(0.02, -0.375, width - 0.04, 0.04, 0.014), p0.frame, p0.frameShade, [0, 0.012]);
  const warn: ((u: number) => void)[] = [];
  o.kinds.forEach((k, i) => {
    const p = pals[i], x = lx[i];
    const SG = g(B, { transform: `translate(${f(x)} 0)` });
    // seat back with lighter centre panel, inner contour and headrest cover
    shape(SG, c, rr2(-0.215, -1.25, 0.43, 0.83, 0.085, 0.02), p.body, p.shade, [0.022, 0.0]);
    fill(SG, rr2(-0.205, -1.2, 0.03, 0.74, 0.015, 0.01), shadeOf(p.body, 0.08), { opacity: 0.8 });                    // side edges in shade
    fill(SG, rr2(0.175, -1.2, 0.03, 0.74, 0.015, 0.01), shadeOf(p.body, 0.12), { opacity: 0.8 });
    shape(SG, c, rr2(-0.165, -1.0, 0.33, 0.55, 0.05, 0.02), p.panel, null, [0, 0], 0);
    detail(SG, c, rr2(-0.165, -1.0, 0.33, 0.55, 0.05, 0.02), p.body);
    detail(SG, c, 'M-0.09 -0.84 L0.09 -0.84 M-0.1 -0.68 L0.1 -0.68', p.panel, 0.8);
    detail(SG, c, 'M-0.142 -0.98 L-0.142 -0.47 M0.142 -0.98 L0.142 -0.47', p.panel, 0.7);                               // stitching
    shape(SG, c, rr2(-0.175, -1.236, 0.35, 0.235, 0.07, 0.035), p.cover, p.coverShade, [0.018, 0.018]);
    detail(SG, c, 'M-0.15 -1.08 Q0 -1.065 0.15 -1.08', p.cover);
    // cushion front, rounded, darker underside
    shape(SG, c, rr(-0.11, -0.372, 0.22, 0.05, 0.012), shadeOf(p.body, 0.1), shadeOf(p.body, 0.22), [0, 0.01]);       // life-vest pouch
    detail(SG, c, 'M-0.09 -0.35 L0.09 -0.35', p.body, 0.8);
    shape(SG, c, rr(-0.228, -0.505, 0.456, 0.14, 0.055), p.body, p.shade, [0, 0.035]);
    detail(SG, c, 'M-0.19 -0.478 Q0 -0.468 0.19 -0.478', p.body);
    if (o.empty?.[i]) {
      // the seatbelt halves lie across the empty cushion, buckle meeting in the middle, ends hanging over the front
      shape(SG, c, 'M-0.2 -0.49 Q-0.1 -0.478 -0.02 -0.47 L-0.02 -0.442 Q-0.1 -0.452 -0.2 -0.462 Z', p.belt, shadeOf(p.belt, 0.2), [0, 0.008]);
      shape(SG, c, 'M0.2 -0.49 Q0.1 -0.478 0.02 -0.47 L0.02 -0.442 Q0.1 -0.452 0.2 -0.462 Z', p.belt, shadeOf(p.belt, 0.2), [0, 0.008]);
      shape(SG, c, rr(-0.05, -0.478, 0.1, 0.044, 0.01), p.buckle, shadeOf(p.buckle, 0.2), [0.006, 0.008]);
      detail(SG, c, 'M-0.024 -0.456 L0.024 -0.456', p.buckle, 1.2);
    }
    if (k === 'warn') warn.push(warnMark(g(S, { transform: `translate(${f(x)} 0)` }), SG, c, [rr2(-0.215, -1.25, 0.43, 0.83, 0.085, 0.02), rr(-0.228, -0.505, 0.456, 0.14, 0.055)], p.warn));
  });
  // armrests (front layer): end-on bar with pad
  for (let i = 0; i <= n; i++) {
    const x = ARM_W / 2 + i * (SEAT_W + ARM_W), p = pals[Math.min(i, n - 1)];
    shape(F, c, rr(x - 0.026, -0.64, 0.052, 0.255, 0.016), p.arm, shadeOf(p.arm, 0.2), [0.012, 0]);
    shape(F, c, rr(x - 0.033, -0.672, 0.066, 0.045, 0.02), p.pad, shadeOf(p.pad, 0.12), [0, 0.012]);
    detail(F, c, `M${f(x - 0.016)} -0.6 L${f(x + 0.016)} -0.6`, p.arm, 0.9);                                              // armrest joint
    if (i === n) fill(F, rr(x - 0.012, -0.622, 0.024, 0.014, 0.006), shadeOf(p.arm, 0.35));                                // recline button
  }
  return { cx: lx.map((x) => o.x + x * o.ppm), lx, width, G: B, pal: pals, warn };
}

/** A single seat in front view (a block of one). */
export const seatFront = (target: Target, defs: SVGDefsElement, o: SeatOpts) =>
  seatRowFront(target, defs, { ...o, x: o.x - (SEAT_W / 2 + ARM_W) * o.ppm, kinds: [o.kind ?? 'base'] });

// =====================================================================================
// TOP VIEW (plan) — facing up (-y), centre of the seat
// =====================================================================================
export function seatTop(parent: Element, defs: SVGDefsElement, o: SeatOpts & { belt?: boolean }) {
  const c = ctx(defs, o.ppm, o.line ?? 1.5, o.out ?? OUT), p = seatPal(o.kind, o.pal, o.fade);
  const G = metreGroup(parent, o.x, o.y, o.ppm, 1, o.rot ? ` rotate(${o.rot})` : '');
  if (o.shadow !== false) contactShadow(G, defs, 0.03, 0.04, 0.34, 0.4, 0.2);
  // armrests both sides
  for (const s of [-1, 1]) {
    shape(G, c, rr(s * 0.25 - 0.027, -0.2, 0.054, 0.47, 0.024), p.arm, shadeOf(p.arm, 0.2), [0.012, 0.012]);
    detail(G, c, `M${f(s * 0.25)} -0.17 L${f(s * 0.25)} 0.22`, p.arm, 0.8);
  }
  // seat back shell seen from above, then the headrest cover
  shape(G, c, rr2(-0.232, 0.1, 0.464, 0.26, 0.035, 0.08), p.shade, shadeOf(p.shade, 0.15), [0.012, 0.015]);
  shape(G, c, rr(-0.21, 0.12, 0.42, 0.2, 0.06), p.body, p.shade, [0.012, 0.012]);
  shape(G, c, rr(-0.165, 0.15, 0.33, 0.17, 0.06), p.cover, p.coverShade, [0.015, 0.015]);
  detail(G, c, 'M-0.13 0.235 Q0 0.25 0.13 0.235', p.cover);
  // cushion with inner contour
  shape(G, c, rr2(-0.226, -0.31, 0.452, 0.43, 0.085, 0.03), p.body, p.shade, [0.016, 0.016]);
  detail(G, c, 'M-0.165 0.09 L-0.165 -0.19 Q-0.165 -0.255 -0.1 -0.255 L0.1 -0.255 Q0.165 -0.255 0.165 -0.19 L0.165 0.09', p.body);
  if (o.belt !== false) {
    // seatbelt straps from the back corners to the buckle
    shape(G, c, tube([[-0.205, 0.075], [-0.13, 0.035], [-0.05, -0.035]], [0.034, 0.034, 0.034], false, false), p.belt, shadeOf(p.belt, 0.2), [0, 0.008]);
    shape(G, c, tube([[0.205, 0.075], [0.13, 0.035], [0.05, -0.035]], [0.034, 0.034, 0.034], false, false), p.belt, shadeOf(p.belt, 0.2), [0, 0.008]);
    shape(G, c, rr(-0.05, -0.065, 0.1, 0.055, 0.014), p.buckle, shadeOf(p.buckle, 0.18), [0.008, 0.01]);
    detail(G, c, 'M-0.02 -0.038 L0.02 -0.038', p.buckle, 1.2);
  }
  let warn: ((u: number) => void) | undefined;
  if (o.kind === 'warn') warn = warnMark(G, G, c, [rr2(-0.226, -0.31, 0.452, 0.43, 0.085, 0.03), rr2(-0.232, 0.1, 0.464, 0.26, 0.035, 0.08)], p.warn);
  return { G, pal: p, warn };
}

// =====================================================================================
// THREE-QUARTER (oblique) — establishing shots only, no people near the camera
// =====================================================================================
export { lightOf, spline, fill, el };
