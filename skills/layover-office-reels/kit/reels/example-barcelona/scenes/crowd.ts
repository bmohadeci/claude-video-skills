// s16 crowd — "Now the catch. About 115,000 people came last year."
// Straight down on the avenue. It opens close on the traveller with space around them; people stream in from under the trees
// and the camera rises until the paving is gone. People are 30 units per metre at full width. A line of crowd barriers at
// y 690 keeps the paving below it (the caption band) empty for the whole shot.
import { W, H, DUR, TAG_T, priceTag, smooth, clamp, SP } from '../common.ts';
import * as K from './_bcn.ts';
import * as M from './_b_map.ts';

const PPM = 30, LINE = 690, YOU: K.P = [270, 590];
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, line, shape, fill, lerp, C } = K, defs = ink.defs, r = K.seeded(89); void SP;
  const G = g(svg, { filter: ink.filter });
  el('rect', { x: -60, y: -60, width: 660, height: 1080, fill: K.linGrad(defs, [[0, '#F3D3B4'], [0.6, '#EFCDB1'], [1, '#E2BBA5']]) }, G);
  // paving: 2 m slabs, two darker bands along the avenue
  for (const x of [118, 380]) el('rect', { x, y: -60, width: 42, height: 1080, fill: '#E3B99F', opacity: 0.75 }, G);
  let a = '', b = ''; for (let x = -18; x < 580; x += 42) a += `M${x} -60V1020`; for (let y = -36, k = 0; y < 1020; y += 42, k++) { a += `M-60 ${y}H600`; for (let x = 3 + (k % 2) * 21; x < 560; x += 84) b += `M${x} ${y}v42`; }
  line(G, a, 0.9, '#D0A48E', { opacity: 0.7 }); line(G, b, 0.6, '#D0A48E', { opacity: 0.5 });
  // lower paving (never above y 796): paler and darker slabs, a drain line, confetti
  let pale = '', deep = ''; for (let j = 0; j < 6; j++) for (let i = 0; i < 14; i++) { const x = 3 + (j % 2) * 21 + (i - 1) * 42, y = 804 + j * 42, k = r(); if (k < 0.2) pale += `M${x} ${y}h42v42h-42Z`; else if (k > 0.82) deep += `M${x} ${y}h42v42h-42Z`; }
  fill(G, pale, '#FBE6CC', { opacity: 0.6 }); fill(G, deep, '#DDAF99', { opacity: 0.45 });
  let half = ''; for (let y = 825; y < 1020; y += 42) half += `M-60 ${y}H600`; line(G, half, 0.6, '#D0A48E', { opacity: 0.55 });
  el('rect', { x: -60, y: 884, width: 660, height: 8, fill: '#C9A093', stroke: '#8E746C', 'stroke-width': 0.8 }, G); let grate = ''; for (let x = -10; x < 552; x += 6) grate += `M${x} 885.5v5`; line(G, grate, 1.1, '#8E746C');
  for (let i = 0; i < 120; i++) { const x = r(30, 512), y = 800 + Math.sqrt(r()) * 165, a = r(0, 180), s = r(1.6, 2.8); el('rect', { x: -s, y: -s * 0.45, width: s * 2, height: s * 0.9, fill: ['#F2557F', '#FFF8EA', '#7F95CC', '#FF8A5C'][i % 4], opacity: 0.85, transform: `translate(${f(x)} ${f(y)}) rotate(${f(a)})` }, G); }
  // light on the paving below the barriers
  const pools = [[90, 860, '#FFB98A'], [430, 830, '#F7A0AE']].map(([x, y, c]) => K.glow(G, defs, +x, +y, 230, String(c), 0.5, 120));

  // ---- people: a set of drawn figures, reused ----
  const phoneAt = [3, 9, 14], looks = [0, 1, 2, 3, 4, 5], n = 24, ids: string[] = [];
  const hats = ['#8E6A8A', '#6C7BA6', '#B07A6A', '#A3A6BC', '#7E8F8A', '#D8C3A8'], coats = ['#8C9CC8', '#CF8F78', '#B084AE', '#E6CBA4', '#7485B4', '#C9A598', '#A9B6D8', '#E0B09A'];
  for (let i = 0; i < n; i++) { const L = { ...K.winterLook(looks[i % 6]), coat: coats[(i * 5 + 1) % 8] }; if (i % 3 === 1) { L.hat = hats[i % 6]; L.pom = i % 2 === 0; } else delete L.hat; const id = `ptop${i}`, q = g(defs, { id }); K.personTop(q, defs, { x: 0, y: 0, ppm: 40, look: L, phone: phoneAt.includes(i), line: 1.35 }); ids.push(id); }
  type Man = { n: Element; x: number; y: number; t0: number; d: number; sx: number; sy: number; rot: number; s: number; ph: number };
  const men: Man[] = [], under = g(G), crowd = g(G), dx = 0.6 * PPM, dy = 0.45 * PPM;
  for (let j = 0, y = -20; y < LINE - 16; y += dy, j++) for (let x = 8 + (j % 2) * dx * 0.5; x < 536; x += dx) {
    const X = x + r(-0.3, 0.3) * dx, Y = y + r(-0.42, 0.42) * dy, near = Math.hypot((X - YOU[0]) * 0.9, Y - YOU[1]); r();
    const early = r(), k = r(), i = Math.floor(r(0, n)), rot = r(-16, 16), s = r(0.94, 1.06) * (PPM / 40), ph = r(0, 6.28), dd = r(0.75, 1.15), up = r(30, 110);
    if (near < 27 || men.some((m) => ((m.x - X) / 14.6) ** 2 + ((m.y - Y) / 9.2) ** 2 < 1)) continue;
    const side = X + (k - 0.5) * 120 < 270 ? -1 : 1, first = early < 0.12 && near > 60;
    const t0 = first ? -9 : lerp(-0.55, 1.75, Math.pow(k, 0.8)) + (near < 75 ? 0.35 : 0);
    men.push({ n: el('use', { href: `#${ids[i]}` }, crowd), x: X, y: Y, t0, d: dd, sx: side < 0 ? -26 : 566, sy: Math.min(LINE - 16, Y + up), rot, s, ph });
  }
  men.sort((p, q) => p.y - q.y).forEach((m) => crowd.appendChild(m.n));
  const halo = K.glow(under, defs, YOU[0], YOU[1], 58, '#FFF6DC', 1), ring = el('circle', { cx: YOU[0], cy: YOU[1], fill: 'none', stroke: '#FFFDF4' }, crowd), you = g(crowd); K.hero(you, { view: 'top', defs, x: 0, y: 0, ppm: 40, line: 1.5 });
  el('ellipse', { cx: 0, cy: 0.3, rx: 4.7, ry: 5, fill: 'none', stroke: K.HERO.scarf!, 'stroke-width': 2.1 }, you);
  // the scarf shows from up here: a wide wrap round the neck and a long tail down the back
  const sc = K.ctx(defs, 1, 1.5), tail = g(you); shape(tail, sc, 'M1 3.2L6 2.4Q9.4 9 7.6 17.6L1.4 17.4Q3.4 9.6 1 3.2Z', K.HERO.scarf!, '#E8AE2E', [1.6, 0]); line(tail, 'M1.7 15.6L7.9 15.8M4.2 6Q5.8 10.6 5 14.4', 0.75, '#C98A22');

  // late walkers crossing below the captions, always under y 820
  const late = [[70, 846, 1, 4], [104, 858, 1, 9], [452, 914, -1, 13], [486, 930, -1, 2], [250, 938, 1, 19]].map(([x, y, d, i]) => ({ n: el('use', { href: `#${ids[i]}` }, g(G)), x, y, d }));
  // ---- barriers ----
  const c = K.ctx(defs, 1, 1), bar = g(G);
  for (let x = -20; x < 560; x += 47) { fill(bar, `M${x + 3} ${LINE + 2}h42v6h-42Z`, '#5B4A5E', { opacity: 0.2 }); for (const q of [7, 38]) shape(bar, c, K.rr(x + q - 1.2, LINE - 6, 2.4, 12, 1), C.steelD, null, [0, 0], 0.7); shape(bar, c, K.rr(x + 1, LINE - 1.7, 44, 3.4, 1.7), '#D5D9E3', C.steelD, [0, 1.2], 0.9); line(bar, Array.from({ length: 9 }, (_, i) => `M${x + 5 + i * 4.5} ${LINE - 1.2}v2.4`).join(''), 0.5, C.steelD); }
  // ---- trees and lamps down both sides ----
  const tr = g(G), lamps: Element[] = [];
  for (const s of [-1, 1]) for (let k = 0; k < 10; k++) { const y = -10 + k * 104 + (s > 0 ? 36 : 0); M.treeTop(tr, s < 0 ? -4 + r(-5, 3) : 546 + r(-3, 5), y, r(38, 45), 11 + k * 2 + (s > 0 ? 50 : 0), 1.2);
    const ly = y + 52, lx = s < 0 ? 26 : 514; lamps.push(K.glow(tr, defs, lx, ly, 40, '#FFE2A0', 0.75)); shape(tr, c, K.ell(lx, ly, 4.4, 4.4), C.iron, null); fill(tr, K.ell(lx, ly, 2.6, 2.6), C.lamp); }
  // firework light washing over everyone
  const wash = ([[170, 150, '#FF8A5C', 0.5], [400, 330, '#F2557F', 1.25], [200, 470, '#FFF0C0', 1.95], [370, 120, '#FF8A5C', 2.6], [140, 330, '#F2557F', 3.2]] as [number, number, string, number][]).map(([x, y, col, t0]) => ({ n: K.glow(svg, defs, x, y, 250, col, 0.36, 210), t0 }));
  const tagG = g(svg), tag = priceTag(tagG as unknown as SVGSVGElement, { text: '115,000', sub: 'LAST YEAR', x: 270, y: 345, size: 62, t0: TAG_T });

  return {
    draw(t: number) {
      const u = smooth(0.1, 3.2, t) * 0.85 + 0.15 * clamp(t / DUR, 0, 1), k = lerp(0.5, 1, u);   // rising, with y 742 held still
      svg.setAttribute('viewBox', `${f(270 * (1 - k))} ${f(742 * (1 - k))} ${f(W * k)} ${f(H * k)}`);
      tagG.setAttribute('transform', `translate(${f(270 * (1 - k))} ${f(742 * (1 - k))}) scale(${f(k)})`);   // the tag stays put on screen
      for (const m of men) {
        const q = clamp((t - m.t0) / m.d, 0, 1), e = 1 - Math.pow(1 - q, 2.2);
        if (t < m.t0) { m.n.setAttribute('display', 'none'); continue; }
        const x = lerp(m.sx, m.x, e), y = lerp(m.sy, m.y, e), hx = Math.atan2(m.x - m.sx, -(m.y - m.sy)) * 57.3, turn = smooth(0.62, 1, q);
        m.n.setAttribute('display', 'inline');
        m.n.setAttribute('transform', `translate(${f(x + Math.sin(t * 2 + m.ph) * 0.45 * turn)} ${f(y)}) rotate(${f(lerp(hx, m.rot, turn) + Math.sin(t * 1.7 + m.ph) * 3)}) scale(${f(m.s)})`);
      }
      you.setAttribute('transform', `translate(${YOU[0]} ${YOU[1]}) rotate(${f(-6 + Math.sin(t * 1.9) * 9)}) scale(${f(PPM / 40 * 1.08)})`);
      late.forEach((q, i) => q.n.setAttribute('transform', `translate(${f(q.x + q.d * t * 24)} ${f(q.y + Math.sin(t * 9 + i * 2) * 0.5)}) rotate(${f(q.d * 90 + Math.sin(t * 9 + i * 2) * 5)}) scale(${f(PPM / 40)})`));
      halo.setAttribute('opacity', f(0.8 + 0.2 * Math.sin(t * 4))); const pu = (t / 1.25) % 1; ring.setAttribute('r', f(16 + 20 * pu)); ring.setAttribute('stroke-width', f(2.6 * (1 - pu))); ring.setAttribute('opacity', f(1 - pu));
      wash.forEach(({ n: q, t0 }) => { const v = t - t0; q.setAttribute('opacity', f(v < 0 ? 0 : smooth(0, 0.12, v) * Math.exp(-v * 2.4))); });
      pools.forEach((q, i) => q.setAttribute('opacity', f(0.55 + 0.35 * Math.sin(t * 2.6 + i * 2)))); lamps.forEach((q, i) => q.setAttribute('opacity', f(0.85 + 0.12 * Math.sin(t * 3 + i))));
      tag.draw(t);
    },
  };
}
