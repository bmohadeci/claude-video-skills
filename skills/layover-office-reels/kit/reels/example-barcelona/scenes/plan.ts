// s05 plan — "Go to Avinguda Maria Cristina,"
// Straight down, the avenue pointing up the frame: Plaça d'Espanya, the two towers, the avenue between the exhibition halls,
// fountain, columns, terraces, palace. Streets leave the plaza at their true bearings (the avenue runs 153 degrees). Lengths
// along the avenue are squeezed to about half so the buildings read. Yellow path grows up it, the scarf pin lands on it.
import { W, H, camera, DUR, smooth, clamp } from '../common.ts';
import * as K from './_bcn.ts';
import * as M from './_b_map.ts';

const O: K.P = [270, 622], RING = 66;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, line, shape, fill, C } = K, defs = ink.defs, r = K.seeded(5), G = g(svg, { filter: ink.filter }), c = K.ctx(defs, 1, 1.2), thin = K.ctx(defs, 1, 0.8);
  const ROAD = '#CDB2AE', KERB = '#A98A84', PAVE = '#F6DFC2', LAWN = '#B3C29C';
  el('rect', { x: -60, y: -60, width: 660, height: 1080, fill: PAVE }, G);
  // ---- the hill ----
  shape(G, c, 'M-60 -60H600V400Q540 418 470 414L430 420H110L70 414Q0 416 -60 398Z', LAWN, null);
  K.glow(G, defs, 270, 200, 260, '#D6D9AE', 0.8, 200);
  for (const d of ['M-20 330C40 300 60 220 40 150S70 30 130 -20', 'M560 330C500 300 480 220 500 150S470 30 410 -20', 'M40 150C90 170 120 194 210 188', 'M500 150C450 170 420 194 330 188', 'M-20 60Q30 90 48 130', 'M560 60Q510 90 492 130']) { line(G, d, 11, '#C9AE8C'); line(G, d, 9.2, '#F3DFBF'); }
  // ---- streets ----
  const roads: [number, number, number][] = [[-107, 17, 0], [-62, 15, 0], [73, 17, 0], [118, 10, 0], [170, 14, 0]];
  const seg = (deg: number) => { const d = M.dirOf(deg); return `M${O[0]} ${O[1]}L${f(O[0] + d[0] * 700)} ${f(O[1] + d[1] * 700)}`; };
  for (const [a, w] of roads) line(G, seg(a), w * 2 + 2.4, KERB); fill(G, K.ell(O[0], O[1], RING + 1.4, RING + 1.4), KERB);
  for (const [a, w] of roads) line(G, seg(a), w * 2, ROAD); fill(G, K.ell(O[0], O[1], RING, RING), ROAD);
  for (const [a, w] of roads) { const d = M.dirOf(a), n: K.P = [-d[1], d[0]]; if (w > 12) for (const s of [-1, 1]) line(G, `M${f(O[0] + d[0] * 82 + n[0] * w * 0.42 * s)} ${f(O[1] + d[1] * 82 + n[1] * w * 0.42 * s)}l${f(d[0] * 600)} ${f(d[1] * 600)}`, 1, '#FFF3E0', { 'stroke-dasharray': '6 6', opacity: 0.85 });
    let z = ''; for (let k = -w + 3; k <= w - 2; k += 4.2) z += `M${f(O[0] + d[0] * 71 + n[0] * k)} ${f(O[1] + d[1] * 71 + n[1] * k)}l${f(d[0] * 8)} ${f(d[1] * 8)}`; line(G, z, 2, '#FFF6E8', { 'stroke-linecap': 'butt' }); }
  // ---- city blocks ----
  const roofs = ['#DDA07E', '#E8C6A0', '#D9917A', '#EBD3B4', '#D8AC92'], city = g(G);
  let n = 0; const put = (hs: M.Half[], deg: number, off: K.P) => M.gridBlocks(O, deg, [84, 84], [15, 15], off, hs, 15, 9, 0.24).forEach((p) => M.cityBlock(city, defs, p, { roof: roofs[(n * 3 + 1) % 5], h: 6, lw: 1.1, seed: ++n, rich: true, yard: n % 3 ? '#F3DFC4' : '#BFCBA2' }));
  put([...M.wedge(O, -107, -62, 24, 22, 84), { p: [112, 0], n: [-1, 0] }], -17, [-198, -118]);
  put(M.wedge(O, -190, -107, 21, 24, 84), -17, [-198, 26]);
  put(M.wedge(O, 118, 170, 17, 21, 84), -17, [34, 60]);
  put(M.wedge(O, 73, 118, 24, 17, 84), -17, [70, 26]);
  // ---- exhibition halls and the avenue ----
  const hall = (x: number, y: number, w: number, h: number, k: number) => {
    M.boxShadow(G, x, y, w, h, 8, 7); shape(G, c, K.rr(x, y, w, h, 1.5), '#F2DDBC', C.stoneD, [3, 3]);
    el('path', { d: K.rr(x + 5, y + 5, w - 10, h - 10, 1), fill: k ? '#D8DCE8' : '#E9C7A2', stroke: K.OUT, 'stroke-width': 0.8 }, G);
    let d = '', e = ''; for (let q = y + 16; q < y + h - 8; q += 11) d += `M${x + 5} ${q}h${w - 10}`; line(G, d, 0.6, k ? '#9FA5BE' : '#BD946F');
    for (let q = y + 10; q < y + h - 10; q += 22) for (const X of [x + w * 0.28, x + w * 0.62]) e += K.rr(X - 7, q, 15, 7, 1); el('path', { d: e, fill: k ? '#FFE9BC' : '#AEB6D2', stroke: K.OUT, 'stroke-width': 0.6 }, G);
  };
  hall(116, 424, 94, 62, 0); hall(146, 494, 64, 38, 1); hall(330, 424, 94, 62, 1); hall(330, 494, 94, 40, 0);
  hall(446, 430, 74, 92, 0);
  el('rect', { x: 238, y: 410, width: 64, height: 168, fill: '#FBEBD2', stroke: KERB, 'stroke-width': 1.2 }, G);
  let slab = ''; for (let y = 420; y < 570; y += 10) slab += `M238 ${y}H302`; line(G, slab + 'M254 410V578M286 410V578', 0.55, '#DDBFA2');
  // ---- fountain, columns, terraces ----
  fill(G, K.ell(273, 389, 40, 34), '#5B4A5E', { opacity: 0.16 }); shape(G, c, K.ell(270, 386, 40, 33), C.stoneL, C.stoneD, [2, 2]);
  shape(G, thin, K.ell(270, 386, 34, 27.5), '#8DB3E0', '#6E97CE', [-2, -2]); shape(G, thin, K.ell(270, 386, 21, 16.5), C.stoneL, C.stoneD, [1, 1]); shape(G, thin, K.ell(270, 386, 17.5, 13.5), '#A5C5EA', '#7FA6D9', [-1.4, -1.4]); shape(G, thin, K.ell(270, 386, 6, 5), C.stoneL, C.stoneD, [1, 1]);
  line(G, 'M246 379q4 -3 8 0M284 400q4 -3 8 0M243 392q3.5 -2.5 7 0M289 379q3 -2.5 6 0', 0.9, '#EAF3FB');
  shape(G, c, 'M214 350H326L340 246H200Z', '#F6E2C0', null);
  for (let k = 0; k < 4; k++) {   // terraces, each a landing with a balustrade, stairs either side of the stepped cascade
    const y = 262 + k * 23, w = 134 - k * 9, x = 270 - w / 2; fill(G, `M${x} ${y + 12}h${w}v5h${-w}Z`, '#5B4A5E', { opacity: 0.16 }); shape(G, thin, K.rr(x, y, w, 12, 1), C.stoneL, C.stoneD, [0, 2.4]);
    let b = ''; for (let q = x + 4; q < x + w - 2; q += 4.4) b += `M${f(q)} ${y + 9.4}v2.2`; line(G, b, 0.8, '#B08F6C');
    for (const s of [-1, 1]) { const sx = 270 + s * 25 - 8; el('rect', { x: sx, y: y + 3, width: 16, height: 21, fill: '#FFF4DE', stroke: K.OUT, 'stroke-width': 0.8 }, G); let st = ''; for (let q = y + 6; q < y + 23; q += 2.8) st += `M${sx} ${f(q)}h16`; line(G, st, 0.6, '#B9977C'); }
    shape(G, thin, K.rr(258, y + 4, 24, 17, 2), '#9DC0E8', '#7098CE', [0, 4], 0.8); line(G, `M262 ${y + 18}h16M264 ${y + 9}h5M272 ${y + 12}h5`, 0.8, '#F1F7FC');
  }
  for (const x of [243, 261, 279, 297]) { M.boxShadow(G, x - 3, 347, 6, 6, 9, 8, 0.3); shape(G, thin, `M${x - 4} 346h8v8h-8Z`, C.stoneL, C.stoneD, [1, 1]); shape(G, thin, K.ell(x, 350, 2.7, 2.7), C.white, C.stoneD, [0.8, 0.8], 0.6); }
  // ---- Palau Nacional ----
  const P = g(G); K.glow(P, defs, 270, 190, 170, '#FFE9B8', 0.85, 110);
  shape(P, c, K.rr(166, 236, 208, 14, 1.5), C.stoneL, C.stoneD, [0, 2.5]);
  M.hipRoof(P, defs, 206, 124, 128, 100, '#E7C99C', { sh: 9 });
  shape(P, c, K.ell(270, 162, 42, 26), '#C6CADB', '#9EA4BF', [5, 5]); line(P, K.ell(270, 162, 29, 17) + 'M270 136V145M270 179V188M228 162H241M299 162H312M240 144L250 150M300 144L290 150M240 180L250 174M300 180L290 174', 0.7, '#858BA8');
  M.hipRoof(P, defs, 172, 200, 196, 38, '#E3BE8E', { sh: 9 });
  for (const [x, y] of [[212, 134], [328, 134], [212, 196], [328, 196]]) { M.hipRoof(P, defs, x - 9, y - 9, 18, 18, '#EBCFA2', { sh: 12, lw: 1, tiles: false }); M.domeTop(P, defs, x, y, 6, '#C98F6C', 0.8); }
  for (const x of [181, 359]) { el('path', { d: K.rr(x - 13, 206, 26, 30, 1), fill: C.stoneL, stroke: K.OUT, 'stroke-width': 1.1 }, P); M.domeTop(P, defs, x, 221, 10.5, '#DDBB8B', 0.9); }
  M.boxShadow(P, 246, 194, 48, 48, 12, 10); shape(P, c, K.rr(246, 194, 48, 48, 1.5), C.stoneL, C.stoneD, [3, 3]); M.domeTop(P, defs, 270, 216, 21, '#DDB57F', 1.1);
  // ---- trees ----
  const tr: [number, number, number][] = [];
  for (let i = 0; i < 700 && tr.length < 150; i++) { const x = r(-10, 550), y = r(-20, 408), s = r(7, 13);
    if (x > 158 - s && x < 392 + s && y > 112 - s && y < 262) continue; if (Math.abs(x - 270) < 84 + s && y >= 262) continue; if (x > 6 && x < 190 && y > 58 && y < 124) continue;
    if (tr.some((q) => Math.hypot(q[0] - x, q[1] - y) < (q[2] + s) * 0.86)) continue; tr.push([x, y, s]); }
  for (let y = 420; y < 530; y += 16.5) for (const x of [224, 316]) tr.push([x, y, 7]);
  for (let y = 268; y < 350; y += 15) for (const s of [-1, 1]) tr.push([270 + s * (84 - (y - 268) * 0.1), y, 8]);
  for (const x of [354, 376, 398, 420]) tr.push([x, 552 + (x < 270 ? (x - 160) * 0.35 : 0), 6]);
  tr.sort((a, b) => a[1] - b[1]).forEach(([x, y, s], i) => { M.treeTop(G, x, y, s, i, 0.8, i % 3 ? C.leaf : '#9DB18F'); });
  // ---- towers ----
  for (const x of [232, 308]) { M.boxShadow(G, x - 11, 542, 22, 22, 30, 26, 0.26); shape(G, c, K.rr(x - 12.5, 540.5, 25, 25, 1), C.stoneL, C.stoneD, [2, 2]); shape(G, thin, K.rr(x - 10.5, 542.5, 21, 21, 0.5), C.white, C.stoneD, [1, 1]); M.hipRoof(G, defs, x - 9.5, 543.5, 19, 19, C.copper, { sh: 0.01, lw: 1, tiles: true }); el('circle', { cx: x, cy: 553, r: 1.6, fill: C.stoneL, stroke: K.OUT, 'stroke-width': 0.7 }, G); }
  // ---- plaza ----
  line(G, K.ell(O[0], O[1], 52, 52), 1, '#FFF3E0', { 'stroke-dasharray': '6 6', opacity: 0.85 });
  fill(G, K.ell(O[0] + 2, O[1] + 2, 38, 38), '#5B4A5E', { opacity: 0.15 }); shape(G, c, K.ell(O[0], O[1], 37, 37), C.stoneL, C.stoneD, [1.6, 1.6]); shape(G, thin, K.ell(O[0], O[1], 32, 32), '#B7C79F', '#95AA84', [1.6, 1.6]);
  shape(G, thin, K.ell(O[0], O[1], 21, 21), '#97BBE6', '#7098CE', [-2, -2]); fill(G, K.ell(O[0] + 6, O[1] + 6, 12, 12), '#3E4C72', { opacity: 0.22 });
  const tri = [90, 210, 330].map((a) => M.dirOf(a + 90)); shape(G, thin, K.poly(tri.flatMap((d) => { const m: K.P = [-d[1], d[0]]; return [[O[0] + d[0] * 15 - m[0] * 4, O[1] + d[1] * 15 - m[1] * 4], [O[0] + d[0] * 15 + m[0] * 4, O[1] + d[1] * 15 + m[1] * 4]] as K.P[]; })), C.stoneL, C.stoneD, [2, 2]);
  shape(G, thin, K.ell(O[0], O[1], 7, 7), '#EFD3A6', C.stoneD, [1.6, 1.6]); shape(G, thin, K.ell(O[0], O[1], 3, 3), C.copper, C.copperD, [0.8, 0.8], 0.7);
  for (let i = 0; i < 12; i++) { const d = M.dirOf(i * 30 + 15); M.treeTop(G, O[0] + d[0] * 26.5, O[1] + d[1] * 26.5, 3.4, i, 0.6); }
  // ---- traffic round the plaza (anticlockwise) ----
  const car = (col: string, bus = false) => { const q = g(G), w = bus ? 19 : 10.5, h = bus ? 6.4 : 5.4; fill(q, K.rr(-w / 2 + 1.4, -h / 2 + 1.6, w, h, 1.6), '#5B4A5E', { opacity: 0.28 }); shape(q, thin, K.rr(-w / 2, -h / 2, w, h, 1.8), col, K.shadeOf(col, 0.2), [0, 1.2], 0.9); if (bus) el('path', { d: K.rr(-6, -1.8, 5, 3.6, 0.6) + K.rr(2, -1.8, 3.4, 3.6, 0.6), fill: '#E3E6EF', stroke: K.OUT, 'stroke-width': 0.4 }, q); else el('path', { d: 'M1.2 -2L2.8 -1.7V1.7L1.2 2ZM-2.8 -1.9L-3.8 -1.5V1.5L-2.8 1.9Z', fill: '#5B6788' }, q); fill(q, `M${w / 2 - 0.9} ${-h / 2 + 0.7}h0.9v1.3h-0.9ZM${w / 2 - 0.9} ${h / 2 - 2}h0.9v1.3h-0.9Z`, '#FFF1CC'); return q; };
  const cars = ([[0, 58, '#EDEFF5'], [38, 45, '#8794B8'], [96, 58, '#C77F6B'], [138, 45, '#E9D3B0'], [186, 58, '#6C7BA6'], [228, 58, '#F0F1F6'], [262, 45, '#B07A6A'], [318, 58, '#C9CEDD']] as [number, number, string][]).map(([a, R, col], i) => ({ q: car(col, i === 4), a, R }));
  // quieter toward the captions
  el('rect', { x: -60, y: 690, width: 660, height: 330, fill: K.linGrad(defs, [[0, '#F3D8BC', 0], [0.09, '#F3D8BC', 0.72], [1, '#EFCFB4', 0.8]]) }, G);

  // ---- the yellow way up and the pin ----
  const way = `M270 574V498`, top = g(svg), len = 76;
  line(top, way, 24, '#3A3550', { 'stroke-linecap': 'butt', opacity: 0 }); const edge = line(top, way, 27, '#A8741C', { 'stroke-linecap': 'butt', 'stroke-dasharray': `${len} 400` }), path = line(top, way, 24, '#FFD23F', { 'stroke-linecap': 'butt', 'stroke-dasharray': `${len} 400` });
  const head = g(top), chev = g(top); shape(head, c, 'M-20 1L0 -21L20 1Z', '#FFD23F', '#EDB52C', [4, 0]); fill(head, 'M-11.6 0H11.6V4H-11.6Z', '#FFD23F');
  const chs = Array.from({ length: 6 }, () => line(chev, 'M-6 3.4L0 -2.6L6 3.4', 2.6, '#C98A22'));
  const psh = K.shadow(svg, defs, 270, 481, 20, 8, 0.5), rip = el('ellipse', { cx: 270, cy: 480, fill: 'none', stroke: '#FFFDF4' }, svg), pin = M.scarfPin(svg, defs, 30);
  const cam = camera(svg, [54, 122, 432, 768], [0, 0, W, H], DUR);
  return {
    draw(t: number) {
      cam(t);
      const u = 0.12 + 0.88 * smooth(0.02, 0.85, t), L = len * u;
      for (const p of [edge, path]) p.setAttribute('stroke-dasharray', `${f(L)} 400`);
      head.setAttribute('transform', `translate(270 ${f(574 - L)})`);
      chs.forEach((q, i) => { const y = ((i * 18 + t * 40) % 108); q.setAttribute('transform', `translate(270 ${f(570 - y)})`); q.setAttribute('opacity', f(y > L - 4 ? 0 : Math.min(1, y / 10) * 0.95)); });
      const v = clamp((t - 0.62) / 0.3, 0, 1), fall = v * v, b = t > 0.92 ? Math.exp(-(t - 0.92) * 9) * Math.sin((t - 0.92) * 24) : 0;
      pin.G.setAttribute('opacity', t < 0.62 ? '0' : '1'); pin.draw(270, 478 - (1 - fall) * 190 + b * 5, 1.06 * (0.75 + 0.25 * v), Math.sin(t * 9) * 0.8 + (1 - v) * -2);
      psh.setAttribute('opacity', f(v)); const w = clamp((t - 0.92) / 0.5, 0, 1); rip.setAttribute('rx', f(8 + 34 * w)); rip.setAttribute('ry', f(4 + 17 * w)); rip.setAttribute('stroke-width', f(3 * (1 - w))); rip.setAttribute('opacity', t < 0.92 ? '0' : f(1 - w));
      cars.forEach(({ q, a, R }) => { const an = a - t * (R > 50 ? 34 : 42), d = M.dirOf(an); q.setAttribute('transform', `translate(${f(O[0] + d[0] * R)} ${f(O[1] + d[1] * R)}) rotate(${f(an + 180)})`); });
    },
  };
}
