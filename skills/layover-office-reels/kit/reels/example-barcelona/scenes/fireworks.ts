// s08 fireworks — "fireworks. No ticket needed.": low, from the terrace stairs. Four friends in winter coats sit on the stone
// edge at the top of the steps, backs to us, the hero second from the left; the great dome is close and the sky is full.
// Friends' plane 98 units per metre: the seat edge is 0.42 m high, each step below it 0.16 m. Palace 3.5 (far).
import { W, H, camera, DUR, priceTag, smooth } from '../common.ts';
import * as K from './_bcn.ts';
import { seatedBack } from './_c_seated.ts';
import { shells } from './_c_fire.ts';

const M = 98, SEAT = 598, NOSE = 608;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C, FW } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: 612, top: -110, seed: 9, clouds: false });
  const warm = K.glow(svg, defs, 270, 470, 300, '#FFE3B0', 0.8, 170);
  const show = g(svg), dome: K.P = [270, 430];
  const fire = shells(show, defs, [
    { t0: -0.62, x: 270, y: 226, r: 178, col: FW.sun, core: FW.tang, tip: FW.white, pistil: FW.rose, n: 190, life: 2.35, pw: 1.25, seed: 5 },
    { t0: -0.3, x: 66, y: 372, r: 82, col: FW.rose, core: '#D84C86', tip: FW.white, n: 110, life: 2.1, pw: 1.15, seed: 21 },
    { t0: 0.08, x: 470, y: 338, r: 100, col: FW.white, core: '#FFC3A0', tip: FW.sun, pistil: FW.tang, n: 120, life: 2.0, pw: 1.15, from: [430, 520], seed: 33 },
    { t0: 0.4, x: 84, y: 196, r: 104, col: FW.tang, core: FW.rose, tip: FW.sun, n: 120, life: 2.3, pw: 1.2, from: [180, 500], seed: 44 },
    { t0: 0.72, x: 446, y: 158, r: 108, col: FW.rose, core: FW.tang, tip: FW.white, pistil: FW.sun, n: 140, pw: 1.2, from: [350, 480], seed: 58 },
    { t0: 0.96, x: 266, y: 248, r: 158, col: FW.sun, core: '#FF9A3D', kind: 'willow', n: 130, pw: 1.3, from: dome, seed: 63 },
  ]);
  const G = g(svg, { filter: ink.filter });
  // ---- palace, close and hazy with light; trees in front of its foot ----
  const pal = K.palauNacional(G, defs, { x: 270, y: 604, ppm: 3.3, line: 1.05, fade: ['#F3C6AE', 0.16] });
  K.foliage(G, defs, { x0: -30, x1: 570, y: 600, size: 27, seed: 6, fade: ['#C79FA6', 0.22], line: 0.85, rise: (x) => Math.abs(x - 270) * 0.05 });
  // ---- the stone edge: thin top seen from just above, 0.42 m face, then the steps toward us ----
  const c = K.ctx(defs, 1, 1.4, K.OUT), base = g(G), face = NOSE + 0.42 * M;
  el('rect', { x: -40, y: 590, width: 620, height: NOSE - 590, fill: K.linGrad(defs, [[0, '#F2D9B8'], [1, '#FCEBD0']]) }, base); K.line(base, 'M-40 590H580', 1, '#8D7560');
  K.shape(base, c, `M-40 ${f(NOSE + 5)}V${f(face)}H580V${f(NOSE + 5)}Z`, '#E8CDA8', C.stoneD, [0, -6], 0.9);
  K.shape(base, c, `M-40 ${NOSE}H580V${NOSE + 5.5}H-40Z`, C.stoneL, C.stoneD, [0, 2], 1.2);
  let j = ''; for (let x = -10; x < 560; x += 88) j += `M${x} ${NOSE + 6}V${f(face)}`; K.line(base, j, 0.8, '#B99A78');
  let y = face, dep = 0;
  for (let i = 0; i < 12; i++) {   // treads widen toward the camera, risers grow a little
    const k = 1 + i * 0.07, tr = (7 + i * 1.6), ri = 0.16 * M * k; dep = i;
    el('rect', { x: -40, y: f(y), width: 620, height: f(tr), fill: K.mix('#F4DABB', '#E6C2A9', i / 12) }, base);
    el('rect', { x: -40, y: f(y + tr), width: 620, height: f(ri + 0.5), fill: K.mix('#EACDAC', '#DBB39C', i / 12) }, base);
    K.line(base, `M-40 ${f(y + tr)}H580`, 0.9, K.mix('#8D7560', '#C79A83', 0.35)); K.line(base, `M-40 ${f(y + tr + 2.4)}H580`, 0.5, '#C3A081', { opacity: 0.7 }); K.line(base, `M-40 ${f(y + tr + ri)}H580`, 0.6, '#B78F78', { opacity: 0.7 });
    y += tr + ri;
  }
  void dep; K.fill(base, `M-40 ${f(face)}h620v5h-620Z`, '#B98F77', { opacity: 0.35 });
  // ---- the friends ----
  const F = g(G), sit = (x: number, o: Partial<Parameters<typeof seatedBack>[2]> & { look: K.Winter }) => seatedBack(F, defs, { x, y: SEAT, ppm: M, ...o });
  const a = sit(172, { look: { ...K.winterLook(3), coat: '#A9788A', hat: '#5E6789', scarf: undefined }, h: 1.8, l: 'prop', r: 'lap', turn: 0.4 });
  const d = sit(370, { look: { ...K.winterLook(1), coat: '#B98473' }, h: 1.66, l: 'lap', r: 'point', turn: 0.8 });
  const b = sit(240, { look: K.HERO, h: 1.7, l: 'lap', r: 'lap', turn: 0.5 });
  const e = sit(306, { look: K.winterLook(2), h: 1.68, l: 'phone', r: 'lap', turn: -0.5 });
  const pool = K.glow(svg, defs, 270, 650, 330, '#FFC48A', 0.5, 60);
  const tag = priceTag(svg, { text: 'NO TICKET', x: 270, y: 640, size: 40, rot: -3 });
  const cam = camera(svg, [30, 42, 480, 853.3], [0, 0, W, H], DUR);   // eases back and up as the sky fills
  return {
    draw(t: number) {
      cam(t); sky(t); const fl = fire(t);
      warm.setAttribute('opacity', f(0.55 + 0.45 * fl)); pool.setAttribute('opacity', f(0.1 + 0.6 * fl)); pal.lit(0.35 + 0.65 * fl);
      a(-1.5 + 0.7 * Math.sin(t * 2.1), 0, fl); b(2.2 + 0.8 * Math.sin(t * 2.1 + 0.6), 0, fl); e(-1.6 + 0.7 * Math.sin(t * 2 + 1.6), 0, fl); d(1.4 + 0.7 * Math.sin(t * 2.2 + 2.6), smooth(0.1, 0.6, t), fl);
      tag.draw(t);
    },
  };
}
