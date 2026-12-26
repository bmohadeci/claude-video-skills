// Shared drawing helpers for the Tromsø aurora scenes: night sky, stars, aurora curtains, snowy peaks, spruces, wooden houses.
// Everything is created once in build() and only attributes change per frame.
import { el, f } from '../../../lib/ink.ts';
import { SP, smoothPath, oval, clamp } from '../common.ts';

export type P = [number, number];
export type Rnd = (a?: number, b?: number) => number;
export const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);

// night palette
export const NINK = '#E9E2CF', DEEP = '#0a1128', NAVY = '#14214a', DUSK = '#22345f';
export const SNOW = '#c3cde3', SNOW_SH = '#8796ba', ROCK = '#1a2548', ROCK2 = '#223061', SPRUCE = '#122038';
export const WARM = '#FFC56B', GREEN = '#59f0a6', GREEN2 = '#2fcf8d', MINT = '#d6ffe8', VIOLET = '#9c7cff';

/** Vertical sky gradient rect covering the frame plus camera margin. */
export function sky(parent: Element, defs: SVGDefsElement, id: string, stops: [number, string][], y0 = -80, y1 = 1040) {
  const gr = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, gr));
  el('rect', { x: -80, y: y0, width: 700, height: y1 - y0, fill: `url(#${id})` }, parent);
}

/** Radial glow gradient (colour → transparent). */
export function glow(defs: SVGDefsElement, id: string, colour: string, op = 0.8) {
  const gr = el('radialGradient', { id }, defs);
  el('stop', { offset: 0, 'stop-color': colour, 'stop-opacity': op }, gr);
  el('stop', { offset: 1, 'stop-color': colour, 'stop-opacity': 0 }, gr);
  return `url(#${id})`;
}

/** Twinkling stars above yMax; a few big ones get a cross. Returns draw(t, k) where k dims them (aurora light, twilight). */
export function stars(parent: Element, rnd: Rnd, n: number, yMin: number, yMax: number) {
  const L = g(parent);
  const S = Array.from({ length: n }, () => {
    const big = rnd(0, 1) < 0.07;
    return { x: rnd(-60, 600), y: yMin + Math.pow(rnd(0, 1), 1.3) * (yMax - yMin), r: big ? 1.3 : rnd(0.4, 0.95), ph: rnd(0, 6.28), sp: rnd(1.1, 3.2), big,
      n: el('path', { fill: NINK, stroke: big ? NINK : 'none', 'stroke-width': SP * 0.35 }, L) };
  });
  return (t: number, k = 1) => S.forEach((s) => {
    const w = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph), r = s.r * (0.85 + 0.25 * w);
    s.n.setAttribute('d', s.big ? `${oval(s.x, s.y, r, r)} M${f(s.x - 3.6 * w)} ${f(s.y)} L${f(s.x + 3.6 * w)} ${f(s.y)} M${f(s.x)} ${f(s.y - 3.6 * w)} L${f(s.x)} ${f(s.y + 3.6 * w)}` : oval(s.x, s.y, r, r));
    s.n.setAttribute('opacity', f((0.3 + 0.7 * w) * k));
  });
}

export interface AuroraOpts {
  x0: number; x1: number;      // horizontal span
  base: number;                // lower edge height at x0
  slope?: number;              // lower edge rise per unit x (negative = rises to the right)
  h: number;                   // curtain height
  amp?: number;                // fold amplitude of the lower edge
  fold?: number;               // sideways fold (gives overlapping drapes)
  speed?: number;              // drift speed of the folds
  rays?: number;               // number of rays
  seed?: number;
  width?: number;              // ray pen width
}

/**
 * An aurora curtain: a soft blurred glow band, vertical rays rising from a bright lower edge,
 * and a violet fringe on top. The lower edge folds and drifts; rays shimmer as waves run along it.
 * draw(t, k) — k ∈ [0,1] scales the brightness (for fade-ins).
 */
export function aurora(parent: Element, defs: SVGDefsElement, id: string, rnd: Rnd, o: AuroraOpts) {
  const amp = o.amp ?? 16, fold = o.fold ?? 14, sp = o.speed ?? 1, slope = o.slope ?? 0, nR = o.rays ?? 110, pw = o.width ?? 1.6;
  const top = o.base - o.h - 80, bot = o.base + amp + 40 + Math.abs(slope) * (o.x1 - o.x0);
  const gr = el('linearGradient', { id: `${id}-g`, gradientUnits: 'userSpaceOnUse', x1: 0, y1: bot, x2: 0, y2: top }, defs);
  [[0, GREEN, 0], [0.18, GREEN, 0.75], [0.45, GREEN2, 0.45], [0.75, VIOLET, 0.16], [1, VIOLET, 0]].forEach(([off, c, op]) => el('stop', { offset: off, 'stop-color': c as string, 'stop-opacity': op }, gr));
  const ray = el('linearGradient', { id: `${id}-r`, gradientUnits: 'userSpaceOnUse', x1: 0, y1: bot, x2: 0, y2: top }, defs);
  [[0, MINT, 0.95], [0.3, GREEN, 0.8], [0.62, GREEN2, 0.35], [0.85, VIOLET, 0.12], [1, VIOLET, 0]].forEach(([off, c, op]) => el('stop', { offset: off, 'stop-color': c as string, 'stop-opacity': op }, ray));
  const blur = el('filter', { id: `${id}-b`, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
  el('feGaussianBlur', { stdDeviation: 9 }, blur);
  const soft = el('filter', { id: `${id}-s`, x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
  el('feGaussianBlur', { stdDeviation: 1.1 }, soft);

  const G = g(parent, { id });
  const band = el('path', { fill: `url(#${id}-g)`, filter: `url(#${id}-b)` }, G);
  const rayG = g(G, { filter: `url(#${id}-s)` });
  const R = Array.from({ length: nR }, (_, i) => ({ u: (i + rnd(-0.4, 0.4)) / (nR - 1), l: rnd(0.45, 1), ph: rnd(0, 6.28), w: rnd(0.6, 1.4),
    n: el('path', { fill: 'none', stroke: `url(#${id}-r)`, 'stroke-linecap': 'round', 'stroke-width': f(pw * rnd(0.6, 1.3)) }, rayG) }));
  const edge = el('path', { fill: 'none', stroke: MINT, 'stroke-width': SP * 1.1, 'stroke-linecap': 'round', opacity: 0.85 }, G);
  const edge2 = el('path', { fill: 'none', stroke: GREEN, 'stroke-width': SP * 3.2, 'stroke-linecap': 'round', opacity: 0.35, filter: `url(#${id}-s)` }, G);
  const s0 = (o.seed ?? 1) * 1.7;
  const at = (u: number, t: number): P => {
    const x = o.x0 + (o.x1 - o.x0) * u;
    const fx = x + fold * Math.sin(u * 9.5 + t * 0.55 * sp + s0) + fold * 0.5 * Math.sin(u * 23 - t * 0.9 * sp);
    const y = o.base + slope * (x - o.x0) + amp * Math.sin(u * 6.2 + t * 0.7 * sp + s0) + amp * 0.45 * Math.sin(u * 15.5 - t * 1.1 * sp + 2 * s0);
    return [fx, y];
  };
  const height = (u: number, t: number) => o.h * (0.72 + 0.28 * Math.sin(u * 7.3 - t * 0.6 * sp + s0 * 2));
  return {
    g: G,
    /** Lower-edge point at u ∈ [0,1] (for placing reflections or glows). */
    at,
    draw(t: number, k = 1) {
      const N = 48, lo: P[] = [], hi: P[] = [];
      for (let i = 0; i <= N; i++) { const u = i / N, p = at(u, t); lo.push(p); hi.push([p[0], p[1] - height(u, t)]); }
      band.setAttribute('d', smoothPath(lo, false) + ' L' + hi.slice().reverse().map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + 'Z');
      band.setAttribute('opacity', f(0.9 * k));
      edge.setAttribute('d', smoothPath(lo, false)); edge.setAttribute('opacity', f(0.85 * k));
      edge2.setAttribute('d', smoothPath(lo, false)); edge2.setAttribute('opacity', f(0.4 * k));
      R.forEach((r) => {
        const p = at(r.u, t), hh = height(r.u, t) * r.l;
        const wave = 0.5 + 0.5 * Math.sin(r.u * 40 - t * 2.4 * sp + r.ph * 0.3), flick = 0.75 + 0.25 * Math.sin(t * 5 * r.w + r.ph);
        r.n.setAttribute('d', `M${f(p[0])} ${f(p[1] + 1)} L${f(p[0] + 0.02)} ${f(p[1] - hh * (0.75 + 0.25 * wave))}`);
        r.n.setAttribute('opacity', f(clamp((0.25 + 0.7 * wave) * flick * k, 0, 1)));
      });
    },
  };
}

/** Mirror a live group about a horizontal line, clipped to the water, dimmed: aurora and lights reflected on calm water. */
export function reflect(parent: Element, defs: SVGDefsElement, id: string, src: Element, yLine: number, clipD: string, op = 0.35, blurPx = 2.5, squash = 1) {
  const cp = el('clipPath', { id: `${id}-c` }, defs); el('path', { d: clipD }, cp);
  const fl = el('filter', { id: `${id}-f`, x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
  el('feGaussianBlur', { stdDeviation: `0.6 ${blurPx}` }, fl);
  const wrap = g(parent, { 'clip-path': `url(#${id}-c)`, opacity: op });
  const inner = g(wrap, { filter: `url(#${id}-f)` });
  const u = el('use', { href: `#${src.getAttribute('id')}`, transform: `translate(0 ${yLine * (1 + squash)}) scale(1 ${-squash})` }, inner);
  return { wrap, use: u };
}

/** A jagged mountain range from a polyline (first and last points on the base); snow caps hang from each peak. */
export function peaks(parent: Element, rnd: Rnd, pts: P[], base: number, o: { fill?: string; ink?: string; snow?: string; cap?: number; hatch?: number; pen?: number } = {}) {
  const fill = o.fill ?? ROCK, ink = o.ink ?? NINK, snow = o.snow ?? SNOW, cap = o.cap ?? 0.35, pw = o.pen ?? SP;
  const G = g(parent);
  const d = 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + ` L${f(pts[pts.length - 1][0])} ${base} L${f(pts[0][0])} ${base}Z`;
  el('path', { d, fill, stroke: 'none' }, G);
  // snow caps: from each local peak, follow both flanks down `cap` of the way, with a zigzag lower edge
  const yAt = (x: number) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return base; };
  const caps: string[] = [], hatch: string[] = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i]; if (!(py < pts[i - 1][1] && py < pts[i + 1][1])) continue;
    const L = pts[i - 1], Rt = pts[i + 1], dl = (L[1] - py) * cap, dr = (Rt[1] - py) * cap;
    const lx = px + (L[0] - px) * (dl / (L[1] - py)), rx = px + (Rt[0] - px) * (dr / (Rt[1] - py));
    let s = `M${f(px)} ${f(py)} L${f(rx)} ${f(yAt(rx))}`;
    const n = 5; for (let j = 1; j < n; j++) { const x = rx + (lx - rx) * (j / n), y = py + Math.max(dl, dr) * (0.55 + (j % 2 ? 0.35 : -0.05)) * rnd(0.7, 1.1); s += ` L${f(x)} ${f(Math.max(yAt(x) + 2, y))}`; }
    s += ` L${f(lx)} ${f(yAt(lx))}Z`; caps.push(s);
    // shade hatching on the right flank below the cap
    for (let k = 0; k < (o.hatch ?? 7); k++) { const x = px + (Rt[0] - px) * rnd(0.15, 0.8), y = yAt(x) + rnd(4, 30); if (y < base - 4) hatch.push(`M${f(x)} ${f(y)} l${f(rnd(-6, -2))} ${f(rnd(6, 14))}`); }
  }
  el('path', { d: caps.join(' '), fill: snow, stroke: ink, 'stroke-width': pw * 0.5, 'stroke-linejoin': 'round' }, G);
  el('path', { d: hatch.join(' '), fill: 'none', stroke: ink, 'stroke-width': pw * 0.4, opacity: 0.55, 'stroke-linecap': 'round' }, G);
  el('path', { d: 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L'), fill: 'none', stroke: ink, 'stroke-width': pw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, G);
  return G;
}

/** A snowy spruce: stacked drooping tiers, snow on each tier's top. (x, y) = foot of the trunk. */
export function spruce(parent: Element, rnd: Rnd, x: number, y: number, h: number, o: { fill?: string; ink?: string; snow?: string } = {}) {
  const fill = o.fill ?? SPRUCE, ink = o.ink ?? NINK, snow = o.snow ?? SNOW;
  const G = g(parent), tiers = Math.max(4, Math.round(h / 14)), w = h * 0.36;
  el('path', { d: `M${f(x - 1.4)} ${f(y)} L${f(x - 1.4)} ${f(y - h * 0.12)} L${f(x + 1.4)} ${f(y - h * 0.12)} L${f(x + 1.4)} ${f(y)}Z`, fill: '#2a2230', stroke: ink, 'stroke-width': SP * 0.4 }, G);
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers, ty = y - h * 0.1 - u * h * 0.86, tw = w * (1 - u * 0.85) * rnd(0.9, 1.08), th = h * 0.26 * (1 - u * 0.4);
    const d = `M${f(x)} ${f(ty - th)} Q${f(x - tw * 0.35)} ${f(ty - th * 0.45)} ${f(x - tw)} ${f(ty + 2)} Q${f(x - tw * 0.4)} ${f(ty - 3)} ${f(x)} ${f(ty)} Q${f(x + tw * 0.4)} ${f(ty - 3)} ${f(x + tw)} ${f(ty + 2)} Q${f(x + tw * 0.35)} ${f(ty - th * 0.45)} ${f(x)} ${f(ty - th)}Z`;
    el('path', { d, fill, stroke: ink, 'stroke-width': SP * 0.5, 'stroke-linejoin': 'round' }, G);
    el('path', { d: `M${f(x - tw * 0.82)} ${f(ty - 1)} Q${f(x - tw * 0.4)} ${f(ty - th * 0.38)} ${f(x)} ${f(ty - th * 0.72)} Q${f(x + tw * 0.4)} ${f(ty - th * 0.38)} ${f(x + tw * 0.82)} ${f(ty - 1)} Q${f(x + tw * 0.3)} ${f(ty - th * 0.2)} ${f(x)} ${f(ty - th * 0.42)} Q${f(x - tw * 0.3)} ${f(ty - th * 0.2)} ${f(x - tw * 0.82)} ${f(ty - 1)}Z`, fill: snow, opacity: 0.9 }, G);
  }
  return G;
}

/** A gabled wooden house (Tromsø style): coloured boards, snowy roof, lit windows. (x, y) = bottom-left corner. */
export function house(parent: Element, x: number, y: number, w: number, h: number, colour: string, o: { roof?: number; lit?: number[]; ink?: string; win?: number; door?: boolean } = {}) {
  const ink = o.ink ?? NINK, rh = o.roof ?? w * 0.45, G = g(parent), nw = o.win ?? 2;
  el('path', { d: `M${f(x)} ${f(y)} L${f(x)} ${f(y - h)} L${f(x + w / 2)} ${f(y - h - rh)} L${f(x + w)} ${f(y - h)} L${f(x + w)} ${f(y)}Z`, fill: colour, stroke: ink, 'stroke-width': SP * 0.7, 'stroke-linejoin': 'round' }, G);
  const boards: string[] = []; for (let bx = x + 4; bx < x + w - 1; bx += 4) boards.push(`M${f(bx)} ${f(y - 1)} L${f(bx)} ${f(y - h + 2 - Math.max(0, rh * (1 - Math.abs(bx - x - w / 2) / (w / 2))) * 0.0)}`);
  el('path', { d: boards.join(' '), fill: 'none', stroke: ink, 'stroke-width': SP * 0.25, opacity: 0.35 }, G);
  // snowy roof with a soft overhang
  el('path', { d: `M${f(x - 4)} ${f(y - h + 3)} L${f(x + w / 2)} ${f(y - h - rh - 3)} L${f(x + w + 4)} ${f(y - h + 3)} Q${f(x + w + 2)} ${f(y - h + 6)} ${f(x + w - 2)} ${f(y - h + 3)} L${f(x + w / 2)} ${f(y - h - rh + 2)} L${f(x + 2)} ${f(y - h + 3)} Q${f(x - 2)} ${f(y - h + 6)} ${f(x - 4)} ${f(y - h + 3)}Z`, fill: SNOW, stroke: ink, 'stroke-width': SP * 0.6, 'stroke-linejoin': 'round' }, G);
  const lit = o.lit ?? [1, 1, 1, 1];
  const ww = Math.min(10, w / (nw * 2 + 1)), wh = ww * 1.3, rows = h > 40 ? 2 : 1;
  let k = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < nw; c++) {
    const wx = x + (w - nw * ww - (nw - 1) * ww) / 2 + c * ww * 2, wy = y - h + 7 + r * (h / rows);
    if (o.door && r === rows - 1 && c === 0) { el('path', { d: `M${f(wx)} ${f(y)} L${f(wx)} ${f(y - wh * 1.6)} L${f(wx + ww)} ${f(y - wh * 1.6)} L${f(wx + ww)} ${f(y)}`, fill: '#2a2230', stroke: ink, 'stroke-width': SP * 0.5 }, G); k++; continue; }
    const on = lit[k++ % lit.length];
    el('path', { d: `M${f(wx)} ${f(wy)} L${f(wx + ww)} ${f(wy)} L${f(wx + ww)} ${f(wy + wh)} L${f(wx)} ${f(wy + wh)}Z`, fill: on ? WARM : '#27304f', stroke: ink, 'stroke-width': SP * 0.45 }, G);
    if (on) el('path', { d: `M${f(wx + ww / 2)} ${f(wy)} l0 ${f(wh)} M${f(wx)} ${f(wy + wh / 2)} l${f(ww)} 0`, fill: 'none', stroke: '#7a4a1c', 'stroke-width': SP * 0.3 }, G);
  }
  return G;
}
