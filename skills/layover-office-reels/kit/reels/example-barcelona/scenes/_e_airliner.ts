// _e_airliner.ts — plain twin-engine wide-body in landing configuration, side elevation (helper, no build()).
// Metres: x forward (nose at +30), y down, origin on the fuselage centreline. 62 m long, 5.8 m fuselage, about 17.5 m tall on its wheels.
import * as K from './_bcn.ts';
const { f, C } = K;
export const WHEEL = { x: -2.6, y: 5.95 };   // foot of the main gear
export const FUSE = 'M30.4 0.75C30.4 -0.1 28.9 -0.85 27.4 -1.7C25.9 -2.55 24.1 -2.9 21.4 -2.9L-16 -2.9C-22 -2.9 -27 -2.62 -30.6 -1.95Q-31.6 -1.6 -30.7 -1.15C-26 -0.35 -20 1.6 -13 2.6C-11 2.88 -9 2.95 -7 2.95L20 2.95C25 2.95 30.4 2.35 30.4 0.75Z';
export function airliner(parent: Element, defs: SVGDefsElement, o: { ppm: number; line?: number }) {
  const G = K.g(parent), M = K.g(G, { transform: `scale(${o.ppm})` }), c = K.ctx(defs, o.ppm, o.line ?? 1.25, '#474552');
  const W = '#FFFBF4', WD = '#D5D3E0', S = '#B9BED2', SD = '#8F96B2', FIN = '#8FA0C8', FIND = '#6C7FAE';
  const wheel = (P: Element, x: number, y: number, r: number) => { K.shape(P, c, K.ell(x, y, r, r), '#55535F', '#3F3D49', [r * 0.2, r * 0.2], 0.12); K.fill(P, K.ell(x, y, r * 0.45, r * 0.45), '#D9DBE6'); K.fill(P, K.ell(x, y, r * 0.14, r * 0.14), '#6E6E80'); };
  const strut = (P: Element, d: string, w: number) => { K.line(P, d, w + 0.2, c.out); K.line(P, d, w, '#D4D8E4'); };
  // far wing tip and far tailplane, hazier
  K.shape(M, c, 'M4 1.2L-10.2 -1.9L-12.6 -2L-5 1.4Z', '#C9CDDD', null, [0, 0], 0.1);
  // fin with rudder
  K.shape(M, c, 'M-17.4 -2.85Q-20 -3.3 -21.6 -5L-28.1 -12.1Q-28.6 -12.7 -29.4 -12.7L-31.9 -12.7Q-32.4 -12.7 -32.2 -12.1L-29.4 -2.1Z', FIN, FIND, [-0.9, 0]);
  K.detail(M, c, 'M-30.4 -12.6L-27.2 -2.6M-31.35 -9.4L-29.4 -9.4M-30.4 -6L-28.3 -6', FIN, 1.2);
  // main gear and nose gear (drawn before the belly so the legs come out of it)
  const main = K.g(M);
  strut(main, 'M-2.1 2.4L-2.6 5.2', 0.42); strut(main, 'M0.4 2.7L-2.4 4.3', 0.2); strut(main, 'M-3.75 5.25L-1.45 5.25', 0.26);
  K.shape(main, c, 'M-3.2 2.7L-3.55 4.5L-2.95 4.55L-2.6 2.7Z', W, WD, [0.15, 0], 0.13);
  wheel(main, -3.75, 5.28, 0.67); wheel(main, -1.45, 5.28, 0.67);
  strut(main, 'M23.2 2.4L23.5 5', 0.3); strut(main, 'M21.6 2.6L23.4 4', 0.16);
  K.shape(main, c, 'M23.9 2.7L24.1 4L24.7 3.9L24.7 2.7Z', W, WD, [0.12, 0], 0.13);
  wheel(main, 23.5, 5.4, 0.52);
  // fuselage
  K.shape(M, c, FUSE, W, WD, [0, 0.95]);
  K.fill(M, 'M29.95 1.45C28 2.5 24.5 2.95 20 2.95L-7 2.95C-9 2.95 -11 2.88 -13 2.6C-17 2.03 -20.6 1.12 -23.8 0.4L-15 0.95L20 1.35Z', '#C3C8DA', { opacity: 0.55 });
  K.detail(M, c, 'M17 -2.85V2.9M-14.4 -2.85V2.35M-24.6 -2.7V0.1M-27.5 -2.4V-0.55', W, 0.8);
  // cockpit glazing
  K.shape(M, c, 'M27.7 -1.45L26.15 -2.2L25.7 -1.15L28.05 -0.95Z', '#5F6C92', '#47537A', [0.2, 0.1], 0.12);
  K.shape(M, c, 'M25.8 -2.28L24.6 -2.42L24.35 -1.3L25.4 -1.18Z', '#5F6C92', '#47537A', [0.2, 0.1], 0.12);
  K.detail(M, c, 'M29.2 -0.6Q28.4 0.9 29 2', W);
  // cabin windows and doors
  const doors = [22.4, 10.6, -7.6, -21.4]; let win = '';
  for (let x = 20.9; x > -20.4; x -= 0.72) if (doors.every((d) => Math.abs(d - x) > 0.95)) win += K.rr(x - 0.17, -1.08, 0.34, 0.52, 0.16);
  K.fill(M, win, '#6B7BA6');
  for (const d of doors) { K.line(M, K.rr(d - 0.5, -1.5, 1, 2.05, 0.25), 0.1, '#8C8C9C'); K.fill(M, K.rr(d - 0.16, -1.05, 0.32, 0.46, 0.14), '#6B7BA6'); }
  // tailplane
  K.shape(M, c, 'M-22.6 -1.25L-29.7 -3.5L-32.4 -3.6L-29.2 -0.95Z', S, SD, [0, 0.35]);
  K.detail(M, c, 'M-27.9 -1.05L-31.4 -3.5', S);
  // wing-body fairing
  K.shape(M, c, 'M12 2.5Q8 1.55 1 1.6Q-6 1.65 -9.5 2.75Q-6 3.45 0 3.45Q8 3.4 12 2.5Z', '#ECEAF0', WD, [0, 0.35], 0.13);
  // engine: pylon, nacelle, cowl lip, exhaust
  K.shape(M, c, 'M7.3 1.35L-0.8 1.1L0.4 2.6L6.2 2.35Z', '#D4D8E4', SD, [0, 0.3], 0.13);
  K.shape(M, c, 'M0.9 2.55L-0.9 3.05Q-1.35 3.4 -0.9 3.75L0.9 4.35Z', '#8C90A6', '#70748C', [0, 0.2], 0.13);
  K.shape(M, c, 'M8.1 1.75C5.5 1.35 2.6 1.5 0.8 2.2L0.8 4.55C2.6 5.2 5.5 5.35 8.1 5.05Q8.55 3.4 8.1 1.75Z', W, '#BFC5D8', [0, 0.9]);
  K.shape(M, c, 'M8.1 1.75Q7.35 1.62 7.15 1.63Q7.65 3.4 7.15 5.14Q7.35 5.13 8.1 5.05Q8.55 3.4 8.1 1.75Z', '#C6CBDA', '#9AA0B8', [0, 0.8], 0.13);
  K.detail(M, c, 'M4.3 1.5Q4.6 3.4 4.3 5.25M5.2 3.2h1.2', W);
  // flaps down behind the trailing edge, then the near wing, slats and track fairings
  K.shape(M, c, 'M-4.9 2.1L-9.9 0.45L-11.9 1.5L-7.7 4.1Z', '#CDD2E0', SD, [0, 0.45], 0.15);
  K.shape(M, c, 'M-10.3 0.3L-14 -0.9L-15.2 -0.3L-12 1.15Z', '#CDD2E0', SD, [0, 0.3], 0.13);
  K.detail(M, c, 'M-5.9 2.6L-10.6 0.95', '#CDD2E0', 1.1);
  K.shape(M, c, 'M11 1.85Q10.8 1.45 10 1.25L-12.4 -2.75Q-13.8 -4 -15.4 -4.7L-15.9 -4.6Q-15.6 -2.8 -15.3 -1.6L-4.6 2.35Q2 2.9 9.6 2.35Q10.8 2.2 11 1.85Z', '#E4E6EF', S, [0, 0.55]);
  K.detail(M, c, 'M9.2 1.45L-12.6 -2.3M-3.4 1.95L-14.7 -1.75M-3.4 1.95Q1 2.2 6 2M1.5 0.05L-1.4 2.05M-6 -1.3L-8.6 0.35', '#E4E6EF');
  for (const [x, y] of [[-5.6, 2.35], [-9, 1.15], [-12.4, -0.15]]) K.shape(M, c, `M${f(x + 2.2)} ${f(y - 0.45)}Q${f(x + 0.6)} ${f(y + 0.55)} ${f(x - 1.9)} ${f(y + 1.15)}Q${f(x - 0.8)} ${f(y - 0.1)} ${f(x + 2.2)} ${f(y - 0.45)}Z`, '#D4D8E4', SD, [0, 0.2], 0.12);
  // steady lights
  const lite = K.g(M); K.glow(lite, defs, 9.6, 2.3, 2.6, '#FFF6D8', 0.95); K.glow(lite, defs, 23.7, 3.4, 1.7, '#FFF6D8', 0.9); K.fill(M, K.ell(9.9, 2.0, 0.24, 0.2) + K.ell(23.75, 3.4, 0.2, 0.2), '#FFFDF2');
  const beacon = K.glow(M, defs, 3, -3.05, 1.1, '#FF7A55', 0.8);
  return { G, set(x: number, y: number, pitch: number, t: number) { G.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(-pitch)})`); beacon.setAttribute('opacity', f(0.2 + 0.8 * Math.max(0, Math.sin(t * 9)) ** 3)); } };
}
