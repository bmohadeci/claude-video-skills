// _c_city.ts — far city for s22: rows of Barcelona roofs and the Sagrada Família (metres; 172 m to the top of the central cross).
import * as K from './_bcn.ts';
const { g, f, mix } = K;
type Fade = [string, number];

export function roofs(parent: Element, defs: SVGDefsElement, o: { y: number; h: [number, number]; w: [number, number]; seed: number; fade: Fade; line: number; win: number }) {
  const G = g(parent), r = K.seeded(o.seed), c = K.ctx(defs, 1, o.line, '#5E4E48'), T = (q: string) => mix(q, o.fade[0], o.fade[1]), k = o.w[1] / 64;
  const cols = ['#F0D9B5', '#E9BE98', '#F6E6CE', '#DDA583', '#E8CDB4', '#D8C0C4'];
  let x = -30, i = 0;
  while (x < 575) {
    const w = r(o.w[0], o.w[1]), h = r(o.h[0], o.h[1]), y = o.y - h, col = T(cols[i++ % cols.length]), sh = K.shadeOf(col, 0.14), kind = r();
    if (kind < 0.42) {   // clay tile roof
      K.shape(G, c, `M${f(x - 2)} ${f(y)}L${f(x + w * 0.16)} ${f(y - 9 * k)}H${f(x + w * 0.84)}L${f(x + w + 2)} ${f(y)}Z`, T(K.C.brick), T(K.C.brickD), [w * 0.1, 0]);
      let t = ''; for (let q = 0.08; q < 0.95; q += 0.085) t += `M${f(x + w * q)} ${f(y)}L${f(x + w * (0.5 + (q - 0.5) * 0.72))} ${f(y - 8.4 * k)}`; K.detail(G, c, t, T(K.C.brick));
    } else {             // flat terrace with parapet, stair hut or water tank, aerial
      const hx = x + w * r(0.2, 0.6);
      if (r() < 0.5) K.shape(G, c, K.rr(hx, y - 10 * k, 13 * k, 11 * k, 0.5), T('#F6E6CE'), T('#DDC4A8'), [4 * k, 0]);
      else { K.line(G, `M${f(hx + 2 * k)} ${f(y)}v${f(-5 * k)}M${f(hx + 9 * k)} ${f(y)}v${f(-5 * k)}`, o.line, c.out); K.shape(G, c, K.rr(hx, y - 14 * k, 11 * k, 9 * k, 2 * k), T('#C98B6C'), T('#A96F54'), [3 * k, 0]); }
      const ax = x + w * 0.82; K.line(G, `M${f(ax)} ${f(y)}v${f(-17 * k)}M${f(ax - 5 * k)} ${f(y - 15 * k)}h${f(10 * k)}M${f(ax - 3.6 * k)} ${f(y - 12 * k)}h${f(7.2 * k)}`, o.line * 0.8, T('#6C5A56'));
      K.shape(G, c, `M${f(x - 1.4)} ${f(y + 3 * k)}V${f(y - 1.5 * k)}H${f(x + w + 1.4)}V${f(y + 3 * k)}Z`, T('#FBEBD0'), sh, [0, 1.4 * k], o.line * 0.8);
    }
    const bd = K.shape(G, c, `M${f(x)} ${f(o.y + 60)}V${f(y)}H${f(x + w)}V${f(o.y + 60)}Z`, col, sh, [w * 0.14, 0]); G.insertBefore(bd, G.children[Math.max(0, G.children.length - 2)]);
    let on = '', off = '', sill = ''; const n = Math.max(2, Math.round(w / (11 * k))), sw = w / n;
    for (let a = 0; a < n; a++) for (let q = y + 7 * k; q < o.y + 20; q += 13 * k) { const wx = x + (a + 0.5) * sw - 1.9 * k, d = K.rr(wx, q, 3.8 * k, 6.6 * k, 0.4 * k); if (r() < o.win) on += d; else off += d; sill += `M${f(wx - 1.2 * k)} ${f(q + 7.3 * k)}h${f(6.2 * k)}`; }
    K.fill(G, on, mix('#FFE3A2', o.fade[0], o.fade[1] * 0.3)); K.fill(G, off, T('#8E86A6')); K.line(G, sill, o.line * 0.7, K.shadeOf(col, 0.35));
    x += w + (r() < 0.2 ? 3 * k : 0);
  }
}

export function basilica(parent: Element, defs: SVGDefsElement, o: { x: number; y: number; ppm: number; fade: Fade }) {
  const G = K.metreGroup(parent, o.x, o.y, o.ppm), c = K.ctx(defs, o.ppm, 0.75, '#6B5650'), T = (q: string) => mix(q, o.fade[0], o.fade[1]), S = '#DDBE98', D = '#B9906F';
  /** Parabolic spire: half width w at height h0, tip at h1, slotted, with a finial. */
  const spire = (x: number, w: number, h0: number, h1: number, tip: 'star' | 'cross' | 'bud', far = false) => {
    const H = h1 - h0, col = far ? mix(S, '#E9C3B4', 0.3) : S;
    K.shape(G, c, `M${f(x - w)} ${f(-h0)}C${f(x - w * 0.96)} ${f(-h0 - H * 0.45)} ${f(x - w * 0.55)} ${f(-h0 - H * 0.82)} ${f(x - w * 0.14)} ${f(-h1)}H${f(x + w * 0.14)}C${f(x + w * 0.55)} ${f(-h0 - H * 0.82)} ${f(x + w * 0.96)} ${f(-h0 - H * 0.45)} ${f(x + w)} ${f(-h0)}Z`, T(col), T(D), [w * 0.6, 0]);
    let s = ''; for (let q = 0.12; q < 0.8; q += 0.085) { const ww = w * (1 - q ** 2.2) * 0.62; s += `M${f(x - ww)} ${f(-h0 - H * q)}h${f(ww * 0.7)}M${f(x + ww * 0.3)} ${f(-h0 - H * q)}h${f(ww * 0.7)}`; }
    K.line(G, s, 0.9 / o.ppm, T('#A37C62'));
    if (tip === 'cross') { K.line(G, `M${f(x)} ${f(-h1)}v-13M${f(x - 4.6)} ${f(-h1 - 8)}h9.2`, 2.6 / o.ppm, c.out); K.line(G, `M${f(x)} ${f(-h1)}v-13M${f(x - 4.6)} ${f(-h1 - 8)}h9.2`, 1.4 / o.ppm, T('#FFF6E6')); }
    else { K.fill(G, K.ell(x, -h1 - 2, tip === 'star' ? 2.6 : 1.9, tip === 'star' ? 2.6 : 2.4), T(tip === 'star' ? '#FFF6E6' : '#D98A63')); K.line(G, K.ell(x, -h1 - 2, tip === 'star' ? 2.6 : 1.9, tip === 'star' ? 2.6 : 2.4), 0.6 / o.ppm, c.out); }
  };
  spire(-21, 7, 40, 131, 'star', true); spire(21, 7, 40, 131, 'star', true);
  spire(0, 12.5, 44, 158, 'cross');
  spire(-13, 7, 40, 133, 'star'); spire(13, 7, 40, 133, 'star');
  K.shape(G, c, 'M-44 0V-44L-36 -52L-28 -44V-52L-20 -60L-12 -52H12L20 -60L28 -52V-44L36 -52L44 -44V0Z', T(S), T(D), [12, 0]);
  for (const [x, h] of [[-33, 98], [-12, 107], [12, 107], [33, 98]]) spire(x, 6.6, 20, h, 'bud');
  K.shape(G, c, 'M-26 0V-24L0 -58L26 -24V0Z', T('#E8CCA6'), T(D), [7, 0]);
  const a = (x: number, w: number, h: number) => `M${x - w} 0V${-h}Q${x - w * 0.6} ${-h - w * 1.5} ${x} ${-h - w * 2}Q${x + w * 0.6} ${-h - w * 1.5} ${x + w} ${-h}V0Z`;
  K.fill(G, a(0, 7, 14) + a(-17, 4.5, 8) + a(17, 4.5, 8), T('#8F6E62')); K.fill(G, K.ell(0, -38, 4, 4), T('#FFE3A2')); K.line(G, K.ell(0, -38, 4, 4), 0.6 / o.ppm, c.out);
  return G;
}
