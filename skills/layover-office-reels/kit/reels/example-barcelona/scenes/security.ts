// s17 security — "So go early, and expect security checks."
// Side elevation of the checkpoint on the avenue at dusk: a short queue in winter coats, the traveller next at the table
// with their tan bag open for the guard, a visitor walking out through the metal detector towards a guard with a hand wand.
// Front plane 90 units per metre (adult = 155), avenue behind at 24, tower 7.
import { W, H, camera, smooth, clamp, lerp, DUR } from '../common.ts';
import * as K from './_bcn.ts';

const PPM = 90, Y = 662;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C } = K, defs = ink.defs, c = K.ctx(defs, PPM, 1.4), HZ = 600;
  const sky = K.duskSky(svg, defs, { horizon: HZ, seed: 31 });
  const F = g(svg, { filter: ink.filter }), hz = '#F6C6B4';
  // ---- the avenue beyond ----
  const far = g(F);
  K.foliage(far, defs, { x0: -40, x1: 600, y: 566, size: 24, seed: 5, fade: [hz, 0.45], line: 0.6, rise: (x) => 14 - Math.abs(x - 296) * 0.03 });
  const pal = K.palauNacional(far, defs, { x: 296, y: 556, ppm: 1.5, line: 0.75, fade: [hz, 0.2] });
  K.foliage(far, defs, { x0: -40, x1: 600, y: 584, size: 18, seed: 19, fade: [hz, 0.3], line: 0.6 });
  el('rect', { x: -80, y: HZ - 6, width: 720, height: 430, fill: K.linGrad(defs, [[0, '#F2D0B2'], [0.16, '#EBCFB6'], [0.5, '#E5C2AC'], [1, '#D8B0A1']]) }, F);
  K.shadow(far, defs, 92, HZ + 8, 50, 4, 0.35); K.venetianTower(F, defs, { x: 92, y: HZ + 6, ppm: 8.6, line: 1, fade: [hz, 0.14], side: { vx: 296, vy: 590 } });
  K.shadow(far, defs, 500, HZ + 8, 50, 4, 0.35); K.venetianTower(F, defs, { x: 500, y: HZ + 6, ppm: 8.6, line: 1, fade: [hz, 0.14], side: { vx: 296, vy: 590 } });
  const lamps = [[196, 14], [400, 14]].map(([x, p]) => K.lampPost(F, defs, { x, y: HZ + p, ppm: p * 1.7, h: 6.2, line: 0.9, fade: [hz, 0.12] }));
  const crowd = K.crowdBack(F, { seed: 12, phones: 0.25, rows: [{ y: HZ + 8, ppm: 15, x0: 128, x1: 600, gap: 13 }, { y: HZ + 16, ppm: 22, x0: 150, x1: 610, gap: 21 }], fade: () => [hz, 0.36] });
  // paving
  { let d = ''; for (const y of [622, 634, 650, 672, 700, 738, 788, 856, 940]) d += `M-80 ${y}H640`; for (let k = -9; k <= 9; k++) d += `M${296 + k * 34} 612L${296 + k * 190} 1000`; K.line(F, d, 0.7, '#C99C8C', { opacity: 0.5 }); }
  // crowd barriers behind the queue
  { const B = K.metreGroup(F, 0, Y - 14, PPM * 0.93), bc = K.ctx(defs, PPM, 1.1); for (const x of [-0.55, 1.62 - 0.02, 4.72]) { let bars = ''; for (let i = 1; i < 14; i++) bars += `M${f(x + i * 0.145)} -0.98V-0.24`; K.line(B, bars, 0.022, '#7D8398'); K.line(B, bars, 0.01, '#C9CEDA'); const fr = `M${f(x)} -0.06V-1Q${f(x)} -1.08 ${f(x + 0.08)} -1.08H${f(x + 1.95)}Q${f(x + 2.03)} -1.08 ${f(x + 2.03)} -1V-0.06M${f(x)} -0.22H${f(x + 2.03)}`; K.line(B, fr, 0.055, c.out); K.line(B, fr, 0.03, C.steel); for (const q of [0, 2.03]) { K.line(B, `M${f(x + q - 0.17)} -0.01H${f(x + q + 0.17)}`, 0.05, c.out); K.line(B, `M${f(x + q - 0.17)} -0.01H${f(x + q + 0.17)}`, 0.025, C.steel); } void bc; } }

  // ---- metal detector: far pillar and lintel, then the walker, then the near pillar ----
  const AX = 328, ar = K.metreGroup(F, AX, Y, PPM), D = '#D9DCE8', DD = '#AAB0C6', dx = 0.52, dy = -0.15;
  K.shape(ar, c, K.rr(dx - 0.11, -2.2 + dy, 0.22, 2.2, 0.03), '#C3C8D8', '#9CA3BC', [0.06, 0]);
  const mid = g(F), top = K.metreGroup(F, AX, Y, PPM);
  // ---- guards and people ----
  const guard = { ...K.HERO, skin: '#C98E69', hair: '#2E2320', style: 'short' as const, coat: '#4A5578', trousers: '#3E4460', shoes: '#38343E', scarf: undefined, bag: undefined, hat: '#3C4566', long: 0.8, mouth: 'neutral' as const };
  const q0 = K.personSide(mid, { x: 18, y: Y, ppm: PPM, look: K.winterLook(5), h: 1.66 }), q1 = K.personSide(mid, { x: 78, y: Y, ppm: PPM, look: K.winterLook(3), h: 1.8 });
  const you = K.hero(mid, { view: 'side', x: 142, y: Y, ppm: PPM, look: { bag: undefined } });
  const g1 = K.personSide(mid, { x: 272, y: Y - 7, ppm: PPM, dir: -1, look: guard, h: 1.76 });
  const badge = (x: number, y: number) => { const G = K.metreGroup(x < 400 ? mid : F, x, y, PPM); K.shape(G, c, K.rr(-0.06, -0.035, 0.12, 0.075, 0.015), '#FF8A45', '#DB6420', [0.02, 0.01], 0.011); K.line(G, 'M-0.055 0.0H0.055', 0.014, '#FFF6E6'); return G; };
  badge(273, Y - 7 - 1.25 * PPM * 1.02);
  // table with the open bag
  { const T = K.metreGroup(mid, 232, Y + 2, PPM), wd = '#F6EBDD', w2 = '#D8C6B4';
    K.shadow(T, defs, 0.05, 0, 0.72, 0.05, 0.36);
    for (const s of [-1, 1]) { K.shape(T, c, `M${s * 0.5 - 0.02} -0.72L${s * 0.55 - 0.02} 0H${s * 0.55 + 0.025}L${s * 0.5 + 0.025} -0.72Z`, C.steel, C.steelD, [0.015, 0]); }
    K.line(T, 'M-0.52 -0.22H0.52', 0.035, c.out); K.line(T, 'M-0.52 -0.22H0.52', 0.016, C.steel);
    K.shape(T, c, K.rr(-0.62, -0.78, 1.24, 0.07, 0.02), wd, w2, [0, 0.03]);
    K.shape(T, c, 'M0.2 -0.78L0.17 -0.88H0.56L0.53 -0.78Z', '#A3A6BC', '#8488A4', [0.05, 0]); K.shape(T, c, 'M0.27 -0.88V-0.935Q0.27 -0.95 0.29 -0.95H0.41Q0.43 -0.95 0.43 -0.935V-0.88Z', '#4B4F66', null, [0, 0], 0.011);   // tray with a phone
    // the tan bag, flap thrown back, a bunch of grapes inside
    const b = '#C08F63', b2 = K.shadeOf(b, 0.25); K.line(T, 'M-0.32 -0.9C-0.5 -0.96 -0.6 -0.84 -0.54 -0.79', 0.036, c.out); K.line(T, 'M-0.32 -0.9C-0.5 -0.96 -0.6 -0.84 -0.54 -0.79', 0.02, b);
    K.shape(T, c, 'M-0.34 -0.98Q-0.33 -1.13 -0.24 -1.16H-0.04Q0.04 -1.13 0.05 -0.98Z', K.lightOf(b, 0.15), b2, [0.03, 0.03]); K.detail(T, c, 'M-0.3 -1.0Q-0.29 -1.1 -0.22 -1.12H-0.06Q0.0 -1.1 0.01 -1.0', b, 1.1);
    for (const [x, y] of [[-0.25, -1.0], [-0.19, -1.03], [-0.13, -1.01], [-0.22, -0.97], [-0.16, -0.98]]) K.shape(T, c, K.ell(x, y, 0.033, 0.034), '#A9C987', '#7FA666', [0.01, 0.01], 0.009);
    K.shape(T, c, 'M-0.36 -0.97Q-0.145 -0.94 0.07 -0.97L0.055 -0.81Q0.05 -0.78 0.02 -0.78H-0.31Q-0.34 -0.78 -0.345 -0.81Z', b, b2, [0.05, 0.03]); K.detail(T, c, 'M-0.335 -0.945Q-0.145 -0.918 0.045 -0.945M-0.32 -0.8H0.03', b, 1.1); K.fill(T, K.rr(-0.16, -0.95, 0.03, 0.04, 0.008), c.out); }
  const gh = g(mid), ghM = K.metreGroup(gh, 0, 0, PPM, -1); K.hand(ghM, K.ctx(defs, PPM, 1.15), { pose: 'lap', at: [0, 0], ang: 20, skin: guard.skin, scale: 0.94 });   // the guard's hand on the bag's flap, over the bag
  const walk = K.personSide(mid, { x: AX, y: Y - 7, ppm: PPM, look: K.winterLook(2), h: 1.68 });
  const g2 = K.personSide(F, { x: 484, y: Y, ppm: PPM, dir: -1, look: { ...guard, skin: '#F0C5A4', hair: '#A87C54', style: 'ponytail' }, h: 1.7 });
  badge(484, Y - 1.25 * PPM);
  const wand = g(F);
  { const w = K.g(wand, { transform: `scale(${PPM})` }); K.shape(w, c, 'M-0.02 0.09L-0.022 -0.1Q-0.034 -0.13 -0.034 -0.17V-0.33Q-0.034 -0.37 0 -0.37Q0.034 -0.37 0.034 -0.33V-0.17Q0.034 -0.13 0.022 -0.1L0.02 0.09Q0 0.105 -0.02 0.09Z', '#5B6078', '#42465C', [0.014, 0]); K.line(w, 'M-0.012 -0.31V-0.18', 0.012, '#8A90AA');
    K.shape(w, c, 'M-0.036 0.045Q-0.045 0.0 -0.034 -0.035L0.03 -0.04Q0.044 -0.0 0.034 0.045Q0 0.06 -0.036 0.045Z', '#F0C5A4', '#D9AB8C', [0.01, 0.008], 0.012); K.line(w, 'M-0.034 0.018H0.004M-0.037 -0.01H0.004', 0.007, '#9A7460'); }
  const led = K.glow(wand, defs, 0, -14.5, 7, '#8FE08A', 0.95); K.fill(wand, K.ell(0, -14.5, 1.3, 1.3), '#8FE08A');
  // near pillar and lintel over the walker
  K.shape(top, c, `M-0.11 -2.2L${dx - 0.11} ${-2.2 + dy}H${dx + 0.11}L0.11 -2.2Z`, '#EEF0F6', D, [0, 0.03]);
  K.shape(top, c, `M0.11 -2.2L${dx + 0.11} ${-2.2 + dy}V${-1.95 + dy}L0.11 -1.95Z`, '#B6BCD0', DD, [0.03, 0]);
  const pil = top; K.shadow(pil, defs, 0.06, 0, 0.34, 0.045, 0.4);
  K.shape(pil, c, K.rr(-0.11, -2.2, 0.22, 2.2, 0.03), D, DD, [0.07, 0]); K.shape(pil, c, K.rr(-0.16, -0.05, 0.32, 0.05, 0.015), '#8488A4', '#6C7190', [0.05, 0]);
  K.detail(pil, c, 'M-0.11 -1.95H0.11M-0.065 -1.86V-0.2M0.065 -1.86V-0.2M-0.11 -0.14H0.11', D, 1.1); K.shape(pil, c, K.rr(-0.075, -2.13, 0.15, 0.11, 0.015), '#4B4F66', null, [0, 0], 0.011);
  const lights = Array.from({ length: 9 }, (_, i) => K.fill(pil, K.rr(-0.035, -1.8 + i * 0.175, 0.07, 0.09, 0.02), '#A9C987')), okl = K.fill(pil, K.ell(0, -2.085, 0.032, 0.032), '#8FE08A');

  const cam = camera(svg, [-8, 60, W - 38, H - 53.3], [30, 66, W - 38, H - 53.3], DUR);
  return {
    draw(t: number) {
      cam(t); sky(t); pal.lit(0.6 + 0.25 * Math.sin(t * 1.6)); lamps.forEach((l, i) => l.lit(0.75 + 0.07 * Math.sin(t * 3 + i))); crowd(t);
      const s = Math.sin(t * 2.4);
      q0.draw({ near: 'phone', far: 'pocket', head: 5, t }); q1.draw({ near: 'pocket', far: 'pocket', lean: 0.6 * s, head: -2 + s * 2, t }); you.draw({ near: 'pocket', far: 'down', head: 6 * smooth(0.2, 0.8, t) + s, t });
      const dig = Math.sin(t * 6) * 0.018;
      g1.draw({ near: { to: [0.4, -1.03 + dig], hand: 'lap', ang: 22 }, far: { to: [0.33, -1.0 - dig], hand: 'lap', ang: 20 }, lean: 5, head: 7, t }); gh.setAttribute('transform', `translate(${f(g1.handAt[0] + 1)} ${f(g1.handAt[1])})`);
      const wx = lerp(AX + 14, AX + 88, clamp(t / DUR, 0, 1)); walk.draw({ x: wx, legs: 'walk', u: (wx - AX - 14) / (K.STRIDE.walk * PPM) + 0.02, wind: 0, lean: 2, t });
      const swp = Math.sin(t * 3.4 - 0.8), hand: K.P = [0.36, -1.13 + swp * 0.09]; g2.draw({ near: { to: hand, hand: 'lap', ang: -12 }, far: 'down', head: 3, t });
      const [hx, hy] = g2.handAt; wand.setAttribute('transform', `translate(${f(hx - 4)} ${f(hy - 1)}) rotate(${f(-52 + swp * 10)})`);
      const bl = 0.35 + 0.65 * Math.max(0, Math.sin(t * 12)); led.setAttribute('opacity', f(bl));
      const on = smooth(0.1, 0.9, t) * 9; lights.forEach((l, i) => l.setAttribute('fill', 8 - i < on ? '#7CCB6E' : '#B9C3C4')); okl.setAttribute('fill', on > 8 ? '#8FE08A' : '#D9DCE8');
    },
  };
}
