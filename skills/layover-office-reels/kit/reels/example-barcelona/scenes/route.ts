// s14 route — "A non-stop return from Dubai,"
// A wide sea-and-land map (true coastlines, equal-area) from Iberia to the Gulf. The dotted arc grows from Dubai and the
// plane rides its tip to Barcelona without a stop.
import { W, H, camera, DUR, smooth, clamp } from '../common.ts';
import * as K from './_bcn.ts';
import * as M from './_b_map.ts';
import { LAND, BCN, DXB, RIVERS, PEAKS } from './_b_coast.ts';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, fill, line, shape, C, mix } = K, defs = ink.defs, r = K.seeded(21);
  const sea = K.linGrad(defs, [[0, '#7E9FDB'], [0.45, '#86ACDD'], [1, '#9DB6DE']]);
  el('rect', { x: -60, y: -60, width: 660, height: 1080, fill: sea }, svg);
  const G = g(svg, { filter: ink.filter });
  // depth rings along the coasts
  ([[30, '#93B7E2', 0.55], [19, '#A6C6E8', 0.6], [9, '#C3DBEF', 0.75]] as const).forEach(([w, c, o]) => line(G, LAND, w, c, { opacity: o }));
  line(G, LAND, 14, '#7FA3D4', { opacity: 0.55, 'stroke-width': 14.8 }); line(G, LAND, 13.4, '#B4D0EB');
  // small waves
  const waves = g(G); for (const [x, y] of [[176, 288], [214, 306], [120, 268], [238, 318], [196, 330], [440, 520], [476, 560], [506, 500], [30, 130], [14, 200], [40, 640], [20, 720], [60, 800], [470, 640], [505, 700], [430, 790], [490, 830], [30, 900], [300, 930], [420, 920], [264, 206]]) line(waves, `M${x - 9} ${y}q4.5 -4.5 9 0q4.5 4.5 9 0M${x + 3} ${y + 7}q3.5 -3.5 7 0q3.5 3.5 7 0`, 1, '#EAF3FB', { opacity: 0.75 });
  // ---- land ----
  fill(G, LAND, '#4F5F92', { opacity: 0.28, transform: 'translate(3 4.5)' });
  const id = 'landclip', cp = el('clipPath', { id }, defs); el('path', { d: LAND }, cp);
  const L = g(G, { 'clip-path': `url(#${id})` });
  el('rect', { x: -100, y: -100, width: 760, height: 1180, fill: '#F1D7AE' }, L);
  K.glow(L, defs, 230, 60, 420, '#A9BC97', 1, 170); K.glow(L, defs, 150, 170, 210, '#A9BC97', 0.95, 90); K.glow(L, defs, 400, 170, 260, '#B9C49A', 0.8, 90); K.glow(L, defs, 40, 250, 90, '#BFC698', 0.8, 50);
  K.glow(L, defs, 170, 670, 380, '#B2BF94', 0.85, 230); K.glow(L, defs, 230, 850, 240, '#C6C596', 0.6, 170); K.glow(L, defs, 380, 440, 130, '#F7E3BE', 0.8, 90); K.glow(L, defs, 110, 420, 200, '#F8E4BF', 0.8, 70);
  line(L, LAND, 7, '#D9B98C', { opacity: 0.5 }); line(L, LAND, 3.2, '#FFF1D2', { transform: 'translate(1.6 2)' });
  // rivers
  for (const k in RIVERS) { line(L, K.spline(RIVERS[k], false), k === 'NILE' ? 6 : 0.01, '#A9BC97', { opacity: 0.8 }); line(L, K.spline(RIVERS[k], false), k === 'NILE' ? 1.9 : 1.4, '#7FA6D9'); }
  // dunes
  let du = ''; for (const [x, y, s] of [[60, 392, 1], [104, 412, 1.2], [156, 396, 1], [196, 424, 1.1], [70, 434, 1], [134, 446, 1.2], [214, 384, .9], [360, 384, .9], [396, 432, 1.1], [420, 452, 1], [378, 408, .8], [26, 416, .8]]) du += `M${f(x - 13 * s)} ${f(y + 3 * s)}Q${f(x - 6 * s)} ${f(y - 5 * s)} ${f(x)} ${f(y - 3 * s)}Q${f(x + 8 * s)} ${f(y - 1 * s)} ${f(x + 14 * s)} ${f(y + 3 * s)}M${f(x)} ${f(y - 3 * s)}Q${f(x + 1 * s)} ${f(y + 1 * s)} ${f(x - 4 * s)} ${f(y + 4 * s)}`;
  line(L, du, 1, '#C79F6E');
  line(G, LAND, 1.4, K.OUT);
  // mountains, trees
  const c1 = K.ctx(defs, 1, 0.9), things: { y: number; d: () => void }[] = [];
  const peak = (x: number, y: number, s: number, snow: boolean) => things.push({ y, d: () => {
    fill(G, K.ell(x + 2, y + 0.5, s * 1.05, s * 0.18), '#5B4A5E', { opacity: 0.2 });
    shape(G, c1, `M${f(x - s)} ${f(y)}L${f(x - s * 0.3)} ${f(y - s * 1.02)}L${f(x + s * 0.02)} ${f(y - s * 1.3)}L${f(x + s * 0.34)} ${f(y - s * 0.8)}L${f(x + s)} ${f(y)}Z`, snow ? '#B9B4C0' : '#D8B48C', null);
    fill(G, `M${f(x + s * 0.02)} ${f(y - s * 1.3)}L${f(x + s * 0.34)} ${f(y - s * 0.8)}L${f(x + s)} ${f(y)}H${f(x + s * 0.16)}L${f(x + s * 0.24)} ${f(y - s * 0.5)}Z`, snow ? '#9793AB' : '#BC9272');
    if (snow) fill(G, `M${f(x + s * 0.02)} ${f(y - s * 1.24)}L${f(x - s * 0.36)} ${f(y - s * 0.86)}L${f(x - s * 0.14)} ${f(y - s * 0.9)}L${f(x)} ${f(y - s * 0.7)}L${f(x + s * 0.14)} ${f(y - s * 0.88)}L${f(x + s * 0.32)} ${f(y - s * 0.8)}Z`, '#FFFDF6');
  } });
  const high: Record<string, [number, boolean]> = { ALPS: [8.5, true], PYR: [6, true], ATLAS: [8, false], ZAGROS: [8, false], CAUC: [8, true], TAUR: [6.5, false], CARP: [6.5, true], SCAN: [9, true], HEJAZ: [7, false], ETH: [9, false], SPAIN: [5.5, false], APEN: [4.5, false], BALK: [5, false] };
  for (const k in PEAKS) for (const [x, y] of PEAKS[k]) peak(x, y + 3, high[k][0] * r(0.88, 1.12), high[k][1]);
  const fir = (x: number, y: number, s: number) => things.push({ y, d: () => { fill(G, K.ell(x + 1.5, y, s * 0.6, s * 0.16), '#5B4A5E', { opacity: 0.2 }); shape(G, c1, `M${f(x)} ${f(y - s * 1.7)}L${f(x + s * 0.55)} ${f(y - s * 0.2)}H${f(x - s * 0.55)}Z`, C.leafD, '#577060', [s * 0.18, 0], 0.7); line(G, `M${f(x)} ${f(y - s * 0.2)}V${f(y)}`, 1.1, C.trunk); } });
  for (const [x, y] of [[196, 166], [206, 172], [182, 158], [232, 150], [242, 156], [262, 128], [272, 136], [284, 124], [306, 146], [316, 152], [340, 128], [350, 134], [212, 126], [380, 160], [390, 166], [420, 130], [430, 138], [250, 100], [320, 100], [118, 184], [104, 192], [460, 180], [470, 188], [365, 96]]) fir(x, y, r(5.4, 7.2));
  const palm = (x: number, y: number, s: number) => things.push({ y, d: () => { fill(G, K.ell(x + 2, y, s * 0.55, s * 0.14), '#5B4A5E', { opacity: 0.2 }); line(G, `M${f(x)} ${f(y)}Q${f(x + s * 0.12)} ${f(y - s * 0.5)} ${f(x)} ${f(y - s)}`, 1.5, C.trunk); let d = ''; for (const a of [-165, -130, -90, -50, -15]) { const q = (a * Math.PI) / 180, X = Math.cos(q) * s * 0.62, Y = Math.sin(q) * s * 0.4; d += `M${f(x)} ${f(y - s)}Q${f(x + X * 0.6)} ${f(y - s + Y * 1.3)} ${f(x + X)} ${f(y - s + Y * 0.3 + s * 0.14)}`; } line(G, d, 1.7, C.leafD); } });
  for (const [x, y] of [[172, 420], [180, 424], [88, 460], [340, 398], [348, 403], [252, 388], [404, 404]]) palm(x, y, r(10, 12));
  things.sort((a, b) => a.y - b.y).forEach((q) => q.d());
  // boats on the sea
  const boat = (x: number, y: number) => { const B = g(G); line(B, 'M-9 3.5h-9M-10 6h-5', 0.9, '#F4F9FD'); shape(B, c1, 'M-8 0H8L5.5 4H-5.5Z', '#FFF6E6', '#D9B98C', [0, 1.4]); shape(B, c1, 'M-0.6 -1V-13Q7 -7 7 -1Z', '#FFFDF6', '#D7DAE8', [1.6, 0], 0.8); shape(B, c1, 'M-1.8 -1V-10.5Q-6.4 -5 -6.6 -1Z', '#F3E3D6', null, [0, 0], 0.7); return (t: number) => B.setAttribute('transform', `translate(${f(x + t * 3)} ${f(y + Math.sin(t * 3 + x) * 0.7)})`); };
  const boats = [boat(196, 312), boat(478, 512)];
  // ---- the two cities, the arc, the plane ----
  const mark = (x: number, y: number, R: number) => { const q = g(svg, { transform: `translate(${x} ${y})` }); const ring = el('circle', { r: R, fill: 'none', stroke: '#FF6A13', 'stroke-width': 2 }, q); el('circle', { cx: 1.2, cy: 1.8, r: R, fill: '#3A3550', opacity: 0.25 }, q); el('circle', { r: R, fill: '#FFF8EA', stroke: K.OUT, 'stroke-width': 1.5 }, q); el('circle', { r: R * 0.5, fill: '#FF6A13', stroke: K.OUT, 'stroke-width': 0.9 }, q); return ring; };
  const sky = g(svg);
  const cx = 316, cy = 205, d = `M${DXB[0]} ${DXB[1]}Q${cx} ${cy} ${BCN[0]} ${BCN[1]}`;
  const shade = M.dotted(svg, defs, `M${DXB[0]} ${DXB[1]}Q${cx - 6} ${cy + 50} ${BCN[0]} ${BCN[1]}`, { col: '#4A4568', w: 0.01, gap: 10 });
  const arc = M.dotted(svg, defs, d, { col: '#FFFDF4', w: 5.2, gap: 11.5, casing: '#3A3630' });
  const rD = mark(DXB[0], DXB[1], 9), rB = mark(BCN[0], BCN[1], 9);
  const burst = K.fireworks(sky, defs, [{ t0: 1.56, x: BCN[0], y: BCN[1] - 4, r: 46, col: K.FW.rose, col2: K.FW.white, kind: 'peony', smoke: false }], { pw: 1 });
  const lD = M.label(svg, 'DUBAI', 462, 431, 25), lB = M.label(svg, 'BARCELONA', 103, 182, 25);
  // plane from above, nose to +x, 60 units long
  const sh = g(svg, { opacity: 0.24 }), A = g(svg), c = K.ctx(defs, 1, 1.4);
  const wing = (s: number) => `M6 ${s * 2.5}L-9 ${s * 27}Q-11 ${s * 29} -14 ${s * 28.4}L-13.5 ${s * 25}L-7.5 ${s * 3}Z`, tail = (s: number) => `M-20 ${s * 1.6}L-27.5 ${s * 10.6}H-31L-27.5 ${s * 1.2}Z`, body = 'M30 0C29 -2.6 24 -3.9 18 -3.9H-14C-22 -3.7 -28 -1.8 -31 -0.6V0.6C-28 1.8 -22 3.7 -14 3.9H18C24 3.9 29 2.6 30 0Z';
  fill(sh, wing(1) + wing(-1) + tail(1) + tail(-1) + body, '#3A3550');
  for (const s of [-1, 1]) { shape(A, c, `M4.5 ${s * 11 - 2.3}H-2.5V${s * 11 + 2.3}H4.5Q6.6 ${s * 11} 4.5 ${s * 11 - 2.3}Z`, '#8C93B0', '#6C7196', [0, 1.2], 0.9); shape(A, c, wing(s), '#EEF0F6', '#C2C8DC', [s < 0 ? 2.6 : -2.6, 0]); line(A, `M-6.6 ${s * 5}L-12 ${s * 24.5}M-1 ${s * 9}L-8.4 ${s * 9.6}M-4.6 ${s * 17}L-10.2 ${s * 17.4}`, 0.7, '#9CA3BE'); shape(A, c, tail(s), '#54709B', '#3F5880', [-1.4, 0], 1); }
  shape(A, c, body, '#FFFFFF', '#CFD4E4', [0, 1.9]);
  line(A, 'M-31 0H-17', 2, '#54709B'); fill(A, 'M25.6 -2.2Q27.6 -1.4 27.9 0Q27.6 1.4 25.6 2.2Q24.6 0 25.6 -2.2Z', '#4B5B86');
  line(A, 'M20 -2.6H-12M20 2.6H-12', 0.7, '#A9B0C8', { 'stroke-dasharray': '1.1 1.7' });
  // soft clouds drifting at the edges
  const cl = g(svg), c2 = K.cloud(cl, 470, 96, 170, 0.95), c3 = K.cloud(cl, 372, 58, 110, 0.85), c4 = K.cloud(cl, 60, 590, 150, 0.9); void c2; void c3; void c4;

  const cam = camera(svg, [62, 52, 478, 478 * H / W], [0, 0, W, H], DUR);
  return {
    draw(t: number) {
      cam(t);
      const u = 0.06 + 0.865 * (0.35 * clamp(t / 1.62, 0, 1) + 0.65 * smooth(0, 1.62, t)), p = arc.at(u), q = arc.at(Math.max(0, u - 0.02)), a = (Math.atan2(p.y - q.y, p.x - q.x) * 180) / Math.PI, lift = Math.sin(u * Math.PI);
      arc.draw(Math.min(u, 1), 0);
      const s = 0.92 + 0.22 * lift - 0.12 * smooth(0.84, 0.92, u);
      A.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)}) rotate(${f(a)}) scale(${f(s * 1.12)})`);
      const ps = shade.at(u); sh.setAttribute('transform', `translate(${f(ps.x + 3)} ${f(ps.y + 5)}) rotate(${f(a)}) scale(${f(s * 0.86)})`);
      const pulse = (n: Element, k: number, on: number) => { n.setAttribute('r', f(9 + 16 * k)); n.setAttribute('opacity', f((1 - k) * on)); };
      pulse(rD, (t / 0.9) % 1, t < 1.7 ? 1 : 0); pulse(rB, clamp((t - 1.6) / 0.6, 0, 1), t > 1.6 ? 1 : 0);
      lD.draw(1); lB.draw(clamp((t - 1.3) / 0.28, 0, 1)); burst(t);
      boats.forEach((b) => b(t)); cl.setAttribute('transform', `translate(${f(-t * 9)} 0)`); waves.setAttribute('transform', `translate(${f(Math.sin(t * 2) * 2.4)} 0)`);
      void mix;
    },
  };
}
