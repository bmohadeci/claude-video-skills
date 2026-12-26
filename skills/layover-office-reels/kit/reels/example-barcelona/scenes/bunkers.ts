// s02 — "Blogs love the Carmel Bunkers." The pretty picture: people in a row on the old concrete gun platform, seen from
// behind, with the whole city and the sea below at sunset. Seen from the upper terrace, so the horizon is y 384.
// People 78 units per metre at the middle of the wall, 84 at its nearer ends. City scale falls to 0.35 at the seafront.
import { W, H, camera, DUR } from '../common.ts';
import * as K from './_bcn.ts';
import * as A from './_a_hill.ts';

const HZ = 384;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, lerp, fill, line, shape, detail, mix, shadeOf } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: HZ + 6, top: -40, seed: 31 });
  const sun = K.glow(svg, defs, 398, HZ + 4, 250, '#FFE2A6', 0.95, 120);
  K.cloud(svg, 420, 176, 120, 0.3); K.cloud(svg, 150, 214, 90, 0.28);
  const birds = g(svg, { filter: ink.filter });
  const G = g(svg, { filter: ink.filter }), far = g(G);
  const swell = A.sea(far, defs, HZ, HZ + 24);
  const hz = '#EDB6B6';
  const city = A.cityCarpet(far, defs, { x0: -60, x1: 610, y0: HZ + 25, y1: 572, rows: 12, s0: 4.5, s1: 30, seed: 77, haze: hz, hazeAmt: 0.62, between: (i, P) => {
    if (i === 1) { A.seaTowers(P, defs, { x: 330, y: HZ + 27, ppm: 0.24, fade: [hz, 0.42] }); }
    if (i === 4) A.gloriesTower(P, defs, { x: 150, y: HZ + 48, ppm: 0.4, fade: [hz, 0.3] });
    if (i === 6) A.sagrada(P, defs, { x: 428, y: HZ + 99, ppm: 0.7, fade: [hz, 0.16], line: 0.75 });
  } });
  const haze = el('rect', { x: -60, y: HZ + 18, width: 680, height: 80, fill: K.linGrad(defs, [[0, '#FFD6B4', 0.5], [1, '#FFD6B4', 0]]) }, far); void haze;

  // ---- the gun platform ----
  const near = g(G), c = K.ctx(defs, 1, 1.35);
  const top = (x: number) => 566 + (x - 262) ** 2 * 0.00036, inner = (x: number) => top(x) + 17 + (x - 262) ** 2 * 0.00004, foot = (x: number) => inner(x) + 84 + (x - 262) ** 2 * 0.0002;
  const run = (fn: (x: number) => number, a = -40, b = 580, st = 20) => { const o: K.P[] = []; for (let x = a; x <= b; x += st) o.push([x, fn(x)]); return o; };
  const band = (a: (x: number) => number, b: (x: number) => number) => K.poly([...run(a), ...run(b).reverse()]);
  // scrub on the slope just beyond the wall
  K.foliage(near, defs, { x0: -20, x1: 560, y: 572, size: 21, seed: 8, line: 0.8, rise: (x) => 1 - (x - 262) ** 2 * 0.00036 });
  // floor
  shape(near, c, K.poly([...run(foot), [580, 860], [-40, 860]]), '#E6D3C0', null);
  el('path', { d: K.poly([...run(foot), [580, 860], [-40, 860]]), fill: K.linGrad(defs, [[0, '#B99E9C', 0.55], [0.16, '#D9BFAE', 0.25], [1, '#F2DFC8', 0.2]]) }, near);
  // inner wall face
  shape(near, c, band(inner, foot), '#D8C6B8', null);
  el('path', { d: band(inner, foot), fill: K.linGrad(defs, [[0, '#9C8A94', 0.5], [0.3, '#B7A3A2', 0.18], [1, '#8E7D8A', 0.4]]) }, near);
  const r = K.seeded(12); let boards = '', stain = '', chips = '';
  for (const u of [0.28, 0.54, 0.78]) boards += K.spline(run((x) => lerp(inner(x), foot(x), u)), false);
  for (let x = -20; x < 570; x += 74) boards += `M${x} ${f(inner(x) + 1)}L${f(x + (x - 262) * 0.012)} ${f(foot(x) - 1)}`;
  for (let i = 0; i < 15; i++) { const x = r(-10, 550), l = r(16, 52), w = r(3, 9); stain += `M${f(x)} ${f(inner(x) + 1)}Q${f(x + w * 0.4)} ${f(inner(x) + l * 0.7)} ${f(x + w * 0.5)} ${f(inner(x) + l)}Q${f(x + w * 0.8)} ${f(inner(x) + l * 0.6)} ${f(x + w)} ${f(inner(x) + 1)}Z`; }
  for (let i = 0; i < 34; i++) { const x = r(0, 540), u = r(0.1, 0.92), y = lerp(inner(x), foot(x), u); chips += `M${f(x)} ${f(y)}l${f(r(2, 6))} ${f(r(-1.5, 1.5))}`; }
  fill(near, stain, '#8E7B84', { opacity: 0.2 }); detail(near, c, boards, '#D8C6B8', 0.9); line(near, chips, 0.7, '#A8948F');
  // two embrasures and a crack
  for (const x of [92, 452]) { const y = lerp(inner(x), foot(x), 0.3); shape(near, c, `M${x - 21} ${y}h42v19h-42Z`, '#7D6E7C', '#5D5266', [0, -5], 1); line(near, `M${x - 21} ${y + 19}h42`, 1.5, '#F0E2D2'); }
  line(near, 'M300 586l4 12l-5 9l6 13l-3 10M301 607l9 5', 0.8, '#8E7B80');
  // top of the wall
  shape(near, c, band(top, inner), '#F6E8D6', '#E3CDBB', [0, 5]);
  let nicks = ''; for (let i = 0; i < 26; i++) { const x = r(0, 540), y = lerp(top(x), inner(x), r(0.2, 0.85)); nicks += `M${f(x)} ${f(y)}h${f(r(2, 7))}`; } line(near, nicks, 0.7, '#CDB7A8');
  // floor joints, puddle of evening light, tufts in the cracks
  let j = ''; for (const x of [-60, 70, 180, 262, 344, 456, 590]) j += `M${f(262 + (x - 262) * 0.86)} ${f(foot(262 + (x - 262) * 0.86) + 1)}L${f(262 + (x - 262) * 1.5)} 862`; j += K.spline(run((x) => foot(x) + 46), false) + K.spline(run((x) => foot(x) + 112), false);
  detail(near, c, j, '#E6D3C0', 0.9);
  for (const x of [38, 168, 338, 496]) A.tufts(near, [[x, foot(x) + 2], [x + 9, foot(x) + 3]], 12, x, '#94986C', 0.9);
  // broken front edge and hillside
  const rim = (dy: number, k: number): K.P[] => { const q = K.seeded(40); return Array.from({ length: 36 }, (_, i) => [-50 + i * 18, dy + (i * 18 - 312) ** 2 * 0.00007 + q(-k, k)] as K.P); };
  shape(near, c, K.poly([...rim(852, 1.8), ...rim(874, 3).reverse()]), '#CDB9AC', '#A8949A', [0, -7]);
  el('path', { d: K.poly([...rim(873, 3), [600, 1040], [-50, 1040]]), fill: K.linGrad(defs, [[0, '#A8996F'], [0.4, '#BBAA7E'], [1, '#C9B78E']]) }, near);
  for (let k = 0; k < 4; k++) A.tufts(near, Array.from({ length: 26 }, (_, i) => [r(-10, 550), 884 + k * 26 + r(-6, 10)] as K.P), 13 + k * 3, 60 + k, k % 2 ? '#A5A06C' : '#8E9468', 0.9);
  K.foliage(near, defs, { x0: -20, x1: 130, y: 962, size: 30, seed: 21, line: 1.1 }); K.foliage(near, defs, { x0: 400, x1: 560, y: 966, size: 32, seed: 27, line: 1.1 });
  // ---- the row on the wall ----
  const L = (i: number, over: Partial<K.Winter> = {}) => ({ ...K.winterLook(i), ...over });
  const seat = (x: number) => lerp(top(x), inner(x), 0.62), pm = (x: number) => 78 + Math.abs(x - 262) * 0.026;
  const who: [number, K.Winter, number][] = [[92, L(3), 1.78], [168, L(1), 1.68], [213, L(0), 1.8], [322, L(2), 1.66], [398, L(4), 1.64], [444, L(5), 1.7]];
  const row = who.map(([x, look, h]) => A.sitBack(near, defs, { x, y: seat(x), ppm: pm(x), look, h }));
  // a daypack and a folded blanket between them
  { const x = 268, y = seat(x) + 1, q = g(near, { transform: `translate(${x} ${f(y)})` }); K.shadow(q, defs, 2, 0, 20, 3.5, 0.4); shape(q, c, 'M-14 0Q-17 -4 -15 -22Q-13 -36 0 -36Q13 -36 15 -22Q17 -4 14 0Z', '#A9788A', '#865E74', [5, 0], 1.15); shape(q, c, 'M-10 -3V-15Q0 -18 10 -15V-3Z', '#BB8E9C', '#95697F', [4, 0], 0.9); detail(q, c, 'M-13 -24Q0 -19 13 -24M-6 -36Q0 -44 6 -36', '#A9788A', 1.3); fill(q, 'M-2 -23h4v5h-4Z', '#EADBC8'); }

  // gulls
  const gull = [[250, 300, 9, 0], [282, 288, 7, 1.7], [226, 280, 6, 3.1], [318, 306, 6.5, 4.4]].map(([x, y, s, ph]) => ({ x, y, s, ph, p: line(birds, '', 1.2, '#5B5670') }));
  const cam = camera(svg, [26, 74, W - 52, H - 92.4], [0, 28, W, H], DUR);
  return {
    draw(t: number) {
      cam(t); sky(t); swell(t); city.lights(0.25 + t / DUR * 0.85);
      far.setAttribute('transform', `translate(${f(lerp(-7, 7, t / DUR))} 0)`);
      sun.setAttribute('opacity', f(0.9 + 0.1 * Math.sin(t * 2)));
      
      row[0].draw({ l: 'down', r: 'down', sway: Math.sin(t * 1.6) * 0.8, turn: 0.6 });
      row[1].draw({ l: 'down', r: 'pocket', sway: 1.6 + Math.sin(t * 1.5) * 0.5, turn: 1 });
      row[2].draw({ l: 'pocket', r: 'down', sway: -1.0 + Math.sin(t * 1.5) * 0.5, turn: -1, scarf: 0.1 + 0.08 * Math.sin(t * 5) });
      row[3].draw({ l: 'down', r: 'phone', sway: Math.sin(t * 1.9 + 1) * 0.6, turn: 0.3, scarf: 0.15 + 0.12 * Math.sin(t * 5.5 + 1) });
      row[4].draw({ l: 'down', r: 'pocket', sway: 1.2 + Math.sin(t * 1.4 + 2) * 0.5, turn: 0.9, scarf: 0.12 + 0.1 * Math.sin(t * 6 + 2) });
      row[5].draw({ l: 'pocket', r: 'down', sway: -0.8 + Math.sin(t * 1.4 + 2) * 0.5, turn: -0.8 });
      gull.forEach((q) => { const x = q.x + t * 26, y = q.y - t * 5 + Math.sin(t * 2 + q.ph) * 2, w = Math.sin(t * 9 + q.ph) * 0.35; q.p.setAttribute('d', `M${f(x - q.s)} ${f(y - q.s * (0.35 + w))}Q${f(x - q.s * 0.4)} ${f(y - q.s * (0.5 + w * 0.4))} ${f(x)} ${f(y)}Q${f(x + q.s * 0.4)} ${f(y - q.s * (0.5 + w * 0.4))} ${f(x + q.s)} ${f(y - q.s * (0.35 + w))}`); });
    },
  };
}
