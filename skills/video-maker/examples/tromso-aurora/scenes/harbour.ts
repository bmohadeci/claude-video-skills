// h1 (cover) — Tromsø harbour at night: a green aurora curtain over the fjord, snowy peaks and the triangular
// church on the far shore, the long bridge with its lamps, the curtain mirrored on calm water, snowy rooftops in front.
import { el, f } from '../../../lib/ink.ts';
import { seeded, spring } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, smoothPath } from '../common.ts';
import { g, sky, glow, stars, aurora, reflect, peaks, house, NINK, DEEP, NAVY, DUSK, SNOW, SNOW_SH, ROCK, ROCK2, WARM, type P } from './_arctic.ts';

const HZ = 566, QUAY = 760;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(2101), defs = ink.defs;
  sky(svg, defs, 'hb-sky', [[0, DEEP], [0.35, NAVY], [0.62, DUSK], [0.66, '#2b416b']], -80, HZ + 2);
  const twinkle = stars(svg, rnd, 170, -60, HZ - 40);

  // aurora: a main curtain sweeping down to the right, and a fainter one behind it
  const back = aurora(svg, defs, 'hb-a2', rnd, { x0: -80, x1: 620, base: 250, slope: 0.1, h: 150, amp: 12, fold: 10, speed: 0.8, rays: 70, seed: 3, width: 1.2 });
  back.g.setAttribute('opacity', '0.55');
  const main = aurora(svg, defs, 'hb-a1', rnd, { x0: -80, x1: 620, base: 360, slope: 0.12, h: 230, amp: 20, fold: 16, speed: 1, rays: 130, seed: 1 });
  const aG = g(svg, { id: 'hb-sky-all' }); aG.appendChild(back.g); aG.appendChild(main.g);

  const scene = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  // far shore: peaks (a sharp summit behind the church), shore lights
  peaks(scene, rnd, [[-80, 540], [-20, 512], [40, 494], [96, 520], [150, 478], [214, 516], [268, 532], [330, 500], [392, 436], [446, 492], [500, 478], [560, 506], [620, 520]], HZ + 1, { fill: ROCK, cap: 0.42 });
  el('path', { d: `M-80 ${HZ - 6} Q120 ${HZ - 12} 300 ${HZ - 7} Q460 ${HZ - 3} 620 ${HZ - 8} L620 ${HZ + 1} L-80 ${HZ + 1}Z`, fill: ROCK2, stroke: NINK, 'stroke-width': SP * 0.6 }, scene);
  // the triangular church on the far shore: stacked white roof planes, a glass gable
  const ch = g(scene); const cx = 396, cy = HZ - 6;
  el('circle', { cx, cy: cy - 12, r: 34, fill: glow(defs, 'hb-chg', WARM, 0.35) }, ch);
  for (let i = 0; i < 4; i++) { const w = 26 - i * 4, x = cx - 22 + i * 7, top = cy - 46 + i * 7; el('path', { d: `M${x} ${cy} L${x + w / 2} ${top} L${x + w} ${cy}Z`, fill: i % 2 ? '#dfe4ef' : SNOW, stroke: NINK, 'stroke-width': SP * 0.5, 'stroke-linejoin': 'round' }, ch); }
  el('path', { d: `M${cx + 2} ${cy} L${cx + 9} ${cy - 22} L${cx + 16} ${cy}Z`, fill: WARM, stroke: NINK, 'stroke-width': SP * 0.4 }, ch);
  const lights: string[] = []; for (let i = 0; i < 44; i++) { const x = rnd(-60, 600); if (Math.abs(x - cx) < 26) continue; lights.push(`M${f(x)} ${f(HZ - rnd(3, 10))} l0.01 0`); }
  el('path', { d: lights.join(' '), stroke: WARM, 'stroke-width': 2.2, 'stroke-linecap': 'round', fill: 'none' }, scene);

  // water with the aurora mirrored on it
  const wg = el('linearGradient', { id: 'hb-w', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#1e3160' }, wg); el('stop', { offset: 1, 'stop-color': '#0c1530' }, wg);
  const water = g(svg);
  el('rect', { x: -80, y: HZ, width: 700, height: QUAY - HZ + 20, fill: 'url(#hb-w)' }, water);
  reflect(water, defs, 'hb-r', aG, HZ, `M-80 ${HZ + 1} L620 ${HZ + 1} L620 ${QUAY + 20} L-80 ${QUAY + 20}Z`, 0.5, 3, 0.5);
  const wl = g(water, { filter: ink.filter });
  const streaks = Array.from({ length: 26 }, () => ({ x: rnd(-40, 580), y: HZ + rnd(4, 120), l: rnd(4, 14), ph: rnd(0, 6.28), n: el('path', { stroke: WARM, 'stroke-width': SP * 0.9, 'stroke-linecap': 'round', fill: 'none' }, wl) }));
  const rip = Array.from({ length: 40 }, () => ({ x: rnd(-60, 600), y: HZ + 8 + Math.pow(rnd(0, 1), 1.2) * (QUAY - HZ - 10), n: el('path', { stroke: NINK, 'stroke-width': SP * 0.4, opacity: 0.35, fill: 'none', 'stroke-linecap': 'round' }, wl) }));

  // the bridge: a long low arch from the near shore (left) to the far shore, with lamps
  const br = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  const deck: P[] = [[-80, 664], [30, 612], [130, 576], [215, 560], [285, 560], [336, HZ - 1]];
  el('path', { d: smoothPath(deck, false) + ` L330 ${HZ + 4} ` + smoothPath(deck.map(([x, y]) => [x, y + 7] as P).reverse(), false).replace(/^M/, 'L'), fill: '#2a3866', stroke: NINK, 'stroke-width': SP * 0.7, 'stroke-linejoin': 'round' }, br);
  const legs: string[] = [], lamps: string[] = [];
  [[0, 0.07], [0, 0.22], [0, 0.38], [0, 0.55], [0, 0.72]].forEach(([, u]) => { const x = -80 + 410 * u, y = 652 - (652 - HZ) * Math.pow(u, 0.6) + 6; legs.push(`M${f(x)} ${f(y)} L${f(x)} ${f(Math.max(y + 8, 660 - u * 80))}`); });
  for (let i = 0; i < 12; i++) { const u = i / 11, x = -70 + 390 * u, y = 650 - (650 - HZ) * Math.pow(u, 0.62) - 6; lamps.push(`M${f(x)} ${f(y)} l0.01 0`); }
  el('path', { d: legs.join(' '), stroke: NINK, 'stroke-width': SP * 1.6, fill: 'none' }, br);
  el('path', { d: lamps.join(' '), stroke: WARM, 'stroke-width': 2.6, 'stroke-linecap': 'round', fill: 'none' }, br);

  // a small fishing boat at its mooring
  const boat = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  el('path', { d: 'M-30 0 L30 0 L22 12 L-24 12Z', fill: '#9c3f33', stroke: NINK, 'stroke-width': SP * 0.7, 'stroke-linejoin': 'round' }, boat);
  el('path', { d: 'M-12 0 L-12 -12 L6 -12 L6 0Z', fill: '#d9d6cf', stroke: NINK, 'stroke-width': SP * 0.6 }, boat);
  el('path', { d: 'M-8 -9 L-2 -9 L-2 -4 L-8 -4Z', fill: WARM }, boat);
  el('path', { d: 'M12 0 L12 -34 M12 -30 L26 -2', fill: 'none', stroke: NINK, 'stroke-width': SP * 0.6 }, boat);
  const heave = spring(16, 3), roll = spring(12, 2.4);

  // near rooftops along the quay: two rows of wooden houses, snowy roofs, warm windows
  const town = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  el('path', { d: `M-80 ${QUAY} Q200 ${QUAY - 6} 620 ${QUAY + 2} L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW_SH, stroke: NINK, 'stroke-width': SP * 0.8 }, town);
  el('circle', { cx: 120, cy: QUAY + 40, r: 90, fill: glow(defs, 'hb-tg', WARM, 0.25) }, town);
  el('circle', { cx: 420, cy: QUAY + 60, r: 100, fill: 'url(#hb-tg)' }, town);
  const cols = ['#8e3a31', '#a8803a', '#c5c2bb', '#3f5d80', '#5d7a56', '#8e3a31', '#b07a3a'];
  let x = -40; const row1: number[] = [];
  while (x < 600) { const w = 50 + rnd(0, 26); row1.push(x); house(town, x, QUAY + 74, w, 34 + rnd(0, 12), cols[Math.floor(rnd(0, cols.length))], { lit: [1, rnd(0, 1) > 0.4 ? 1 : 0, 1, 0], win: 2 }); x += w + 6; }
  x = -60;
  while (x < 620) { const w = 62 + rnd(0, 30); house(town, x, QUAY + 210, w, 58 + rnd(0, 20), cols[Math.floor(rnd(0, cols.length))], { lit: [1, 0, 1, 1], win: 2, door: rnd(0, 1) > 0.5 }); x += w + 4; }
  [[30, QUAY + 128], [190, QUAY + 124], [350, QUAY + 130], [505, QUAY + 126]].forEach(([lx, ly]) => {
    el('circle', { cx: lx, cy: ly - 30, r: 26, fill: 'url(#hb-tg)' }, town);
    el('path', { d: `M${lx} ${ly} L${lx} ${ly - 28} M${lx - 4} ${ly - 28} L${lx + 4} ${ly - 28}`, fill: 'none', stroke: NINK, 'stroke-width': SP * 0.8 }, town);
    el('circle', { cx: lx, cy: ly - 31, r: 2.6, fill: WARM, stroke: NINK, 'stroke-width': SP * 0.4 }, town);
  });
  const smokes = [[row1[1] + 40, QUAY + 4], [row1[4] + 20, QUAY - 2], [row1[6] + 30, QUAY + 6]].map(([sx, sy]) => {
    el('path', { d: `M${f(sx - 3)} ${f(sy + 14)} L${f(sx - 3)} ${f(sy)} L${f(sx + 4)} ${f(sy)} L${f(sx + 4)} ${f(sy + 14)}`, fill: '#3a2e34', stroke: NINK, 'stroke-width': SP * 0.5 }, town);
    return { x: sx, y: sy, n: el('path', { fill: 'none', stroke: '#b9c2da', 'stroke-width': 5, opacity: 0.16, 'stroke-linecap': 'round' }, town) };
  });

  const cam = camera(svg, [0, 0, W, H], [16, 26, W - 32, H - 57], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      twinkle(t, 0.85);
      back.draw(t * 0.9 + 4); main.draw(t);
      streaks.forEach((s) => { const k = Math.sin(t * 2.4 + s.ph), l = s.l * (0.6 + 0.4 * Math.abs(k)); s.n.setAttribute('d', `M${f(s.x - l / 2)} ${f(s.y)} L${f(s.x + l / 2)} ${f(s.y)}`); s.n.setAttribute('opacity', f(0.25 + 0.6 * Math.max(0, k))); });
      rip.forEach((r) => { let xx = r.x + t * 3; xx = ((xx + 60) % 680) - 60; const u = (r.y - HZ) / (QUAY - HZ), l = 5 + u * 16; r.n.setAttribute('d', `M${f(xx)} ${f(r.y)} q${f(l / 2)} ${f(-0.8 - u)} ${f(l)} 0`); });
      const sw = Math.sin(t * 1.4) * 2.2 + Math.sin(t * 2.3 + 1) * 1;
      boat.setAttribute('transform', `translate(${f(430 + Math.sin(t * 0.5) * 2)} ${f(712 + heave.step(sw, dt))}) rotate(${f(roll.step(Math.cos(t * 1.4) * 3, dt))})`);
      smokes.forEach((s, i) => { const pts: P[] = []; for (let k = 0; k < 6; k++) { const u = k / 5; pts.push([s.x + 0.5 + u * 16 + Math.sin(t * 1.3 + u * 4 + i) * (1.5 + u * 3), s.y - 2 - u * 26]); } s.n.setAttribute('d', smoothPath(pts, false)); });
    },
  };
}
