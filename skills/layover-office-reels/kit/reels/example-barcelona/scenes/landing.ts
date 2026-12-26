// s13 landing — "You can even land that day."
// A plain wide-body in profile, gear and flaps down, settles onto the runway by the beach; Barcelona's skyline and hills
// across the water in warm daylight. Tracking camera: everything behind the plane slides left at its own depth.
// Plane 7.2 units per metre (62 m = 446); skyline far away and hazed.
import { W, H, camera, smooth, clamp, lerp, DUR } from '../common.ts';
import * as K from './_bcn.ts';
import { airliner, WHEEL } from './_e_airliner.ts';

const TOUCH = 0.92, PPM = 7.2, RUN = 668, SEA = 566;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C } = K, defs = ink.defs, r = K.seeded(41);
  el('rect', { x: -60, y: -40, width: 660, height: 640, fill: K.linGrad(defs, [[0, '#6E9FE0'], [0.45, '#A3C6EE'], [0.72, '#DCE0EA'], [0.88, '#FFE3C4'], [1, '#FFD9AE']]) }, svg);
  K.glow(svg, defs, 420, 520, 250, '#FFF0C8', 0.9, 170);
  const cl = g(svg); for (const [x, y, w, o] of [[110, 200, 170, 0.97], [420, 150, 130, 0.92], [330, 300, 150, 0.92], [60, 380, 120, 0.85], [560, 390, 170, 0.92], [610, 235, 120, 0.9]]) K.cloud(cl, x, y, w, o);
  const F = g(svg, { filter: ink.filter }), hz = '#F1D3C6';
  // hills with Tibidabo on the ridge
  const hills = g(F), hc = K.ctx(defs, 1, 0.8, '#9AA0AE');
  K.shape(hills, hc, `M-60 ${SEA}V520C-10 505 30 486 82 478C120 472 150 462 188 465C236 470 262 492 316 498C372 502 420 508 470 520C520 532 600 540 700 548V${SEA}Z`, K.mix('#9DB2A6', hz, 0.42), K.mix('#879E98', hz, 0.42), [-14, -6]);
  K.shape(hills, hc, 'M176 465V455H181V449L184 443L187 449V455H192V466Z', '#F6E6D4', '#DCC3B4', [2, 0], 0.7); K.line(hills, 'M184 443V438M222 474V432', 0.9, '#8F93A6'); K.fill(hills, K.rr(219.5, 440, 5, 9, 1.5), '#C2C5D4');
  // Montjuïc with the palace
  const mj = g(F); K.shape(mj, hc, `M-120 ${SEA}C-90 540 -60 526 -10 522C40 518 74 528 102 546Q118 556 140 ${SEA}Z`, K.mix(C.leaf, hz, 0.3), K.mix(C.leafD, hz, 0.3), [-10, -5]);
  K.palauNacional(mj, defs, { x: 22, y: 524, ppm: 0.42, detail: 'small', fade: [hz, 0.25], line: 0.4 });
  K.foliage(mj, defs, { x0: -60, x1: 96, y: 534, size: 8, seed: 4, fade: [hz, 0.3], line: 0.5, rise: (x) => (x > 60 ? -8 : 0) });
  // city blocks and landmarks
  const city = g(F), cc = K.ctx(defs, 1, 0.8, '#9A8378'), T = (q: string) => K.mix(q, hz, 0.28), tones = ['#F6E2C6', '#EBC9A8', '#E3AE8E', '#DDD3DA', '#F2D5BE'];
  const block = (x: number, w: number, h: number, i: number) => { const b = T(tones[i % 5]); K.shape(city, cc, `M${f(x)} ${SEA}V${f(SEA - h)}H${f(x + w)}V${SEA}Z`, b, K.shadeOf(b, 0.13), [w * 0.3, 0], 0.7); let d = ''; for (let y = SEA - h + 5; y < SEA - 5; y += 5) for (let q = x + 3.2; q < x + w - 2.4; q += 4) d += `M${f(q)} ${f(y)}v2`; K.line(city, d, 1.1, K.shadeOf(b, 0.32), { 'stroke-linecap': 'butt' }); };
  const back: number[][] = []; for (let x = 92; x < 720; ) { const w = r(12, 22); back.push([x, w, r(24, 42), Math.floor(r(0, 5))]); x += w - 1; } back.forEach((b) => block(b[0], b[1], b[2], b[3]));
  // Sagrada Família: tapering ribbed spires, tallest in the middle
  const sp = (x: number, h: number, w: number, y0 = SEA) => { const b = T('#E5C49C'); K.shape(city, cc, `M${f(x - w)} ${y0}L${f(x - w * 0.9)} ${f(y0 - h * 0.5)}Q${f(x - w * 0.6)} ${f(y0 - h * 0.85)} ${f(x)} ${f(y0 - h)}Q${f(x + w * 0.6)} ${f(y0 - h * 0.85)} ${f(x + w * 0.9)} ${f(y0 - h * 0.5)}L${f(x + w)} ${y0}Z`, b, K.shadeOf(b, 0.18), [w * 0.5, 0], 0.75); let d = ''; for (let q = 0.3; q < 0.86; q += 0.09) d += `M${f(x - w * 0.4)} ${f(y0 - h * q)}h${f(w * 0.8 * (1.15 - q))}`; K.line(city, d, 0.6, K.shadeOf(b, 0.35)); K.line(city, `M${f(x)} ${f(y0 - h)}v-3M${f(x - 1.3)} ${f(y0 - h - 1.8)}h2.6`, 0.7, '#8C7466'); };
  sp(300, 78, 5); sp(322, 78, 5); sp(311, 112, 7.5); sp(292, 60, 4); sp(330, 60, 4); sp(303, 56, 4); sp(319, 56, 4);
  // Torre Glòries and the two seafront towers
  const gl = T('#8FA3CE'); K.shape(city, cc, `M432 ${SEA}V500Q433 470 443 467Q453 470 454 500V${SEA}Z`, gl, K.shadeOf(gl, 0.2), [6, 0], 0.8); { let d = ''; for (let y = 480; y < 560; y += 5) d += `M434 ${y}H452`; K.line(city, d, 0.5, K.lightOf(gl, 0.5)); }
  for (const [x, col] of [[512, '#AEB9D6'], [536, '#C9CDE0']] as [number, string][]) { const b = T(col); K.shape(city, cc, `M${x} ${SEA}V486H${x + 16}V${SEA}Z`, b, K.shadeOf(b, 0.18), [5, 0], 0.8); let d = ''; for (let y = 491; y < 562; y += 5) d += `M${x + 2} ${y}h12`; K.line(city, d, 0.6, K.shadeOf(b, 0.25)); }
  const front: number[][] = []; for (let x = 88; x < 720; ) { const w = r(14, 26); front.push([x, w, r(10, 22), Math.floor(r(0, 5))]); x += w - 1; } front.forEach((b) => block(b[0], b[1], b[2], b[3]));
  K.foliage(city, defs, { x0: 90, x1: 720, y: SEA - 2, size: 6, seed: 8, fade: [hz, 0.25], line: 0.45 });
  // sea
  el('rect', { x: -60, y: SEA, width: 700, height: 60, fill: K.linGrad(defs, [[0, '#B4D3E8'], [0.4, '#86B7DE'], [1, '#79B4D6']]) }, F); K.line(F, `M-60 ${SEA}H640`, 0.8, '#7F97B4');
  const sea = g(F); { let a = '', b = ''; for (let i = 0; i < 90; i++) { const y = SEA + 4 + Math.pow(r(), 1.2) * 38, x = r(-40, 760), w = r(6, 20) * (0.5 + (y - SEA) / 40); if (i % 3) a += `M${f(x)} ${f(y)}q${f(w / 2)} -1.6 ${f(w)} 0`; else b += `M${f(x)} ${f(y)}h${f(w)}`; } K.line(sea, a, 0.8, '#F4FAFF', { opacity: 0.8 }); K.line(sea, b, 1, '#FFE9C4', { opacity: 0.8 }); }
  const boats = g(F), bc = K.ctx(defs, 1, 0.8, '#5A5F78'); for (const [x, y, s] of [[96, 584, 1], [250, 578, 0.7], [486, 588, 1.1], [640, 580, 0.8]]) { const B = g(boats, { transform: `translate(${x} ${y}) scale(${s})` }); K.shape(B, bc, 'M0.8 -2V-20Q9 -10 10 -3Z', '#FFFDF6', '#D9DCEB', [2, 0], 0.8); K.shape(B, bc, 'M-0.8 -2V-17Q-6 -9 -7 -3Z', '#F3E3D3', '#D9C2B4', [-1, 0], 0.7); K.shape(B, bc, 'M-10 -1.6H11L8 3H-7Z', '#FFFDF6', '#C9CDDD', [0, 1.4], 0.8); K.line(B, 'M-11 5h22', 0.8, '#F4FAFF'); }
  // beach with wet edge, umbrellas, dune grass
  const beach = g(F), bcx = K.ctx(defs, 1, 0.8, '#9C7E64'); { let d = `M-60 618`; const e: K.P[] = Array.from({ length: 34 }, (_, i) => [-60 + i * 28, 610 + Math.sin(i * 1.7) * 2.2 + (i % 3)] as K.P); K.fill(beach, K.spline(e, false) + 'V660H-60Z', '#FFFFFF', { transform: 'translate(0 -2.4)' }); K.fill(beach, K.spline(e, false) + 'V660H-60Z', '#E5C79F'); K.fill(beach, K.spline(e, false) + 'V660H-60Z', '#F5DDB6', { transform: 'translate(0 4)' }); void d; }
  for (const [x, col] of [[60, '#E89A7E'], [138, '#F6EBDD'], [330, '#8FA0C8'], [402, '#E89A7E'], [560, '#F6EBDD'], [650, '#8FA0C8']] as [number, string][]) { K.shadow(beach, defs, x + 4, 628, 9, 1.8, 0.35); K.line(beach, `M${x} 628L${x + 1} 616`, 0.9, '#8A6A56'); K.shape(beach, bcx, `M${x - 9} 617.5Q${x} 605 ${x + 11} 617.5Q${x + 6} 615.6 ${x + 1} 617.3Q${x - 4} 615.4 ${x - 9} 617.5Z`, col, K.shadeOf(col, 0.16), [3, 0]); }
  // airfield: grass, runway with markings, near grass
  const strip = g(F); el('rect', { x: -60, y: 633, width: 1200, height: 20, fill: '#B9C79A' }, strip); K.line(strip, 'M-60 633H1140', 0.8, '#8A9A78');
  { let d = ''; for (let x = -60; x < 1140; x += r(7, 15)) d += `M${f(x)} 643q-0.4 -2.4 -1.6 -3.4M${f(x)} 643q0.2 -2.4 1.4 -3.6`; K.line(strip, d, 0.7, '#93A67C'); }
  el('rect', { x: -60, y: 650, width: 1200, height: 42, fill: K.linGrad(defs, [[0, '#A9A9BA'], [1, '#9596AA']]) }, strip); K.line(strip, 'M-60 650H1140M-60 692H1140', 0.9, '#6E6E80');
  { let d = '', t2 = ''; for (let x = -40; x < 1140; x += 62) d += `M${x} 672h34`; K.line(strip, 'M-60 654H1140M-60 687.5H1140', 1.5, '#F7F1E6'); K.line(strip, d, 2, '#F7F1E6', { 'stroke-linecap': 'butt' }); for (let i = 0; i < 26; i++) { const x = r(150, 640), y = r(660, 683); t2 += `M${f(x)} ${f(y)}h${f(r(24, 70))}`; } K.line(strip, t2, 1.6, '#6B6A7C', { opacity: 0.22 }); }
  for (let x = -30; x < 1140; x += 74) { K.shape(strip, bcx, `M${x - 2} 650V646.5Q${x} 643.6 ${x + 2} 646.5V650Z`, '#FFF1CC', null, [0, 0], 0.7); }
  const near = g(F); el('rect', { x: -60, y: 692, width: 1400, height: 340, fill: K.linGrad(defs, [[0, '#BFCB9F'], [0.25, '#C9D1A8'], [1, '#B4C296']]) }, near);
  { let d = ''; for (let i = 0; i < 90; i++) { const y = 800 + Math.pow(r(), 0.8) * 170, x = r(-60, 1340), k = 0.8 + (y - 700) / 150; d += `M${f(x)} ${f(y)}q${f(-0.6*k)} ${f(-4*k)} ${f(-2.8*k)} ${f(-5.4*k)}M${f(x)} ${f(y)}q${f(0.2*k)} ${f(-4*k)} ${f(0.4*k)} ${f(-7*k)}M${f(x)} ${f(y)}q${f(0.8*k)} ${f(-3.4*k)} ${f(3*k)} ${f(-4.8*k)}`; } K.line(near, d, 0.8, '#97A97F'); }

  const sh = K.shadow(F, defs, 270, 676, 190, 7, 0.5), shE = K.shadow(F, defs, 270, 672, 40, 3.5, 0.45);
  const puffs = Array.from({ length: 9 }, (_, i) => ({ e: K.glow(svg, defs, 0, 0, 10, '#FFFFFF', 0.95), dx: r(-1, 0.3), up: r(0.2, 1), s: r(0.7, 1.3), dl: i * 0.025 }));
  const plane = airliner(F, defs, { ppm: PPM });
  puffs.forEach((p) => svg.appendChild(p.e));
  const cam = camera(svg, [6, 30, W - 12, H - 21.3], [6, 14, W - 12, H - 21.3], DUR);
  return {
    draw(t: number) {
      cam(t);
      const mv = (G: Element, v: number) => G.setAttribute('transform', `translate(${f(-v * t)} 0)`);
      mv(cl, 9); mv(hills, 12); mv(mj, 16); mv(city, 22); mv(sea, 52); mv(boats, 44); mv(beach, 90); mv(strip, 250); mv(near, 300);
      const u = clamp(t / TOUCH, 0, 1), fl = 1 - Math.pow(1 - u, 1.7), pitch = lerp(3.2, 4.6, smooth(0.2, 0.9, t)) - smooth(TOUCH + 0.1, DUR + 0.5, t) * 3, a = (pitch * Math.PI) / 180;
      const foot = (WHEEL.y * Math.cos(a) - WHEEL.x * Math.sin(a)) * PPM, x = lerp(238, 282, smooth(-0.6, DUR + 0.5, t)), y = lerp(430, RUN + 4 - foot, fl);
      plane.set(x, y, pitch, t);
      sh.setAttribute('opacity', f(0.25 + 0.75 * fl)); sh.setAttribute('cx', f(x - 6)); shE.setAttribute('cx', f(x - 18)); shE.setAttribute('opacity', f(smooth(0.6, 1, fl)));
      for (const p of puffs) { const q = t - TOUCH - p.dl, wx = x + WHEEL.x * PPM; p.e.setAttribute('opacity', f(q < 0 ? 0 : clamp(q / 0.05, 0, 1) * Math.exp(-q * 2.6))); const s = (5 + 34 * Math.max(0, q)) * p.s; p.e.setAttribute('cx', f(wx - 6 - Math.max(0, q) * (105 + 60 * p.dx))); p.e.setAttribute('cy', f(RUN + 2 - Math.max(0, q) * 24 * p.up)); p.e.setAttribute('rx', f(s * 1.3)); p.e.setAttribute('ry', f(s * 0.8)); }
    },
  };
}
