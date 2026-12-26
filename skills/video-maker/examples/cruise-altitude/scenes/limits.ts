// b5 — "climb much higher, and the engines run near their limits": the jet noses up into a darkening sky,
// stars come out, and an engine gauge on the right swings toward its red band as the climb goes on.
import { el, f } from '../../../lib/ink.ts';
import { seeded, spring } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, smooth, clamp } from '../common.ts';
import { g, sky, cloudSea, stars, jet, INK, CREAM, TAIL } from './_air.ts';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(3505), defs = ink.defs;
  sky(svg, defs, 'lm-sky', [[0, '#070B18'], [0.35, '#121D38'], [0.7, '#2C4677'], [1, '#5F86B5']], -60, H + 60);
  const twinkle = stars(svg, rnd, 120, -50, 260);
  const sea = cloudSea(g(svg, { filter: ink.filter }), rnd, [
    { y: 470, fill: '#8FA8C8', speed: 6, bump: [40, 110], lift: [5, 14], pen: 0.4 },
    { y: 505, fill: '#B9CBE0', shade: '#97AECB', speed: 12, bump: [60, 160], lift: [10, 24], pen: 0.6 },
  ]);
  // thin glowing band of the horizon
  el('path', { d: `M-60 462 L${W + 60} 462`, stroke: '#9CC3EA', 'stroke-width': 3, opacity: 0.5 }, svg);

  const plane = jet(svg, defs, 'lm-jet', { contrail: 380, filter: ink.filter });

  // engine gauge: dial, ticks, a red band at the top end, a springy needle
  const GX = 800, GY = 200, GR = 82, A0 = Math.PI * 0.8, A1 = Math.PI * 2.2;
  const gauge = g(svg, { filter: ink.filter });
  el('circle', { cx: GX, cy: GY, r: GR + 10, fill: '#1A2236', stroke: INK, 'stroke-width': SP * 1.6 }, gauge);
  el('circle', { cx: GX, cy: GY, r: GR + 10, fill: 'none', stroke: '#9AA5B6', 'stroke-width': SP * 1 }, gauge);
  const arc = (a: number, b: number, r: number) => `M${f(GX + Math.cos(a) * r)} ${f(GY + Math.sin(a) * r)} A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f(GX + Math.cos(b) * r)} ${f(GY + Math.sin(b) * r)}`;
  const RED0 = A0 + (A1 - A0) * 0.82;
  el('path', { d: arc(A0, RED0, GR - 8), fill: 'none', stroke: CREAM, 'stroke-width': 4, opacity: 0.9 }, gauge);
  const red = el('path', { d: arc(RED0, A1, GR - 8), fill: 'none', stroke: TAIL, 'stroke-width': 9 }, gauge);
  const ticks: string[] = []; for (let i = 0; i <= 10; i++) { const a = A0 + (A1 - A0) * (i / 10), r0 = GR - 22, r1 = GR - 12; ticks.push(`M${f(GX + Math.cos(a) * r0)} ${f(GY + Math.sin(a) * r0)} L${f(GX + Math.cos(a) * r1)} ${f(GY + Math.sin(a) * r1)}`); }
  el('path', { d: ticks.join(' '), stroke: CREAM, 'stroke-width': 2.4, 'stroke-linecap': 'round', fill: 'none' }, gauge);
  const needle = el('path', { fill: '#FFC93C', stroke: INK, 'stroke-width': SP * 0.8, 'stroke-linejoin': 'round' }, svg);
  el('circle', { cx: GX, cy: GY, r: 9, fill: CREAM, stroke: INK, 'stroke-width': SP }, svg);
  const glowRed = el('circle', { cx: GX, cy: GY, r: GR + 26, fill: 'none', stroke: TAIL, 'stroke-width': 6 }, svg);
  const nd = spring(26, 5, 0.45);

  const cam = camera(svg, [0, 30, W, H], [12, 0, W - 24, H - 13.5], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      const u = smooth(0, 1, clamp(t / DUR, 0, 1));
      twinkle(t, 0.35 + 0.65 * u);
      sea(t);
      // the climb: up and to the right, nose raised
      const x = 150 + u * 330 + t * 6, y = 380 - u * 190, pitch = -9 - 3 * Math.sin(u * Math.PI);
      plane.g.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(pitch)}) scale(1.05)`);
      plane.draw(t);
      // needle: from the middle of the dial toward the red band, trembling a little at the top
      const target = 0.45 + 0.47 * smooth(0.3, DUR - 0.6, t) + (t > DUR * 0.7 ? Math.sin(t * 9) * 0.008 : 0);
      const k = nd.step(target, dt), a = A0 + (A1 - A0) * clamp(k, 0, 1);
      const tip = [GX + Math.cos(a) * (GR - 16), GY + Math.sin(a) * (GR - 16)], n = [Math.cos(a + Math.PI / 2) * 5, Math.sin(a + Math.PI / 2) * 5];
      needle.setAttribute('d', `M${f(GX + n[0])} ${f(GY + n[1])} L${f(tip[0])} ${f(tip[1])} L${f(GX - n[0])} ${f(GY - n[1])} L${f(GX - Math.cos(a) * 14)} ${f(GY - Math.sin(a) * 14)}Z`);
      const hot = smooth(0.8, 0.9, k);
      glowRed.setAttribute('opacity', f(hot * (0.35 + 0.25 * Math.sin(t * 6))));
      red.setAttribute('stroke-width', f(9 + hot * 3));
    },
  };
}
