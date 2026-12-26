// _c_seated.ts — a person in winter clothes sitting on a stone edge, seen from behind (s08).
// Metres, origin = the seat under the hips; a 1.72 m adult sits 0.88 m tall. Legs hang over the far side, so only the coat,
// spread on the stone, the arms and the head show. Heads are built to the same shapes as the kit's personBack.
import * as K from './_bcn.ts';
const { g, el, f, shape, detail, fill, line, ell, rr, tube, shadeOf, lightOf, mix, OUT, clamp } = K;
const wMain = (c: K.Ctx) => c.line / c.ppm, wDet = (c: K.Ctx) => (c.line * 0.5) / c.ppm;

export type SeatArm = 'lap' | 'prop' | 'phone' | 'point' | 'knee';
export interface SeatedO { x: number; y: number; ppm: number; look: K.Winter; h?: number; l?: SeatArm; r?: SeatArm; back?: number; turn?: number; bag?: boolean }

const scallop = (n: number, R: number, r: (a?: number, b?: number) => number) => {
  const p = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = r(0.93, 1.05); return [Math.cos(a) * R * k, Math.sin(a) * R * k] as K.P; });
  let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 1; i <= n; i++) { const a = p[i - 1], b = p[i % n], q = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.58; d += `A${f(q)} ${f(q)} 0 0 1 ${f(b[0])} ${f(b[1])}`; } return d + 'Z';
};

/** Returns pose(sway, lift, rim): sway in degrees about the hips, lift 0..1 raises the pointing arm, rim 0..1 firework light. */
export function seatedBack(parent: Element, defs: SVGDefsElement, o: SeatedO) {
  const w = o.look, s = o.ppm * ((o.h ?? 1.72) / 1.72), G = K.metreGroup(parent, o.x, o.y, s), c = K.ctx(defs, s, 1.3), coatD = shadeOf(w.coat, 0.2), rims: K.P[] = [], rimP: SVGElement[] = [];
  void rims;
  const rimG = (top: number, bot: number) => K.linGrad(defs, [[0, '#FFE9B8', 0.8], [0.3, '#FFC79A', 0.32], [1, '#FFC79A', 0]], 0, top, 0, bot, true);
  const light = (p: Element, d: string, top: number, bot: number) => rimP.push(fill(p, d, rimG(top, bot)));
  K.shadow(G, defs, 0.05, 0.035, 0.5, 0.06, 0.5);
  // coat skirt spread on the stone behind the hips, in soft folds
  const sk = 'M-0.19 -0.2C-0.215 -0.13 -0.262 -0.065 -0.284 0.0C-0.296 0.035 -0.27 0.05 -0.235 0.042C-0.2 0.066 -0.15 0.05 -0.115 0.055C-0.06 0.075 0.0 0.055 0.04 0.062C0.1 0.074 0.15 0.05 0.19 0.056C0.24 0.062 0.298 0.045 0.284 -0.002C0.262 -0.065 0.215 -0.13 0.19 -0.2Z';
  shape(G, c, sk, w.coat, coatD, [0.03, 0.026]);
  const folds = 'M-0.2 -0.055Q-0.222 -0.01 -0.232 0.034M0.0 -0.17V0.05M0.205 -0.05Q0.222 -0.01 0.23 0.042M-0.1 -0.02Q-0.112 0.02 -0.115 0.046M0.12 -0.015Q0.13 0.02 0.13 0.052';
  const U = g(G), lifts: SVGGElement[] = [];

  const arm = (sd: 1 | -1, kind: SeatArm) => {
    const S: K.P = [sd * 0.178, -0.515], A = g(U), up = kind === 'phone' || kind === 'point';
    const [E, W]: [K.P, K.P] = kind === 'phone' ? [[sd * 0.355, -0.41], [sd * 0.315, -0.66]] : kind === 'point' ? [[sd * 0.4, -0.63], [sd * 0.545, -0.84]]
      : kind === 'prop' ? [[sd * 0.305, -0.29], [sd * 0.36, -0.055]] : kind === 'knee' ? [[sd * 0.3, -0.3], [sd * 0.24, -0.19]] : [[sd * 0.275, -0.25], [sd * 0.17, -0.12]];
    const skin = w.skin, sD = shadeOf(skin, 0.14), hc = { ...c, line: 1 };
    const ang = (Math.atan2(W[1] - E[1], W[0] - E[0]) * 180) / Math.PI;
    if (kind === 'prop') {   // palm flat on the stone, fingers toward the camera and out
      const H = g(A, { transform: `translate(${f(W[0])} ${f(W[1])}) scale(${sd} 1)` });
      shape(H, hc, 'M-0.034 -0.01L0.034 -0.012C0.05 0.012 0.078 0.03 0.088 0.05Q0.09 0.066 0.074 0.064Q0.07 0.08 0.052 0.076Q0.044 0.088 0.026 0.082Q0.012 0.09 -0.002 0.078Q-0.016 0.07 -0.02 0.05Q-0.04 0.062 -0.056 0.052Q-0.062 0.042 -0.05 0.032Q-0.036 0.012 -0.034 -0.01Z', skin, sD, [0.008, 0.01]);
      detail(H, hc, 'M0.074 0.064L0.05 0.036M0.052 0.076L0.032 0.044M0.026 0.082L0.014 0.046', skin, 1.1);
    }
    if (up) {
      const H = g(A, { transform: `translate(${f(W[0])} ${f(W[1])}) rotate(${f(ang + 90)}) scale(${sd} 1)` });
      if (kind === 'phone') {
        const P = g(H, { transform: 'translate(-0.012 -0.112)' });
        shape(P, c, rr(-0.044, -0.082, 0.088, 0.166, 0.014), '#4B4F66', null, [0, 0], wMain(c) * 0.8); fill(P, rr(-0.036, -0.072, 0.072, 0.146, 0.008), '#6F8FD6');
        fill(P, 'M-0.036 0.074V0.036L-0.014 0.034Q0 -0.008 0.014 0.034L0.036 0.036V0.074Z', '#E9C79E');
        let b = ''; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; b += `M${f(Math.cos(a) * 0.008)} ${f(-0.03 + Math.sin(a) * 0.008)}L${f(Math.cos(a) * 0.024)} ${f(-0.03 + Math.sin(a) * 0.024)}`; } line(P, b, wDet(c), '#FFE28A');
        shape(H, hc, 'M-0.036 0.02C-0.05 -0.012 -0.054 -0.046 -0.046 -0.07Q-0.024 -0.084 0.014 -0.08Q0.042 -0.074 0.044 -0.044Q0.042 -0.006 0.034 0.02Z', skin, sD, [0.01, 0.01]);
        detail(H, hc, 'M-0.05 -0.05H-0.018M-0.05 -0.03H-0.016M-0.046 -0.01H-0.016', skin, 1.1);
        shape(H, hc, 'M0.036 -0.016Q0.058 -0.05 0.046 -0.094Q0.034 -0.104 0.026 -0.088Q0.026 -0.056 0.014 -0.034Z', skin, sD, [0.004, 0]);
      } else {
        shape(H, hc, 'M-0.032 0.02C-0.044 -0.01 -0.046 -0.045 -0.036 -0.066L-0.03 -0.142Q-0.021 -0.156 -0.012 -0.142L-0.01 -0.078Q0.026 -0.084 0.038 -0.06Q0.044 -0.01 0.032 0.02Z', skin, sD, [0.01, 0.01]);
        detail(H, hc, 'M-0.01 -0.078V-0.046M0.008 -0.078V-0.048M0.024 -0.074V-0.046M0.034 -0.028Q0.012 -0.04 -0.012 -0.03', skin, 1.1);
      }
    }
    const lx = (a: number, b: number) => K.lerp(a, b, 0.5), mE: K.P = [lx(S[0], E[0]) + sd * 0.012, lx(S[1], E[1])], mW: K.P = [lx(E[0], W[0]) + (up ? sd * 0.01 : 0), lx(E[1], W[1])];
    const d = tube([S, mE, E, mW, W], [0.122, 0.12, 0.108, 0.096, 0.086], true, false);
    shape(A, c, d, w.coat, coatD, [sd > 0 ? 0.026 : 0.012, 0.004]);
    const nx = -(W[1] - E[1]), ny = W[0] - E[0], l = Math.hypot(nx, ny) || 1, q: K.P = [K.lerp(E[0], W[0], 0.86), K.lerp(E[1], W[1], 0.86)];
    detail(A, c, `M${f(q[0] + (nx / l) * 0.041)} ${f(q[1] + (ny / l) * 0.041)}L${f(q[0] - (nx / l) * 0.041)} ${f(q[1] - (ny / l) * 0.041)}M${f(E[0] - sd * 0.048)} ${f(E[1] - 0.012)}q${f(sd * 0.03)} ${up ? -0.022 : 0.02} ${f(sd * 0.055)} 0.004M${f(E[0] - sd * 0.04)} ${f(E[1] - 0.04)}q${f(sd * 0.02)} 0.012 ${f(sd * 0.036)} 0.006`, w.coat, 1.1);
    light(A, d, Math.min(S[1], W[1]) - 0.06, Math.min(S[1], W[1]) + 0.3);
    if (up) {   // the sleeve runs into the shoulder: hide the cap's outline over the back
      const a = (Math.atan2(E[1] - S[1], E[0] - S[0]) * 180) / Math.PI; el('ellipse', { rx: 0.085, ry: 0.052, fill: w.coat, transform: `translate(${f(S[0] - sd * 0.006)} ${f(S[1])}) rotate(${f(a)})` }, A);
    }
    if (kind === 'point') lifts.push(A);
  };
  const L = o.l ?? 'lap', Ra = o.r ?? 'lap', raised = (k: SeatArm) => k === 'phone' || k === 'point';
  if (!raised(L)) arm(-1, L); if (!raised(Ra)) arm(1, Ra);
  const body = 'M-0.055 -0.625C-0.1 -0.602 -0.165 -0.59 -0.2 -0.545C-0.222 -0.5 -0.2 -0.39 -0.188 -0.27C-0.184 -0.2 -0.2 -0.13 -0.226 -0.075Q0 -0.02 0.226 -0.075C0.2 -0.13 0.184 -0.2 0.188 -0.27C0.2 -0.39 0.222 -0.5 0.2 -0.545C0.165 -0.59 0.1 -0.602 0.055 -0.625Z';
  { // torso without a hem line, so it runs into the skirt
    const cp = `cs${Math.round(o.x * 10)}`, e = K.el('clipPath', { id: cp }, defs); K.el('path', { d: body }, e);
    fill(U, body, w.coat); const cg = g(U, { 'clip-path': `url(#${cp})` }); fill(cg, body, coatD); fill(cg, body, w.coat, { transform: 'translate(-0.055 0)' });
    line(U, body.replace(/Q0 -0\.02 0\.226 -0\.075/, 'M0.226 -0.075').replace('Z', ''), wMain(c), OUT);
  }
  detail(U, c, 'M0 -0.56V-0.21M-0.155 -0.36Q-0.13 -0.3 -0.152 -0.2M0.155 -0.36Q0.13 -0.3 0.152 -0.2M-0.18 -0.47Q-0.15 -0.42 -0.12 -0.42M0.18 -0.47Q0.15 -0.42 0.12 -0.42M-0.16 -0.165Q-0.12 -0.14 -0.08 -0.16M0.09 -0.15Q0.13 -0.135 0.165 -0.165', w.coat, 1.15);
  shape(U, c, rr(-0.098, -0.225, 0.196, 0.05, 0.02), w.coat, coatD, [0, 0.012], wMain(c) * 0.65); fill(U, ell(-0.072, -0.2, 0.009, 0.009) + ell(0.072, -0.2, 0.009, 0.009), OUT);
  detail(U, c, folds, w.coat, 1.15);
  light(U, body, -0.64, -0.24);
  if (w.bag && o.bag !== false) {
    const bd = shadeOf(w.bag, 0.25); shape(U, c, K.poly([[0.105, -0.595], [0.135, -0.575], [-0.2, -0.085], [-0.228, -0.105]]), w.bag, bd, [0.006, 0], wMain(c) * 0.6);
    shape(G, c, K.rr2(-0.43, -0.125, 0.21, 0.165, 0.03, 0.04), w.bag, bd, [0.03, 0.02]); shape(G, c, 'M-0.43 -0.095Q-0.43 -0.125 -0.4 -0.125L-0.25 -0.125Q-0.22 -0.125 -0.22 -0.095L-0.225 -0.05Q-0.325 -0.015 -0.425 -0.05Z', lightOf(w.bag, 0.15), bd, [0.02, 0.01], wMain(c) * 0.7); fill(G, rr(-0.337, -0.045, 0.024, 0.03, 0.006), OUT);
  }
  if (raised(L)) arm(-1, L); if (raised(Ra)) arm(1, Ra);

  // ---- head from behind, tipped back to look up (it drops a little into the collar) ----
  const loose = w.style === 'long' || w.style === 'bob', back = o.back ?? 1, h2 = shadeOf(w.hair, 0.24), sk2 = shadeOf(w.skin, 0.14);
  const collar = () => shape(U, c, 'M-0.085 -0.655Q-0.1 -0.612 -0.088 -0.592Q0 -0.568 0.088 -0.592Q0.1 -0.612 0.085 -0.655Q0 -0.632 -0.085 -0.655Z', lightOf(w.coat, 0.12), coatD, [0.025, 0.006], wMain(c) * 0.8);
  if (!w.scarf && loose) collar();
  shape(U, c, 'M-0.048 -0.7L-0.055 -0.59L0.055 -0.59L0.048 -0.7Z', w.skin, sk2, [0.03, 0]);
  const HO = g(U), H = g(HO, { transform: `translate(${f((o.turn ?? 0) * 0.014)} ${f(0.86 + back * 0.018)}) rotate(${f((o.turn ?? 0) * 6)} 0 -1.5)` });
  if (!loose) for (const sd of [-1, 1]) shape(H, c, ell(sd * 0.086, -1.6, 0.016, 0.027), w.skin, sk2, [0.004, 0], wMain(c) * 0.8);
  const skull = w.style === 'long' ? 'M-0.092 -1.62C-0.098 -1.72 -0.05 -1.745 0 -1.745C0.05 -1.745 0.098 -1.72 0.092 -1.62C0.096 -1.52 0.116 -1.4 0.108 -1.3Q0.06 -1.262 0.0 -1.275Q-0.06 -1.262 -0.108 -1.3C-0.116 -1.4 -0.096 -1.52 -0.092 -1.62Z'
    : w.style === 'bob' ? 'M-0.092 -1.62C-0.098 -1.72 -0.05 -1.745 0 -1.745C0.05 -1.745 0.098 -1.72 0.092 -1.62C0.1 -1.57 0.105 -1.52 0.092 -1.49Q0 -1.47 -0.092 -1.49C-0.105 -1.52 -0.1 -1.57 -0.092 -1.62Z'
    : 'M-0.082 -1.6C-0.09 -1.71 -0.05 -1.742 0 -1.742C0.05 -1.742 0.09 -1.71 0.082 -1.6C0.08 -1.555 0.062 -1.522 0.045 -1.515Q0 -1.503 -0.045 -1.515C-0.062 -1.522 -0.08 -1.555 -0.082 -1.6Z';
  shape(H, c, skull, w.hair, h2, [0.032, 0]);
  detail(H, c, w.style === 'long' ? 'M-0.02 -1.72Q-0.06 -1.55 -0.055 -1.3M0.03 -1.72Q0.05 -1.55 0.05 -1.3M0.0 -1.6Q0.01 -1.45 -0.004 -1.3M-0.07 -1.56Q-0.082 -1.44 -0.084 -1.33' : 'M-0.03 -1.725Q-0.058 -1.64 -0.045 -1.55M0.03 -1.725Q0.058 -1.64 0.045 -1.55M0 -1.7V-1.62', w.hair, 1.1);
  if (w.style === 'bun' && !w.hat) { shape(H, c, ell(0, -1.768, 0.056, 0.05), w.hair, h2, [0.018, 0.01]); detail(H, c, 'M-0.036 -1.772Q-0.01 -1.807 0.03 -1.788M-0.03 -1.748Q0.005 -1.728 0.036 -1.755M-0.012 -1.768q0.012 -0.012 0.022 0.002', w.hair, 1.1); }
  if (w.hat) {
    const d2 = shadeOf(w.hat, 0.2), r = K.seeded(6), hd = 'M-0.094 -1.63C-0.1 -1.73 -0.055 -1.768 0 -1.768C0.055 -1.768 0.1 -1.73 0.094 -1.63Z';
    if (w.pom) shape(g(H, { transform: 'translate(0 -1.785)' }), c, scallop(10, 0.042, r), lightOf(w.hat, 0.35), d2, [0.01, 0.008]);
    shape(H, c, hd, w.hat, d2, [0.034, 0]); detail(H, c, 'M-0.05 -1.66Q-0.052 -1.72 -0.026 -1.755M0 -1.66V-1.762M0.05 -1.66Q0.052 -1.72 0.026 -1.755', w.hat);
    shape(H, c, rr(-0.1, -1.655, 0.2, 0.052, 0.02), lightOf(w.hat, 0.16), d2, [0.03, 0]); detail(H, c, Array.from({ length: 8 }, (_, i) => `M${f(-0.078 + i * 0.022)} -1.65v0.042`).join(''), w.hat, 0.9);
    light(H, hd, -1.78, -1.62);
  } else light(H, skull, -1.76, -1.6);
  if (w.style === 'ponytail') { shape(H, c, 'M-0.024 -1.66Q-0.056 -1.55 -0.034 -1.38Q0 -1.32 0.034 -1.38Q0.056 -1.55 0.024 -1.66Z', w.hair, h2, [0.016, 0]); detail(H, c, 'M-0.008 -1.63Q-0.02 -1.5 -0.008 -1.37M0.014 -1.63Q0.02 -1.5 0.012 -1.38', w.hair, 1.1); shape(H, c, rr(-0.028, -1.672, 0.056, 0.026, 0.01), w.scarf ?? w.coat, null, [0, 0], wMain(c) * 0.8); }
  if (w.scarf) {
    const T = g(U), sc = w.scarf, s2 = mix(sc, '#C8772A', sc === K.HERO.scarf ? 0.34 : 0.2);
    const scarf = () => {
      line(T, [0, 1, 2, 3, 4].map((i) => `M${f(0.036 + i * 0.02)} -0.245l0.002 0.045`).join(''), wDet(c) * 2.2, s2);
      shape(T, c, tube([[0.035, -0.58], [0.06, -0.45], [0.07, -0.34], [0.076, -0.245]], [0.085, 0.092, 0.096, 0.1], false, false), sc, s2, [0.026, 0]);
      detail(T, c, 'M0.028 -0.285L0.124 -0.285M0.05 -0.52Q0.045 -0.42 0.06 -0.34', s2, 1.2);
      shape(T, c, 'M-0.1 -0.66Q-0.124 -0.602 -0.094 -0.572Q0 -0.54 0.094 -0.572Q0.124 -0.602 0.1 -0.66Q0 -0.625 -0.1 -0.66Z', sc, s2, [0.03, 0.012]);
      detail(T, c, 'M-0.097 -0.62Q0 -0.584 0.1 -0.618M-0.06 -0.584Q-0.02 -0.572 0.02 -0.574', s2, 1.1);
    };
    scarf(); if (w.style === 'ponytail') U.insertBefore(T, HO);
  } else if (!loose) collar();
  return (sway: number, lift: number, rim: number) => {
    U.setAttribute('transform', `rotate(${f(sway)} 0 -0.06)`);
    lifts.forEach((q) => q.setAttribute('transform', `rotate(${f((o.r === 'point' ? 1 : -1) * (1 - clamp(lift, 0, 1)) * 38)} ${f((o.r === 'point' ? 1 : -1) * 0.178)} -0.515)`));
    rimP.forEach((q) => q.setAttribute('opacity', f(clamp(rim, 0, 1))));
  };
}
