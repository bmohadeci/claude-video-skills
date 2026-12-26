// _people.ts: flat riso figures. Figure space as in lib/ink.ts: ~95 units tall, feet on y = 120, hip above x = 40,
// facing +x. Place with `x, y` (where the feet land), `s` (scale) and `dir` (±1 mirrors).
// Small figures use SOLID inks only (a halftone dot is bigger than a hand); tints are for big shapes.
import { type Mix, type P, ink, curve, ellipse, limb, line } from './_draw.ts';
import { NAVY, SKIN, SKIN_SHADE, YELLOW } from './_kit.ts';

export interface Pose {
  hip: P; chest: P; head: P;
  /** far leg then near leg: [hip, knee, ankle] */
  legs: [P[], P[]];
  /** far arm then near arm: [shoulder, elbow, hand] */
  arms: [P[], P[]];
  /** toe pitch per foot, degrees (toe down positive) */
  feet?: [number, number];
}
export interface Look {
  skin?: Mix; skinShade?: Mix; hair?: Mix; top?: Mix; bottom?: Mix; shoe?: Mix | null;
  /** dress from chest to hem (y), flare and sideways hem sway; replaces top + bottom */
  dress?: { colour: Mix; hem: number; flare: number; sway: number; ripple?: number };
  hairStyle?: 'long' | 'bun' | 'short'; hairSway?: number;
  hat?: 'sun' | null; hatColour?: Mix;
  /** shorts (to mid thigh) instead of trousers */
  shorts?: boolean;
  /** eyes lowered (reading, typing) */
  eyesDown?: boolean;
}

/** Draw a figure from a pose (figure space) and a look. */
export function person(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, dir: 1 | -1, p: Pose, L: Look = {}) {
  const skin = L.skin ?? SKIN, shade = L.skinShade ?? SKIN_SHADE, hair = L.hair ?? NAVY;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.translate(-40, -120);
  const leg = (j: P[], colour: Mix, back: boolean) => {
    const c = back ? shade : skin;
    if (L.dress) limb(ctx, j, 5.2, c, 4.2);
    else if (L.shorts) { limb(ctx, [j[1], j[2]], 4.4, c); limb(ctx, [j[0], [(j[0][0] + j[1][0] * 2) / 3, (j[0][1] + j[1][1] * 2) / 3], j[1]], 5.4, c); limb(ctx, [j[0], [(j[0][0] * 1.2 + j[1][0]) / 2.2, (j[0][1] * 1.2 + j[1][1]) / 2.2]], 6.6, colour); }
    else limb(ctx, j, 5.8, colour, 5);
  };
  const foot = (j: P[], pitch: number, back: boolean) => {
    const a = j[2], r = (pitch * Math.PI) / 180;
    if (L.shoe === null) { ellipse(ctx, a[0] + 2.2 * Math.cos(r), a[1] + 1 + 2.2 * Math.sin(r), 3.6, 1.6, back ? shade : skin, r); return; }
    ellipse(ctx, a[0] + 2.4 * Math.cos(r), a[1] + 1 + 2.4 * Math.sin(r), 4.2, 1.9, L.shoe ?? NAVY, r);
  };
  const feet = p.feet ?? [0, 0];
  const arm = (j: P[], back: boolean, sleeve: Mix | null) => {
    limb(ctx, j, 3.5, back ? shade : skin, 3.1);
    if (sleeve) limb(ctx, [j[0], [j[0][0] + (j[1][0] - j[0][0]) * 0.45, j[0][1] + (j[1][1] - j[0][1]) * 0.45]], 4.6, sleeve);
    ellipse(ctx, j[2][0], j[2][1], 2.1, 2.3, back ? shade : skin);
  };
  const top = L.top ?? [0, 1, 0], bottom = L.bottom ?? NAVY;

  // hair behind the head (long hair hangs behind the far arm)
  const hb = p.head, sway = L.hairSway ?? 0;
  if (L.hairStyle === 'long') {
    ctx.beginPath(); curve(ctx, [[hb[0] + 3, hb[1] - 6], [hb[0] - 7, hb[1] - 4], [hb[0] - 9 + sway * 0.5, hb[1] + 8], [hb[0] - 8 + sway, hb[1] + 20], [hb[0] - 1 + sway * 0.6, hb[1] + 17], [hb[0] + 1, hb[1] + 4]], true, 0.8);
    ctx.fillStyle = ink(hair); ctx.fill();
  }
  arm(p.arms[0], true, L.dress ? null : top);
  leg(p.legs[0], bottom, true); foot(p.legs[0], feet[0], true);
  // body
  const ch = p.chest, hp = p.hip;
  if (L.dress) {
    const d = L.dress, hem = d.hem, sw = d.sway, rp = d.ripple ?? 0;
    leg(p.legs[1], bottom, false); foot(p.legs[1], feet[1], false);
    ctx.beginPath();
    curve(ctx, [[ch[0] - 5, ch[1] - 1], [ch[0] + 5.4, ch[1] - 0.5], [hp[0] + 5.5, hp[1] - 6], [hp[0] + 7 + d.flare + sw, hem + rp], [hp[0] + 1 + sw * 0.8, hem + 1.5 - rp], [hp[0] - 6 - d.flare + sw * 0.6, hem - 0.5 + rp * 0.6], [hp[0] - 5.5, hp[1] - 6]], true, 0.7);
    ctx.fillStyle = ink(d.colour); ctx.fill();
  } else {
    ctx.beginPath(); curve(ctx, [[hp[0] - 6, hp[1] + 3], [hp[0] + 6, hp[1] + 3], [hp[0] + 6.5, hp[1] - 5]], false, 0.6);
    ctx.lineTo(hp[0] - 6.5, hp[1] - 5); ctx.closePath(); ctx.fillStyle = ink(bottom); ctx.fill();
    leg(p.legs[1], bottom, false); foot(p.legs[1], feet[1], false);
    // torso: shoulders wider than the waist, a little chest, a straight back
    ctx.beginPath(); curve(ctx, [[ch[0] - 5.2, ch[1] - 0.6], [ch[0] + 4.6, ch[1] - 0.4], [ch[0] + 5.8, ch[1] + 7.5], [hp[0] + 4.8, hp[1] - 7], [hp[0] + 6, hp[1] + 1], [hp[0] - 6, hp[1] + 1], [hp[0] - 4.6, hp[1] - 9], [ch[0] - 5.6, ch[1] + 6]], true, 0.6);
    ctx.fillStyle = ink(top); ctx.fill();
  }
  // neck, head in profile (skull, brow, nose, lips, chin), face
  limb(ctx, [[ch[0] + 0.3, ch[1] - 0.5], [hb[0] - 0.8, hb[1] + 4.4]], 3.1, skin);
  ctx.beginPath(); curve(ctx, [[-5.8, -1], [-1, -6.6], [4.4, -4.2], [5.5, -1.4], [7.1, 1.3], [5.7, 2.3], [6, 3.7], [4.9, 5.6], [1.4, 6.3], [-2.2, 4.4], [-4.8, 2.6]].map(([u, v]): P => [hb[0] + u, hb[1] + v]), true, 0.85);
  ctx.fillStyle = ink(skin); ctx.fill();
  if (s > 1.4) ellipse(ctx, hb[0] + 2.4, hb[1] + 2.7, 1.15, 0.7, [1, 0, 0]);   // a riso blush, only where it can be seen
  if (L.hairStyle !== 'long' || !L.hat) {
    ctx.beginPath();
    if (L.hairStyle === 'short') { ctx.ellipse(hb[0] - 0.8, hb[1] - 2.4, 6.2, 5, -0.15, Math.PI * 0.9, Math.PI * 2.1); }
    else if (L.hairStyle === 'bun') { curve(ctx, [[hb[0] + 4.8, hb[1] - 4.6], [hb[0] + 0.5, hb[1] - 7], [hb[0] - 5.4, hb[1] - 4.2], [hb[0] - 6.2, hb[1] + 1.5], [hb[0] - 4.2, hb[1] + 5.6], [hb[0] - 2.2, hb[1] + 1.2], [hb[0] + 1.2, hb[1] - 2.6]], true, 0.8); }
    else { ctx.ellipse(hb[0] - 1, hb[1] - 1.8, 6.4, 5.4, -0.2, Math.PI * 0.82, Math.PI * 2.05); }
    ctx.fillStyle = ink(hair); ctx.fill();
    if (L.hairStyle === 'bun') { ellipse(ctx, hb[0] - 5.2, hb[1] - 6.4, 3.4, 3.2, hair); ellipse(ctx, hb[0] - 2.4, hb[1] + 3.6, 0.8, 0.8, YELLOW); }
  }
  if (L.eyesDown) line(ctx, [[hb[0] + 1.9, hb[1] - 0.4], [hb[0] + 3, hb[1] + 0.25], [hb[0] + 4.1, hb[1] - 0.3]], 0.75, NAVY, true);
  else ellipse(ctx, hb[0] + 3.1, hb[1] - 0.6, 0.7, 0.9, NAVY);            // eye
  if (L.hat === 'sun') {
    const hc = L.hatColour ?? YELLOW;
    ellipse(ctx, hb[0] + 0.5, hb[1] - 4.5, 12.5, 2.6, hc, -0.06);
    ctx.beginPath(); ctx.ellipse(hb[0], hb[1] - 5.5, 6.4, 5.2, 0, Math.PI, 0); ctx.fillStyle = ink(hc); ctx.fill();
    line(ctx, [[hb[0] - 6.2, hb[1] - 5.6], [hb[0] + 6.2, hb[1] - 5.4]], 1.5, [1, 0, 0]);
  }
  arm(p.arms[1], false, L.dress ? null : top);
  ctx.restore();
}

/** Figure-space point → scene point, for things a figure holds that are drawn separately. */
export const toScene = (x: number, y: number, s: number, dir: 1 | -1, q: P): P => [x + dir * s * (q[0] - 40), y + s * (q[1] - 120)];
