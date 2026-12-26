// _figures.ts — paper puppets. Every body part is its own cut piece hinged at a joint ("split pin") and
// casting a small shadow on the pieces under it. Legs come from lib/gait.ts (planted feet don't slide), arms
// swing opposite the legs through a spring, hair/hems/bags lag on springs and pendulums. No free sines on limbs.
//
// walker(): ink.ts figure space (≈95 units tall, feet on y = 120, facing +x, hip above x = 40). Place it with
// ink.ts place(g, x, y, dir, scale). typist(): drawn in scene units, hip on the chair at (0, 0), facing −x.
import { el, f, hang, joint, type Vec } from '../../lib/ink.ts';
import { spring, pendulum } from '../../lib/motion.ts';
import { gait } from '../../lib/gait.ts';
import { THEME, darker, lighter, oval, smoothPath, type P } from './common.ts';
import { piece, type Piece } from './_paper.ts';
import { capsule } from './_props.ts';

type D = SVGDefsElement;

function foot(a: Vec, pitch: number, len: number, h: number): string {
  const r = (pitch * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const S = (x: number, y: number) => `${f(a[0] + x * c - y * s)} ${f(a[1] + x * s + y * c)}`;
  return `M${S(-2.4, -1.6)} L${S(len * 0.55, -h)} Q${S(len, -h * 0.6)} ${S(len, h * 0.5)} L${S(-2.6, h * 0.6)} Q${S(-3.4, 0)} ${S(-2.4, -1.6)}Z`;
}

export interface WalkerOpts {
  kind: 'dress' | 'shorts';
  top: string;               // dress, or shirt/rash vest
  bottom?: string;           // shorts (kind 'shorts')
  skin?: string;
  hair: string;
  longHair?: boolean;
  hat?: string | null;       // straw hat colour
  band?: string;             // hat ribbon
  bag?: string | null;       // shoulder bag colour
  board?: string | null;     // surfboard under the near arm
  period?: number;
  stride?: number;
}

export function walker(parent: Element, defs: D, o: WalkerOpts) {
  const g = el('g', {}, parent);
  const skin = o.skin ?? THEME.skin, skinFar = darker(skin, 0.16);
  const legsC = o.kind === 'shorts' ? skin : skin;
  const W = gait({ kind: 'walk', period: o.period ?? 1.1, stride: o.stride ?? 22 });
  const farArm = piece(g, defs, skinFar, 0.7);
  const hairBack = o.longHair ? piece(g, defs, o.hair, 0.6) : null;
  const farLeg = piece(g, defs, darker(legsC, 0.16), 0.7), farFoot = piece(g, defs, darker(THEME.wood, 0.3), 0.5);
  const nearLeg = piece(g, defs, legsC, 0.7), nearFoot = piece(g, defs, darker(THEME.wood, 0.2), 0.5);
  const shorts = o.kind === 'shorts' ? piece(g, defs, o.bottom ?? THEME.accent2, 0.9) : null;
  const chest = piece(g, defs, skin, 0.5);
  const body = piece(g, defs, o.top, 1.1);
  const bodyFold = piece(g, defs, darker(o.top, 0.14), 0);
  const board = o.board ? piece(g, defs, o.board, 1.4) : null;
  const boardStripe = o.board ? piece(g, defs, THEME.accent, 0) : null;
  const strap = o.bag ? piece(g, defs, darker(o.bag, 0.3), 0.4) : null;
  const bag = o.bag ? piece(g, defs, o.bag, 1.2) : null;
  const bagWeave = o.bag ? piece(g, defs, darker(o.bag, 0.18), 0) : null;
  const nearArm = piece(g, defs, skin, 0.9);
  const neck = piece(g, defs, skin, 0);
  const head = piece(g, defs, skin, 0.6);
  const hairTop = piece(g, defs, o.hair, 0.6);
  const ear = piece(g, defs, darker(skin, 0.1), 0);
  const brim = o.hat ? piece(g, defs, o.hat, 1.2) : null;
  const crown = o.hat ? piece(g, defs, lighter(o.hat, 0.12), 0.8) : null;
  const band = o.hat ? piece(g, defs, o.band ?? THEME.accent, 0) : null;

  const armN = spring(30, 6), armF = spring(30, 6), hem = spring(22, 3.2), hairS = spring(18, 2.6), bagP = pendulum(14, 1.6), boardS = spring(40, 5);
  let phase = 0, prevBob = 0;
  return {
    g, gait: W,
    /** time = walk clock (pass the stop-motion time so feet and travel stay locked); physics springs use dt every
     *  frame; shapes redraw only when show is true. go 0…1 blends to a standstill. */
    step(time: number, dt: number, show: boolean, go = 1) {
      phase = time / W.period;
      const p = W.pose(phase, go);
      const [hx, hy] = p.hip, F0 = p.feet[0], F1 = p.feet[1];
      const sw0 = (F0.ankle[0] - 40) / (W.stride / 2), sw1 = (F1.ankle[0] - 40) / (W.stride / 2);
      armN.step(-sw0 * 22 * go, dt); armF.step(-sw1 * 22 * go, dt);
      const vb = (p.bob - prevBob) / Math.max(dt, 1e-3); prevBob = p.bob;
      hem.step(-(sw0 - sw1) * 1.2 + 1.2 * go, dt);
      hairS.step(vb * 0.06 + 2.2 * go, dt);
      bagP.step(-vb * 0.08 + Math.sin(phase * Math.PI * 4) * 0.6 * go, dt);
      boardS.step(p.bob * 0.6, dt);
      if (!show) return;
      const lean = 2.2 * go;
      const S: P = [41 + lean * 0.4, hy - 25];
      // legs
      const leg = (F: typeof F0, pc: Piece, fc: Piece) => {
        pc.d(capsule([hx, hy], F.knee, 3.7, 3.0) + capsule(F.knee, F.ankle, 3.0, 2.0));
        fc.d(foot(F.ankle, F.pitch, 6.4, 1.8));
      };
      leg(F1, farLeg, farFoot); leg(F0, nearLeg, nearFoot);
      // arms
      const arm = (ang: number, pc: Piece, sx: number) => {
        const sh: P = [S[0] + sx, S[1] + 1];
        const e = hang(sh, 13.5, ang), fa = ang + 12 + Math.max(0, ang) * 0.8;
        const h = hang(e, 12.5, fa);
        pc.d(capsule(sh, e, 2.5, 2.1) + capsule(e, h, 2.1, 1.7) + oval(h[0] + 0.4, h[1] + 0.6, 2.1, 2.5));
        return h;
      };
      arm(armF.x - 4, farArm, -1.6);
      const hairY = hy - 42;
      if (o.board && board && boardStripe) {
        // near arm hangs straight down, hand under the board's rail; board tucked against the hip
        const by = hy - 6 + boardS.x * 0.4, bx = 40;
        const bd = smoothPath([[bx - 46, by + 4], [bx - 20, by - 3], [bx + 22, by - 4], [bx + 50, by + 1], [bx + 20, by + 6], [bx - 22, by + 7]]);
        board.d(bd);
        boardStripe.d(`M${f(bx - 40)} ${f(by + 2.6)} Q${f(bx)} ${f(by - 2.6)} ${f(bx + 44)} ${f(by + 0.8)} L${f(bx + 44)} ${f(by + 2.2)} Q${f(bx)} ${f(by - 1)} ${f(bx - 40)} ${f(by + 4.2)}Z`);
        const sh: P = [S[0] + 1, S[1] + 1], e = hang(sh, 13.5, 4), h: P = [e[0] + 1, by + 7];
        nearArm.d(capsule(sh, e, 2.6, 2.2) + capsule(e, h, 2.2, 1.8) + oval(h[0] + 1, h[1] - 0.5, 2.6, 2.1));
      } else arm(armN.x, nearArm, 1);
      // body
      const sw = hem.x;
      if (o.kind === 'dress') {
        chest.d(capsule([S[0] - 2, S[1] - 1], [S[0] + 3, S[1] - 1], 3.2, 3.2));
        body.d(`M${f(36.6 + lean * 0.3)} ${f(hy - 22)} Q${f(35.4)} ${f(hy - 16)} ${f(35.6)} ${f(hy - 10)} Q${f(31)} ${f(hy + 8)} ${f(27.5 - sw * 0.6)} ${f(hy + 25)} Q${f(40 - sw)} ${f(hy + 28.5)} ${f(53 - sw * 1.4)} ${f(hy + 23.5)} Q${f(48.5)} ${f(hy + 4)} ${f(45.6 + lean * 0.3)} ${f(hy - 10)} Q${f(48.6 + lean * 0.4)} ${f(hy - 15)} ${f(46.8 + lean * 0.4)} ${f(hy - 21.5)} Z`);
        bodyFold.d(`M${f(39)} ${f(hy - 6)} Q${f(37)} ${f(hy + 10)} ${f(36 - sw * 0.8)} ${f(hy + 25.5)} L${f(38 - sw * 0.8)} ${f(hy + 26)} Q${f(39.5)} ${f(hy + 10)} ${f(40.2)} ${f(hy - 6)}Z`);
      } else {
        chest.d('M0 0');
        body.d(`M${f(35.4 + lean * 0.3)} ${f(hy - 25)} Q${f(34)} ${f(hy - 12)} ${f(35.2)} ${f(hy + 1)} L${f(46.6)} ${f(hy + 1)} Q${f(48.4 + lean * 0.4)} ${f(hy - 14)} ${f(46.4 + lean * 0.4)} ${f(hy - 25)} Q${f(41)} ${f(hy - 28.5)} ${f(35.4 + lean * 0.3)} ${f(hy - 25)}Z`);
        bodyFold.d(`M${f(36)} ${f(hy - 2)} L${f(46.4)} ${f(hy - 2)} L${f(46.6)} ${f(hy + 1)} L${f(35.2)} ${f(hy + 1)}Z`);
        if (shorts) {
          const k0 = F0.knee, k1 = F1.knee;
          const mid = (a: Vec): P => [hx + (a[0] - hx) * 0.62, hy + (a[1] - hy) * 0.62];
          shorts.d(`M${f(34.8)} ${f(hy - 1)} L${f(47)} ${f(hy - 1)} Q${f(48)} ${f(hy + 3)} ${f(mid(k0)[0] + 4)} ${f(mid(k0)[1])} L${f(mid(k0)[0] - 3)} ${f(mid(k0)[1] + 1.5)} L${f(hx)} ${f(hy + 4)} L${f(mid(k1)[0] - 4)} ${f(mid(k1)[1] + 1.5)} L${f(mid(k1)[0] + 3)} ${f(mid(k1)[1])} Q${f(34)} ${f(hy + 4)} ${f(34.8)} ${f(hy - 1)}Z`);
        }
      }
      if (bag && strap && bagWeave) {
        const piv: P = [S[0] + 2.5, S[1] - 1], a = bagP.a * 0.6 - 0.12;
        const bc: P = [piv[0] + Math.sin(a) * 22, piv[1] + Math.cos(a) * 22];
        strap.d(`M${f(piv[0] - 0.8)} ${f(piv[1])} L${f(bc[0] - 4)} ${f(bc[1] - 4)} L${f(bc[0] - 2.4)} ${f(bc[1] - 4.4)} L${f(piv[0] + 0.8)} ${f(piv[1])}Z`);
        bag.d(smoothPath([[bc[0] - 7, bc[1] - 4], [bc[0] + 6, bc[1] - 4.5], [bc[0] + 7.5, bc[1] + 5], [bc[0], bc[1] + 7.5], [bc[0] - 8, bc[1] + 5]]));
        bagWeave.d(`M${f(bc[0] - 6)} ${f(bc[1] - 0.5)} L${f(bc[0] + 6.5)} ${f(bc[1] - 1)} L${f(bc[0] + 6.6)} ${f(bc[1] + 0.6)} L${f(bc[0] - 6.2)} ${f(bc[1] + 1.1)}Z M${f(bc[0] - 5.5)} ${f(bc[1] + 3)} L${f(bc[0] + 6.4)} ${f(bc[1] + 2.6)} L${f(bc[0] + 6.2)} ${f(bc[1] + 4)} L${f(bc[0] - 5.2)} ${f(bc[1] + 4.4)}Z`);
      }
      // head
      const hc: P = [42.5 + lean * 0.6, hy - 36];
      neck.d(capsule([41.2 + lean * 0.4, hy - 25], [hc[0] - 0.6, hc[1] + 3], 2.1, 2.1));
      head.d(`M${f(hc[0] - 5.6)} ${f(hc[1])} Q${f(hc[0] - 5.6)} ${f(hc[1] - 6.8)} ${f(hc[0] + 0.4)} ${f(hc[1] - 6.8)} Q${f(hc[0] + 5.6)} ${f(hc[1] - 6.6)} ${f(hc[0] + 5.8)} ${f(hc[1] - 1)} L${f(hc[0] + 7.4)} ${f(hc[1] + 1.4)} L${f(hc[0] + 5.8)} ${f(hc[1] + 2)} Q${f(hc[0] + 5.6)} ${f(hc[1] + 5.4)} ${f(hc[0] + 2.4)} ${f(hc[1] + 6.4)} Q${f(hc[0] - 5.6)} ${f(hc[1] + 6.4)} ${f(hc[0] - 5.6)} ${f(hc[1])}Z`);
      ear.d(oval(hc[0] - 1.2, hc[1] + 0.6, 1.3, 1.8));
      if (o.longHair && hairBack) {
        const tip = hairS.x;
        hairBack.d(`M${f(hc[0] - 1)} ${f(hc[1] - 6.6)} Q${f(hc[0] - 9)} ${f(hc[1] - 5)} ${f(hc[0] - 8.6 - tip)} ${f(hc[1] + 8)} Q${f(hc[0] - 9.4 - tip * 1.6)} ${f(hc[1] + 15)} ${f(hc[0] - 6 - tip * 1.8)} ${f(hc[1] + 17)} Q${f(hc[0] - 4)} ${f(hc[1] + 10)} ${f(hc[0] - 2.6)} ${f(hc[1] + 4)}Z`);
      }
      hairTop.d(o.longHair
        ? `M${f(hc[0] - 6.2)} ${f(hc[1] + 3)} Q${f(hc[0] - 7)} ${f(hc[1] - 7.6)} ${f(hc[0] + 1)} ${f(hc[1] - 7.4)} Q${f(hc[0] + 6.6)} ${f(hc[1] - 7)} ${f(hc[0] + 6)} ${f(hc[1] - 2.4)} Q${f(hc[0] + 2)} ${f(hc[1] - 4.2)} ${f(hc[0] - 0.4)} ${f(hc[1] - 3.4)} Q${f(hc[0] - 2.6)} ${f(hc[1] + 1)} ${f(hc[0] - 6.2)} ${f(hc[1] + 3)}Z`
        : `M${f(hc[0] - 6)} ${f(hc[1] + 1)} Q${f(hc[0] - 6.6)} ${f(hc[1] - 7.8)} ${f(hc[0] + 1)} ${f(hc[1] - 7.6)} Q${f(hc[0] + 6.4)} ${f(hc[1] - 7.2)} ${f(hc[0] + 5.8)} ${f(hc[1] - 3.2)} Q${f(hc[0] + 1)} ${f(hc[1] - 4.6)} ${f(hc[0] - 1.6)} ${f(hc[1] - 2.6)} Q${f(hc[0] - 3.4)} ${f(hc[1])} ${f(hc[0] - 6)} ${f(hc[1] + 1)}Z`);
      if (brim && crown && band) {
        const by2 = hairY + 4 + p.bob * 0.15, tilt = -0.09;
        const Pt = (x: number, y: number): string => `${f(hc[0] + x)} ${f(by2 + y + x * tilt)}`;
        brim.d(`M${Pt(-13.5, 0.6)} Q${Pt(0, -4.4)} ${Pt(14, 0.2)} Q${Pt(0, 3.6)} ${Pt(-13.5, 0.6)}Z`);
        crown.d(`M${Pt(-6.4, -0.8)} Q${Pt(-6.6, -8.6)} ${Pt(0.4, -8.8)} Q${Pt(6.8, -8.6)} ${Pt(6.6, -1.2)} Z`);
        band.d(`M${Pt(-6.5, -1)} L${Pt(6.6, -1.3)} L${Pt(6.5, -3.4)} L${Pt(-6.5, -3.1)}Z M${Pt(-6, -2)} L${Pt(-10.5 - sw * 0.5, 4.5)} L${Pt(-8.6 - sw * 0.5, 5.4)} L${Pt(-5, -1)}Z`);
      }
    },
  };
}

/** A woman at a café table, typing on a laptop, facing −x. Hip on the chair at local (0, 0), scene-unit sized
 *  (≈150 tall seated). Returns step(t, dt, show) with typing hands, a glance up at the view, swinging hair and earring. */
export function typist(parent: Element, defs: D, o: { shirt: string; trousers: string; hair: string; skin?: string; look?: [number, number] }) {
  const g = el('g', {}, parent);
  const skin = o.skin ?? THEME.skin, skinFar = darker(skin, 0.16);
  const farArm = piece(g, defs, skinFar, 1);
  const farSleeve = piece(g, defs, darker(o.shirt, 0.16), 0.6);
  const hairBack = piece(g, defs, o.hair, 1.2);
  const farLeg = piece(g, defs, darker(o.trousers, 0.14), 1), farShoe = piece(g, defs, darker(THEME.wood, 0.35), 0.6);
  const nearLeg = piece(g, defs, o.trousers, 1.2), nearShoe = piece(g, defs, darker(THEME.wood, 0.25), 0.6);
  const torso = piece(g, defs, o.shirt, 1.6);
  const fold = piece(g, defs, darker(o.shirt, 0.12), 0);
  const collar = piece(g, defs, lighter(o.shirt, 0.25), 0.6);
  const neck = piece(g, defs, skin, 0);
  const head = piece(g, defs, skin, 1);
  const lips = piece(g, defs, darker(THEME.accent, 0.15), 0);
  const brow = piece(g, defs, THEME.ink, 0);
  const lash = piece(g, defs, THEME.ink, 0);
  const cheek = piece(g, defs, lighter(THEME.accent, 0.45), 0);
  const hairFront = piece(g, defs, o.hair, 1);
  const shades = piece(g, defs, THEME.ink, 0.6);
  const earring = piece(g, defs, THEME.accent2, 0.5);
  const nearArm = piece(g, defs, skin, 1.2);
  const sleeve = piece(g, defs, o.shirt, 1);
  const glow = piece(g, defs, '#E6F3F6', 0);
  glow.p.setAttribute('opacity', '0.35');
  const headS = spring(14, 5), hairP = pendulum(6, 0.9), earP = pendulum(30, 1.2);
  const [lookA, lookB] = o.look ?? [1.5, 2.9];
  return {
    g,
    step(t: number, dt: number, wind: number, show: boolean) {
      // a glance up from the screen at the view, then back to work (eased target, spring-followed)
      const glance = t > lookA && t < lookB ? 1 : 0;
      headS.step(glance, dt);
      hairP.step(wind * 0.5 + headS.v * 0.6, dt);
      earP.step(headS.v * 3, dt);
      if (!show) return;
      const k = headS.x;
      const S: P = [-10, -92];
      // legs: thighs forward under the table, shins down to the floor
      const kneeN: P = [-62, 4], ankN: P = [-58, 70], kneeF: P = [-56, 8], ankF: P = [-46, 72];
      farLeg.d(capsule([6, -4], kneeF, 15, 11) + capsule(kneeF, ankF, 10, 7));
      nearLeg.d(capsule([0, -2], kneeN, 16, 11.5) + capsule(kneeN, ankN, 10.5, 7));
      nearShoe.d(`M${f(ankN[0] + 6)} ${f(ankN[1] - 6)} L${f(ankN[0] - 18)} ${f(ankN[1] + 1)} Q${f(ankN[0] - 22)} ${f(ankN[1] + 5)} ${f(ankN[0] - 16)} ${f(ankN[1] + 7)} L${f(ankN[0] + 8)} ${f(ankN[1] + 7)}Z`);
      farShoe.d(`M${f(ankF[0] + 6)} ${f(ankF[1] - 6)} L${f(ankF[0] - 18)} ${f(ankF[1] + 1)} Q${f(ankF[0] - 22)} ${f(ankF[1] + 5)} ${f(ankF[0] - 16)} ${f(ankF[1] + 7)} L${f(ankF[0] + 8)} ${f(ankF[1] + 7)}Z`);
      // torso: a relaxed lean toward the laptop
      torso.d(smoothPath([[S[0] - 14, S[1] + 4], [S[0] + 2, S[1] - 2], [S[0] + 16, S[1] + 4], [20, -46], [20, -4], [8, 6], [-16, 4], [-20, -30], [S[0] - 16, S[1] + 26]]));
      fold.d(`M-4 -52 Q2 -30 -2 -6 L2 -6 Q6 -30 0 -52Z M-18 -6 Q0 -2 18 -8 L18 -4 Q0 2 -18 -2Z`);
      collar.d(`M${f(S[0] - 10)} ${f(S[1] + 2)} L${f(S[0] - 2)} ${f(S[1] + 14)} L${f(S[0] + 4)} ${f(S[1] + 2)} L${f(S[0] - 2)} ${f(S[1] + 6)}Z`);
      // head turns from the screen (down-left) up toward the view (k = 0 → 1)
      const ang = 8 - k * 14;
      const hc: P = [S[0] - 6 - k * 2, S[1] - 26 - k * 3];
      const r = (ang * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
      const R = (x: number, y: number): string => `${f(hc[0] + x * c - y * s)} ${f(hc[1] + x * s + y * c)}`;
      const Rp = (x: number, y: number): P => [hc[0] + x * c - y * s, hc[1] + x * s + y * c];
      neck.d(capsule([S[0] - 2, S[1] + 4], Rp(2, 12), 6, 6));
      head.d(`M${R(14, -4)} Q${R(14, -20)} ${R(-1, -20)} Q${R(-14, -19)} ${R(-15, -6)} L${R(-19, 1)} L${R(-15.4, 3)} Q${R(-16.4, 6)} ${R(-15, 8)} Q${R(-15.6, 10)} ${R(-14, 12)} Q${R(-12, 18)} ${R(-4, 18)} Q${R(8, 18)} ${R(13, 8)}Z`);
      lips.d(`M${R(-15.6, 8.4)} Q${R(-13, 7.4)} ${R(-12.4, 9)} Q${R(-13.6, 10.4)} ${R(-15.2, 9.8)}Z`);
      lash.d(`M${R(-12, -3.4)} Q${R(-9.5, -1.4)} ${R(-7, -3.2)} L${R(-7, -2.4)} Q${R(-9.6, -0.2)} ${R(-12.2, -2.6)}Z`);
      brow.d(`M${R(-13, -8)} Q${R(-9.5, -10)} ${R(-6, -8.6)} L${R(-6, -7.8)} Q${R(-9.5, -9)} ${R(-13, -7.2)}Z`);
      cheek.d(oval(Rp(-8, 4)[0], Rp(-8, 4)[1], 3, 2));
      hairFront.d(`M${R(-14, -10)} Q${R(-12, -23)} ${R(2, -22)} Q${R(16, -21)} ${R(17, -6)} Q${R(17, 4)} ${R(12, 10)} Q${R(8, 2)} ${R(4, -2)} Q${R(-4, -12)} ${R(-14, -10)}Z`);
      shades.d(`M${R(-6, -20)} Q${R(0, -24)} ${R(8, -22)} L${R(8, -19)} Q${R(0, -21)} ${R(-6, -17.4)}Z`);
      const a = hairP.a;
      hairBack.d(`M${R(2, -21)} Q${R(20, -20)} ${R(20, 0)} Q${f(hc[0] + 22 + a * 12)} ${f(hc[1] + 24)} ${f(hc[0] + 20 + a * 18)} ${f(hc[1] + 46)} Q${f(hc[0] + 10 + a * 10)} ${f(hc[1] + 40)} ${f(hc[0] + 4)} ${f(hc[1] + 26)} Q${R(6, 6)} ${R(2, -21)}Z`);
      const ep = Rp(3, 8), ea = earP.a;
      earring.d(capsule(ep, [ep[0] + Math.sin(ea) * 5, ep[1] + Math.cos(ea) * 5], 0.7, 1.8));
      // arms: hands on the keyboard, alternating key presses (on the stop-motion step)
      const typing = 1 - k;
      const tapN = typing * (Math.floor(t * 9) % 2 ? 2.6 : 0) , tapF = typing * (Math.floor(t * 9 + 1) % 2 ? 2.2 : 0);
      const handN: P = [-78 - k * 4, -36 - tapN - k * 2], handF: P = [-90 - k * 3, -39 - tapF - k * 2];
      const shN: P = [S[0] + 2, S[1] + 14], shF: P = [S[0] - 6, S[1] + 12];
      const elN = joint(shN, handN, 40, 46, 1), elF = joint(shF, handF, 40, 50, 1); // elbows drop and tuck back
      farArm.d(capsule(shF, elF, 7, 6) + capsule(elF, handF, 6, 4.4) + oval(handF[0] - 3, handF[1] + 1, 6, 3.6));
      farSleeve.d(capsule(shF, [shF[0] + (elF[0] - shF[0]) * 0.55, shF[1] + (elF[1] - shF[1]) * 0.55], 9, 8.2));
      nearArm.d(capsule(shN, elN, 7.4, 6.2) + capsule(elN, handN, 6.2, 4.6) + oval(handN[0] - 3, handN[1] + 1, 6.4, 3.8));
      sleeve.d(capsule(shN, [shN[0] + (elN[0] - shN[0]) * 0.6, shN[1] + (elN[1] - shN[1]) * 0.6], 10, 8.6));
      glow.d(`M${R(-16, -14)} L${R(-10, -16)} L${R(-8, 14)} L${R(-14, 14)}Z`);
      glow.p.setAttribute('opacity', f(0.3 * typing));
    },
  };
}
