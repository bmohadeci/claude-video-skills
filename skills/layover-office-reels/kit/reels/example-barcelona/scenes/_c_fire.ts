// _c_fire.ts — big, fine-stroked firework shells for the payoff shot (s08) and the end plate (s22).
// Each star keeps a curved trail that thins and cools toward the centre, sheds glitter, and changes colour at the tip late on.
import * as K from './_bcn.ts';
const { g, el, f, clamp, mix } = K;

export interface Shell { x: number; y: number; r: number; t0: number; col: string; core?: string; tip?: string; n?: number; kind?: 'round' | 'willow' | 'palm'; pistil?: string; life?: number; seed?: number; from?: K.P; climb?: number; pw?: number }
const SEG = 5;
export function shells(parent: Element, defs: SVGDefsElement, list: Shell[]) {
  const GL = g(parent), FG = g(parent);
  const items = list.map((b, bi) => {
    const r = K.seeded(b.seed ?? 311 + bi * 71), kind = b.kind ?? 'round', n = b.n ?? (kind === 'palm' ? 22 : kind === 'willow' ? 110 : 150), pw = b.pw ?? 1;
    const st = Array.from({ length: n }, (_, i) => {
      const z = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r(-0.08, 0.08), q = kind === 'palm' ? r(0.82, 1.05) : Math.sqrt(1 - z * z) * r(0.96, 1.035);
      const aa = kind === 'palm' ? (i / n) * 6.2832 + r(-0.09, 0.09) : a; return { x: Math.cos(aa) * q, y: Math.sin(aa) * q, ph: r(0, 6.283), gl: r(0.25, 0.95), gx: r(-1, 1), gy: r(-1, 1) };
    });
    const pi = b.pistil ? Array.from({ length: 46 }, (_, i) => { const z = 1 - (2 * (i + 0.5)) / 46, a = i * 2.39996 + 1, q = Math.sqrt(1 - z * z); return { x: Math.cos(a) * q * 0.4, y: Math.sin(a) * q * 0.4, ph: r(0, 6.283) }; }) : [];
    const G = g(FG), P = (w: number, col: string, op: number) => el('path', { fill: 'none', stroke: col, 'stroke-width': f(w * pw), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: op }, G);
    const inner = b.core ?? b.col, seg = Array.from({ length: SEG }, (_, i) => { const u = i / (SEG - 1); return P(0.7 + u * 0.75, mix(inner, i > 2 ? mix(b.col, '#FFFFFF', (i - 2) * 0.16) : b.col, Math.min(1, u * 1.5)), 0.42 + 0.56 * u); });
    return { b, kind, st, pi, G, seg, glit: P(1.05, '#FFF4D2', 0.85), head: P(2.15, mix(b.tip ?? b.col, '#FFFFFF', 0.62), 1), late: P(2.3, b.tip ?? '#FFFFFF', 1), pis: P(1.25, b.pistil ?? '#FFFFFF', 0.95), pisH: P(2, mix(b.pistil ?? '#FFFFFF', '#FFFFFF', 0.6), 1),
      halo: K.glow(GL, defs, b.x, b.y, b.r * 1.45, mix(b.col, '#FFF1DC', 0.45), 0.55), smoke: K.glow(GL, defs, b.x, b.y, b.r * 0.95, '#FFEFE6', 0.2), rk: el('path', { fill: 'none', stroke: '#FFF6DC', 'stroke-width': 1.7, 'stroke-linecap': 'round' }, FG), rk2: el('path', { fill: 'none', stroke: '#FFB26B', 'stroke-width': 0.9, 'stroke-linecap': 'round', opacity: 0.6 }, FG) };
  });
  /** Returns the light the shells throw, 0..1. */
  return (t: number): number => {
    let flash = 0;
    for (const q of items) {
      const { b, kind, st, pi, G } = q, tau = t - b.t0, life = b.life ?? (kind === 'willow' ? 3.2 : 2.5), climb = b.climb ?? 0.55;
      if (b.from && tau < 0 && tau > -climb) {
        const u = 1 + tau / climb, at = (v: number) => { const e = 1 - (1 - clamp(v, 0, 1)) ** 2; return `${f(K.lerp(b.from![0], b.x, e) + Math.sin(v * 10) * 0.9)} ${f(K.lerp(b.from![1], b.y, e))}`; };
        q.rk.setAttribute('d', `M${at(u - 0.1)}L${at(u)}`); q.rk2.setAttribute('d', `M${at(u - 0.4)}L${at(u - 0.3)}L${at(u - 0.2)}L${at(u - 0.1)}`);
      } else { q.rk.setAttribute('d', ''); q.rk2.setAttribute('d', ''); }
      const on = tau >= 0 && tau <= life; G.setAttribute('display', on ? 'inline' : 'none');
      const gl = tau < 0 ? 0 : clamp(tau / 0.05, 0, 1) * (0.62 * Math.exp(-tau * 2.4) + 0.38 * Math.exp(-tau * 0.8)); q.halo.setAttribute('opacity', f(gl)); q.smoke.setAttribute('opacity', f(clamp(tau / 0.9, 0, 1) * clamp(1 - (tau - 1) / 2, 0, 1) * 0.6));
      flash = Math.max(flash, gl * clamp(b.r / 120, 0.3, 1));
      if (!on) continue;
      const Kd = kind === 'willow' ? 2.5 : kind === 'palm' ? 2.8 : 3.4, gr = b.r * (kind === 'willow' ? 0.2 : kind === 'palm' ? 0.16 : 0.07), span = kind === 'willow' ? 1.9 : kind === 'palm' ? 1.1 : 1.25, old = tau / life;
      const pos = (p: { x: number; y: number }, v: number): K.P => { const e = (1 - Math.exp(-Kd * v)) * b.r; return [b.x + p.x * e, b.y + p.y * e + gr * v * v]; }, S = (p: K.P) => `${f(p[0])} ${f(p[1])}`;
      const d = Array.from({ length: SEG }, () => ''); let head = '', late = '', gli = '', ps = '', psh = '';
      const tail0 = Math.max(0, tau - span);
      for (const p of st) {
        if (old > 0.68 && p.ph / 6.283 < (old - 0.68) * 2) continue;
        // trail times bunch toward the head, where the star is slowest to fade
        const T = (i: number) => K.lerp(tail0, tau, 1 - (1 - i / SEG) ** 1.5);
        for (let i = 0; i < SEG; i++) d[i] += `M${S(pos(p, T(i)))}L${S(pos(p, T(i + 0.5)))}L${S(pos(p, T(i + 1)))}`;
        const h = `M${S(pos(p, tau))}h0.01`; if (tau > 0.62 && b.tip && Math.sin(tau * 17 + p.ph * 3) > -0.2) late += h; else head += h;
        if (tau > 0.28 && Math.sin(tau * 26 + p.ph * 7) > 0.35) { const a = pos(p, K.lerp(tail0, tau, p.gl)), k = clamp((tau - 0.28) * 7, 0, 5); gli += `M${f(a[0] + p.gx * k)} ${f(a[1] + p.gy * k + 2)}h0.01`; }
      }
      for (const p of pi) { const v = Math.min(tau, 1.2); ps += `M${S(pos(p, Math.max(0, v - 0.28)))}L${S(pos(p, v))}`; psh += `M${S(pos(p, v))}h0.01`; }
      q.seg.forEach((e, i) => e.setAttribute('d', d[i])); q.head.setAttribute('d', head); q.late.setAttribute('d', late); q.glit.setAttribute('d', gli);
      const po = f(clamp(1 - (tau - 0.85) / 0.6, 0, 1)); q.pis.setAttribute('d', ps); q.pis.setAttribute('opacity', po); q.pisH.setAttribute('d', psh); q.pisH.setAttribute('opacity', po);
      G.setAttribute('opacity', f(clamp(tau / 0.05, 0, 1) * clamp((1 - old) / 0.45, 0, 1)));
    }
    return clamp(flash, 0, 1);
  };
}
