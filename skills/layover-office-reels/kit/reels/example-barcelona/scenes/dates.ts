// s15 dates — "back on the 3rd, starts at 3,740 dirhams." Tag AED 3,740 / NON-STOP RETURN at 1.21 s.
// A desk by the window: a flip calendar with 31 December circled; the page swings over and 3 January 2027 is there,
// circled as the voice says "3rd". The traveller's packed cabin case with the yellow scarf waits on the bench behind.
// Desk plane 1350 units per metre (calendar 24 cm wide), bench plane 300 (case 55 cm tall).
import { W, H, camera, smooth, clamp, lerp, DUR, priceTag } from '../common.ts';
import * as K from './_bcn.ts';

const CX = 186, TOP = 384, PW = 292, PH = 246, HINGE = TOP + 6;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C } = K, defs = ink.defs, c = K.ctx(defs, 1, 1.5), cs = K.ctx(defs, 1, 1.15);
  const F = g(svg, { filter: ink.filter });
  // ---- wall, window with evening sky, bench ----
  el('rect', { x: -60, y: -40, width: 660, height: 660, fill: K.linGrad(defs, [[0, '#F6DCC6'], [1, '#FBE8D2']]) }, F);
  { let d = ''; for (let x = -40; x < 600; x += 36) d += `M${x} 470V584`; K.fill(F, 'M-60 466H600V590H-60Z', '#F3D3B8'); K.line(F, d, 0.8, '#DDB596'); K.shape(F, cs, 'M-60 458H600V468H-60Z', '#FFF3E2', '#E3C7AC', [0, 4], 1); }
  const WX = 74, WY = 168, WW = 392, WH = 260;
  K.shape(F, c, K.rr(WX - 14, WY - 14, WW + 28, WH + 28, 4), '#FFF8EC', '#E3CDB6', [6, 6]);
  const cid = 'winclip'; el('rect', { x: WX, y: WY, width: WW, height: WH }, el('clipPath', { id: cid }, defs));
  const view = g(F, { 'clip-path': `url(#${cid})` });
  el('rect', { x: WX, y: WY, width: WW, height: WH, fill: K.linGrad(defs, [[0, '#6C90D6'], [0.42, '#9FA3DC'], [0.68, '#E6B0C0'], [0.88, '#FFCFA2'], [1, '#FFE3B4']]) }, view);
  K.glow(view, defs, 380, 430, 130, '#FFF0C4', 0.9, 80);
  const cl = g(view); for (const [x, y, w] of [[140, 216, 120], [360, 248, 150], [240, 366, 160], [430, 338, 110]]) K.cloud(cl, x, y, w, 0.8);
  const jet = g(view); K.line(jet, 'M-16 0.6H-120', 1.6, '#FFF9EE', { opacity: 0.65 });
  { const jc = K.ctx(defs, 1, 0.9); K.shape(jet, jc, 'M-17 -1L-20.5 -9L-16.5 -9L-10 -2Z', '#8FA0C8', null); K.shape(jet, jc, 'M16 0.6Q14.5 -2.6 9 -2.8L-13 -2.6Q-18.5 -1.8 -19 -0.8Q-12 2.6 -6 2.8L9 2.8Q15 2.6 16 0.6Z', '#FFFBF4', '#CFD2E0', [0, 1.6]); K.shape(jet, jc, 'M4 1L-7 6.6L-10.4 6.6L-4 1.2Z', '#DDE0EA', '#B4BACE', [0, 1]); K.line(jet, 'M10 -0.8H-11', 0.9, '#6B7BA6', { 'stroke-dasharray': '1 1.5' }); }
  K.line(F, K.rr(WX, WY, WW, WH, 1), 1.3, c.out);
  for (const d of [`M${WX + WW / 2 - 5} ${WY}h10v${WH}h-10Z`, `M${WX} ${WY + 92}h${WW}v7h${-WW}Z`]) K.shape(F, cs, d, '#FFF8EC', '#E3CDB6', [2, 2]);
  K.shape(F, c, K.rr(WX - 26, WY + WH + 12, WW + 52, 14, 3), '#FFF8EC', '#E3CDB6', [0, 5]);
  // bench
  K.shape(F, c, 'M342 584V612H352V584ZM520 584V612H530V584Z', '#B98F6E', '#9C7558', [3, 0]);
  K.shape(F, c, K.rr(330, 570, 260, 16, 4), '#D2A783', '#B98F6E', [0, 6]); K.detail(F, c, 'M344 575H420M446 577H560M380 580H470', '#D2A783');
  // ---- cabin case with the scarf ----
  const cx = 446; K.shadow(F, defs, cx + 8, 571, 72, 6, 0.4);
  { const S = g(F), b = '#6F86B4', bd = '#566B98', hx = cx - 54, top = 408, w = 108, h = 150;
    K.shape(S, cs, `M${cx - 25} ${top + 2}V368Q${cx - 25} 358 ${cx - 15} 358H${cx + 15}Q${cx + 25} 358 ${cx + 25} 368V${top + 2}H${cx + 19}V371Q${cx + 19} 365 ${cx + 13} 365H${cx - 13}Q${cx - 19} 365 ${cx - 19} 371V${top + 2}Z`, '#C6CAD6', '#9095AA', [2, 0]);
    for (const x of [hx + 17, hx + w - 17]) { K.shape(S, cs, `M${x - 7} ${top + h - 2}h14v7h-14Z`, '#6A6E82', '#50546A', [3, 0]); K.shape(S, cs, K.ell(x - 4, top + h + 9, 5.4, 5.4) + K.ell(x + 5, top + h + 9, 5.4, 5.4), '#4B4D5E', '#383A4A', [1.5, 1.5]); }
    K.shape(S, c, K.rr(hx, top, w, h, 15), b, bd, [9, 6]);
    let r1 = '', r2 = ''; for (const q of [20, 37, 54, 71, 88]) { r1 += `M${hx + q} ${top + 14}V${top + h - 13}`; r2 += `M${hx + q + 2.4} ${top + 14}V${top + h - 13}`; } K.line(S, r1, 1.6, '#4F6492'); K.line(S, r2, 1.2, '#93A7CF');
    for (const sx of [-1, 1]) for (const sy of [0, 1]) K.detail(S, c, `M${cx + sx * 52} ${top + (sy ? h - 24 : 24)}Q${cx + sx * 36} ${top + (sy ? h - 22 : 22)} ${cx + sx * 34} ${top + (sy ? h - 2 : 2)}`, b, 1.4);
    K.shape(S, cs, K.rr(cx - 17, top - 5, 34, 9, 4), '#4B5E8A', '#3D4E76', [0, 3]);
    K.shape(S, cs, K.rr(hx - 4, top + 62, 7, 32, 3), '#4B5E8A', '#3D4E76', [2, 0]); K.shape(S, cs, K.rr(cx + 30, top + 84, 14, 16, 3), '#C6CAD6', '#9095AA', [3, 2]);
    // scarf tied round the handle, ends hanging over the shell
    const y = '#FFD23F', yd = K.mix(y, '#C8772A', 0.34), fr = (x: number, yy: number, a: number) => { let d = ''; for (let i = 0; i < 6; i++) d += `M${f(x - 11 + i * 4.4)} ${f(yy + a * i)}l${f(-0.4 + i * 0.2)} 8`; K.line(S, d, 1.5, yd); };
    fr(cx - 27, 494, 0.4); fr(cx + 14, 473, -0.6);
    K.shape(S, c, K.tube([[cx - 6, 398], [cx - 21, 418], [cx - 27, 450], [cx - 26, 494]], [17, 22, 25, 25], true, false), y, yd, [6, 0]);
    K.shape(S, c, K.tube([[cx + 4, 398], [cx + 13, 416], [cx + 16, 444], [cx + 14, 473]], [16, 21, 24, 24], true, false), y, yd, [6, 0]);
    K.detail(S, c, `M${cx - 38} 484h24M${cx - 38} 479h24M${cx + 3} 463h23M${cx + 3} 458h23M${cx - 20} 424Q${cx - 27} 446 ${cx - 26} 470M${cx + 12} 420Q${cx + 17} 436 ${cx + 15} 452`, yd, 1.3);
    K.shape(S, c, `M${cx - 24} 384Q${cx - 27} 398 ${cx - 14} 405Q${cx + 1} 411 ${cx + 17} 404Q${cx + 28} 397 ${cx + 24} 383Q${cx + 10} 391 ${cx} 391Q${cx - 12} 391 ${cx - 24} 384Z`, y, yd, [5, 5]); K.detail(S, c, `M${cx - 22} 393Q${cx} 403 ${cx + 24} 392M${cx - 10} 407Q${cx - 6} 400 ${cx + 2} 399`, yd, 1.3);
  }
  // ---- desk ----
  el('rect', { x: -60, y: 610, width: 660, height: 420, fill: K.linGrad(defs, [[0, '#E9C29C'], [0.2, '#EFCDA8'], [1, '#E2B890']]) }, F); K.line(F, 'M-60 610H600', 1.5, c.out);
  K.line(F, 'M-60 613H600', 1.6, '#FFE7C8');
  K.line(F, 'M-40 632Q180 626 360 634T600 630M-40 806Q120 798 300 808T600 800M-40 850Q200 860 380 848T600 856M60 828Q160 822 260 829M330 878Q420 870 520 880M-40 910Q160 900 340 912T600 904', 0.9, '#D3A57C', { opacity: 0.75 });
  el('path', { d: 'M300 610L470 610L600 960L250 960Z', fill: '#FFF2D6', opacity: 0.32 }, F);
  // ---- boarding pass (blank) and pen, lying flat ----
  { const B = g(F, { transform: 'translate(436 648) skewX(-24) rotate(0)' }), b = '#FFFBF2'; K.shape(B, c, K.rr(-74, -24, 150, 46, 5), '#C9A27E', null, [0, 0], 0).setAttribute('transform', 'translate(4 5)'); (B.firstChild as Element).setAttribute('opacity', '0.55');
    K.shape(B, c, K.rr(-74, -24, 150, 46, 5), b, '#E8DCCB', [0, 3]); K.fill(B, 'M-73.4 -13V-19Q-73.4 -23.4 -69 -23.4H71Q75.4 -23.4 75.4 -19V-13Z', '#8FA0C8'); K.line(B, 'M38 -23V21', 1, '#A79A8C', { 'stroke-dasharray': '2.4 2.6' });
    K.line(B, 'M-64 -5h30M-64 14h22M-32 14h18M46 -5h20M46 3h14', 2.2, '#CDBFB0'); K.line(B, 'M-22 -4h6M10 -4h20', 2.2, '#CDBFB0'); K.fill(B, 'M4 -4.2L-3 -1.6L-6.6 3L-8.6 3L-7 -1.2L-11 -1L-12.6 1.4L-14 1.4L-13 -4L-14 -9.4L-12.6 -9.4L-11 -7.2L-7 -7.2L-8.6 -11.4L-6.6 -11.4L-3 -6.8Z', '#54709B', { transform: 'translate(0 0.6) scale(0.8)' });
    let d = ''; const w = K.seeded(5); for (let x = -8; x < 30; x += w(1.8, 3.6)) d += `M${f(x)} 7.5v9`; K.line(B, d, 1.1, '#5B5563', { 'stroke-linecap': 'butt' }); }

  // ---- calendar ----
  const bx = CX - PW / 2; K.shadow(F, defs, CX + 14, TOP + PH + 16, PW * 0.58, 12, 0.5);
  K.shape(F, c, `M${bx + 8} ${TOP - 2}L${bx - 12} ${TOP + PH + 16}H${bx + PW + 26}L${bx + PW - 4} ${TOP - 2}Z`, '#8D97B8', '#6F7AA0', [10, 0]);   // back leg of the stand
  K.shape(F, c, `M${bx - 6} ${TOP - 2}H${bx + PW + 6}L${bx + PW + 10} ${TOP + PH + 14}H${bx - 10}Z`, '#A9B2CE', '#8D97B8', [6, 8]);
  K.detail(F, c, `M${bx - 8} ${TOP + PH + 6}H${bx + PW + 8}`, '#A9B2CE', 1.3);
  const paper = '#FFFBF1', pageD = '#EADCC8';
  for (let i = 3; i > 0; i--) K.shape(F, cs, K.rr2(bx + i * 0.8, HINGE, PW - i * 0.4, PH - 2 + i * 2.2, 1, 3), i % 2 ? '#F3E8D6' : paper, pageD, [0, 3], 0.9);
  const txt = (p: Element, s: string, x: number, y: number, size: number, col: string, font = 'Bricolage', wt = 700) => { const t = el('text', { x: f(x), y: f(y), 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': font, 'font-weight': wt, 'font-size': size, fill: col }, p); t.textContent = s; };
  /** Month page in its own space: top hinge at y = 0. first = weekday of the 1st (Monday 0). */
  const page = (title: string, year: string, first: number, n: number, mark: number, col: string) => {
    const G = g(F), x0 = -PW / 2, cw = (PW - 28) / 7, ch = 27, gy = 105; K.shape(G, c, K.rr2(x0, 0, PW, PH, 1, 4), paper, pageD, [3, 5]);
    K.fill(G, `M${x0 + 0.8} 0.8H${-x0 - 0.8}V72H${x0 + 0.8}Z`, col); K.line(G, `M${x0} 72H${-x0}`, 1, c.out); K.fill(G, `M${x0 + 0.8} 66H${-x0 - 0.8}V71.6H${x0 + 0.8}Z`, K.shadeOf(col, 0.16));
    txt(G, title, 0, 42, 47, '#FFFBF1', 'Bricolage', 800); void year;
    'MTWTFSS'.split('').forEach((q, i) => txt(G, q, x0 + 14 + cw * (i + 0.5), 88, 13, i > 4 ? '#A9785F' : '#7C7787', 'Space Mono'));
    K.line(G, `M${x0 + 14} 97.5H${-x0 - 14}`, 0.8, '#CDBFB0');
    let at: K.P = [0, 0]; for (let d = 1; d <= n; d++) { const k = first + d - 1, x = x0 + 14 + cw * ((k % 7) + 0.5), y = gy + 9 + Math.floor(k / 7) * ch; if (d === mark) at = [x, y]; txt(G, String(d), x, y, d === mark ? 20 : 16, d === mark ? '#3A3630' : k % 7 > 4 ? '#A9785F' : '#5E5A68', 'Bricolage', d === mark ? 800 : 500); }
    const ring = K.line(G, `M${f(at[0] + 13)} ${f(at[1] - 9)}C${f(at[0] + 2)} ${f(at[1] - 19)} ${f(at[0] - 18)} ${f(at[1] - 14)} ${f(at[0] - 18)} ${f(at[1] + 1)}C${f(at[0] - 17)} ${f(at[1] + 16)} ${f(at[0] + 16)} ${f(at[1] + 16)} ${f(at[0] + 18)} ${f(at[1])}C${f(at[0] + 18)} ${f(at[1] - 10)} ${f(at[0] + 6)} ${f(at[1] - 17)} ${f(at[0] - 7)} ${f(at[1] - 14)}`, 3.2, '#FF6A13', { pathLength: 1, 'stroke-dasharray': '1 1.2' });
    return { G, ring };
  };
  const jan = page('JAN 3', '2027', 4, 31, 3, '#54709B'); jan.G.setAttribute('transform', `translate(${CX} ${HINGE})`);
  const under = K.fill(F, `M${bx + 1} ${HINGE + 1}H${bx + PW - 1}V${HINGE + PH - 2}H${bx + 1}Z`, '#6A5A5E');
  const dec = page('DEC 31', '2026', 1, 31, 31, '#B07A6A');
  const back = g(F); K.shape(back, c, K.rr2(-PW / 2, 0, PW, PH, 1, 4), '#F6ECDB', '#E2D2BC', [4, -8]);
  const shade = K.fill(dec.G, K.rr2(-PW / 2, 0, PW, PH, 1, 4), '#6A5A5E');
  // spiral rings over everything
  { const RG = g(F); let holes = '', a = ''; for (let i = 0; i < 15; i++) { const x = bx + 15 + i * ((PW - 30) / 14); holes += K.ell(x, HINGE + 7, 2.6, 2.6); a += `M${f(x - 1.6)} ${HINGE + 7}C${f(x - 3.4)} ${HINGE - 14} ${f(x + 3.4)} ${HINGE - 14} ${f(x + 1.6)} ${HINGE + 5}`; } K.fill(RG, holes, '#5B4F55'); K.line(RG, a, 3.6, c.out); K.line(RG, a, 1.9, '#D5D9E6'); }
  // pen in front
  { K.shadow(F, defs, 118, 681, 74, 4, 0.4); const P = g(F, { transform: 'translate(46 684) rotate(-4)' }); K.shape(P, cs, 'M0 -4.5H118Q121 -4.5 121 0Q121 4.5 118 4.5H0Q-3 4.5 -3 0Q-3 -4.5 0 -4.5Z', '#FF8A45', '#DB6420', [0, 3.4]); K.shape(P, cs, 'M121 -3.4L131 -1.4L134 0.8L131 2L121 3.6Z', '#5B5563', null); K.shape(P, cs, 'M84 -5H88V5H84Z', '#FFF3E2', null); K.shape(P, cs, 'M-12 -3.2H-2V3.2H-12Q-14 0 -12 -3.2Z', '#DB6420', null); }
  const tag = priceTag(svg, { text: 'AED 3,740', sub: 'NON-STOP RETURN', x: 262, y: 304, size: 47, rot: -4 });
  const cam = camera(svg, [14, 34, W - 40, H - 71.1], [0, 0, W, H], DUR);
  return {
    draw(t: number) {
      cam(t); cl.setAttribute('transform', `translate(${f(t * 3)} 0)`);
      jet.setAttribute('transform', `translate(${f(90 + t * 96)} ${f(232 - t * 12)}) rotate(-7) scale(0.95)`);
      const th = smooth(0.45, 0.87, t) * 1.55 * Math.PI, k = Math.cos(th), toward = Math.sin(th);   // 0 hanging, π straight up, then down behind
      const front = th < Math.PI / 2, up = !front && th < 1.5 * Math.PI, sx = 1 + 0.07 * Math.max(0, toward);
      dec.G.setAttribute('display', front ? 'inline' : 'none'); back.setAttribute('display', up ? 'inline' : 'none');
      dec.G.setAttribute('transform', `translate(${CX} ${HINGE}) scale(${f(sx)} ${f(Math.max(0.01, k))})`); back.setAttribute('transform', `translate(${CX} ${HINGE}) scale(${f(sx * (1 - 0.05 * clamp(-toward, 0, 1)))} ${f(Math.min(-0.01, k))})`);
      shade.setAttribute('opacity', f(0.3 * Math.max(0, toward))); under.setAttribute('opacity', f(front ? 0.28 * (1 - toward) : 0)); if (t < 0.45) under.setAttribute('opacity', '0');
      dec.ring.setAttribute('stroke-dashoffset', '0'); jan.ring.setAttribute('stroke-dashoffset', f(1.1 * (1 - smooth(0.76, 1.02, t)))); jan.ring.setAttribute('opacity', t < 0.76 ? '0' : '1');
      void lerp; tag.draw(t);
    },
  };
}
