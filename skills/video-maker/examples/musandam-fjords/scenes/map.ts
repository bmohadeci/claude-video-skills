// map — a poster map of the Strait of Hormuz. Oman (mainland and the Musandam tip) in the warm ink, the UAE in pale
// hatched sand between them, Iran across the strait in muted sand. Musandam glows, three labels pop in turn
// (OMAN at the tip, UAE in the gap, OMAN on the mainland) and a little dhow sails round the tip from Khasab.
// Coastlines are simplified from real coordinates (equirectangular, lon 54.5–58.1 E, lat 22–28 N).
import { W, H, THEME as T, tone, poly, oval, clamp, smooth, DUR, f, el, type P } from '../common.ts';
import { g, fill, spring, seeded, type Kit } from '../_poster.ts';
import { dhow } from '../_khor.ts';

const X = (lon: number) => 20 + (lon - 54.6) * 147, Y = (lat: number) => 200 + (26.75 - lat) * 162;
const pts = (a: [number, number][]): P[] => a.map(([lon, lat]) => [X(lon), Y(lat)]);
const path = (a: [number, number][]) => poly(pts(a));

const GULF_COAST: [number, number][] = [[53.0, 24.1], [54.37, 24.47], [54.6, 24.75], [55.0, 25.0], [55.27, 25.25], [55.39, 25.36], [55.55, 25.55], [55.75, 25.68], [55.95, 25.79], [56.03, 25.95], [56.08, 26.05]];
const MUSANDAM_COAST: [number, number][] = [[56.08, 26.05], [56.15, 26.15], [56.21, 26.2], [56.26, 26.24], [56.28, 26.32], [56.36, 26.39], [56.42, 26.33], [56.47, 26.22], [56.5, 26.1], [56.45, 25.97], [56.38, 25.82], [56.3, 25.7], [56.27, 25.62]];
const MUSANDAM_BORDER: [number, number][] = [[56.27, 25.62], [56.22, 25.7], [56.18, 25.8], [56.12, 25.95], [56.08, 26.05]];
const EAST_COAST_UAE: [number, number][] = [[56.27, 25.62], [56.33, 25.4], [56.34, 25.12], [56.37, 24.97]];
const OMAN_COAST: [number, number][] = [[56.37, 24.97], [56.47, 24.74], [56.75, 24.35], [57.0, 24.15], [57.3, 23.95], [57.89, 23.7], [58.2, 23.66], [58.5, 23.62], [58.8, 23.5], [59.5, 22.6], [59.5, 20.0]];
const UAE_OMAN_BORDER: [number, number][] = [[56.37, 24.97], [56.2, 24.88], [56.05, 24.75], [55.95, 24.55], [55.8, 24.3], [55.75, 24.2], [55.5, 23.8], [55.2, 22.7]];
const IRAN: [number, number][] = [[53, 29.5], [53, 26.75], [54.0, 26.72], [54.88, 26.56], [55.3, 26.66], [55.7, 26.86], [56.1, 27.1], [56.3, 27.18], [56.6, 27.15], [56.9, 27.0], [57.05, 26.75], [57.15, 26.35], [57.3, 26.1], [57.5, 25.85], [57.77, 25.64], [58.2, 25.6], [59.5, 25.4], [59.5, 29.5]];
const QESHM: [number, number][] = [[55.28, 26.62], [55.6, 26.8], [55.95, 26.96], [56.27, 26.95], [56.15, 26.84], [55.8, 26.7], [55.45, 26.56]];

export function build(svg: SVGSVGElement, kit: Kit) {
  void kit;
  const rnd = seeded(31), root = g(svg), map = g(root);

  // ---------------------------------------------------------------- sea, stepped: deeper away from the coasts
  el('rect', { x: -200, y: -200, width: W + 400, height: H + 400, fill: tone(T.sea, T.deep, 0.35) }, map);
  const allLand = [IRAN, QESHM, [...GULF_COAST, ...MUSANDAM_COAST, ...EAST_COAST_UAE, ...OMAN_COAST, [53, 20]] as [number, number][]];
  const halo = (w: number, c: string) => allLand.forEach((a) => el('path', { d: path(a), fill: c, stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round' }, map));
  halo(70, tone(T.sea, T.deep, 0.15)); halo(34, T.sea); halo(14, tone(T.sea, T.paper, 0.3));
  const dashes = Array.from({ length: 40 }, () => ({ x: rnd(-40, 580), y: rnd(120, 900), l: rnd(8, 18), v: rnd(3, 6) }));
  const dashN = fill(map, tone(T.sea, T.paper, 0.45));

  // ---------------------------------------------------------------- land
  const OTHER = tone(T.warm, T.paper, 0.62), OTHER_D = tone(T.warm, T.paper, 0.5);
  fill(map, OTHER, path(IRAN)); fill(map, OTHER, path(QESHM));
  // Iran's coastal ranges: low stepped ridges, unlit
  { const m: string[] = []; for (let i = 0; i < 26; i++) { const lon = rnd(54.2, 58.4), lat = rnd(27.45, 28.4), x = X(lon), y = Y(lat), w = rnd(10, 18); m.push(poly([[x - w, y], [x, y - w * 0.8], [x + w, y]])); } fill(map, OTHER_D, m.join(' ')); }
  // Saudi Arabia (bottom left, beyond the UAE and west of Oman)
  fill(map, OTHER, path([[53, 20], [53, 22.6], [55.2, 22.7], [55.0, 20]]));
  // Oman: mainland and Musandam in one warm ink; the UAE laid over the land between them
  const OMAN = T.warm, OMAN_D = tone(T.warm, T.hot, 0.35), OMAN_L = tone(T.warm, T.sun, 0.45);
  const glow = el('path', { d: path([...MUSANDAM_COAST, ...MUSANDAM_BORDER]), fill: T.sun, stroke: T.sun, 'stroke-linejoin': 'round', 'stroke-width': 0 }, map);
  fill(map, OMAN, path([[55.2, 22.7], ...UAE_OMAN_BORDER.slice().reverse(), ...OMAN_COAST, [55.0, 20]]));
  fill(map, OMAN, path([...MUSANDAM_COAST, ...MUSANDAM_BORDER]));
  const UAE = tone(T.paper, T.sun, 0.3);
  const uaePoly = [[53, 22.6], ...GULF_COAST, ...MUSANDAM_BORDER.slice().reverse(), ...EAST_COAST_UAE, ...UAE_OMAN_BORDER.slice(1), [55.2, 22.7]] as [number, number][];
  const cp = el('clipPath', { id: 'mp-uae' }, kit.defs); el('path', { d: path(uaePoly) }, cp);
  fill(map, UAE, path(uaePoly));
  { const h: string[] = []; for (let k = -40; k < 40; k++) { const x0 = k * 16; h.push(poly([[x0, 1000], [x0 + 5, 1000], [x0 + 5 + 900, 100], [x0 + 900, 100]])); }
    fill(g(map, { 'clip-path': 'url(#mp-uae)' }), tone(T.sun, T.warm, 0.25), h.join(' '), { opacity: 0.55 }); }
  // mountains: little lit triangles on Musandam and the Hajar
  { const dark: string[] = [], lit: string[] = [];
    const tri = (lon: number, lat: number, w: number) => { const x = X(lon), y = Y(lat); dark.push(poly([[x - w, y], [x, y - w * 1.15], [x + w, y]])); lit.push(poly([[x - w, y], [x, y - w * 1.15], [x - w * 0.15, y]])); };
    [[56.24, 26.12, 7], [56.34, 26.2, 6], [56.38, 26.04, 8], [56.28, 25.94, 7], [56.32, 25.78, 6], [56.22, 25.86, 5]].forEach(([a, b, w]) => tri(a, b, w));
    [[56.25, 24.3, 9], [56.5, 24.08, 11], [56.85, 23.85, 12], [57.2, 23.62, 13], [57.6, 23.4, 12], [58.0, 23.25, 11], [56.1, 23.9, 10], [56.6, 23.6, 12], [57.05, 23.3, 10], [55.9, 23.4, 9], [56.4, 23.2, 10], [57.6, 22.9, 9]].forEach(([a, b, w]) => tri(a, b, w));
    fill(map, OMAN_D, dark.join(' ')); fill(map, OMAN_L, lit.join(' ')); }
  // the UAE–Oman borders as ink dashes
  { const d: string[] = [];
    for (const line of [MUSANDAM_BORDER, UAE_OMAN_BORDER]) { const p = pts(line); for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(len / 7));
      for (let k = 0; k < n; k += 2) { const u0 = k / n, u1 = Math.min(1, (k + 1) / n); d.push(`M${f(a[0] + (b[0] - a[0]) * u0)} ${f(a[1] + (b[1] - a[1]) * u0)} L${f(a[0] + (b[0] - a[0]) * u1)} ${f(a[1] + (b[1] - a[1]) * u1)}`); } } }
    el('path', { d: d.join(' '), fill: 'none', stroke: T.ink, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.7 }, map); }
  // Khasab: a small town dot
  fill(map, T.ink, oval(X(56.245), Y(26.185), 3.2, 3.2)); fill(map, T.paper, oval(X(56.245), Y(26.185), 1.4, 1.4));

  // ---------------------------------------------------------------- a dhow sailing round the tip from Khasab, on a dotted route
  const ROUTE = pts([[56.19, 26.23], [56.17, 26.38], [56.28, 26.53], [56.47, 26.52], [56.62, 26.37], [56.68, 26.18]]);
  const seg = ROUTE.slice(1).map((b, i) => Math.hypot(b[0] - ROUTE[i][0], b[1] - ROUTE[i][1])), total = seg.reduce((a, b) => a + b, 0);
  const at = (u: number): [P, number] => { let d = clamp(u, 0, 1) * total; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const a = ROUTE[i], b = ROUTE[i + 1], k = Math.min(1, d / seg[i]); return [[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], b[0] - a[0]]; } d -= seg[i]; } return [ROUTE[0], 1]; };
  const dots = fill(map, T.paper);
  const boat = dhow(map, { seed: 9, pax: 4 });

  // ---------------------------------------------------------------- compass star (lower right, in the Gulf of Oman)
  const comp = g(map);
  { const cx = X(57.5), cy = Y(25.0);
    fill(comp, tone(T.paper, T.sun, 0.2), oval(cx, cy, 24, 24)); fill(comp, tone(T.sea, T.deep, 0.35), oval(cx, cy, 20, 20));
    const star = (r: number, w: number, rot: number) => { const p: P[] = []; for (let i = 0; i < 8; i++) { const a = rot + (i * Math.PI) / 4, rr = i % 2 ? w : r; p.push([cx + Math.sin(a) * rr, cy - Math.cos(a) * rr]); } return poly(p); };
    fill(comp, tone(T.paper, T.sun, 0.3), star(17, 4, Math.PI / 4));
    fill(comp, T.paper, star(30, 5, 0)); fill(comp, T.hot, poly([[cx, cy - 30], [cx + 5 * Math.SQRT1_2, cy - 5 * Math.SQRT1_2], [cx, cy]])); }

  // ---------------------------------------------------------------- labels: ink pills with paper lettering, popping in turn
  const labG = g(map);
  const label = (text: string, x: number, y: number, t0: number, tip?: P) => {
    const gg = g(labG), inner = g(gg), size = 26, w = text.length * size * 0.68 + 26, h = size * 1.5;
    if (tip) fill(inner, T.ink, poly([[0, -6], [0, 6], [tip[0] - x, tip[1] - y]]));
    el('rect', { x: -w / 2 + 3, y: -h / 2 + 4, width: w, height: h, rx: h / 2, fill: T.ink, opacity: 0.25 }, inner);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: T.ink }, inner);
    const tx = el('text', { x: 0, y: 1, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': T.tagFont, 'font-weight': T.tagWeight, 'font-size': size, fill: T.paper, 'letter-spacing': 1.5 }, inner); tx.textContent = text;
    return (t: number) => { if (t < t0) { gg.setAttribute('opacity', '0'); return; } const u = t - t0, s = 1 - Math.exp(-8 * u) * Math.cos(14 * u);
      gg.setAttribute('opacity', '1'); gg.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${f(Math.max(0, s))})`); };
  };
  const labs = [
    label('OMAN', 392, 318, 0.15, [X(56.42), Y(26.12)]),
    label('UAE', X(55.35), Y(24.55), 0.4),
    label('OMAN', X(57.0), Y(23.55), 2.55),
  ];

  // ---------------------------------------------------------------- poster margin: a paper frame that stays put while the map pushes in
  const FR = 16;
  fill(root, tone(T.paper, T.sun, 0.06), `M-20 -20 L${W + 20} -20 L${W + 20} ${H + 20} L-20 ${H + 20}Z M${FR} ${FR} L${FR} ${H - FR} L${W - FR} ${H - FR} L${W - FR} ${FR}Z`, { 'fill-rule': 'evenodd' });
  el('rect', { x: FR + 6, y: FR + 6, width: W - 2 * FR - 12, height: H - 2 * FR - 12, fill: 'none', stroke: T.ink, 'stroke-width': 1.6, opacity: 0.8 }, root);

  const glowS = spring(10, 3), roll = spring(10, 2.4);
  return {
    draw(t: number, dt: number) {
      // one slow push toward the tip
      const u = smooth(0, 1, clamp(t / DUR, 0, 1)) * 0.6 + clamp(t / DUR, 0, 1) * 0.4, s = 1 + 0.12 * u, fx = X(56.3), fy = Y(25.6);
      map.setAttribute('transform', `translate(${f(fx)} ${f(fy)}) scale(${f(s)}) translate(${f(-fx)} ${f(-fy)})`);
      dashN.setAttribute('d', dashes.map((d) => { const x = ((d.x + d.v * t + 60) % 660) - 60; return `M${f(x)} ${f(d.y)} h${f(d.l)} l-2 1.4 h${f(-d.l + 2)}Z`; }).join(' '));
      const gw = glowS.step(t > 0.25 ? 1 : 0, dt) * (12 + 4 * Math.sin(t * 5));
      glow.setAttribute('stroke-width', f(Math.max(0, gw)));
      // dotted route drawn ahead of the dhow
      const k = 0.08 + 0.84 * smooth(0, 1, clamp(t / DUR, 0, 1)), D: string[] = [];
      for (let i = 0; i <= 22; i++) { const v = i / 22; if (v > k - 0.03) break; const [p] = at(v); D.push(oval(p[0], p[1], 2.2, 2.2)); }
      dots.setAttribute('d', D.join(' '));
      const [bp, dx] = at(k), r = roll.step(Math.sin(t * 2.2) * 3, dt);
      boat.draw(t, dt, bp[0], bp[1], 0.16, dx >= 0 ? 1 : -1, r);
      labs.forEach((l) => l(t));
    },
  };
}
