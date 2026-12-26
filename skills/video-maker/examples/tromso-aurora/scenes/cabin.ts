// b4 — "Clear, dark skies reveal the aurora": a red cabin among snowy spruces, windows glowing on the snow, smoke from
// the chimney. The last clouds slide away, the stars sharpen, and the aurora brightens overhead.
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, smoothPath, oval, clamp, smooth } from '../common.ts';
import { g, sky, glow, stars, aurora, spruce, NINK, DEEP, NAVY, SNOW, SNOW_SH, WARM, type P } from './_arctic.ts';

const GROUND = 604;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(5404), defs = ink.defs;
  sky(svg, defs, 'cb-sky', [[0, DEEP], [0.5, NAVY], [0.62, '#203565']], -80, GROUND + 4);
  // a faint band of the Milky Way behind everything
  const mw = el('linearGradient', { id: 'cb-mw', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
  el('stop', { offset: 0, 'stop-color': '#cfd6f0', 'stop-opacity': 0 }, mw); el('stop', { offset: 0.5, 'stop-color': '#cfd6f0', 'stop-opacity': 0.13 }, mw); el('stop', { offset: 1, 'stop-color': '#cfd6f0', 'stop-opacity': 0 }, mw);
  const mwb = el('filter', { id: 'cb-mwb', x: '-30%', y: '-60%', width: '160%', height: '220%' }, defs); el('feGaussianBlur', { stdDeviation: 22 }, mwb);
  el('path', { d: 'M-80 150 Q260 50 620 -20 L620 50 Q260 130 -80 230Z', fill: 'url(#cb-mw)', filter: 'url(#cb-mwb)' }, svg);
  const twinkle = stars(svg, rnd, 240, -80, GROUND - 60);
  const curtain = aurora(svg, defs, 'cb-a', rnd, { x0: -80, x1: 620, base: 400, slope: -0.1, h: 260, amp: 22, fold: 20, speed: 1.1, rays: 140, seed: 4 });
  const curtain2 = aurora(svg, defs, 'cb-a2', rnd, { x0: -80, x1: 620, base: 220, slope: 0.06, h: 140, amp: 12, fold: 10, speed: 0.9, rays: 60, seed: 6, width: 1.2 });

  // the last clouds, drifting off to the right
  const cl = g(svg, { filter: ink.filter });
  const clouds = [[40, 250, 260, 60], [300, 340, 300, 70], [380, 170, 220, 50], [-60, 420, 240, 60], [150, 120, 200, 46]].map(([x, y, w, h], i) => {
    // a puffy cloud: bumps along the top, a soft flat underside
    const n = 4; let d = `M${f(-w / 2)} 0`; const ws = [0.2, 0.32, 0.28, 0.2], hs = [0.5, 1, 0.78, 0.42]; let xx = -w / 2;
    for (let k = 0; k < n; k++) { const x1 = xx + w * ws[k], bh = h * hs[k] * rnd(0.85, 1.1) * 1.3; d += ` C${f(xx - w * 0.02)} ${f(-bh)} ${f(x1 + w * 0.02)} ${f(-bh)} ${f(x1)} ${f(k === n - 1 ? 0 : -h * 0.12)}`; xx = x1; }
    d += ` Q0 ${f(h * 0.22)} ${f(-w / 2)} 0Z`;
    const n0 = g(cl);
    el('path', { d, fill: '#34406c', stroke: NINK, 'stroke-width': SP * 0.7, 'stroke-linejoin': 'round' }, n0);
    el('path', { d: `M${f(-w * 0.3)} ${f(-h * 0.25)} q${f(w * 0.1)} ${f(-h * 0.12)} ${f(w * 0.2)} 0 M${f(w * 0.05)} ${f(-h * 0.4)} q${f(w * 0.08)} ${f(-h * 0.1)} ${f(w * 0.16)} 0`, fill: 'none', stroke: NINK, 'stroke-width': SP * 0.45, opacity: 0.5 }, n0);
    return { x, y, v: 150 + i * 40, n: n0 };
  });

  const scene = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  // a ridge of spruces behind the clearing
  for (let i = 0; i < 16; i++) { const x = -60 + i * 44 + rnd(-10, 10); if (x > 140 && x < 330) continue; spruce(scene, rnd, x, GROUND + 6, rnd(70, 120), { fill: '#0f1a30' }); }
  el('path', { d: smoothPath([[-80, GROUND + 2], [120, GROUND - 6], [300, GROUND + 4], [460, GROUND - 4], [620, GROUND + 2]], false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW_SH, stroke: NINK, 'stroke-width': SP * 0.9 }, scene);
  el('path', { d: smoothPath([[-80, 700], [160, 668], [360, 690], [620, 660]], false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW, opacity: 0.6 }, scene);

  // the cabin: log walls, snowy roof, two glowing windows, a door with a lantern, a chimney
  const CX = 236, CY = GROUND + 24, CW = 150, CH = 70;
  el('ellipse', { cx: CX, cy: CY + 30, rx: 190, ry: 60, fill: glow(defs, 'cb-gl', WARM, 0.45) }, scene);
  el('path', { d: `M${CX - CW / 2} ${CY} L${CX - CW / 2} ${CY - CH} L${CX + CW / 2} ${CY - CH} L${CX + CW / 2} ${CY}Z`, fill: '#7e3129', stroke: NINK, 'stroke-width': SP * 0.9 }, scene);
  const logs: string[] = []; for (let y = CY - CH + 8; y < CY; y += 8) logs.push(`M${CX - CW / 2 + 1} ${y} L${CX + CW / 2 - 1} ${y}`);
  el('path', { d: logs.join(' '), stroke: NINK, 'stroke-width': SP * 0.35, opacity: 0.45, fill: 'none' }, scene);
  el('path', { d: `M${CX + 34} ${CY - CH - 30} L${CX + 34} ${CY - CH - 58} L${CX + 50} ${CY - CH - 58} L${CX + 50} ${CY - CH - 20}`, fill: '#3b2f36', stroke: NINK, 'stroke-width': SP * 0.8 }, scene);
  el('path', { d: `M${CX - CW / 2 - 16} ${CY - CH + 6} L${CX} ${CY - CH - 52} L${CX + CW / 2 + 16} ${CY - CH + 6} Q${CX + CW / 2 + 12} ${CY - CH + 12} ${CX + CW / 2 + 4} ${CY - CH + 8} L${CX} ${CY - CH - 42} L${CX - CW / 2 - 4} ${CY - CH + 8} Q${CX - CW / 2 - 12} ${CY - CH + 12} ${CX - CW / 2 - 16} ${CY - CH + 6}Z`, fill: SNOW, stroke: NINK, 'stroke-width': SP * 0.9, 'stroke-linejoin': 'round' }, scene);
  el('path', { d: `M${CX - CW / 2 - 4} ${CY - CH + 8} L${CX} ${CY - CH - 42} L${CX + CW / 2 + 4} ${CY - CH + 8}Z`, fill: '#5e2620', stroke: NINK, 'stroke-width': SP * 0.6 }, scene);
  el('path', { d: `M${CX - 8} ${CY - CH - 12} L${CX + 8} ${CY - CH - 12} L${CX + 8} ${CY - CH + 2} L${CX - 8} ${CY - CH + 2}Z`, fill: WARM, stroke: NINK, 'stroke-width': SP * 0.6 }, scene);
  const win = (x: number) => {
    el('path', { d: `M${x} ${CY - CH + 16} L${x + 30} ${CY - CH + 16} L${x + 30} ${CY - CH + 44} L${x} ${CY - CH + 44}Z`, fill: WARM, stroke: NINK, 'stroke-width': SP * 0.8 }, scene);
    el('path', { d: `M${x + 15} ${CY - CH + 16} l0 28 M${x} ${CY - CH + 30} l30 0`, stroke: '#7a4a1c', 'stroke-width': SP * 0.6, fill: 'none' }, scene);
    el('path', { d: `M${x - 3} ${CY - CH + 46} L${x + 33} ${CY - CH + 46}`, stroke: SNOW, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }, scene);
  };
  win(CX - 62); win(CX + 28);
  el('path', { d: `M${CX - 12} ${CY} L${CX - 12} ${CY - 46} L${CX + 12} ${CY - 46} L${CX + 12} ${CY}Z`, fill: '#3b2f36', stroke: NINK, 'stroke-width': SP * 0.8 }, scene);
  el('circle', { cx: CX + 22, cy: CY - 40, r: 22, fill: 'url(#cb-gl)' }, scene);
  el('path', { d: `M${CX + 19} ${CY - 44} L${CX + 25} ${CY - 44} L${CX + 26} ${CY - 34} L${CX + 18} ${CY - 34}Z`, fill: WARM, stroke: NINK, 'stroke-width': SP * 0.5 }, scene);
  // light pools on the snow in front of the windows, a trodden path to the door
  el('ellipse', { cx: CX - 50, cy: CY + 22, rx: 40, ry: 12, fill: 'url(#cb-gl)' }, scene); el('ellipse', { cx: CX + 46, cy: CY + 22, rx: 40, ry: 12, fill: 'url(#cb-gl)' }, scene);
  el('path', { d: `M${CX - 8} ${CY + 2} Q${CX - 20} ${CY + 120} ${CX + 40} ${CY + 200} Q${CX + 80} ${CY + 260} ${CX + 60} ${H + 60} L${CX + 120} ${H + 60} Q${CX + 120} ${CY + 250} ${CX + 70} ${CY + 190} Q${CX + 14} ${CY + 110} ${CX + 8} ${CY + 2}Z`, fill: SNOW_SH, opacity: 0.6 }, scene);
  // foreground spruces framing the shot
  spruce(scene, rnd, -10, 1000, 260); spruce(scene, rnd, 72, 990, 170); spruce(scene, rnd, 520, 1010, 300); spruce(scene, rnd, 446, 990, 160);
  const smoke = el('path', { fill: 'none', stroke: '#c6cde3', 'stroke-width': 6, opacity: 0.22, 'stroke-linecap': 'round' }, scene);
  const smoke2 = el('path', { fill: 'none', stroke: '#c6cde3', 'stroke-width': 3, opacity: 0.3, 'stroke-linecap': 'round' }, scene);
  const glints = Array.from({ length: 40 }, () => ({ x: rnd(-30, 570), y: rnd(GROUND + 20, 950), ph: rnd(0, 6.28), sp: rnd(1.5, 3.5), n: el('path', { fill: '#ffffff' }, scene) }));

  const cam = camera(svg, [0, 46, W, H], [10, -6, W - 20, H - 36], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      const clear = smooth(0.1, 1.6, t), k = 0.25 + 0.75 * smooth(0.3, 1.8, t);
      twinkle(t, 0.55 + 0.45 * clear);
      curtain2.draw(t * 0.8 + 3, k * 0.6); curtain.draw(t, k);
      clouds.forEach((c) => { const x = c.x + c.v * Math.pow(t, 1.3); c.n.setAttribute('transform', `translate(${f(x)} ${f(c.y)})`); c.n.setAttribute('opacity', f(1 - clear * 0.5)); });
      const sx = CX + 42, sy = CY - CH - 60, pts: P[] = [];
      for (let i = 0; i < 7; i++) { const u = i / 6; pts.push([sx + u * 40 + Math.sin(t * 1.2 + u * 5) * (2 + u * 7), sy - u * 90]); }
      smoke.setAttribute('d', smoothPath(pts, false)); smoke2.setAttribute('d', smoothPath(pts.map(([x, y], i) => [x + 3 + Math.sin(t + i) * 2, y - 4] as P), false));
      glints.forEach((s) => { const w = Math.max(0, Math.sin(t * s.sp + s.ph)); s.n.setAttribute('d', w > 0.6 ? oval(s.x, s.y, 0.9 * w, 0.9 * w) : ''); });
      void dt; void clamp;
    },
  };
}
