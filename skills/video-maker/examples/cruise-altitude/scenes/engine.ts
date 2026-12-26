// b4 — "jet engines burn fuel more efficiently in the cold": a big front view of a turbofan hanging under the wing,
// fan spinning, frosty air streaming into the intake, a deep cold sky and a cloud sea far below. Tag "−54 °C" on "cold".
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, priceTag, oval } from '../common.ts';
import { g, sky, cloudSea, stars, INK, METAL, HULL, HULL_SH, GLASS } from './_air.ts';

const CX = 610, CY = 285, R = 135;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(3504), defs = ink.defs;
  sky(svg, defs, 'en-sky', [[0, '#14203A'], [0.45, '#27426F'], [0.8, '#4E78A8'], [1, '#7FA6CC']]);
  const twinkle = stars(svg, rnd, 40, -40, 160, '#DDE8F7');
  const sea = cloudSea(g(svg, { filter: ink.filter }), rnd, [
    { y: 440, fill: '#B8CBE0', speed: 4, bump: [30, 90], lift: [5, 12], pen: 0.4 },
    { y: 478, fill: '#D9E5F1', shade: '#B6C8DD', speed: 8, bump: [50, 150], lift: [8, 22], pen: 0.6 },
  ]);

  // icy air streaming into the intake: curved lines from far left and right that bend toward the fan
  const streamG = g(svg);
  const streams = Array.from({ length: 26 }, () => {
    const side = rnd(0, 1) < 0.5 ? -1 : 1, y0 = CY + rnd(-200, 200);
    return { side, y0, ph: rnd(0, 1), sp: rnd(0.45, 0.7), n: el('path', { fill: 'none', stroke: '#E4F1FF', 'stroke-width': SP * rnd(0.8, 1.6), 'stroke-linecap': 'round' }, streamG) };
  });
  const sparkG = g(svg);
  const sparks = Array.from({ length: 34 }, () => ({ x: rnd(-40, W + 40), y: rnd(-20, H - 60), ph: rnd(0, 1), sp: rnd(0.25, 0.5), s: rnd(1.6, 3.4), n: el('path', { fill: 'none', stroke: '#FFFFFF', 'stroke-width': SP * 0.7, 'stroke-linecap': 'round' }, sparkG) }));

  // the wing: a long slab from off-frame left, slightly rising to a winglet on the right
  const wing = g(svg, { filter: ink.filter });
  el('path', { d: `M-80 70 L${CX - 60} 96 L940 118 L952 84 L960 82 L958 128 L${CX - 40} 128 L-80 116Z`, fill: METAL, stroke: INK, 'stroke-width': SP * 1.1, 'stroke-linejoin': 'round' }, wing);
  el('path', { d: `M-80 98 L${CX - 50} 114 L940 122`, fill: 'none', stroke: INK, 'stroke-width': SP * 0.5, opacity: 0.6 }, wing);
  el('path', { d: `M-80 70 L${CX - 60} 96 L940 118 L940 106 L${CX - 60} 86 L-80 60Z`, fill: HULL, stroke: INK, 'stroke-width': SP * 0.8, 'stroke-linejoin': 'round' }, wing);
  // pylon
  el('path', { d: `M${CX - 34} 108 L${CX + 34} 112 L${CX + 26} ${CY - R + 12} L${CX - 26} ${CY - R + 12}Z`, fill: HULL_SH, stroke: INK, 'stroke-width': SP * 1, 'stroke-linejoin': 'round' }, wing);

  // nacelle: lip ring, dark intake, spinning fan, spinner
  const eng = g(svg, { filter: ink.filter });
  el('circle', { cx: CX, cy: CY, r: R + 8, fill: '#E9EDF2', stroke: INK, 'stroke-width': SP * 1.4 }, eng);
  el('circle', { cx: CX, cy: CY, r: R - 8, fill: '#C3CCD8', stroke: INK, 'stroke-width': SP * 1 }, eng);
  el('circle', { cx: CX, cy: CY, r: R - 20, fill: GLASS, stroke: INK, 'stroke-width': SP * 1 }, eng);
  const fan = g(eng);
  const NB = 22;
  for (let i = 0; i < NB; i++) {
    const a = (i / NB) * Math.PI * 2, b = a + 0.2, r0 = 34, r1 = R - 24;
    const p = (r: number, ang: number) => `${f(CX + Math.cos(ang) * r)} ${f(CY + Math.sin(ang) * r)}`;
    el('path', { d: `M${p(r0, a)} Q${p((r0 + r1) / 2, a + 0.05)} ${p(r1, a + 0.12)} L${p(r1, b + 0.1)} Q${p((r0 + r1) / 2, b + 0.02)} ${p(r0, b)}Z`, fill: i % 2 ? '#8E99AB' : '#9AA5B6', stroke: INK, 'stroke-width': SP * 0.6, 'stroke-linejoin': 'round' }, fan);
  }
  el('circle', { cx: CX, cy: CY, r: 36, fill: '#EEF1F5', stroke: INK, 'stroke-width': SP * 1 }, eng);
  const swirl = el('path', { fill: 'none', stroke: INK, 'stroke-width': SP * 1.4, 'stroke-linecap': 'round' }, eng);
  el('path', { d: `M${CX - R * 0.62} ${CY - R * 0.72} A${R * 0.98} ${R * 0.98} 0 0 1 ${CX + R * 0.3} ${CY - R * 0.93}`, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.7 }, eng);
  // frost rim: little ice crystals along the bottom of the lip
  const frost: string[] = []; for (let i = 0; i < 20; i++) { const a = Math.PI * (0.15 + 0.7 * (i / 19)), x = CX + Math.cos(a) * (R + 8), y = CY + Math.sin(a) * (R + 8), s = rnd(2, 4); frost.push(`M${f(x - s)} ${f(y)} L${f(x + s)} ${f(y)} M${f(x)} ${f(y - s)} L${f(x)} ${f(y + s)}`); }
  el('path', { d: frost.join(' '), fill: 'none', stroke: '#FFFFFF', 'stroke-width': SP * 0.9, 'stroke-linecap': 'round' }, eng);

  const tag = priceTag(svg, { text: '-54 °C', sub: 'AT 35,000 FT', x: 220, y: 250, size: 46, rot: -4 });
  const cam = camera(svg, [0, 0, W, H], [30, 17, W - 60, H - 33.75], DUR);
  return {
    draw(t: number) {
      cam(t);
      twinkle(t, 0.8);
      sea(t);
      fan.setAttribute('transform', `rotate(${f(t * 160)} ${CX} ${CY})`);
      const a = t * 4.2; swirl.setAttribute('d', `M${f(CX + Math.cos(a) * 4)} ${f(CY + Math.sin(a) * 4)} Q${f(CX + Math.cos(a + 1.2) * 22)} ${f(CY + Math.sin(a + 1.2) * 22)} ${f(CX + Math.cos(a + 2.4) * 30)} ${f(CY + Math.sin(a + 2.4) * 30)}`);
      streams.forEach((s) => {
        const u = (s.ph + t * s.sp) % 1, xs = CX + s.side * (520 - u * 470), ys = s.y0 + (CY - s.y0) * Math.pow(u, 1.6) * 0.75, l = 60;
        const xe = xs - s.side * l, ye = ys + (CY - s.y0) * 0.06;
        s.n.setAttribute('d', `M${f(xs)} ${f(ys)} Q${f((xs + xe) / 2)} ${f((ys + ye) / 2 - 2)} ${f(xe)} ${f(ye)}`);
        s.n.setAttribute('opacity', f(Math.sin(u * Math.PI) * 0.7));
      });
      sparks.forEach((p) => {
        const u = (p.ph + t * p.sp) % 1, x = p.x + (CX - p.x) * u * 0.35, y = p.y + (CY - p.y) * u * 0.35, s = p.s * (0.6 + 0.4 * Math.sin(u * Math.PI));
        p.n.setAttribute('d', `M${f(x - s)} ${f(y)} L${f(x + s)} ${f(y)} M${f(x)} ${f(y - s)} L${f(x)} ${f(y + s)} M${f(x - s * 0.6)} ${f(y - s * 0.6)} L${f(x + s * 0.6)} ${f(y + s * 0.6)} M${f(x - s * 0.6)} ${f(y + s * 0.6)} L${f(x + s * 0.6)} ${f(y - s * 0.6)}`);
        p.n.setAttribute('opacity', f(Math.sin(u * Math.PI) * 0.85));
      });
      tag.draw(t);
    },
  };
}
