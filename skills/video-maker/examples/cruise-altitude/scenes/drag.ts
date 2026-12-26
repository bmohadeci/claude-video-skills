// b3 — "thinner air means less drag at the same speed": the frame splits in two bands.
// Top: the jet at cruise height in dark, thin air, a few faint airflow lines slipping past.
// Bottom: the same jet at the same speed low over hills in thick air, crowded flow lines; a red drag arrow behind each jet, long down low.
import { el, f } from '../../../lib/ink.ts';
import { seeded, spring } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, clamp } from '../common.ts';
import { g, sky, jet, stars, cloudSea, puff, INK, TAIL } from './_air.ts';

const MID = 250;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(3503), defs = ink.defs;
  sky(svg, defs, 'dr-hi', [[0, '#16233F'], [1, '#2E4A7A']], -60, MID);
  sky(svg, defs, 'dr-lo', [[0, '#8EBFE0'], [1, '#D6EAF5']], MID, H + 60);
  const twinkle = stars(svg, rnd, 36, -40, MID - 30);

  // low band: soft hills along the bottom
  const hills = g(svg, { filter: ink.filter });
  el('path', { d: `M-60 520 C120 480 260 500 420 486 C600 470 760 500 ${W + 60} 478 L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: '#A9C68A', stroke: INK, 'stroke-width': SP * 0.7 }, hills);
  el('path', { d: `M-60 506 C80 470 200 474 300 490 C420 506 560 462 700 470 C820 476 900 466 ${W + 60} 470`, fill: 'none', stroke: INK, 'stroke-width': SP * 0.5, opacity: 0.5 }, hills);

  // flow lines: wavy streaks moving right-to-left past the jets (the air the jet pushes through)
  const flow = (y0: number, y1: number, n: number, colour: string, op: number, wide: number) => {
    const L = g(svg);
    return Array.from({ length: n }, () => ({ y: rnd(y0, y1), x: rnd(-100, W + 100), l: rnd(50, 140), sp: rnd(150, 210), ph: rnd(0, 6.28), w: rnd(0.8, wide),
      n: el('path', { fill: 'none', stroke: colour, 'stroke-linecap': 'round', opacity: op }, L) }));
  };
  const hiFlow = flow(30, MID - 20, 8, '#BFD3F2', 0.5, 1.4);
  const loFlow = flow(MID + 26, 455, 46, '#FFFFFF', 0.85, 2.4);
  const lines = (F: ReturnType<typeof flow>, t: number, cy: number, bend: number) => F.forEach((s) => {
    const x = ((s.x - t * s.sp) % (W + 260) + W + 260) % (W + 260) - 130;
    const near = Math.max(0, 1 - Math.abs(s.y - cy) / 70) * Math.max(0, 1 - Math.abs(x - 470) / 260);
    const dy = -Math.sign(s.y - cy || 1) * near * bend;   // flow bows around the jet
    s.n.setAttribute('d', `M${f(x)} ${f(s.y + Math.sin(t * 3 + s.ph) * 1.2)} q${f(s.l / 2)} ${f(dy * -1 + Math.sin(t * 4 + s.ph) * 1.5)} ${f(s.l)} 0`);
    s.n.setAttribute('stroke-width', f(s.w * SP));
  });

  const top = jet(svg, defs, 'dr-j1', { contrail: 300, filter: ink.filter });
  const low = jet(svg, defs, 'dr-j2', { filter: ink.filter });
  // drag arrows behind each jet, pointing back against the motion: short up high, long down low
  const arrowG = g(svg, { filter: ink.filter });
  const arrow = (y: number, len: number, delay: number) => {
    const n = el('path', { fill: TAIL, stroke: INK, 'stroke-width': SP * 0.9, 'stroke-linejoin': 'round' }, arrowG);
    return (t: number) => {
      const u = clamp((t - delay) / 0.5, 0, 1), k = u < 1 ? 1 - Math.pow(1 - u, 3) + 0.12 * Math.sin(u * Math.PI) : 1, L = Math.max(1, len * k), x0 = 345, h = 7, hw = 15, hl = 22;
      n.setAttribute('d', `M${x0} ${f(y - h)} L${f(x0 - L)} ${f(y - h)} L${f(x0 - L)} ${f(y - hw)} L${f(x0 - L - hl)} ${y} L${f(x0 - L)} ${f(y + hw)} L${f(x0 - L)} ${f(y + h)} L${x0} ${f(y + h)}Z`);
      n.setAttribute('opacity', u > 0 ? '1' : '0');
    };
  };
  const dragHi = arrow(150, 34, 0.7), dragLo = arrow(382, 150, 0.9);
  // far below the cruising jet: the top of the cloud sea
  const seaHi = cloudSea(g(svg, { filter: ink.filter }), rnd, [{ y: MID - 22, fill: '#3B5683', speed: 10, bump: [30, 90], lift: [4, 10], pen: 0.4 }], MID);
  const puffs = g(svg, { filter: ink.filter });
  puff(puffs, 60, 300, 90, '#F4F8FB', 0.9); puff(puffs, 820, 318, 120, '#F4F8FB', 0.9);

  // the divider between the two heights
  el('path', { d: `M-60 ${MID} L${W + 60} ${MID}`, stroke: '#F4EEE2', 'stroke-width': 2, 'stroke-dasharray': '10 8', opacity: 0.9 }, svg);

  const b1 = spring(12, 3), b2 = spring(9, 2.2);
  const cam = camera(svg, [16, 9, W - 32, H - 18], [0, 0, W, H], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      twinkle(t, 0.8);
      lines(hiFlow, t, 140, 10); lines(loFlow, t, 372, 22);
      top.g.setAttribute('transform', `translate(470 ${f(140 + b1.step(Math.sin(t * 0.8) * 1.5, dt))}) scale(0.9)`);
      top.draw(t);
      const shake = Math.sin(t * 5) * 0.6 + Math.sin(t * 8.3) * 0.35;
      low.g.setAttribute('transform', `translate(470 ${f(372 + b2.step(shake, dt))}) rotate(${f(shake * 0.3)}) scale(0.9)`);
      low.draw(t);
      seaHi(t);
      puffs.setAttribute('transform', `translate(${f(-t * 30)} 0)`);
      dragHi(t); dragLo(t);
    },
  };
}
