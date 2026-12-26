// s20 metro — "And the metro runs all night, so you can get home."
// A cut through the city at night: moon, stars and lit rooftops in a strip on top, the ground, and below it a bright warm
// carriage in side elevation with everyone seated in profile. The camera rides with the train: city, earth and tunnel lamps slide by.
// Carriage plane 74 units per metre (floor to ceiling 2.15 m, seated head 1.25 m); skyline far away at 3 to 5.
import { W, H, camera, DUR } from '../common.ts';
import * as K from './_bcn.ts';

const PPM = 74, FL = 604, GR = 322, TILE = 640, X = (m: number) => m * PPM;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f } = K, defs = ink.defs, r = K.seeded(77);
  // ---- night sky, moon and stars ----
  el('rect', { x: -60, y: -40, width: 660, height: 400, fill: K.linGrad(defs, [[0, '#3C5AA8'], [0.5, '#6277C2'], [0.8, '#A08FCB'], [1, '#E2A9BE']]) }, svg);
  const stars = Array.from({ length: 34 }, (_, i) => { const x = r(0, 540), y = r(14, 215), q = Math.hypot(x - 430, y - 142) < 50 ? 0 : r(0.7, 1.7); return { e: K.fill(svg, i % 4 ? K.ell(x, y, q * 0.7, q * 0.7) : `M${f(x)} ${f(y - q * 2.6)}Q${f(x)} ${f(y)} ${f(x + q * 2.6)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + q * 2.6)}Q${f(x)} ${f(y)} ${f(x - q * 2.6)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - q * 2.6)}Z`, '#FFFDF4'), p: r(0, 6) }; });
  K.glow(svg, defs, 436, 146, 86, '#FFF4D6', 0.7);
  const F = g(svg, { filter: ink.filter }), c = K.ctx(defs, 1, 1.5), cs = K.ctx(defs, 1, 1.1);
  K.shape(F, cs, 'M432 116A32 32 0 1 0 456 160A27 27 0 1 1 432 116Z', '#FFF6DC', '#EBD9B4', [-4, 4]);
  // ---- moving scenery, drawn twice side by side so it can loop ----
  const slide = (draw: (G: Element) => void) => { const G = g(F); for (const k of [0, 1, 2]) draw(g(G, { transform: `translate(${k * TILE} 0)` })); return (d: number) => G.setAttribute('transform', `translate(${f(-(((d % TILE) + TILE) % TILE) - 20)} 0)`); };
  const seedy = (n: number) => () => K.seeded(n);
  const farR = seedy(5), nearR = seedy(9), earR = seedy(14);
  const cityFar = slide((G) => { const q = farR(); for (let x = 0; x < TILE - 4;) { const w = Math.min(q(22, 40), TILE - x), h = q(48, 84); K.fill(G, `M${f(x)} ${GR}V${f(GR - h)}H${f(x + w + 0.5)}V${GR}Z`, '#8E88C4'); x += w; } K.palauSilhouette(G, { x: 470, y: GR - 74, ppm: 0.75, colour: '#8E88C4' }); K.fill(G, `M370 ${GR}Q420 ${GR - 78} 470 ${GR - 76}Q540 ${GR - 76} 590 ${GR}Z`, '#8E88C4');
    for (const [x, h, w] of [[196, 128, 8], [184, 96, 6], [208, 96, 6], [175, 80, 5], [217, 80, 5]]) K.fill(G, `M${x - w} ${GR}L${x - w * 0.9} ${GR - h * 0.5}Q${x - w * 0.5} ${GR - h * 0.88} ${x} ${GR - h}Q${x + w * 0.5} ${GR - h * 0.88} ${x + w * 0.9} ${GR - h * 0.5}L${x + w} ${GR}Z`, '#8078BA'); });
  const city = slide((G) => { const q = nearR(), tones = ['#E3B79C', '#D79A80', '#EBCBAA', '#C9A6B4', '#DDB2A0']; let i = 0;
    for (let x = 0; x < TILE - 10; i++) { let w = q(44, 66); if (TILE - x - w < 34) w = TILE - x; const h = q(42, 66), b = tones[i % 5], x1 = x + w, y0 = GR - h;
      K.shape(G, cs, `M${f(x)} ${GR}V${f(y0)}H${f(x1)}V${GR}Z`, b, K.shadeOf(b, 0.2), [6, 0], 1); K.shape(G, cs, `M${f(x - 1)} ${f(y0)}V${f(y0 - 4)}H${f(x1 + 1)}V${f(y0)}Z`, K.lightOf(b, 0.3), null, [0, 0], 0.8);
      const n = Math.floor((w - 8) / 11), st = (w - 8) / n; let lit = '', off = '', rail = ''; for (let yy = y0 + 7; yy < GR - 14; yy += 14) for (let k = 0; k < n; k++) { const wx = x + 4 + st * (k + 0.5) - 2.6, d = `M${f(wx)} ${f(yy)}h5.2v8.4h-5.2Z`; if (q() < 0.62) lit += d; else off += d; rail += `M${f(wx - 1.2)} ${f(yy + 8.6)}h7.6`; }
      K.fill(G, off, '#7D7AA8'); K.fill(G, lit, '#FFE3A8'); K.line(G, lit + off, 0.5, K.shadeOf(b, 0.5)); K.line(G, rail, 1, '#5E5A78');
      if (i % 2) { K.line(G, `M${f(x + w * 0.3)} ${f(y0 - 4)}v-10M${f(x + w * 0.3 - 4)} ${f(y0 - 12)}h8M${f(x + w * 0.3 - 3)} ${f(y0 - 9)}h6`, 0.9, '#5E5A78'); } else K.shape(G, cs, `M${f(x + w * 0.6)} ${f(y0 - 4)}v-8h9v8Z`, '#C48A72', '#A9705A', [3, 0], 0.8);
      x = x1; }
    K.foliage(G, defs, { x0: 6, x1: TILE - 12, y: GR - 5, size: 9, seed: 6, line: 0.6 }); });
  // ---- ground and earth ----
  const earth = slide((G) => { const q = earR(); el('rect', { x: -0.5, y: GR, width: TILE + 1, height: 90, fill: '#DDB794' }, G); el('rect', { x: -0.5, y: GR, width: TILE + 1, height: 9, fill: '#F3E3CF' }, G); el('rect', { x: -0.5, y: GR + 9, width: TILE + 1, height: 8, fill: '#C9A184' }, G); K.line(G, `M0 ${GR}H${TILE}`, 1.4, c.out); K.line(G, `M0 ${GR + 9}H${TILE}M0 ${GR + 17}H${TILE}`, 0.8, '#A9805F');
    let d = ''; for (let x = 16; x < TILE; x += 32) d += `M${x} ${GR}v9`; K.line(G, d, 0.8, '#BFA58E');
    for (let i = 0; i < 26; i++) { const x = q(10, TILE - 16), y = q(GR + 25, GR + 56), w = q(3, 7.5); K.shape(G, cs, K.ell(x, y, w, w * 0.62), '#C89C78', '#B08360', [1, 1], 0.7); } let p = ''; for (let i = 0; i < 50; i++) p += `M${f(q(0, TILE - 8))} ${f(q(GR + 21, GR + 64))}h${f(q(1, 5))}`; K.line(G, p, 1, '#B98F6E'); });
  // ---- tunnel ----
  const TT = 396, wall = slide((G) => { el('rect', { x: -0.5, y: TT, width: TILE + 1, height: 292, fill: K.linGrad(defs, [[0, '#A7A4C6'], [0.5, '#9492BC'], [1, '#A29DBB']]) }, G); let d = ''; for (let x = 0; x < TILE; x += 128) d += `M${x} ${TT}V688M${x + 6} ${TT}V688`; K.line(G, d, 1, '#7D7AA6'); K.line(G, `M0 452H${TILE}M0 458H${TILE}M0 560H${TILE}`, 1.6, '#7D7AA6');
    for (let x = 64; x < TILE; x += 128) { K.glow(G, defs, x, 500, 46, '#FFEFC2', 0.85, 34); K.shape(G, cs, K.rr(x - 13, 493, 26, 9, 4), '#FFF6DC', '#FFE3A8', [0, 3]); K.shape(G, cs, K.rr(x - 9, 405, 18, 6, 3), '#FFF6DC', null, [0, 0], 0.8); K.glow(G, defs, x, 409, 26, '#FFEFC2', 0.8, 13); } });
  K.shape(F, c, `M-60 ${TT - 8}H600V${TT}H-60Z`, '#C9C3CC', '#A6A0B2', [0, 4]);
  // track bed (calm band for the captions)
  const bed = slide((G) => { el('rect', { x: -0.5, y: 686, width: TILE + 1, height: 340, fill: K.linGrad(defs, [[0, '#D3C3BC'], [0.1, '#DCC9BC'], [0.3, '#DEC0A2'], [1, '#D3AE8C']]) }, G); for (let x = 10; x < TILE; x += 40) K.shape(G, cs, `M${x} 684h22v7h-22Z`, '#A89AA0', '#8D808C', [0, 3], 0.9);
    const q = earR(); for (let i = 0; i < 20; i++) { const x = q(10, TILE - 16), y = q(812, 950), w = q(5, 13); K.shape(G, cs, K.ell(x, y, w, w * 0.6), '#CBA37F', '#B78D69', [1.5, 1.5], 0.8); } let p = ''; for (let i = 0; i < 46; i++) p += `M${f(q(0, TILE - 12))} ${f(q(806, 956))}h${f(q(2, 9))}`; K.line(G, p, 1.1, '#BD946F'); });
  K.line(F, 'M-60 790H600', 1.2, '#B08F7C');
  K.shape(F, cs, 'M-60 677H600V680.5H-60ZM-60 683H600V685.5H-60Z', '#B9BED0', '#8F95AC', [0, 1.5]); K.line(F, 'M-60 681.8H600', 2, '#8F95AC');

  // ---- the carriage ----
  const car = g(F), A = g(car, { transform: `translate(0 ${FL}) scale(${PPM})` }), m = K.ctx(defs, PPM, 1.5), md = K.ctx(defs, PPM, 1.1), x0 = -0.8, x1 = 8.1;
  // running gear
  K.shadow(A, defs, 3.6, 1.0, 4.6, 0.07, 0.4);
  K.shape(A, m, `M${x0} 0.1H${x1}V0.34H${x0}Z`, '#7E86A6', '#646B8C', [0, 0.1]);
  for (const [a, w] of [[2.95, 0.7], [3.85, 0.95]]) { K.shape(A, md, K.rr(a, 0.32, w, 0.36, 0.04), '#8C93AE', '#6F7694', [0.08, 0.06]); K.detail(A, md, `M${a + 0.1} 0.42H${f(a + w - 0.1)}M${a + 0.1} 0.5H${f(a + w - 0.1)}M${a + 0.1} 0.58H${f(a + w - 0.1)}`, '#8C93AE'); }
  const spokes: SVGGElement[] = [];
  for (const b of [1.5, 6.3]) { for (const s of [-0.75, 0.75]) { K.shape(A, m, K.ell(b + s, 0.61, 0.39, 0.39), '#9AA0B8', '#747A96', [0.09, 0.07]); K.shape(A, md, K.ell(b + s, 0.61, 0.29, 0.29), '#B9BED0', '#9AA0B8', [0.05, 0.05]); const S = g(A, { transform: `translate(${f(b + s)} 0.61)` }), Q = g(S); K.line(Q, 'M-0.2 0H0.2M0 -0.2V0.2', 0.03, '#747A96'); spokes.push(Q); K.shape(A, md, K.ell(b + s, 0.61, 0.09, 0.09), '#6F7694', null); }
    K.shape(A, m, `M${f(b - 0.98)} 0.52Q${f(b - 0.75)} 0.44 ${f(b - 0.5)} 0.52L${f(b - 0.25)} 0.62H${f(b + 0.25)}L${f(b + 0.5)} 0.52Q${f(b + 0.75)} 0.44 ${f(b + 0.98)} 0.52L${f(b + 0.95)} 0.66H${f(b + 0.55)}L${f(b + 0.35)} 0.8H${f(b - 0.35)}L${f(b - 0.55)} 0.66H${f(b - 0.95)}Z`, '#6F7694', '#565D7C', [0.05, 0.05]); let sp = ''; for (let i = 0; i < 5; i++) sp += `M${f(b - 0.1)} ${f(0.38 + i * 0.05)}h0.2`; K.line(A, sp, 0.03, '#4A4F68'); }
  // shell: roof and floor in section, bright interior between them
  K.fill(A, `M${x0} -2.15H${x1}V0H${x0}Z`, K.linGrad(defs, [[0, '#FFF6DF'], [0.55, '#FFEFD6'], [1, '#F6DDC0']]));
  // far wall: windows (holes to the tunnel), doors, dado
  const bays: [number, number][] = [[-0.75, 0.28], [0.52, 2.28], [4.58, 6.34], [6.6, 7.9]], hole = (a: number, b: number) => K.rr(a, -1.72, b - a, 0.98, 0.1), dr = [[2.72, 3.34], [3.46, 4.08]].map(([a, b]) => K.rr(a, -1.62, b - a, 0.92, 0.09)).join('');
  const holes = bays.map((q) => hole(q[0], q[1])).join('') + dr, wid = 'winmask', cp = el('clipPath', { id: wid }, defs); el('path', { d: holes, transform: `translate(0 ${FL}) scale(${PPM})` }, cp);
  const inWin = g(car, { 'clip-path': `url(#${wid})` }); el('rect', { x: -60, y: 400, width: 720, height: 220, fill: K.linGrad(defs, [[0, '#7F86BE'], [1, '#9A93C4']]) }, inWin);
  const lampsIn = Array.from({ length: 9 }, (_, i) => { const G = g(inWin); K.fill(G, 'M-6 470h3v110h-3Z', '#6C72AC'); K.glow(G, defs, 60, 508, 48, '#FFEFC2', 0.95, 30); K.fill(G, K.rr(42, 503, 36, 9, 4), '#FFF8E4'); K.fill(G, K.rr(16, 505.5, 26, 4, 2), '#FFF3D0', { opacity: 0.5 }); return { G, i }; }); K.line(inWin, 'M-60 545H660M-60 552H660', 1.6, '#6C72AC');
  const B = g(car, { transform: `translate(0 ${FL}) scale(${PPM})` });
  K.fill(B, holes, '#FFFFFF', { opacity: 0.08 }); K.line(B, bays.map(([a]) => `M${f(a + 0.2)} -0.95L${f(a + 0.55)} -1.6M${f(a + 0.32)} -0.95L${f(a + 0.67)} -1.6`).join(''), 0.03, '#FFFFFF', { opacity: 0.4 });
  for (const [a, b] of bays) { const d = hole(a, b); K.line(B, d, 0.075, '#B4B9CC'); K.line(B, hole(a - 0.04, b + 0.04).replace(/$/, ''), 0.014, m.out); K.line(B, d, 0.012, '#6F7694'); }
  K.fill(B, `M${x0} -0.62H2.56V0H${x0}ZM4.24 -0.62H${x1}V0H4.24Z`, '#F0D3B4'); K.line(B, `M${x0} -0.62H2.56M4.24 -0.62H${x1}`, 0.02, '#CBA98A'); K.line(B, `M${x0} -0.06H2.56M4.24 -0.06H${x1}`, 0.03, '#CBA98A');
  // doors
  K.line(B, 'M2.58 0V-1.98H4.22V0', 0.075, m.out); K.line(B, 'M2.58 0V-1.98H4.22V0', 0.05, '#C6CBDA');
  for (const [a, b] of [[2.63, 3.4], [3.4, 4.17]]) { el('path', { d: K.rr(a, -1.93, b - a, 1.93, 0.02) + (a < 3 ? K.rr(2.72, -1.62, 0.62, 0.92, 0.09) : K.rr(3.46, -1.62, 0.62, 0.92, 0.09)), fill: '#D9907A', 'fill-rule': 'evenodd', stroke: m.out, 'stroke-width': 0.017 }, B); } K.line(B, dr, 0.05, '#F3D9C4'); K.line(B, dr, 0.012, '#8A5646'); K.detail(B, m, 'M2.72 -0.58H3.3M2.72 -0.5H3.3M3.5 -0.58H4.08M3.5 -0.5H4.08', '#D9907A');
  // route strip over the door (dots only), vents, lights
  K.shape(B, md, K.rr(2.7, -2.09, 1.4, 0.1, 0.02), '#FFFBF1', null); K.line(B, 'M2.82 -2.04H3.98', 0.02, '#8FA0C8'); K.fill(B, [0, 1, 2, 3, 4, 5, 6].map((i) => K.ell(2.84 + i * 0.185, -2.04, 0.022, 0.022)).join(''), '#54709B');
  K.fill(B, `M${x0} -2.15H${x1}V-2.1H${x0}Z`, '#E9D6BC');
  for (const a of [-0.6, 1.0, 4.5, 6.1]) { const w = a === -0.6 ? 1.2 : 1.35; K.shape(B, md, K.rr(a, -2.13, w, 0.07, 0.03), '#FFFFFF', '#FFF0C8', [0, 0.03]); el('path', { d: `M${a} -2.06H${f(a + w)}L${f(a + w + 0.25)} -0.4H${f(a - 0.25)}Z`, fill: K.linGrad(defs, [[0, '#FFFFFF', 0.22], [1, '#FFFFFF', 0]]) }, B); }
  // grab rail with straps
  K.line(B, `M${x0} -1.9H2.5M4.3 -1.9H${x1}`, 0.045, m.out); K.line(B, `M${x0} -1.9H2.5M4.3 -1.9H${x1}`, 0.026, '#D9DCE8'); const straps = [0.95, 1.4, 1.85, 5.0, 5.45, 5.9].map((x) => { const S = g(B, { transform: `translate(${x} -1.9)` }), Q = g(S); K.line(Q, 'M0 0V0.14', 0.035, '#8488A4'); K.line(Q, 'M0 0.13L-0.055 0.24H0.055Z', 0.032, m.out); K.line(Q, 'M0 0.13L-0.055 0.24H0.055Z', 0.017, '#F3E3D3'); return Q; });
  // roof and floor sections
  K.shape(B, m, `M${x0} -2.15H${x1}V-2.46H${x0}Z`, '#E4E7F0', '#B4BACE', [0, 0.14]); K.line(B, `M${x0} -2.3H${x1}`, 0.05, '#D9907A'); K.shape(B, md, 'M0.7 -2.46L0.78 -2.56H2.3L2.38 -2.46ZM4.7 -2.46L4.78 -2.56H6.3L6.38 -2.46Z', '#B9BED0', '#8F95AC', [0, 0.04]);
  K.shape(B, m, `M${x0} 0H${x1}V0.14H${x0}Z`, '#E4E7F0', '#B4BACE', [0, 0.06]); K.line(B, `M${x0} 0.008H${x1}`, 0.022, '#B98F7C');

  // ---- seats and people, all fitted: hips on the pan, back on the backrest ----
  const seat = (x: number, dir: 1 | -1) => { const S = K.metreGroup(car, X(x), FL, PPM, dir), co = '#A3B0D4', cd = '#7F8DB8', sh = '#D5D9E6', sd = '#A9AFC4'; K.shadow(S, defs, 0.05, 0, 0.32, 0.03, 0.4);
    K.shape(S, m, 'M-0.06 -0.4H0.12L0.09 -0.03H0.16V0H-0.12V-0.03H-0.04Z', sd, '#8F95AC', [0.05, 0]);
    K.shape(S, m, 'M-0.22 -0.42L-0.31 -0.98Q-0.32 -1.04 -0.27 -1.05Q-0.215 -1.05 -0.2 -0.99L-0.13 -0.45Z', sh, sd, [-0.02, 0]);
    K.shape(S, m, 'M-0.165 -0.46L-0.235 -0.94Q-0.235 -0.99 -0.2 -0.99Q-0.165 -0.985 -0.16 -0.94L-0.12 -0.47Z', co, cd, [-0.016, 0]);
    K.shape(S, m, 'M-0.23 -0.4Q-0.23 -0.38 -0.2 -0.375H0.27Q0.32 -0.38 0.32 -0.41V-0.43H-0.22Z', sh, sd, [0, 0.025]);
    K.shape(S, m, 'M-0.17 -0.425V-0.45Q-0.17 -0.475 -0.14 -0.475H0.28Q0.325 -0.47 0.325 -0.44Q0.32 -0.42 0.29 -0.42Z', co, cd, [0, 0.022]); K.detail(S, m, 'M-0.2 -0.88L-0.15 -0.52', co, 1.1); };
  const P = (x: number, dir: 1 | -1, look: K.Winter, h: number) => { seat(x, dir); return K.personSide(car, { x: X(x), y: FL, ppm: PPM, dir, look, h }); };
  seat(-0.42, -1);
  const a = P(0.62, 1, K.winterLook(1), 1.66), b = P(2.2, -1, { ...K.winterLook(4), eyes: 'closed' }, 1.7), pole = g(car, { transform: `translate(0 ${FL}) scale(${PPM})` });
  K.line(pole, 'M3.72 -2.13V0', 0.055, m.out); K.line(pole, 'M3.72 -2.13V0', 0.033, '#D9DCE8'); K.line(pole, 'M3.712 -2.1V-0.02', 0.009, '#FFFFFF'); K.shape(pole, md, K.rr(3.68, -0.03, 0.08, 0.03, 0.01), '#A9AFC4', null);
  const s = K.personSide(car, { x: X(3.3), y: FL, ppm: PPM, look: K.winterLook(3), h: 1.78 });
  seat(6.62, 1);
  const y = (seat(4.72, 1), K.hero(car, { view: 'side', x: X(4.72), y: FL, ppm: PPM })), d = P(6.18, -1, K.winterLook(2), 1.66);
  const V = 190, wash = K.glow(svg, defs, 270, 560, 330, '#FFE9BE', 0.22, 150);
  const cam = camera(svg, [34, 88, W - 58, H - 103.1], [4, 26, W - 8, H - 14.2], DUR);
  return {
    draw(t: number) {
      cam(t); stars.forEach((q) => q.e.setAttribute('opacity', f(0.65 + 0.35 * Math.sin(t * 3 + q.p))));
      const D = V * (t + 0.0) + 14 * t * t; cityFar(D * 0.22); city(D * 0.45); earth(D); wall(D); bed(D);
      lampsIn.forEach(({ G, i }) => G.setAttribute('transform', `translate(${f(((((i * 128 - D * 1.0) % 1152) + 1152) % 1152) - 130)} 0)`)); spokes.forEach((q) => q.setAttribute('transform', `rotate(${f((D / (0.39 * PPM)) * 57.3)})`));
      const j = Math.sin(t * 7) * 0.25 + Math.sin(t * 11.3) * 0.15; car.setAttribute('transform', `translate(0 ${f(j)})`);
      straps.forEach((q, i) => q.setAttribute('transform', `rotate(${f(7 * Math.sin(t * 3.2 + i * 0.35))})`));
      const n = Math.sin(t * 2.2); a.draw({ legs: 'sit', near: 'phone', far: 'lap', head: 6 + n, t }); b.draw({ legs: 'sit', near: 'lap', far: 'lap', head: 13 + n * 2, t }); y.draw({ legs: 'sit', near: 'lap', far: 'lap', head: -2 + n * 1.5, t, wind: 0 }); d.draw({ legs: 'sit', near: 'lap', far: 'lap', head: 2 - n, t });
      s.draw({ near: { to: [0.4, -1.36], hand: 'lap', ang: -20 }, far: 'pocket', lean: 0.8 * n, t }); wash.setAttribute('opacity', '1');
    },
  };
}
