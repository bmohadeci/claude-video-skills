// Shared drawing helpers for the cruise-altitude scenes (landscape 960 × 540 scene units):
// sky gradients, sun glow, cloud seas, puffy clouds, snowy peaks, stars, a side-view twin-engine airliner and its contrails.
// Everything is created once in build(); draw functions only change attributes.
import { el, f } from '../../../lib/ink.ts';
import { W, H, SP, THEME, oval } from '../common.ts';

export type P = [number, number];
export type Rnd = (a?: number, b?: number) => number;
export const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);

export const INK = THEME.ink, CREAM = THEME.paper, TAIL = THEME.accent, SUN = THEME.accent2;
export const HULL = '#F7F5F0', HULL_SH = '#D5DBE4', GLASS = '#2B3446', METAL = '#C9D0DA';

/** Vertical gradient rect covering the frame plus camera margin. */
export function sky(parent: Element, defs: SVGDefsElement, id: string, stops: [number, string][], y0 = -60, y1 = H + 60) {
  const gr = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, gr));
  return el('rect', { x: -60, y: y0, width: W + 120, height: y1 - y0, fill: `url(#${id})` }, parent);
}

/** Radial glow gradient (colour → transparent). */
export function glow(defs: SVGDefsElement, id: string, colour: string, op = 0.8) {
  const gr = el('radialGradient', { id }, defs);
  el('stop', { offset: 0, 'stop-color': colour, 'stop-opacity': op }, gr);
  el('stop', { offset: 1, 'stop-color': colour, 'stop-opacity': 0 }, gr);
  return `url(#${id})`;
}

/** A low sun with a wide glow and a pale disc. */
export function sun(parent: Element, defs: SVGDefsElement, id: string, x: number, y: number, r: number, colour = SUN) {
  el('circle', { cx: x, cy: y, r: r * 7, fill: glow(defs, id + '-w', colour, 0.45) }, parent);
  el('circle', { cx: x, cy: y, r: r * 2.4, fill: glow(defs, id + '-n', '#fff6d8', 0.7) }, parent);
  el('circle', { cx: x, cy: y, r, fill: '#FFF3CF' }, parent);
}

/** Twinkling stars between yMin and yMax; returns draw(t, k) where k fades them. */
export function stars(parent: Element, rnd: Rnd, n: number, yMin: number, yMax: number, colour = '#F4EEE2') {
  const L = g(parent);
  const S = Array.from({ length: n }, () => ({ x: rnd(-50, W + 50), y: yMin + Math.pow(rnd(0, 1), 1.4) * (yMax - yMin), r: rnd(0.5, 1.2), ph: rnd(0, 6.28), sp: rnd(1, 3), n: el('path', { fill: colour }, L) }));
  return (t: number, k = 1) => S.forEach((s) => { const w = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph); s.n.setAttribute('d', oval(s.x, s.y, s.r * (0.8 + 0.3 * w), s.r * (0.8 + 0.3 * w))); s.n.setAttribute('opacity', f((0.25 + 0.75 * w) * k)); });
}

/** Scalloped top edge of a cloud bank from x0 to x1 at height y, filled down to yBottom. */
export function cloudBankPath(rnd: Rnd, x0: number, x1: number, y: number, yBottom: number, bump: [number, number], lift: [number, number]) {
  let x = x0, d = `M${f(x0)} ${f(yBottom)} L${f(x0)} ${f(y)}`;
  while (x < x1) { const big = rnd(0, 1) < 0.18, w = rnd(bump[0], bump[1]) * (big ? 1.5 : 1), hgt = rnd(lift[0], lift[1]) * (big ? 1.9 : 1), yy = y + rnd(-4, 4); d += ` C${f(x + w * 0.05)} ${f(yy - hgt)} ${f(x + w * 0.95)} ${f(yy - hgt)} ${f(x + w)} ${f(yy)}`; x += w; }
  return d + ` L${f(x)} ${f(yBottom)}Z`;
}

/** A sea of cloud: several drifting rows, far rows paler and flatter. Returns draw(t). */
export function cloudSea(parent: Element, rnd: Rnd, rows: { y: number; fill: string; shade?: string; speed: number; bump: [number, number]; lift: [number, number]; pen?: number }[], yBottom = H + 60) {
  const R = rows.map((r) => {
    const gr = g(parent), x0 = -160, x1 = W + 200;
    el('path', { d: cloudBankPath(rnd, x0, x1, r.y, yBottom, r.bump, r.lift), fill: r.fill, stroke: INK, 'stroke-width': SP * (r.pen ?? 0.6), 'stroke-linejoin': 'round' }, gr);
    if (r.shade) { // soft underside shading: a second, lower bank in the shade colour
      el('path', { d: cloudBankPath(rnd, x0, x1, r.y + (r.lift[1] + 10), yBottom, [r.bump[0] * 1.3, r.bump[1] * 1.3], [r.lift[0] * 0.5, r.lift[1] * 0.5]), fill: r.shade, opacity: 0.7 }, gr);
      // a few curl strokes on the tops, the line-art texture
      const curls: string[] = []; for (let i = 0; i < 18; i++) { const x = rnd(x0, x1), y = r.y + rnd(4, r.lift[1] + 6), w = rnd(10, 26); curls.push(`M${f(x)} ${f(y)} q${f(w / 2)} ${f(-w * 0.35)} ${f(w)} 0`); }
      el('path', { d: curls.join(' '), fill: 'none', stroke: INK, 'stroke-width': SP * 0.4, opacity: 0.45, 'stroke-linecap': 'round' }, gr);
    }
    return { gr, speed: r.speed };
  });
  return (t: number) => R.forEach((r) => r.gr.setAttribute('transform', `translate(${f(-t * r.speed)} 0)`));
}

/** One puffy cloud, w wide, sitting on y. */
export function puff(parent: Element, x: number, y: number, w: number, fill = CREAM, op = 1) {
  const h = w * 0.32;
  const d = `M${f(x)} ${f(y)} C${f(x - w * 0.05)} ${f(y - h * 0.7)} ${f(x + w * 0.18)} ${f(y - h)} ${f(x + w * 0.3)} ${f(y - h * 0.8)} C${f(x + w * 0.36)} ${f(y - h * 1.6)} ${f(x + w * 0.66)} ${f(y - h * 1.6)} ${f(x + w * 0.7)} ${f(y - h * 0.9)} C${f(x + w * 0.82)} ${f(y - h * 1.15)} ${f(x + w * 1.02)} ${f(y - h * 0.7)} ${f(x + w)} ${f(y)} Z`;
  return el('path', { d, fill, opacity: op, stroke: INK, 'stroke-width': SP * 0.6, 'stroke-linejoin': 'round' }, parent);
}

/** Long thin wisps of high cloud drifting across the sky; returns draw(t). */
export function wisps(parent: Element, rnd: Rnd, n: number, y0: number, y1: number, colour = '#FFF4E6', op = 0.5) {
  const L = g(parent);
  const S = Array.from({ length: n }, () => { const x = rnd(-100, W), y = rnd(y0, y1), l = rnd(80, 220), th = rnd(1.2, 3.2);
    const node = el('path', { d: `M${f(x)} ${f(y)} C${f(x + l * 0.3)} ${f(y - th)} ${f(x + l * 0.7)} ${f(y - th)} ${f(x + l)} ${f(y + 0.5)} C${f(x + l * 0.7)} ${f(y + th * 0.6)} ${f(x + l * 0.3)} ${f(y + th * 0.6)} ${f(x)} ${f(y)}Z`, fill: colour, opacity: op * rnd(0.5, 1) }, L);
    return { node, sp: rnd(2, 6) }; });
  return (t: number) => S.forEach((s) => s.node.setAttribute('transform', `translate(${f(-t * s.sp)} 0)`));
}

/** Snowy peaks poking through a cloud sea: pts along the ridge, base y. */
export function peaks(parent: Element, pts: P[], base: number, fill = '#8C9BB5', snow = '#F2F4F8') {
  const d = `M${pts[0][0]} ${base} ` + pts.map(([x, y]) => `L${x} ${y}`).join(' ') + ` L${pts[pts.length - 1][0]} ${base}Z`;
  el('path', { d, fill, stroke: INK, 'stroke-width': SP * 0.7, 'stroke-linejoin': 'round' }, parent);
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [xa, ya] = pts[i - 1], [xb, yb] = pts[i + 1];
    if (y > ya || y > yb) continue; // only summits get caps
    const k = 0.34, l: P = [x + (xa - x) * k, y + (ya - y) * k], r: P = [x + (xb - x) * k, y + (yb - y) * k];
    el('path', { d: `M${f(l[0])} ${f(l[1])} L${x} ${y} L${f(r[0])} ${f(r[1])} L${f((x + r[0]) / 2)} ${f(r[1] - 4)} L${f(x - 2)} ${f(l[1] + 3)} L${f((x + l[0]) / 2 - 3)} ${f(l[1] - 2)}Z`, fill: snow, stroke: INK, 'stroke-width': SP * 0.5, 'stroke-linejoin': 'round' }, parent);
  }
}

/**
 * Side-view twin-engine airliner facing +x, about 230 units long, origin at mid-fuselage.
 * Returns the group (place it with a transform), the exhaust point (plane coordinates) and draw(t) for the beacon and contrail shimmer.
 */
export function jet(parent: Element, defs: SVGDefsElement, id: string, o: { contrail?: number; filter?: string; light?: boolean } = {}) {
  const root = g(parent);
  const trail = o.contrail ?? 0;
  const trails: SVGPathElement[] = [];
  if (trail > 0) {
    const gr = el('linearGradient', { id: id + '-ct', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#ffffff', 'stop-opacity': 0 }, gr);
    el('stop', { offset: 0.75, 'stop-color': '#ffffff', 'stop-opacity': 0.55 }, gr);
    el('stop', { offset: 1, 'stop-color': '#ffffff', 'stop-opacity': 0.85 }, gr);
    for (let i = 0; i < 2; i++) trails.push(el('path', { fill: `url(#${id}-ct)` }, root));
  }
  const body = g(root, o.filter ? { filter: o.filter } : {});
  const st = { stroke: INK, 'stroke-width': SP * 0.9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  // far engine and far wing tip peek out above the near wing
  el('path', { d: 'M-6 6 L-40 13 L-48 13 L-26 4Z', fill: HULL_SH, ...st, 'stroke-width': SP * 0.6 }, body);
  // tailplane (far side)
  el('path', { d: 'M-90 -7 L-118 -16 L-124 -13 L-100 -3Z', fill: HULL_SH, ...st, 'stroke-width': SP * 0.6 }, body);
  // fuselage
  el('path', { d: 'M-66 -12 L74 -12 C92 -12 104 -6 110 2 C104 8 94 12 78 12 L-58 12 C-76 11 -96 2 -112 -8 L-114 -12 Z', fill: o.light ? HULL : HULL, ...st }, body);
  el('path', { d: 'M-58 12 L78 12 C92 12 102 8 107 5 L-88 5 C-76 9 -66 11 -58 12Z', fill: HULL_SH, opacity: 0.85 }, body);
  el('path', { d: 'M-96 1 L104 1', fill: 'none', stroke: TAIL, 'stroke-width': 2.2 }, body);
  // fin with livery
  el('path', { d: 'M-68 -12 L-98 -58 L-116 -58 L-112 -12Z', fill: TAIL, ...st }, body);
  el('path', { d: 'M-80 -30 L-110 -30', fill: 'none', stroke: CREAM, 'stroke-width': 2.4, opacity: 0.85 }, body);
  // near tailplane
  el('path', { d: 'M-92 -3 L-124 -9 L-128 -5 L-100 2Z', fill: HULL, ...st, 'stroke-width': SP * 0.7 }, body);
  // windows, doors, cockpit
  const win: string[] = []; for (let x = -52; x <= 66; x += 6.5) win.push(oval(x, -4, 1.4, 1.8));
  el('path', { d: win.join(' '), fill: GLASS }, body);
  el('path', { d: 'M90 -7 L99 -7 L104 -2 L92 -2Z M83 -7 L88 -7 L89 -2 L83 -2Z', fill: GLASS }, body);
  el('path', { d: 'M74 -9 L74 7 M80 -9 L80 7 M-48 -9 L-48 7 M-42 -9 L-42 7', fill: 'none', stroke: INK, 'stroke-width': SP * 0.35, opacity: 0.6 }, body);
  // near wing, swept back, seen almost edge-on from slightly below
  el('path', { d: 'M24 6 L-30 22 L-48 23 L-14 7Z', fill: METAL, ...st }, body);
  // engine on its pylon
  el('path', { d: 'M10 15 L18 6 L30 6 L26 15Z', fill: HULL_SH, ...st, 'stroke-width': SP * 0.6 }, body);
  el('path', { d: 'M4 15 L38 15 C45 15 48 19 48 23 C48 27 45 31 38 31 L8 31 C2 31 -2 27 -4 23 C-2 19 0 15 4 15Z', fill: '#E8EBF0', ...st }, body);
  el('path', { d: oval(47, 23, 2.6, 8), fill: GLASS }, body);
  el('path', { d: 'M-4 23 L-10 23', fill: 'none', stroke: INK, 'stroke-width': SP * 1.2 }, body);
  // beacon lights
  const beacon = el('path', { d: `${oval(-12, -13, 2, 1.6)} ${oval(-4, 13, 2, 1.6)}`, fill: '#FF4D3A' }, root);
  const ex: P[] = [[-14, 23], [-30, 9]];
  return {
    g: root, exhaust: ex[0],
    draw(t: number) {
      beacon.setAttribute('opacity', (t * 1.1) % 1 < 0.12 ? '1' : '0.15');
      trails.forEach((n, i) => {
        const [x0, y0] = ex[i], L = trail, w0 = 0.8, w1 = 4.5 + i * 0.5, sh = Math.sin(t * 2 + i) * 0.6, gap = 26;
        n.setAttribute('d', `M${f(x0 - gap)} ${f(y0 - w0)} C${f(x0 - gap - L * 0.4)} ${f(y0 - w1 * 0.6 + sh)} ${f(x0 - L * 0.7)} ${f(y0 - w1 - sh)} ${f(x0 - L)} ${f(y0 - w1)} L${f(x0 - L)} ${f(y0 + w1)} C${f(x0 - L * 0.7)} ${f(y0 + w1 + sh)} ${f(x0 - gap - L * 0.4)} ${f(y0 + w1 * 0.6)} ${f(x0 - gap)} ${f(y0 + w0)}Z`);
        n.setAttribute('opacity', i ? '0.55' : '0.9');
      });
    },
  };
}
