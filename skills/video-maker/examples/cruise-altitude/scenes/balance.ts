// b6 — "so cruising high is a balance that saves fuel": dusk over the cloud sea, the sun setting into it,
// the jet eases out of its climb and settles level on a dashed cruise line that draws itself across the sky.
import { el, f } from '../../../lib/ink.ts';
import { seeded, spring } from '../../../lib/motion.ts';
import { W, H, camera, DUR, smooth } from '../common.ts';
import { g, sky, sun, cloudSea, wisps, stars, jet, glow, peaks } from './_air.ts';

const LEVEL = 236;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(3506), defs = ink.defs;
  sky(svg, defs, 'bl-sky', [[0, '#1A2446'], [0.38, '#3E4C7E'], [0.64, '#B27C8C'], [0.8, '#F0A878'], [1, '#F7CB93']]);
  const twinkle = stars(svg, rnd, 50, -40, 140);
  sun(svg, defs, 'bl-sun', 260, 418, 24, '#FFB36B');
  const far = g(svg, { filter: ink.filter });
  peaks(far, [[640, 440], [700, 410], [742, 380], [776, 402], [820, 372], [868, 410], [920, 440]], 448, '#6F6C93', '#F3D8C8');
  const sea = cloudSea(g(svg, { filter: ink.filter }), rnd, [
    { y: 432, fill: '#E9B9A6', speed: 2, bump: [30, 90], lift: [5, 12], pen: 0.4 },
    { y: 462, fill: '#F2CDB6', shade: '#DDA294', speed: 5, bump: [40, 140], lift: [8, 22], pen: 0.55 },
    { y: 506, fill: '#F7DDC8', shade: '#E4AF9E', speed: 9, bump: [60, 200], lift: [12, 30], pen: 0.7 },
  ]);
  el('ellipse', { cx: 260, cy: 455, rx: 300, ry: 80, fill: glow(defs, 'bl-lit', '#FFC07A', 0.5) }, svg);
  const wisp = wisps(svg, rnd, 8, 300, 360, '#FFD9C0', 0.5);

  // the cruise line: dashes that draw from left to right, with small end brackets
  const line = el('path', { d: `M40 ${LEVEL} L${W - 40} ${LEVEL}`, fill: 'none', stroke: '#FFF1DC', 'stroke-width': 2.2, 'stroke-dasharray': '12 10', 'stroke-linecap': 'round' }, svg);
  const ends = el('path', { d: `M40 ${LEVEL - 9} L40 ${LEVEL + 9} M${W - 40} ${LEVEL - 9} L${W - 40} ${LEVEL + 9}`, fill: 'none', stroke: '#FFF1DC', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, svg);
  const len = W - 80;
  const mask = el('clipPath', { id: 'bl-clip' }, defs); const reveal = el('rect', { x: 0, y: LEVEL - 20, width: 0, height: 40 }, mask);
  line.setAttribute('clip-path', 'url(#bl-clip)'); ends.setAttribute('clip-path', 'url(#bl-clip)');

  const plane = jet(svg, defs, 'bl-jet', { contrail: 400, filter: ink.filter });
  const pitchS = spring(14, 4.5, -7), yS = spring(10, 4, LEVEL + 46);
  const cam = camera(svg, [24, 13.5, W - 48, H - 27], [0, 0, W, H], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      twinkle(t, 0.7);
      sea(t); wisp(t);
      const settle = smooth(0.2, 2.6, t);
      const y = yS.step(LEVEL - 44 + 90 * (1 - settle), dt), pitch = pitchS.step(-7 * (1 - settle), dt);
      plane.g.setAttribute('transform', `translate(${f(250 + t * 40)} ${f(y)}) rotate(${f(pitch)}) scale(1.1)`);
      plane.draw(t);
      reveal.setAttribute('width', f((len + 60) * smooth(0.9, 3.2, t)));
    },
  };
}
