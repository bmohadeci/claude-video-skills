// s18 noglass — "Leave glass and cans at home."
// Close objects at one scale (15 units per cm): a glass bottle of still water and a plain soft-drink can on a stone ledge.
// A red X lands on each with its word, they slide back, and a paper bag of green grapes (the snack you can bring) stays.
import { W, H, camera, smooth, clamp, lerp, DUR } from '../common.ts';
import * as K from './_bcn.ts';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C } = K, defs = ink.defs, r = K.seeded(23);
  // ---- soft evening avenue behind ----
  const bl = el('filter', { id: 'soft', x: '-5%', y: '-5%', width: '110%', height: '110%' }, defs); el('feGaussianBlur', { stdDeviation: 1.5 }, bl);
  const B = g(svg, { filter: 'url(#soft)' }), hz: [string, number] = ['#F4C4B6', 0.42], sky = K.duskSky(B, defs, { horizon: 596, seed: 9 });
  K.foliage(B, defs, { x0: -20, x1: 560, y: 572, size: 24, seed: 5, fade: hz, line: 0.6 });
  K.palauNacional(B, defs, { x: 270, y: 560, ppm: 1.35, detail: 'small', fade: hz });
  K.foliage(B, defs, { x0: -20, x1: 560, y: 590, size: 20, seed: 15, fade: ['#F4C4B6', 0.3], line: 0.6 });
  for (const x of [26, 514]) K.venetianTower(B, defs, { x, y: 604, ppm: 7.4, fade: ['#F4C4B6', 0.3] });
  const bokeh = [[92, 470, 16], [150, 520, 11], [214, 498, 9], [330, 508, 12], [392, 478, 15], [448, 526, 10], [270, 454, 8], [118, 552, 9], [420, 556, 8]].map(([x, y, q]) => { const G = g(svg); K.fill(G, K.ell(x, y, q, q), '#FFE9B8', { opacity: 0.55 }); K.line(G, K.ell(x, y, q, q), 0.8, '#FFF6DE', { opacity: 0.8 }); return G; });
  // ---- stone ledge ----
  const F = g(svg, { filter: ink.filter }), c = K.ctx(defs, 1, 1.6), cs = K.ctx(defs, 1, 1.15);
  el('rect', { x: -60, y: 584, width: 660, height: 190, fill: K.linGrad(defs, [[0, '#F0D8B8'], [1, '#F8E6CB']]) }, F); K.line(F, 'M-60 584H600', 1.4, c.out); K.line(F, 'M-60 587H600', 1.6, '#FFF6E4');
  K.line(F, 'M122 588L58 774M436 588L500 774', 0.9, '#D3B08A'); { let d = ''; for (let i = 0; i < 60; i++) d += `M${f(r(-40, 580))} ${f(r(600, 768))}h${f(r(1, 5))}`; K.line(F, d, 1.1, '#DDBE98', { opacity: 0.8 }); }
  K.shape(F, c, 'M-60 774H600V800H-60Z', '#E9CBA4', '#D3AF86', [0, 12], 1.4); el('rect', { x: -60, y: 800, width: 660, height: 240, fill: K.linGrad(defs, [[0, '#D3AF88'], [0.2, '#E2C29C'], [1, '#D9B68E']]) }, F); K.line(F, 'M-60 800H600', 1.3, c.out);
  K.line(F, 'M-60 868H600M120 800V868M392 800V868M250 868V960M500 868V960', 1, '#BC946C');

  // ---- objects: origin at the foot, in cm × 15 ----
  const bottle = () => {
    const G = g(F), body = `M-50 -12Q-50 0 -40 2Q0 8 40 2Q50 0 50 -12V-196C50 -232 27 -244 26 -276V-298H-26V-276C-27 -244 -50 -232 -50 -196Z`;
    const water = 'M-39 -30Q-39 -20 -30 -18Q0 -13 30 -18Q39 -20 39 -30V-193C38 -206 35 -215 30 -224Q0 -218 -30 -224C-35 -215 -38 -206 -39 -193Z', ed = '#4E8FA8';
    K.shadow(G, defs, 14, 0, 74, 11, 0.5); K.glow(G, defs, 52, 6, 44, '#DDF1FA', 0.85, 7);
    // thick glass: tinted walls and a heavy base round the water
    K.fill(G, body, '#C3E1E6'); K.fill(G, 'M34 2.8L40 2Q50 0 50 -12V-196C50 -232 27 -244 26 -276V-298H18V-276C19 -240 42 -228 42 -194V-14Q42 -2 34 2.8Z', '#8FC0CC');
    K.fill(G, 'M-20 -276V-292H18V-276C19 -256 27 -244 33 -231Q0 -225 -33 -231C-27 -244 -20 -256 -20 -276Z', '#EEF8FA');
    K.fill(G, water, '#A9D6EE'); K.fill(G, 'M18 -16.4Q26 -17.2 30 -18Q39 -20 39 -30V-193C38 -206 35 -215 30 -224Q26 -223 20 -222Q27 -200 27 -180V-34Q27 -20 18 -16.4Z', '#7DB7DC');
    K.shape(G, cs, K.ell(0, -224, 30, 4.8), '#D5EEF9', '#A9D6EE', [0, 3], 0.9); K.line(G, water, 1, ed);
    K.fill(G, 'M-41 -9Q0 1 41 -9Q40 -4 34 -2.6Q0 3 -34 -2.6Q-40 -4 -41 -9Z', '#7FB3C2'); K.line(G, 'M-34 -11.5Q0 -4.5 20 -9', 2.6, '#FFFFFF'); K.line(G, 'M28 -10.5L34 -12', 2.6, '#FFFFFF');
    // glass highlights: one long hard streak, a broken one on the far wall, the neck and shoulder
    K.fill(G, 'M-34 -40V-184Q-33 -200 -28 -210L-19 -207Q-24 -196 -24 -182V-40Q-29 -35 -34 -40Z', '#FFFFFF', { opacity: 0.92 }); K.fill(G, K.rr(-19, -150, 3.6, 98, 1.8), '#FFFFFF', { opacity: 0.75 });
    K.line(G, 'M45.5 -34V-128M45.5 -142V-160', 2.4, '#FFFFFF', { opacity: 0.9 }); K.line(G, 'M-46 -30V-190', 1.8, '#F4FCFD', { opacity: 0.9 }); K.line(G, 'M-15 -272V-288M-19 -252Q-23 -243 -29 -235', 3.4, '#FFFFFF');
    { let d = ''; for (const [x, y, q] of [[12, -60, 2.4], [18, -92, 1.7], [6, -46, 2], [20, -150, 1.4], [10, -186, 1.8]]) d += K.ell(x, y, q, q); K.line(G, d, 0.8, '#F4FCFF'); }
    // moulded water drop on the glass
    { const d = 'M3 -152C14 -134 21 -124 21 -112A18 18 0 0 1 -15 -112C-15 -124 -8 -134 3 -152Z'; K.line(G, d, 2.8, '#F6FDFF'); K.line(G, d, 0.9, ed); K.line(G, 'M-6 -110A9.5 9.5 0 0 0 1 -101', 1.8, '#F6FDFF'); }
    K.line(G, body, 1.7, '#3F4A58');
    // rolled lip, rubber seal, china stopper and the steel wire bail
    const wire = (d: string) => { K.line(G, d, 4.4, '#4A4E60'); K.line(G, d, 2.4, '#D8DCE6'); };
    K.shape(G, cs, K.rr(-30, -304, 60, 11, 5), '#D9EEF1', '#8FC0CC', [6, 3], 1.4); K.line(G, 'M-22 -300H-4', 2, '#FFFFFF');
    K.shape(G, cs, K.rr(-23, -311, 46, 7.5, 3), '#D9765A', '#B4573F', [6, 2], 1.2);
    K.shape(G, cs, 'M-23 -311V-321Q-21 -338 0 -339Q21 -338 23 -321V-311Z', '#FFFBF4', '#D3D3DE', [9, 3], 1.4); K.line(G, 'M-14 -319Q-12 -329 -4 -332', 2.6, '#FFFFFF');
    wire('M-28 -282V-306Q-28 -324 -20 -324M28 -282V-306Q28 -324 20 -324'); K.fill(G, K.ell(-20, -324, 3, 3) + K.ell(20, -324, 3, 3), '#4A4E60');
    wire('M-28 -282Q0 -275 28 -282'); wire('M-28 -282C-35 -262 -22 -252 0 -251C22 -252 35 -262 28 -282'); K.shape(G, cs, K.ell(-28, -282, 4, 4) + K.ell(28, -282, 4, 4), '#D8DCE6', '#A2A8BC', [1, 1], 1.1);
    return G;
  };
  const can = () => {
    const G = g(F), col = '#F19C82', cd = '#D67862', body = 'M-43 -5C-49 -10 -49.5 -13 -49.5 -18V-141C-49.5 -150 -44 -157 -40 -164H40C44 -157 49.5 -150 49.5 -141V-18C49.5 -13 49 -10 43 -5Q0 5 -43 -5Z';
    K.shadow(G, defs, 13, -1, 72, 10, 0.5); K.shape(G, c, body, col, cd, [17, 0]);
    K.fill(G, 'M-49 -44C-20 -60 14 -30 49 -50V-18C49 -13 48.5 -10 43 -5.6Q0 4.4 -43 -5.6C-48.5 -10 -49 -13 -49 -18Z', '#FFF3E4', { opacity: 0.95 }); K.fill(G, 'M32 -44Q41 -45.6 49 -50V-18C49 -13 48.5 -10 43 -5.6Q38 -4.4 32 -3.4Z', '#DCCABB'); K.line(G, 'M-49 -44C-20 -60 14 -30 49 -50', 1.1, '#9C5A48');
    { let d = '', h = ''; for (const [x, y, q] of [[-14, -74, 6], [6, -92, 9], [24, -70, 4.5], [-22, -104, 4], [18, -118, 5.5], [-6, -124, 3.6], [-28, -80, 3], [30, -96, 3]]) { d += K.ell(x, y, q, q); h += `M${f(x - q * 0.5)} ${f(y - q * 0.1)}A${f(q * 0.55)} ${f(q * 0.55)} 0 0 1 ${f(x)} ${f(y - q * 0.55)}`; } K.fill(G, d, '#FFF3E4', { opacity: 0.4 }); K.line(G, d, 1.1, '#FFF6EA'); K.line(G, h, 1.2, '#FFFFFF'); }
    K.fill(G, K.rr(-40, -140, 7, 116, 3.5), '#FFFFFF', { opacity: 0.6 }); K.detail(G, c, 'M-49 -141Q0 -132 49 -141', col);
    K.shape(G, c, 'M-40 -164Q-49 -150 -49 -146Q0 -136 49 -146Q49 -150 40 -164Z', '#D5D9E4', '#A2A8BC', [16, 0], 1.2);
    K.shape(G, c, K.ell(0, -165, 41, 7.6), '#E9ECF3', '#B4BACC', [0, 3]); K.shape(G, cs, K.ell(0, -164.4, 35.5, 5.4), '#C2C7D6', '#DDE1EB', [0, 2.4], 0.9);
    K.shape(G, cs, K.ell(3, -164.6, 13, 2.6), '#EEF0F6', '#A2A8BC', [0, 1], 0.9); K.line(G, K.ell(9, -164.4, 4, 1), 0.8, '#5E6378');
    return G;
  };
  const bag = () => {
    const G = g(F), kr = '#E2BC8E', kd = '#C49A6C', gr = '#A9C987', gd = '#7FA666';
    K.shadow(G, defs, 16, 1, 132, 13, 0.5);
    K.shape(G, c, 'M-92 -196L-84 -206L-70 -198L-54 -207L-36 -199L-16 -208L4 -200L26 -208L46 -199L64 -207L80 -199L92 -204L90 -160H-90Z', kd, '#A97F55', [0, -20]);
    // stem, leaf and the bunch
    K.shape(G, c, K.tube([[-6, -226], [-2, -258], [-12, -276]], [7, 6, 8], true, true), '#A98256', '#86643E', [2, 0]);
    const grape = (x: number, y: number, q: number) => { K.shape(G, cs, K.ell(x, y, q, q * 1.08), gr, gd, [q * 0.34, q * 0.34], 1.4); K.fill(G, K.ell(x - q * 0.34, y - q * 0.42, q * 0.24, q * 0.16), '#F3FBDF', { opacity: 0.95 }); K.line(G, `M${f(x + q * 0.6)} ${f(y + q * 0.35)}A${f(q * 0.7)} ${f(q * 0.7)} 0 0 1 ${f(x + q * 0.1)} ${f(y + q * 0.74)}`, 1, '#CFE6AE'); };
    for (const [x, y] of [[-26, -240], [16, -242], [-48, -222], [-6, -226], [38, -224], [-62, -200], [-28, -204], [16, -206], [58, -202], [-44, -184], [-4, -186], [38, -184]]) grape(x, y, 19.5);
    K.shape(G, c, 'M-2 -254C14 -284 44 -286 62 -272C56 -254 34 -240 4 -246Z', '#8FB07A', '#6F9263', [4, 6]); K.detail(G, c, 'M4 -250Q30 -262 56 -271M22 -258L28 -272M34 -262L42 -253M42 -266L48 -274', '#8FB07A', 1.2);
    // kraft bag front with a rolled, pinked rim
    K.shape(G, c, 'M-96 -176L-88 -4Q-88 3 -80 3H80Q88 3 88 -4L96 -176Z', kr, kd, [20, 0]);
    K.fill(G, 'M56 -172L52 3H80Q88 3 88 -4L96 -176Z', '#D3A978', { opacity: 0.55 }); K.detail(G, c, 'M56 -170L52 2M-86 -10Q-62 -26 -58 0M88 -10Q74 -22 70 0M-92 -140Q-70 -132 -64 -112M-90 -120Q-78 -114 -74 -104', kr, 1.2);
    K.shape(G, c, 'M-100 -190L-88 -183L-74 -191L-60 -183L-45 -191L-30 -183L-15 -191L0 -183L15 -191L30 -183L45 -191L60 -183L74 -191L88 -183L100 -190L97 -164Q0 -154 -97 -164Z', '#EFD0A6', '#D3A978', [6, 9]); K.detail(G, c, 'M-94 -171Q0 -161 94 -171', '#EFD0A6', 1.2);
    // hand-drawn bunch on the front
    { let d = 'M-4 -112Q-3 -122 5 -127'; for (const [x, y] of [[-24, -102], [-4, -103], [16, -102], [-14, -86], [6, -86], [-4, -70]]) d += K.ell(x, y, 9, 9); K.line(G, d, 2, '#8A6242'); K.line(G, 'M-2 -116Q12 -130 26 -120Q14 -108 -2 -116', 1.8, '#8A6242'); }
    return G;
  };
  const obj = (G: SVGGElement, cy: number, L: number) => {   // red X that draws on, moves with its object
    const X = g(G), d = [`M${-L} ${cy - L}Q${-L * 0.1} ${cy - L * 0.06} ${L} ${cy + L}`, `M${L} ${cy - L}Q${L * 0.06} ${cy + L * 0.06} ${-L} ${cy + L}`], mk = (w: number, col: string) => d.map((q) => K.line(X, q, w, col, { pathLength: 1, 'stroke-dasharray': '1 1.3' })), a = mk(20, '#FFF6E6'), b = mk(13, '#E5482D');
    return (t: number, t0: number) => [a, b].forEach((s) => s.forEach((p, i) => { const u = smooth(0, 0.13, t - t0 - i * 0.1); p.setAttribute('stroke-dashoffset', f(1.001 * (1 - u))); p.setAttribute('opacity', u > 0 ? '1' : '0'); }));
  };
  const b1 = bottle(), x1 = obj(b1, -150, 62), c1 = can(), x2 = obj(c1, -84, 56), gb = bag();
  const tick = g(svg); K.shape(tick, c, K.ell(0, 0, 21, 21), '#7FA666', '#668C52', [3, 3]); K.line(tick, 'M-9.5 0.5L-2.6 7.6L10 -7', 5, '#FFFBF1');
  const cam = camera(svg, [0, 0, W, H], [17, 34, W - 34, H - 60.4], DUR);
  return {
    draw(t: number) {
      cam(t); sky(t); bokeh.forEach((b, i) => b.setAttribute('opacity', f(0.75 + 0.25 * Math.sin(t * 3 + i * 1.9))));
      const e = smooth(1.12, 1.52, t), wob = (q: number) => (q > 0 && q < 0.5 ? Math.sin(q * 26) * 2.4 * Math.exp(-q * 9) : 0), intro = 1 - Math.pow(1 - clamp((t + 0.12) / 0.4, 0, 1), 3);
      const put = (G: Element, x: number, y: number, s: number, rot: number) => G.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})`);
      put(b1, lerp(lerp(150, 168, intro), 92, e), lerp(650, 616, e), lerp(1, 0.66, e), wob(t - 0.33)); put(c1, lerp(lerp(408, 384, intro), 452, e), lerp(650, 616, e), lerp(1, 0.66, e), wob(t - 0.76));
      x1(t, 0.31); x2(t, 0.74);
      const q = clamp((t - 1.2) / 0.36, 0, 1), o = 1 - Math.pow(1 - q, 3); gb.setAttribute('display', t < 1.18 ? 'none' : 'inline'); put(gb, 270, 662 - 26 * Math.sin(Math.min(1, q * 1.15) * Math.PI) * (1 - q), lerp(0.55, 1, o) + 0.05 * Math.sin(q * Math.PI), 0); gb.setAttribute('opacity', f(clamp(q / 0.25, 0, 1)));
      const k = clamp((t - 1.52) / 0.18, 0, 1), s = k <= 0 ? 0 : 0.5 + 0.5 * k + 0.25 * Math.sin(k * Math.PI); tick.setAttribute('transform', `translate(352 452) scale(${f(Math.max(0.001, s))})`); tick.setAttribute('display', k > 0 ? 'inline' : 'none');
    },
  };
}
