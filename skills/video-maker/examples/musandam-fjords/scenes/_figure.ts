// _figure.ts — a flat travel-poster person, side view, facing +x, in ink.ts figure space (feet on y = 120,
// hip above x = 40, ~95 units tall). No outlines: limbs are round-capped strokes in flat skin or cloth colour,
// and the far-side limbs are one step darker so the figure reads in depth with no line work at all.
// Drive the legs with lib/gait.ts; arms, hair and hem are springs fed by the stride (see scenes/cove.ts).
import { el, f, oval, type P } from './common.ts';
import { joint } from '../../lib/ink.ts';
import type { Pose } from '../../lib/gait.ts';

export interface FigStyle {
  skin: string; skinFar: string;
  top: string; topShade?: string;
  /** A-line dress from the shoulders to above the knee (else shirt + legs). */
  dress?: boolean;
  /** Trouser colours (near, far); omit for bare legs. */
  legs?: string; legsFar?: string;
  shoe: string;
  hair: string; hairLong?: boolean; bun?: boolean;
  hat?: string; hatBand?: string;
  /** Apron or sash colour over a shirt (waiter). */
  apron?: string;
}

export interface FigDrive {
  /** torso lean in radians (forward positive) */
  lean?: number;
  /** hand targets in figure space; omitted hands swing from the shoulder by armSwing degrees */
  handN?: P; handF?: P;
  armSwing?: number;
  /** spring outputs: hair lag and hem flutter, in figure units */
  hair?: number; hem?: number;
  /** head tilt (radians, nod down positive) */
  nod?: number;
}

const stroke = (parent: Element, colour: string, w: number) => el('path', { fill: 'none', stroke: colour, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
const shape = (parent: Element, colour: string) => el('path', { fill: colour }, parent);
const rot = (o: P, p: P, a: number): P => { const c = Math.cos(a), s = Math.sin(a), dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * c - dy * s, o[1] + dx * s + dy * c]; };
const hang = (from: P, len: number, deg: number): P => { const r = (deg * Math.PI) / 180; return [from[0] + len * Math.sin(r), from[1] + len * Math.cos(r)]; };

/** Profile head path around (hx, hy), facing +x. */
export function headPath(hx: number, hy: number, s = 1): string {
  const P_ = (x: number, y: number) => `${f(hx + x * s)} ${f(hy + y * s)}`;
  return `M${P_(-5.2, -1)} C${P_(-5.6, -6.6)} ${P_(-1, -8.2)} ${P_(2.6, -6.8)} C${P_(4.8, -5.8)} ${P_(5.4, -3.4)} ${P_(5.3, -1.6)} L${P_(7.1, 1.3)} L${P_(5.6, 2.1)} L${P_(5.9, 3.0)} L${P_(5.3, 3.6)} L${P_(5.6, 4.4)} C${P_(5.4, 5.8)} ${P_(4.2, 6.6)} ${P_(2.6, 6.5)} C${P_(1, 6.4)} ${P_(-0.4, 5.6)} ${P_(-1.4, 4.4)} C${P_(-3.8, 3.4)} ${P_(-5.1, 1.6)} ${P_(-5.2, -1)}Z`;
}

export function figure(parent: Element, st: FigStyle) {
  const g = el('g', {}, parent);
  const legFar = st.legsFar ?? st.skinFar, legNear = st.legs ?? st.skin;
  const armF = [stroke(g, st.skinFar, 4.4), stroke(g, st.skinFar, 3.5)];
  const hairBack = shape(g, st.hair);
  const legF = [stroke(g, legFar, st.legs ? 6.6 : 6.0), stroke(g, legFar, st.legs ? 5.2 : 4.4)];
  const footF = shape(g, st.legs ? st.shoe : st.skinFar);
  const legN = [stroke(g, legNear, st.legs ? 6.6 : 6.0), stroke(g, legNear, st.legs ? 5.2 : 4.4)];
  const footN = shape(g, st.legs ? st.shoe : st.skin);
  const neck = stroke(g, st.skin, 3.6);
  const body = shape(g, st.top);
  const bodyShade = shape(g, st.topShade ?? st.top);
  const apron = st.apron ? shape(g, st.apron) : null;
  const head = shape(g, st.skin);
  const hairTop = shape(g, st.hair);
  const hat = st.hat ? shape(g, st.hat) : null, band = st.hat ? shape(g, st.hatBand ?? st.hair) : null;
  const armN = [stroke(g, st.skin, 4.4), stroke(g, st.skin, 3.5)];
  const handN = shape(g, st.skin), handF = shape(g, st.skinFar);

  const foot = (n: SVGPathElement, a: P, pitch: number) => {
    const r = (pitch * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    const S = (x: number, y: number) => `${f(a[0] + x * c - y * s)} ${f(a[1] + x * s + y * c)}`;
    n.setAttribute('d', `M${S(-2.4, -1.6)} L${S(2.4, -1.2)} Q${S(6.6, 0)} ${S(6.2, 1.7)} L${S(-2.2, 1.7)} Q${S(-3.2, 0.4)} ${S(-2.4, -1.6)}Z`);
  };

  return {
    g,
    /** Draw a pose. Returns key points (shoulder, head centre, near/far hands) for props and shadows. */
    draw(p: Pose, o: FigDrive = {}) {
      const lean = o.lean ?? 0.05, hip: P = [p.hip[0], p.hip[1] + 0.5];
      // legs: far first
      const legs = (i: number, n: SVGPathElement[], ft: SVGPathElement) => {
        const fo = p.feet[i], h: P = [hip[0] + (i === p.front ? 1 : -1), hip[1]];
        n[0].setAttribute('d', `M${f(h[0])} ${f(h[1])} L${f(fo.knee[0])} ${f(fo.knee[1])}`);
        n[1].setAttribute('d', `M${f(fo.knee[0])} ${f(fo.knee[1])} L${f(fo.ankle[0])} ${f(fo.ankle[1])}`);
        foot(ft, fo.ankle, fo.pitch);
      };
      legs(1 - p.front, legF, footF); legs(p.front, legN, footN);
      // torso, rotated about the hip by the lean
      const R = (x: number, y: number) => rot(hip, [hip[0] + x, hip[1] + y], lean);
      const sh = R(1.2, -29), neckTop = R(2.6, -33.5);
      const nod = o.nod ?? 0;
      const hc: P = rot(neckTop, [neckTop[0] + 0.6, neckTop[1] - 5.6], nod * 0.6);
      neck.setAttribute('d', `M${f(sh[0] + 0.6)} ${f(sh[1] + 1)} L${f(neckTop[0])} ${f(neckTop[1])}`);
      const hem = o.hem ?? 0;
      if (st.dress) {
        const hy = 20;
        const pts = [R(-4.2, -27.6), R(-5.4, -18), R(-4.4, -10), R(-4.8, -6), R(-10.5 - hem, hy - 1), R(-3, hy + 1.2), R(4, hy + 0.6 - hem * 0.1), R(10.5 - hem * 0.6, hy - 1.8), R(5.4, -6), R(5.2, -10), R(7.4, -18), R(5.4, -26.4), R(2.4, -27)];
        body.setAttribute('d', `M${f(pts[0][0])} ${f(pts[0][1])} Q${f(pts[1][0])} ${f(pts[1][1])} ${f(pts[2][0])} ${f(pts[2][1])} L${f(pts[3][0])} ${f(pts[3][1])} Q${f(R(-8, 6)[0])} ${f(R(-8, 6)[1])} ${f(pts[4][0])} ${f(pts[4][1])} Q${f(pts[5][0])} ${f(pts[5][1] + 1.4)} ${f(pts[6][0])} ${f(pts[6][1])} L${f(pts[7][0])} ${f(pts[7][1])} Q${f(R(8, 4)[0])} ${f(R(8, 4)[1])} ${f(pts[8][0])} ${f(pts[8][1])} L${f(pts[9][0])} ${f(pts[9][1])} Q${f(pts[10][0])} ${f(pts[10][1])} ${f(pts[11][0])} ${f(pts[11][1])} L${f(pts[12][0])} ${f(pts[12][1])}Z`);
        // the skirt's back panel one step darker, so the flare reads
        const b0 = R(-4.6, -6), b1 = R(-10.5 - hem, hy - 1), b2 = R(-2.6, hy + 1);
        bodyShade.setAttribute('d', `M${f(b0[0])} ${f(b0[1])} Q${f(R(-8, 6)[0])} ${f(R(-8, 6)[1])} ${f(b1[0])} ${f(b1[1])} Q${f(R(-6, hy + 1.2)[0])} ${f(R(-6, hy + 1.2)[1])} ${f(b2[0])} ${f(b2[1])} Q${f(R(-3.2, 6)[0])} ${f(R(-3.2, 6)[1])} ${f(R(-1.5, -6)[0])} ${f(R(-1.5, -6)[1])}Z`);
      } else {
        const pts = [R(-5.2, 1.5), R(-5.6, -14), R(-5, -26), R(-1, -28.6), R(3.5, -28.4), R(6.2, -25), R(6.4, -17), R(5.2, -9), R(5.4, 1.5)];
        body.setAttribute('d', 'M' + pts.map((q) => `${f(q[0])} ${f(q[1])}`).join(' L') + 'Z');
        const s0 = R(-5.2, 1.5), s1 = R(-5.6, -14), s2 = R(-5, -26), s3 = R(-2.4, -27.6), s4 = R(-2.6, 1.5);
        bodyShade.setAttribute('d', `M${f(s0[0])} ${f(s0[1])} L${f(s1[0])} ${f(s1[1])} L${f(s2[0])} ${f(s2[1])} L${f(s3[0])} ${f(s3[1])} L${f(s4[0])} ${f(s4[1])}Z`);
        if (apron) { const a = [R(-4.6, -6), R(5.8, -6), R(6.6, 18), R(-3.8, 18.6)]; apron.setAttribute('d', `M${f(a[0][0])} ${f(a[0][1])} L${f(a[1][0])} ${f(a[1][1])} L${f(a[2][0] - hem * 0.3)} ${f(a[2][1])} L${f(a[3][0] - hem * 0.5)} ${f(a[3][1])}Z`); }
      }
      // head and hair
      head.setAttribute('d', headPath(hc[0], hc[1]));
      const hl = o.hair ?? 0, H = (x: number, y: number) => `${f(hc[0] + x)} ${f(hc[1] + y)}`;
      hairTop.setAttribute('d', `M${H(4.6, -4.4)} C${H(3.4, -8.6)} ${H(-3.6, -9.4)} ${H(-5.9, -4.4)} C${H(-6.8, -1.6)} ${H(-6.2, 2.4)} ${H(-4.0, 4.6)} L${H(-2.2, 2.2)} C${H(-2.6, 0)} ${H(-1.2, -2.2)} ${H(0.8, -3.2)} C${H(2.4, -2.6)} ${H(3.8, -3.2)} ${H(4.6, -4.4)}Z` +
        (st.bun ? ' ' + oval(hc[0] - 6.2, hc[1] - 4.6, 3.2, 3.0) : ''));
      if (st.hairLong) hairBack.setAttribute('d', `M${H(-2, -6)} C${H(-8, -4)} ${H(-8.4 - hl * 0.4, 6)} ${H(-7.6 - hl, 15)} C${H(-5 - hl * 0.7, 14.4)} ${H(-2.6 - hl * 0.3, 12)} ${H(-1.6, 7)} C${H(-1, 3)} ${H(0, -2)} ${H(-2, -6)}Z`);
      if (hat && band) {
        hat.setAttribute('d', `M${H(-13, -3.2)} Q${H(0, -8.4)} ${H(14, -4.4)} Q${H(8, -4.6)} ${H(5.4, -6.2)} Q${H(4.6, -12.6)} ${H(-0.6, -12.4)} Q${H(-5.6, -12.2)} ${H(-6, -6.2)} Q${H(-9, -4.8)} ${H(-13, -3.2)}Z`);
        band.setAttribute('d', `M${H(-6, -6.4)} Q${H(0, -8.2)} ${H(5.5, -6.4)} L${H(5.3, -7.9)} Q${H(0, -9.6)} ${H(-5.8, -7.9)}Z`);
      }
      // arms: far then near; swing from the shoulder unless a hand target is given
      const swing = o.armSwing ?? 0;
      const arm = (n: SVGPathElement[], hand: SVGPathElement, s: P, tgt: P | undefined, deg: number) => {
        const h = tgt ?? hang(s, 25.5, deg);
        const e = joint(s, h, 13.4, 12.8, -1);
        n[0].setAttribute('d', `M${f(s[0])} ${f(s[1])} L${f(e[0])} ${f(e[1])}`);
        n[1].setAttribute('d', `M${f(e[0])} ${f(e[1])} L${f(h[0])} ${f(h[1])}`);
        hand.setAttribute('d', oval(h[0], h[1] + 0.4, 2.1, 2.4));
        return h;
      };
      const sF = R(-0.8, -26.6), sN = R(1.6, -26);
      const hF = arm(armF, handF, sF, o.handF, -swing + 4);
      const hN = arm(armN, handN, sN, o.handN, swing + 4);
      return { sh, hc, hN, hF, hip };
    },
  };
}

/** Place a figure group: its local (40, 120) lands on scene (x, y); dir ±1 mirrors it; s scales it. */
export const place = (g: SVGGElement, x: number, y: number, dir: 1 | -1 = 1, s = 1): void =>
  g.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${f(dir * s)} ${f(s)}) translate(-40 -120)`);
