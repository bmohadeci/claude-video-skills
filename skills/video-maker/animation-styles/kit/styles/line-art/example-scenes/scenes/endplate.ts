// s15 end plate: cobalt paper with faint paper-coloured karst lines drifting, under the page's white end card.
import { el, f } from '../../../../lib/ink.ts';
import { W, H, SP, smoothPath, camera, DUR } from '../common.ts';

type P = [number, number];
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  el('rect', { x: -80, y: -80, width: W + 160, height: H + 160, fill: '#2340FF' }, svg);
  const g = el('g', { filter: ink.filter, opacity: 0.32 }, svg);
  const line = (d: string, w = SP) => el('path', { d, fill: 'none', stroke: '#F5EFE3', 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  const towers: P[][] = [
    [[-30, 980], [-20, 640], [10, 600], [50, 590], [80, 610], [96, 660], [104, 740], [120, 820], [130, 980]],
    [[120, 980], [140, 860], [168, 820], [200, 812], [226, 830], [236, 880], [250, 980]],
    [[330, 980], [344, 760], [372, 700], [410, 690], [444, 708], [462, 770], [470, 860], [486, 980]],
    [[460, 980], [478, 900], [510, 870], [560, 868], [590, 980]],
  ];
  towers.forEach((pts) => line(smoothPath(pts, false)));
  towers.forEach((pts) => pts.slice(2, -2).forEach((p, i) => line(`M${f(p[0] + 4)} ${f(p[1] + 12)} l${f(i % 2 ? 1 : -1)} ${f(30 + i * 9)}`, SP * 0.5)));
  const water = line('', SP * 0.6);
  const birds = [0, 1, 2].map(() => line('', SP * 0.7));
  const cam = camera(svg, [0, 0, W, H], [12, 20, W - 24, H - 40], DUR);
  return {
    draw(t: number) {
      cam(t);
      let d = '';
      for (let k = 0; k < 7; k++) { const y = 900 + k * 9, x0 = ((k * 83 + t * 14) % 600) - 60; d += `M${f(x0)} ${f(y)} l${f(40 + (k % 3) * 18)} 0 `; }
      water.setAttribute('d', d);
      birds.forEach((b, i) => { const x = 120 + i * 70 + t * 18, y = 300 + i * 26 - t * 4, w = 7 - i, fl = Math.sin(t * 7 + i * 2) * 2.5;
        b.setAttribute('d', `M${f(x - w)} ${f(y + fl)} Q${f(x - w / 2)} ${f(y - 2)} ${f(x)} ${f(y + 1)} Q${f(x + w / 2)} ${f(y - 2)} ${f(x + w)} ${f(y + fl)}`); });
    },
  };
}
