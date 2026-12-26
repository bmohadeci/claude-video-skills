// s13 — a quiet beach at night: stars, a slim moon and its path on calm water, karst silhouettes,
// sky lanterns rising, warm bungalow windows, a couple sitting on the sand. Pale ink on indigo.
import { el, f, pt, type Vec } from '../../../../lib/ink.ts';
import { spring, seeded, pendulum } from '../../../../lib/motion.ts';
import { W, H, SP, TANG, smoothPath, camera, DUR, priceTag, TAG_T, lerp, smooth } from '../common.ts';
import { g, karst, palm, oval, type P } from './_c-kit.ts';

const HORIZON = 500, SHORE = 646;
const INK = '#E9E2CF', PAPERN = '#222a4e', ROCK = '#1a2246', SEA = '#1d2a55', SEA_NEAR = '#18234a', SAND = '#3a3d61', WARM = '#FFC56B';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(1313), defs = ink.defs;
  const sky = el('linearGradient', { id: 'nt-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#0c1229' }, sky);
  el('stop', { offset: 0.65, 'stop-color': '#1b2550' }, sky);
  el('stop', { offset: 1, 'stop-color': '#2e3a6c' }, sky);
  const moonGlow = el('radialGradient', { id: 'nt-mg' }, defs);
  el('stop', { offset: 0, 'stop-color': '#F6EFD9', 'stop-opacity': 0.42 }, moonGlow);
  el('stop', { offset: 1, 'stop-color': '#F6EFD9', 'stop-opacity': 0 }, moonGlow);
  const warm = el('radialGradient', { id: 'nt-warm' }, defs);
  el('stop', { offset: 0, 'stop-color': WARM, 'stop-opacity': 0.8 }, warm);
  el('stop', { offset: 1, 'stop-color': WARM, 'stop-opacity': 0 }, warm);
  el('rect', { x: -60, y: -60, width: W + 120, height: HORIZON + 62, fill: 'url(#nt-sky)' }, svg);

  const scene = g(svg, { filter: ink.filter, style: `color:${INK}` });
  const starL = g(scene), moonL = g(scene), farL = g(scene), seaL = g(scene), rockL = g(scene), pathL = g(scene),
    beachL = g(scene), hutL = g(scene), lanternL = g(scene), coupleL = g(scene), palmL = g(scene);

  // ---- stars (twinkling dots, a few with crosses)
  const stars = Array.from({ length: 150 }, () => {
    const y = Math.pow(rnd(0, 1), 1.4) * (HORIZON - 40) - 20, big = rnd(0, 1) < 0.08;
    return { x: rnd(-40, W + 40), y, r: big ? 1.4 : rnd(0.45, 0.95), ph: rnd(0, 6.28), sp: rnd(1.2, 3.4), big, n: el('path', { fill: INK, stroke: big ? INK : 'none', 'stroke-width': SP * 0.4 }, starL) };
  });

  // ---- the moon: a slim crescent with a soft glow
  const MX = 404, MY = 178;
  el('circle', { cx: MX, cy: MY, r: 90, fill: 'url(#nt-mg)' }, moonL);
  const cp = el('clipPath', { id: 'nt-moon' }, defs); el('circle', { cx: MX, cy: MY, r: 22 }, cp);
  el('circle', { cx: MX, cy: MY, r: 22, fill: '#2a3466', opacity: 0.6 }, moonL);
  el('path', { d: `M${MX - 22} ${MY} a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0Z M${MX - 30} ${MY - 8} a22 22 0 1 1 44 0 a22 22 0 1 1 -44 0Z`, fill: '#F6EFD9', 'fill-rule': 'evenodd', 'clip-path': 'url(#nt-moon)' }, moonL);
  el('circle', { cx: MX, cy: MY, r: 22, fill: 'none', stroke: INK, 'stroke-width': SP * 0.5, opacity: 0.4 }, moonL);

  // ---- far karsts (diluted) and the sea
  const far = g(farL, { opacity: 0.55 });
  [[[180, HORIZON], [188, 484], [200, 470], [214, 474], [222, HORIZON]], [[300, HORIZON], [306, 480], [320, 466], [336, 462], [348, 478], [356, HORIZON]]]
    .forEach((pts) => el('path', { d: smoothPath(pts as P[], false) + 'Z', fill: '#26305c', stroke: INK, 'stroke-width': SP * 0.6 }, far));
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON} L${W + 60} ${SHORE + 10} L-60 ${SHORE + 10}Z`, fill: SEA }, seaL);
  el('path', { d: `M-60 ${HORIZON + 70} L${W + 60} ${HORIZON + 70} L${W + 60} ${SHORE + 10} L-60 ${SHORE + 10}Z`, fill: SEA_NEAR }, seaL);
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON}`, stroke: INK, 'stroke-width': SP * 0.8, opacity: 0.7, fill: 'none' }, seaL);
  // the moon's glow on the water
  el('ellipse', { cx: MX, cy: HORIZON + 70, rx: 70, ry: 90, fill: 'url(#nt-mg)' }, seaL);

  karst(rockL, defs, 'nt-k0', rnd, [[-40, 506], [-40, 340], [-20, 318], [6, 300], [32, 292], [56, 300], [74, 322], [86, 352], [96, 388], [110, 424], [124, 460], [136, 490], [142, 506]], 506, { shade: 'right', crown: 26, fill: ROCK, ink: INK, detail: 0.7, notchFill: '#0b1026' });
  karst(rockL, defs, 'nt-k1', rnd, [[448, 504], [452, 476], [460, 448], [472, 424], [490, 412], [510, 414], [526, 428], [540, 452], [560, 480], [580, 504]], 504, { shade: 'left', crown: 16, fill: ROCK, ink: INK, detail: 0.5, notchFill: '#0b1026' });
  // the karsts' dark reflections
  el('path', { d: smoothPath([[-40, 506], [30, 560], [90, 548], [142, 506]], false) + 'Z', fill: '#121a38', opacity: 0.6 }, rockL);
  el('path', { d: smoothPath([[448, 504], [500, 540], [580, 504]], false) + 'Z', fill: '#121a38', opacity: 0.6 }, rockL);

  // ---- moon path: a column of glinting strokes that shimmer
  const glints = Array.from({ length: 70 }, () => {
    const y = HORIZON + 4 + Math.pow(rnd(0, 1), 1.3) * (SHORE - HORIZON - 6), u = (y - HORIZON) / (SHORE - HORIZON);
    return { y, u, x: MX + rnd(-1, 1) * (10 + u * 60), len: 4 + u * 20, ph: rnd(0, 6.28), n: el('path', { fill: 'none', stroke: '#F6EFD9', 'stroke-linecap': 'round', 'stroke-width': f(SP * (0.5 + u * 0.9)) }, pathL) };
  });
  const darkRip = Array.from({ length: 40 }, () => ({ x: rnd(-40, W + 40), y: rnd(HORIZON + 10, SHORE), n: el('path', { fill: 'none', stroke: INK, 'stroke-width': SP * 0.4, opacity: 0.35, 'stroke-linecap': 'round' }, pathL) }));

  // ---- beach: moonlit sand, the wash sliding up and back
  el('path', { d: `M-60 ${SHORE} Q140 ${SHORE - 6} 300 ${SHORE + 2} Q440 ${SHORE + 8} ${W + 60} ${SHORE - 2} L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: SAND, stroke: INK, 'stroke-width': SP * 0.8 }, beachL);
  const wash = el('path', { fill: 'none', stroke: '#F6EFD9', 'stroke-width': SP * 1.1, 'stroke-linecap': 'round', opacity: 0.85 }, beachL);
  const wash2 = el('path', { fill: 'none', stroke: INK, 'stroke-width': SP * 0.45, opacity: 0.6, 'stroke-linecap': 'round' }, beachL);
  const grains: string[] = []; for (let i = 0; i < 110; i++) grains.push(`M${f(rnd(-30, W + 30))} ${f(rnd(SHORE + 14, H + 20))} l0.6 0.2`);
  el('path', { d: grains.join(' '), fill: 'none', stroke: INK, 'stroke-width': SP * 0.5, opacity: 0.5 }, beachL);

  const prints: string[] = []; for (let k = 0; k < 12; k++) { const x = 300 + k * 9 + (k % 2) * 5, y = 940 - k * 20; prints.push(oval(x, y, 2.4 - k * 0.08, 1.3 - k * 0.04)); }
  el('path', { d: prints.join(' '), fill: '#2a2c4c' }, beachL);
  const shells: string[] = []; for (let i = 0; i < 6; i++) { const x = rnd(40, 500), y = rnd(780, 930); shells.push(`M${f(x - 4)} ${f(y)} Q${f(x)} ${f(y - 6)} ${f(x + 4)} ${f(y)}Z M${f(x)} ${f(y - 5)} l0 5 M${f(x - 2)} ${f(y - 4)} l-1 4 M${f(x + 2)} ${f(y - 4)} l1 4`); }
  el('path', { d: shells.join(' '), fill: '#4a4d72', stroke: INK, 'stroke-width': SP * 0.45, opacity: 0.8 }, beachL);
  // ---- bungalows on the left shore with warm windows, palms behind
  const palmA = palm(hutL, rnd, [26, 640], [8, 520], -14, 8, 0.9, { fill: PAPERN, ink: INK });
  const palmB = palm(hutL, rnd, [128, 650], [150, 548], 10, 7, 0.75, { fill: PAPERN, ink: INK });
  [[-30, 600, 70], [64, 616, 56]].forEach(([x, y, w]) => {
    el('circle', { cx: x + w / 2, cy: y + 26, r: w * 0.9, fill: 'url(#nt-warm)', opacity: 0.55 }, hutL);
    el('path', { d: `M${x} ${y + 12} L${x + w} ${y + 12} L${x + w} ${y + 46} L${x} ${y + 46}Z`, fill: PAPERN, stroke: INK, 'stroke-width': SP * 0.8 }, hutL);
    el('path', { d: `M${x - 10} ${y + 14} L${x + w / 2} ${y - 16} L${x + w + 10} ${y + 14}Z`, fill: '#2d3360', stroke: INK, 'stroke-width': SP * 0.8, 'stroke-linejoin': 'round' }, hutL);
    const th: string[] = []; for (let k = 0; k < w + 20; k += 3) th.push(`M${f(x - 10 + k)} ${f(y + 14 - Math.min(k, w + 20 - k) * (30 / (w + 20)) * 2 + 2)} l0 ${f(rnd(4, 8))}`);
    el('path', { d: th.join(' '), fill: 'none', stroke: INK, 'stroke-width': SP * 0.35, opacity: 0.7 }, hutL);
    el('path', { d: `M${x + 8} ${y + 20} L${x + 22} ${y + 20} L${x + 22} ${y + 34} L${x + 8} ${y + 34}Z M${x + w - 24} ${y + 20} L${x + w - 10} ${y + 20} L${x + w - 10} ${y + 34} L${x + w - 24} ${y + 34}Z`, fill: WARM, stroke: INK, 'stroke-width': SP * 0.5 }, hutL);
    el('path', { d: `M${x + 15} ${y + 20} l0 14 M${x + 8} ${y + 27} l14 0 M${x + w - 17} ${y + 20} l0 14 M${x + w - 24} ${y + 27} l14 0`, fill: 'none', stroke: INK, 'stroke-width': SP * 0.4 }, hutL);
  });

  // ---- sky lanterns: paper bodies glowing from inside, drifting up
  const lanterns = [
    { x: 150, y0: 390, v: 6.5, s: 1.1, ph: 0.2 },
    { x: 214, y0: 470, v: 8, s: 1.4, ph: 1.4 },
    { x: 300, y0: 240, v: 5, s: 0.85, ph: 2.7 },
    { x: 104, y0: 600, v: 10, s: 1.5, ph: 0.9 },
  ].map((L) => ({ ...L, glow: el('circle', { r: 26 * L.s, fill: 'url(#nt-warm)' }, lanternL), body: el('path', { fill: '#FFD38A', stroke: '#7a4a1c', 'stroke-width': SP * 0.5, 'stroke-linejoin': 'round' }, lanternL), seam: el('path', { fill: 'none', stroke: '#b9732e', 'stroke-width': SP * 0.35 }, lanternL), sway: pendulum(3, 0.6) }));

  // ---- the couple sitting on the sand, seen from behind, looking out at the moon path
  const cp0: Vec = [268, 708];
  coupleL.setAttribute('transform', 'translate(268 702) scale(1.35) translate(-268 -708)');
  const glowSand = el('ellipse', { cx: 318, cy: 712, rx: 46, ry: 14, fill: 'url(#nt-warm)', opacity: 0.7 }, coupleL);
  // a small lantern jar on the sand beside them
  el('path', { d: 'M314 694 L324 694 L326 712 L312 712Z', fill: '#FFD38A', stroke: INK, 'stroke-width': SP * 0.6 }, coupleL);
  el('path', { d: 'M313 694 q6 -6 12 0', fill: 'none', stroke: INK, 'stroke-width': SP * 0.6 }, coupleL);
  const flame = el('path', { fill: '#FFF2C4' }, coupleL);
  const C = g(coupleL);
  const towel = el('path', { fill: TANG, opacity: 0.75, stroke: INK, 'stroke-width': SP * 0.6 }, C);
  const himT = el('path', { fill: '#2b3463', stroke: INK, 'stroke-width': SP * 0.8, 'stroke-linejoin': 'round' }, C);
  const himH = el('path', { fill: PAPERN, stroke: INK, 'stroke-width': SP * 0.8 }, C);
  const himHair = el('path', { fill: '#0e1430' }, C);
  const herT = el('path', { fill: '#9a4a36', stroke: INK, 'stroke-width': SP * 0.8, 'stroke-linejoin': 'round' }, C);
  const herH = el('path', { fill: PAPERN, stroke: INK, 'stroke-width': SP * 0.8 }, C);
  const herHair = el('path', { fill: '#0e1430', stroke: INK, 'stroke-width': SP * 0.35 }, C);
  const hisArm = el('path', { fill: 'none', stroke: INK, 'stroke-width': SP * 0.8, 'stroke-linecap': 'round' }, C);
  const hisArmIn = el('path', { fill: 'none', stroke: INK, 'stroke-width': SP * 0.8, 'stroke-linecap': 'round' }, C);
  const tilt = spring(5, 2.2, 0.15), hairS = spring(12, 2.4);

  const tag = priceTag(svg, { text: 'CLIFFS OR SAVINGS?', x: 270, y: 330, t0: TAG_T, size: 32, rot: -3 });
  const cam = camera(svg, [0, 0, W, H], [20, 30, W - 40, H - 71], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      const breeze = 0.3 + 0.12 * Math.sin(t * 0.7);
      stars.forEach((s) => {
        const k = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph), r = s.r * (0.85 + 0.25 * k);
        s.n.setAttribute('d', s.big ? `${oval(s.x, s.y, r, r)} M${f(s.x - 4 * k)} ${f(s.y)} L${f(s.x + 4 * k)} ${f(s.y)} M${f(s.x)} ${f(s.y - 4 * k)} L${f(s.x)} ${f(s.y + 4 * k)}` : oval(s.x, s.y, r, r));
        s.n.setAttribute('opacity', f(0.35 + 0.65 * k));
      });
      glints.forEach((gl) => {
        const k = Math.sin(t * 2.2 + gl.ph), x = gl.x + Math.sin(t * 0.8 + gl.ph) * (2 + gl.u * 4), len = gl.len * (0.5 + 0.5 * Math.abs(k));
        gl.n.setAttribute('d', `M${f(x - len / 2)} ${f(gl.y)} L${f(x + len / 2)} ${f(gl.y)}`);
        gl.n.setAttribute('opacity', f(0.25 + 0.7 * Math.max(0, k)));
      });
      darkRip.forEach((r, i) => {
        let x = r.x + t * 2.4; x = ((x + 40) % (W + 80)) - 40;
        const u = (r.y - HORIZON) / (SHORE - HORIZON), l = 6 + u * 18;
        r.n.setAttribute('d', `M${f(x)} ${f(r.y)} q${f(l / 2)} ${f(-0.8 - u)} ${f(l)} 0`); void i;
      });
      // wash slides up the sand and back
      { const u = (t / 4.6 + 0.2) % 1, k = u < 0.45 ? smooth(0, 1, u / 0.45) : 1 - smooth(0, 1, (u - 0.45) / 0.55);
        const pts: P[] = []; for (let x = -60; x <= W + 60; x += 50) pts.push([x, SHORE + 2 + k * 9 + Math.sin(x * 0.03 + t * 0.8) * 2]);
        wash.setAttribute('d', smoothPath(pts, false));
        wash2.setAttribute('d', smoothPath(pts.map(([x, y]) => [x + 12, y + 7 - k * 3] as P), false)); }
      // lanterns rise, swaying gently
      lanterns.forEach((L) => {
        const y = L.y0 - L.v * t, sw = L.sway.step(Math.sin(t * 0.9 + L.ph) * 0.4, dt), x = L.x + sw * 10 + t * 1.5, s = L.s * (1 - (L.y0 - y) * 0.0006);
        const w0 = 7 * s, w1 = 10 * s, h = 14 * s, flick = 0.9 + 0.1 * Math.sin(t * 9 + L.ph * 3);
        L.glow.setAttribute('cx', f(x)); L.glow.setAttribute('cy', f(y)); L.glow.setAttribute('opacity', f(0.75 * flick));
        L.body.setAttribute('d', `M${f(x - w1)} ${f(y - h / 2)} Q${f(x)} ${f(y - h / 2 - 2 * s)} ${f(x + w1)} ${f(y - h / 2)} L${f(x + w0)} ${f(y + h / 2)} Q${f(x)} ${f(y + h / 2 + 1.2 * s)} ${f(x - w0)} ${f(y + h / 2)}Z`);
        L.seam.setAttribute('d', `M${f(x - 3 * s)} ${f(y - h / 2)} L${f(x - 2 * s)} ${f(y + h / 2)} M${f(x + 3 * s)} ${f(y - h / 2)} L${f(x + 2 * s)} ${f(y + h / 2)}`);
      });
      // the couple: her head settles on his shoulder; his arm rests around her
      { const [cx, cy] = cp0, tl = tilt.step(0.32, dt), hw = hairS.step(breeze * 3, dt);
        towel.setAttribute('d', `M${cx - 46} ${cy + 2} L${cx + 34} ${cy - 2} L${cx + 40} ${cy + 10} L${cx - 50} ${cy + 14}Z`);
        // him (right): broad back, short hair
        const hx = cx + 12;
        himT.setAttribute('d', `M${hx - 15} ${cy + 2} Q${hx - 19} ${cy - 22} ${hx - 14} ${cy - 34} Q${hx} ${cy - 40} ${hx + 14} ${cy - 34} Q${hx + 19} ${cy - 22} ${hx + 15} ${cy + 2}Z`);
        himH.setAttribute('d', oval(hx, cy - 45, 7, 8.4));
        himHair.setAttribute('d', `M${hx - 7} ${cy - 46} Q${hx - 7.6} ${cy - 54} ${hx} ${cy - 54} Q${hx + 7.6} ${cy - 54} ${hx + 7} ${cy - 46} Q${hx} ${cy - 49} ${hx - 7} ${cy - 46}Z`);
        // her (left): head tilts onto his shoulder, long hair down her back
        const sx = cx - 16, hcx = sx + 2 + tl * 18, hcy = cy - 41 + tl * 5;
        herT.setAttribute('d', `M${sx - 12} ${cy + 2} Q${sx - 15} ${cy - 18} ${sx - 11} ${cy - 29} Q${sx} ${cy - 34} ${sx + 11} ${cy - 29} Q${sx + 14} ${cy - 18} ${sx + 12} ${cy + 2}Z`);
        herH.setAttribute('d', oval(hcx, hcy, 6.2, 7.4));
        herHair.setAttribute('d', `M${f(hcx - 6.6)} ${f(hcy - 1)} Q${f(hcx - 7)} ${f(hcy - 8.6)} ${f(hcx)} ${f(hcy - 8.4)} Q${f(hcx + 7)} ${f(hcy - 8.2)} ${f(hcx + 6.6)} ${f(hcy)} Q${f(hcx + 7 - tl * 4)} ${f(hcy + 14)} ${f(sx + 6 - hw)} ${f(cy - 12)} Q${f(sx - 2 - hw)} ${f(cy - 8)} ${f(sx - 9 - hw * 1.4)} ${f(cy - 14)} Q${f(hcx - 9)} ${f(hcy + 10)} ${f(hcx - 6.6)} ${f(hcy - 1)}Z`);
        // his arm around her back
        hisArm.setAttribute('d', `M${hx - 12} ${cy - 30} Q${hx - 26} ${cy - 36} ${f(sx - 4)} ${f(cy - 30)} Q${f(sx - 12)} ${f(cy - 27)} ${f(sx - 13)} ${f(cy - 22)}`);
        hisArmIn.setAttribute('d', `M${hx - 12} ${cy - 25} Q${hx - 24} ${cy - 31} ${f(sx - 3)} ${f(cy - 25)}`);
        const fl = 1 + 0.15 * Math.sin(t * 11) + 0.08 * Math.sin(t * 17);
        flame.setAttribute('d', `M317 ${f(708)} Q316 ${f(704 - 3 * fl)} 319 ${f(700 - 4 * fl)} Q322 ${f(704 - 3 * fl)} 321 708Z`);
        glowSand.setAttribute('opacity', f(0.6 + 0.12 * Math.sin(t * 9))); }
      palmA(t, dt, breeze); palmB(t, dt, breeze);
      tag.draw(t);
    },
  };
}
void lerp; void pt;
