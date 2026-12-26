// _c_props.ts — props for s07: a festival speaker tower (metres, x/y = middle of its foot, seen three-quarter flat from the front).
import * as K from './_bcn.ts';
const { g, f } = K;

/** 5.6 m tower: truss legs, a base sub stack and six curved line-array cabinets hung under a top beam. pulse(0..1) bumps the cones. */
export function speakerTower(parent: Element, defs: SVGDefsElement, o: { x: number; y: number; ppm: number; dir: 1 | -1 }) {
  const G = K.metreGroup(parent, o.x, o.y, o.ppm, o.dir), c = K.ctx(defs, o.ppm, 1.35), I = '#5B5E74', L = '#7A7E96', S = '#A9AEBB', cones: { e: SVGGElement; x: number; y: number }[] = [];
  K.shadow(G, defs, 0, 0, 1.7, 0.12, 0.4);
  // truss: two posts with cross bracing
  for (const x of [-0.98, 0.8]) {
    let z = ''; for (let i = 0; i < 9; i++) z += `M${f(x)} ${f(-0.12 - i * 0.6)}L${f(x + 0.18)} ${f(-0.42 - i * 0.6)}L${f(x)} ${f(-0.72 - i * 0.6)}`;
    K.fill(G, K.rr(x, -5.6, 0.18, 5.5, 0.01), '#8E94AC', { opacity: 0.25 });
    K.line(G, z, 0.9 / o.ppm, '#6F748C');
    for (const q of [x, x + 0.18]) { K.line(G, `M${f(q)} -0.1V-5.6`, 2.3 / o.ppm, c.out); K.line(G, `M${f(q)} -0.1V-5.6`, 1.1 / o.ppm, S); }
    K.shape(G, c, K.rr(x - 0.16, -0.12, 0.5, 0.12, 0.02), S, K.shadeOf(S), [0, 0.03]);
  }
  K.shape(G, c, K.rr(-1.2, -5.78, 2.4, 0.2, 0.03), S, K.shadeOf(S), [0, 0.05]);
  K.line(G, 'M-0.4 -5.58V-5.3M0.4 -5.58V-5.3', 1.4 / o.ppm, c.out);
  const cone = (x: number, y: number, r: number) => { const e = g(G, { transform: `translate(${f(x)} ${f(y)})` }), q = g(e); K.shape(q, c, K.ell(0, 0, r, r), '#474A5E', '#3A3C4E', [0.02, 0.02], 0.9 / o.ppm); K.line(q, K.ell(0, 0, r * 0.72, r * 0.72), 0.6 / o.ppm, '#8086A0'); K.fill(q, K.ell(0, 0, r * 0.3, r * 0.3), L); K.fill(q, K.ell(-r * 0.08, -r * 0.1, r * 0.12, r * 0.1), '#A7ACC0'); cones.push({ e: q, x, y }); };
  // hung array, each cabinet tilted a little more than the one above
  let x = 0, y = -5.3;
  for (let i = 0; i < 6; i++) {
    const h = 0.42, a = i * 1.6, B = g(G, { transform: `translate(${f(x)} ${f(y)}) rotate(${f(a)})` });
    K.shape(B, c, `M-0.62 0.02L0.62 0.02L0.6 ${h - 0.02}L-0.6 ${h - 0.02}Z`, I, K.shadeOf(I, 0.3), [0.05, 0.05], 1.1 / o.ppm);
    K.fill(B, K.rr(-0.14, 0.07, 0.28, h - 0.14, 0.03), '#3F4254'); K.line(B, `M-0.09 0.12H0.09M-0.09 0.19H0.09M-0.09 0.26H0.09`, 0.6 / o.ppm, '#8086A0');
    K.line(B, `M-0.56 0.07H-0.18M0.18 0.07H0.56`, 0.6 / o.ppm, L);
    for (const q of [-0.37, 0.37]) { K.fill(B, K.ell(q, h / 2, 0.15, 0.15), '#474A5E'); K.line(B, K.ell(q, h / 2, 0.15, 0.15) + K.ell(q, h / 2, 0.095, 0.095), 0.6 / o.ppm, '#8086A0'); K.fill(B, K.ell(q, h / 2, 0.05, 0.05), L); }
    x -= Math.sin((a * Math.PI) / 180) * h; y += Math.cos((a * Math.PI) / 180) * h;
  }
  // subs on the ground
  for (const yy of [-1.02, -1.92]) { K.shape(G, c, K.rr(-0.7, yy, 1.4, 0.9, 0.05), I, K.shadeOf(I, 0.3), [0.06, 0.06]); K.line(G, K.rr(-0.63, yy + 0.07, 1.26, 0.76, 0.03), 0.6 / o.ppm, L); cone(-0.32, yy + 0.45, 0.27); cone(0.32, yy + 0.45, 0.27); }
  return { G, pulse: (u: number) => cones.forEach((q) => q.e.setAttribute('transform', `scale(${f(1 + 0.09 * u)})`)) };
}
