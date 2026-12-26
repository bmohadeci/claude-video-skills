// s19 stations — "Espanya is the closest metro. Rocafort and Poble Sec are close too."
// Street plan, north up, true to scale (0.37 units per metre): station positions, palace, and the bearings of Gran Via (46),
// Avinguda del Paral·lel (91), Tarragona (323), Creu Coberta (271) and the avenue (153). Eixample blocks are 113 m on a 133 m
// grid at 45 degrees. Palace and towers stand up as little tourist-map drawings (not to scale).
import { W, H, camera, DUR, smooth, clamp } from '../common.ts';
import * as K from './_bcn.ts';
import * as M from './_b_map.ts';

const S = 0.37, O: K.P = [125, 352], at = (e: number, n: number): K.P => [O[0] + e * S, O[1] - n * S];
const ESP = at(0, 0), ROC = at(468, 444), POB = at(977, -11), PAL = at(384, -744);
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, line, shape, fill, C } = K, defs = ink.defs, r = K.seeded(19), G = g(svg, { filter: ink.filter }), c = K.ctx(defs, 1, 1.1), thin = K.ctx(defs, 1, 0.8);
  const STREET = '#FBEEDB', BLOCK = ['#EBCBB4', '#F0D7BC', '#E6C3B2', '#EFD0C0'], PARK = '#B9C9A4', EDGE = '#C9A694';
  el('rect', { x: -60, y: -60, width: 660, height: 1080, fill: STREET }, G);
  // ---- blocks ----
  let n = 0; const city = g(G);
  const put = (hs: M.Half[], deg: number, block: K.P, gap: K.P, off: K.P, ch: number, range = 12) => M.gridBlocks(O, deg, block, gap, off, hs, ch, range).forEach((p) => { n++;
    const green = n % 11 === 4; fill(city, K.poly(p.map(([x, y]) => [x + 2.4, y + 2.6])), '#8A6A66', { opacity: 0.25 });
    const col = green ? '#C5D2AC' : BLOCK[(n * 7) % 4]; shape(city, K.ctx(defs, 1, 0.85, '#7A6660'), K.poly(p), col, K.shadeOf(col, 0.08), [1.5, 1.5]);
    const m: K.P = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], A = M.area(p);
    if (green) { for (let k = 0; k < Math.min(5, A / 200); k++) M.treeTop(city, m[0] + r(-0.28, 0.28) * Math.sqrt(A), m[1] + r(-0.28, 0.28) * Math.sqrt(A), r(3.4, 5), n + k, 0.6); return; }
    if (A < 220) return; const inn = p.map((q): K.P => [m[0] + (q[0] - m[0]) * 0.5, m[1] + (q[1] - m[1]) * 0.5]);
    let d = ''; p.forEach((a, i) => { const b = p[(i + 1) % p.length], ia = inn[i], ib = inn[(i + 1) % p.length], q = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let k = 0; k < q; k++) { const u = k / q; d += `M${f(a[0] + (b[0] - a[0]) * u)} ${f(a[1] + (b[1] - a[1]) * u)}L${f(ia[0] + (ib[0] - ia[0]) * u)} ${f(ia[1] + (ib[1] - ia[1]) * u)}`; } });
    line(city, d, 0.5, K.shadeOf(col, 0.24)); shape(city, K.ctx(defs, 1, 0.6, '#7A6660'), K.poly(inn), n % 3 ? '#FBEBD6' : '#CAD6B2', '#D9BFA8', [-1.1, -1.1]);
  });
  const B = 113 * S, Gp = 20 * S, q0 = 25 * S + 2, sq: K.P = [B, B], gp: K.P = [Gp, Gp];
  // grid axis x runs along Gran Via (46 degrees from north = -44 on screen); Rocafort street crosses at 645 m
  const step = B + Gp, xo = 645 * S + Gp / 2 - step * 5;
  put([...M.wedge(O, -37, 46.5, 9, 12, 34)], -43.5, sq, gp, [xo, -q0 - B - step * 0], 7);
  put([...M.wedge(O, 46.5, 90.6, 12, 11, 36)], -43.5, sq, gp, [xo, q0], 7);
  put(M.wedge(O, -89, -37, 7, 9, 32), 8, [30, 21], [5, 5], [-300, -300], 0.5, 14);
  put(M.wedge(O, -134, -89, 12, 7, 32), -14, [34, 22], [5, 5], [-300, -200], 0.5, 14);
  const pobleSec: M.Half[] = [{ p: [0, O[1] + 14], n: [0, 1] }, { p: at(560, 0), n: [1, -0.1] }, { p: at(700, -330), n: [0.32, -1] }];
  put(pobleSec, 9, [21, 34], [5, 5], [-160, -120], 0.5, 22);
  // ---- Montjuïc ----
  const hill = `M${f(at(-520, -640)[0])} ${f(at(0, -590)[1])}C60 540 70 548 118 560L${f(at(250, -540)[0])} ${f(at(0, -560)[1])}C300 556 322 520 352 497C410 474 470 486 610 508V1030H-70V${f(at(0, -590)[1])}Z`;
  fill(G, hill, '#8A6A66', { opacity: 0.18, transform: 'translate(0 -2.5)' }); shape(G, K.ctx(defs, 1, 1, '#6F8068'), hill, PARK, null);
  K.glow(G, defs, 256, 620, 220, '#DDE0B6', 0.8, 130);
  for (const [k, o] of [[0, 0.7], [16, 0.5], [34, 0.35]]) line(G, `M-60 ${610 + k * 1.6}C60 ${566 + k} 120 ${590 + k} 160 ${668 + k}S330 ${742 + k} 400 ${646 + k}S520 ${560 + k} 610 ${566 + k}`, 0.9, '#94AA86', { opacity: o });
  for (const d of ['M172 650C60 660 40 720 -20 730', 'M342 640C420 610 470 640 560 590', 'M424 622C440 720 500 700 570 760']) { line(G, d, 7, '#D3B795'); line(G, d, 5.4, '#F6E4C6'); }
  // ---- main streets ----
  const seg = (a: K.P, b: K.P) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`, far = (deg: number, L = 700): K.P => { const d = M.dirOf(deg); return [O[0] + d[0] * L, O[1] + d[1] * L]; };
  const mains: [number, number][] = [[46.5, 18], [-133.5, 17], [90.6, 15], [-37, 12], [-89, 9]];
  for (const [a, w] of mains) line(G, seg(O, far(a)), w + 1.8, EDGE); for (const [a, w] of mains) line(G, seg(O, far(a)), w, '#FFF9EE');
  for (const [a, w] of mains) if (w > 13) { line(G, seg(far(a, 40), far(a)), 0.9, '#D9B9A4', { 'stroke-dasharray': '5 5' }); }
  // plane trees along the two boulevards
  for (const [a, w, m] of [[46.5, 18, 520], [90.6, 15, 450], [-133.5, 17, 170]]) { const d = M.dirOf(a), nn: K.P = [-d[1], d[0]]; for (let k = 46; k < m; k += 13) for (const s of [-1, 1]) M.treeTop(G, O[0] + d[0] * k + nn[0] * s * w * 0.56, O[1] + d[1] * k + nn[1] * s * w * 0.56, 2.9, Math.round(k + s), 0.5); }
  // ---- fair halls beside the avenue ----
  const av = M.dirOf(152.7), nv: K.P = [-av[1], av[0]], P = (l: number, s: number): K.P => [O[0] + av[0] * l * S + nv[0] * s * S, O[1] + av[1] * l * S + nv[1] * s * S];
  for (const [l0, l1, s0, s1] of [[196, 306, 56, 168], [320, 450, 56, 150], [240, 318, -56, -172], [332, 455, -56, -190], [190, 445, 185, 300], [268, 448, -205, -330]]) { const p = [P(l0, s0), P(l1, s0), P(l1, s1), P(l0, s1)] as K.P[]; fill(G, K.poly(p.map(([x, y]) => [x + 3, y + 3])), '#8A6A66', { opacity: 0.25 }); shape(G, K.ctx(defs, 1, 0.9, '#6B5A56'), K.poly(p), '#DCDCE6', '#BCC0D2', [1.6, 1.6]); let d = ''; for (let l = l0 + 22; l < l1 - 8; l += 22) d += seg(P(l, s0), P(l, s1)); line(G, d, 0.55, '#9CA1B8'); }
  // ---- the avenue: yellow to the fountain, then the stairs ----
  const F = P(500, 0), away = P(58, 0), top = P(470, 0);
  line(G, seg(P(520, 0), P(745, 0)), 26, '#B99A76', { 'stroke-linecap': 'butt' }); line(G, seg(P(520, 0), P(745, 0)), 24, '#FBEBD0', { 'stroke-linecap': 'butt' }); let st = ''; for (let l = 526; l < 745; l += 8) st += seg(P(l, -28), P(l, 28)); line(G, st, 0.7, '#C9A680');
  line(G, seg(away, P(470, 0)), 22, '#8A6420', { 'stroke-linecap': 'butt' }); line(G, seg(P(61, 0), P(467, 0)), 19.4, '#FFD23F', { 'stroke-linecap': 'butt' });
  const glowY = line(G, seg(away, top), 8, '#FFF0B0', { opacity: 0 }), chs = Array.from({ length: 7 }, () => line(G, 'M-4.6 2.6L0 -2L4.6 2.6', 2, '#B97F16'));
  shape(G, thin, K.ell(F[0], F[1], 13, 13), C.stoneL, C.stoneD, [1.2, 1.2]); shape(G, thin, K.ell(F[0], F[1], 9.6, 9.6), '#8DB3E0', '#6E97CE', [-1.4, -1.4]); shape(G, thin, K.ell(F[0], F[1], 4, 4), C.stoneL, C.stoneD, [0.8, 0.8], 0.6);
  // ---- hill trees ----
  const tr: [number, number, number][] = [];
  for (let i = 0; i < 1500 && tr.length < 130; i++) { const x = r(-8, 548), y = r(535, 960), s = r(5, 9.5), low = y > 688;
    if (low && (y < 800 || r() < 0.4)) continue; if (Math.abs(x - PAL[0]) < 104 && y > 548 && y < 692) continue; if (x < 330 && y < 580 + (x > 90 ? 8 : 0)) continue; if (x >= 330 && y < 520 + s) continue;
    if (tr.some((q) => Math.hypot(q[0] - x, q[1] - y) < (q[2] + s) * 0.9)) continue; tr.push([x, y, s]); }
  for (let i = 0, k = 0; i < 900 && k < 46; i++) { const x = r(4, 330), y = r(378, 560), s = r(4.5, 7), e = (x - O[0]) / S, no = (O[1] - y) / S, l = e * av[0] - no * av[1], q = Math.abs(e * nv[0] - no * nv[1]);
    if (l > 40 && l < 640 && q < 80) continue; if (l > 105 && l < 465 && q < 350) continue; if (e < 0 && no - e < 130 && no - e > -130) continue; if (e < 0 && no > e - 10) continue; if (tr.some((z) => Math.hypot(z[0] - x, z[1] - y) < (z[2] + s) * 1.05)) continue; tr.push([x, y, s]); k++; }
  tr.sort((a, b) => a[1] - b[1]).forEach(([x, y, s], i) => M.treeTop(G, x, y, s, i + 5, 0.7));
  // ---- plaza, bullring, towers, palace ----
  fill(G, K.ell(O[0], O[1], 25, 25), EDGE); fill(G, K.ell(O[0], O[1], 24, 24), '#FFF9EE');
  for (const [x, y] of [[106, 393], [172, 393]]) { K.shadow(G, defs, x + 2, y, 8, 2.4, 0.4); K.venetianTower(G, defs, { x, y: y + 1, ppm: 0.7, line: 0.65 }); }
  K.shadow(G, defs, PAL[0] + 6, PAL[1] + 24, 104, 8, 0.4); K.palauNacional(G, defs, { x: PAL[0], y: PAL[1] + 24, ppm: 1.0, detail: 'small', line: 0.85 });
  // ---- walking lines ----
  const col = '#3F5E8C', mk = (d: string) => M.dotted(svg, defs, d, { col, w: 5, gap: 10, casing: '#FFFDF6' });
  const wE = mk(seg(ESP, P(150, 0))), wR = mk(seg(ROC, far(46.5, 19))), wP = mk(seg(POB, far(90.6, 19)));
  // ---- station markers: plain rings ----
  const stop = (p: K.P, R: number) => { const q = g(svg), ring = el('circle', { fill: 'none', stroke: '#3F5E8C' }, q), b = g(q); el('circle', { cx: 1.6, cy: 2.6, r: R, fill: '#3A3550', opacity: 0.28 }, b); el('circle', { r: R, fill: '#54709B', stroke: K.OUT, 'stroke-width': 1.5 }, b); el('circle', { r: R * 0.62, fill: '#FFFDF6', stroke: K.OUT, 'stroke-width': 1 }, b); el('circle', { r: R * 0.26, fill: '#54709B' }, b);
    return (u: number, age: number) => { q.setAttribute('opacity', u > 0 ? '1' : '0'); q.setAttribute('transform', `translate(${f(p[0])} ${f(p[1])})`); b.setAttribute('transform', `scale(${f(u <= 0 ? 0.01 : 0.3 + 0.7 * (1 - Math.pow(1 - u, 3)) + 0.22 * Math.sin(u * Math.PI))})`); const k = clamp(age / 0.7, 0, 1); ring.setAttribute('r', f(R * (1 + 1.5 * k))); ring.setAttribute('stroke-width', f(3 * (1 - k))); ring.setAttribute('opacity', f(1 - k)); }; };
  const stops = [stop(ESP, 14), stop(ROC, 11), stop(POB, 11)];
  const names = [M.label(svg, 'ESPANYA', 102, 259, 32), M.label(svg, 'ROCAFORT', 330, 152, 25), M.label(svg, 'POBLE SEC', 427, 315, 25)], T = [0.1, 1.74, 2.4];
  const cam = camera(svg, [0, 9, 520, 520 * H / W], [0, 0, W, H], DUR);
  return {
    draw(t: number) {
      cam(t);
      stops.forEach((s, i) => { const u = clamp((t - T[i]) / 0.26, 0, 1); s(u, t - T[i]); names[i].draw(clamp((t - T[i] - 0.03) / 0.26, 0, 1)); });
      wE.draw(smooth(0.4, 0.85, t), t * 1.6); wR.draw(smooth(1.86, 2.75, t), t * 1.6); wP.draw(smooth(2.52, 3.45, t), t * 1.6);
      chs.forEach((q, i) => { const l = 75 + ((i * 58 + t * 95) % 385), p = P(l, 0); q.setAttribute('transform', `translate(${f(p[0])} ${f(p[1])}) rotate(152.7)`); q.setAttribute('opacity', f(Math.min(1, (l - 75) / 30, (460 - l) / 30))); });
      glowY.setAttribute('opacity', f(0.25 + 0.25 * Math.sin(t * 5)));
    },
  };
}
