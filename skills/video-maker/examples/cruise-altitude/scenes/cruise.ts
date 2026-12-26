// h1 (cover) — golden hour above a sea of cloud: an airliner crosses the lower half with its contrails,
// snowy peaks poke through the clouds, a low sun on the right. The upper middle stays open for the hook words.
import { el, f } from '../../../lib/ink.ts';
import { seeded, spring } from '../../../lib/motion.ts';
import { W, H, camera, DUR } from '../common.ts';
import { g, sky, sun, cloudSea, wisps, peaks, jet, stars, glow } from './_air.ts';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(3501), defs = ink.defs;
  sky(svg, defs, 'cr-sky', [[0, '#22365F'], [0.35, '#3F5F8F'], [0.62, '#C99A86'], [0.78, '#F2C07A'], [1, '#F6D9A2']]);
  const twinkle = stars(svg, rnd, 40, -40, 120);
  sun(svg, defs, 'cr-sun', 780, 392, 20);

  const far = g(svg, { filter: ink.filter });
  peaks(far, [[520, 430], [580, 380], [612, 352], [640, 372], [690, 330], [730, 366], [780, 400], [820, 430]], 440, '#7F8CA8', '#F7EFE3');
  peaks(far, [[60, 430], [110, 398], [150, 372], [190, 404], [230, 430]], 440, '#76839F', '#F7EFE3');
  const sea = cloudSea(g(svg, { filter: ink.filter }), rnd, [
    { y: 420, fill: '#F1D7C0', speed: 2, bump: [30, 90], lift: [5, 14], pen: 0.4 },
    { y: 452, fill: '#F7E6D2', shade: '#E6C3AE', speed: 4, bump: [40, 140], lift: [8, 20], pen: 0.55 },
    { y: 500, fill: '#FBF1E4', shade: '#EBCDB9', speed: 7, bump: [60, 200], lift: [12, 30], pen: 0.7 },
  ]);
  el('ellipse', { cx: 780, cy: 450, rx: 330, ry: 90, fill: glow(defs, 'cr-lit', '#FFD27A', 0.55) }, svg);   // sunlit cloud tops
  const wisp = wisps(svg, rnd, 9, 250, 330, '#FFE9D2', 0.55);

  const plane = jet(svg, defs, 'cr-jet', { contrail: 360, filter: ink.filter });
  const bob = spring(10, 3);
  const cam = camera(svg, [0, 0, W, H], [20, 14, W - 40, H - 22.5], DUR);
  const p0: [number, number] = [250, 358], speed = 22;
  return {
    draw(t: number, dt: number) {
      cam(t);
      twinkle(t, 0.7);
      sea(t);
      wisp(t);
      const y = p0[1] + bob.step(Math.sin(t * 0.9) * 2.2, dt);
      plane.g.setAttribute('transform', `translate(${f(p0[0] + t * speed)} ${f(y)}) rotate(${f(-1.2 + Math.sin(t * 0.7) * 0.4)}) scale(1.2)`);
      plane.draw(t);
    },
  };
}
