// window: seen from the snowy street, two friends at a café window in an old wooden Haga house share coffee and a
// cinnamon bun as big as a plate. One lifts her cup, the other tears off a piece; the pendant lamp sways, snow falls.
// Camera: slow push in toward the table.
import { type Riso, type P, ellipse, line, over, vgrad, rgrad, poly, ink, limb, joint } from '../_draw.ts';
import { camera, DUR, seeded, spring, pendulum, minJerk, clamp, lerp } from '../common.ts';
import { NAVY, PINK, YELLOW, TEAL } from '../_kit.ts';
import { person, toScene, type Pose } from '../_people.ts';
import { cinnamonBun, coffeeCup, snow, cobbles, OCHRE, SEA, STONE, PAPER, LIT, SLATE } from '../_haga.ts';

const TOP = 222, BOT = 622, L = 34, R = 506, TABLE = 548;

export function build(r: Riso) {
  const { ctx } = r;
  const rnd = seeded(6311);
  const cam = camera(ctx, [-12, 10, 564, 0], [40, 90, 460, 0], DUR);
  const bun = cinnamonBun(ctx, rnd, 66, 0.46, 3);
  const fall = snow(ctx, rnd, [-60, -40, 680, 1060], 130, 1.15);
  const street = cobbles(ctx, rnd, 790, 1000);
  const shade = pendulum(5, 0.6);
  const S = 3.3;
  const HIP = TABLE + 10.5 * S, WY = HIP + 48 * S;
  // left friend faces right, right friend faces left (mirrored)
  const A = { x: 112, dir: 1 as const }, B = { x: 428, dir: -1 as const };
  const fig = (o: { x: number; dir: 1 | -1 }, q: P): P => [40 + (q[0] - o.x) / (o.dir * S), 120 + (q[1] - WY) / S];
  const headA = spring(18, 6), headB = spring(16, 5);

  const seated = (lean: number, nod: number, breathe: number) => {
    const chest: P = [44.5 + lean, 48.5 + breathe * 0.4], head: P = [chest[0] + 3 + lean * 0.4 - nod * 1.2, chest[1] - 11.4 - nod * 0.4];
    return { chest, head, legs: [[[39, 72], [61, 70.5], [58, 94.5]], [[41, 72], [63.5, 72], [64, 95.5]]] as [P[], P[]] };
  };
  const nearArm = (o: { x: number; dir: 1 | -1 }, sh: P, hand: P, sleeve: Mix) => {
    const el = joint(sh, hand, 13, 13, -1);
    const a = toScene(o.x, WY, S, o.dir, sh), e = toScene(o.x, WY, S, o.dir, el), h = toScene(o.x, WY, S, o.dir, hand);
    limb(ctx, [a, e, h], 3.6 * S, YELLOW, 3.1 * S); ellipse(ctx, h[0], h[1], 2.2 * S, 2.4 * S, YELLOW);
    const w: P = [lerp(e[0], h[0], 0.78), lerp(e[1], h[1], 0.78)];
    limb(ctx, [a, e, w], 4.6 * S, sleeve, 4 * S);
    return h;
  };
  type Mix = [number, number, number];

  return {
    draw(t: number, dt: number) {
      cam(t);
      // the wooden upper storey (ochre clapboard), snow on the sills
      ctx.fillStyle = ink(SEA); ctx.fillRect(-80, -80, 700, TOP - 10 + 80);
      over(ctx, () => { for (let y = -78; y < TOP - 14; y += 6) { ctx.fillStyle = ink([0.1, 0.12, 0]); ctx.fillRect(-80, y, 700, 1.2); } });
      [[70, 40], [400, 40]].forEach(([x, y]) => { ctx.fillStyle = ink(PAPER); ctx.fillRect(x - 6, y - 6, 82, 136); ctx.fillStyle = ink([0.6, 0.85, 0.05]); ctx.fillRect(x, y, 70, 122);
        ctx.fillStyle = ink(PAPER); ctx.fillRect(x + 33, y, 4, 122); ctx.fillRect(x, y + 50, 70, 4); ctx.fillRect(x - 10, y + 124, 90, 8);
        over(ctx, () => poly(ctx, [[x, y + 70], [x + 50, y], [x + 70, y], [x, y + 100]], [0.25, 0, 0.35])); });
      // the stone ground floor around the café window
      ctx.fillStyle = ink(STONE); ctx.fillRect(-80, TOP - 12, 700, 600);
      over(ctx, () => { ctx.fillStyle = ink([0.06, 0.08, 0]); for (let y = TOP; y < 790; y += 13) ctx.fillRect(-80, y, 700, 1); });
      ctx.fillStyle = ink(PAPER); ctx.fillRect(-80, TOP - 18, 700, 8);
      // interior: warm wall, a shelf of cups, the pendant lamp (clipped to the window)
      ctx.save(); ctx.beginPath(); ctx.rect(L, TOP, R - L, BOT - TOP); ctx.clip();
      ctx.fillStyle = vgrad(ctx, TOP, BOT, [[0, [0.3, 0, 0.75]], [1, [0.18, 0, 0.95]]]); ctx.fillRect(L, TOP, R - L, BOT - TOP);
      ctx.fillStyle = ink([0.55, 0.12, 0.7]); ctx.fillRect(L, 330, R - L, 6);
      [[70, PINK], [100, TEAL], [128, PAPER], [400, YELLOW], [430, PINK], [462, TEAL]].forEach(([x, m]) => { ctx.fillStyle = ink(m as Mix); ctx.fillRect(x as number, 312, 20, 18); });
      { const sw = shade.step(Math.sin(t * 0.8) * 0.25, dt), px = 270 + sw * 30, py = 330;
        line(ctx, [[270, TOP], [px, py]], 1.6, NAVY);
        over(ctx, () => ellipse(ctx, px, py + 40, 120, 90, rgrad(ctx, px, py + 40, 4, 120, [[0, [0.3, 0, 0.3]], [1, [0, 0, 0]]])));
        poly(ctx, [[px - 8, py], [px + 8, py], [px + 26, py + 26], [px - 26, py + 26]], PINK);
        ellipse(ctx, px, py + 27, 12, 4, LIT); }
      // the friends: left sips coffee, right tears a piece off the bun
      const sip = minJerk(clamp((t - 0.35) / 0.9, 0, 1)) - minJerk(clamp((t - 2.3) / 0.8, 0, 1));
      const reach = minJerk(clamp((t - 0.7) / 0.6, 0, 1)) - minJerk(clamp((t - 1.5) / 0.7, 0, 1)) * 0.75;
      const laugh = t > 2.0 && t < 3.0 ? 1 : 0;
      const nA = headA.step(-sip * 1.6, dt), nB = headB.step(laugh * -1.4 + reach * 0.8, dt);
      const pA = seated(0.6 - sip * 1.2, nA, Math.sin(t * 1.5)), pB = seated(0.8 + reach * 2.2, nB, Math.sin(t * 1.4 + 1));
      const shA: P = [pA.chest[0] + 0.5, pA.chest[1] + 1.5], shB: P = [pB.chest[0] + 0.5, pB.chest[1] + 1.5];
      const farA: P[] = [[pA.chest[0] - 1.5, pA.chest[1] + 1], [pA.chest[0] + 4, pA.chest[1] + 13], [pA.chest[0] + 15, pA.chest[1] + 12]];
      const farB: P[] = [[pB.chest[0] - 1.5, pB.chest[1] + 1], [pB.chest[0] + 4, pB.chest[1] + 13], [pB.chest[0] + 15, pB.chest[1] + 12]];
      const poseA: Pose = { hip: [40, 72], chest: pA.chest, head: pA.head, legs: pA.legs, arms: [farA, [shA, shA, shA]], feet: [-4, 0] };
      const poseB: Pose = { hip: [40, 72], chest: pB.chest, head: pB.head, legs: pB.legs, arms: [farB, [shB, shB, shB]], feet: [-4, 0] };
      person(ctx, A.x, WY, S, A.dir, poseA, { top: [0, 0.95, 0.05], bottom: NAVY, hairStyle: 'long', hair: NAVY, hairSway: 1 });
      person(ctx, B.x, WY, S, B.dir, poseB, { top: [1, 0, 0.1], bottom: NAVY, hairStyle: 'bun', hair: [0.75, 0.05, 1] });
      // the table: marble top on a dark pedestal, plate with the giant bun, two cups
      line(ctx, [[270, TABLE + 6], [270, BOT]], 12, NAVY);
      ellipse(ctx, 270, TABLE + 4, 160, 20, [0.35, 0.45, 0.05]);
      ellipse(ctx, 270, TABLE, 160, 20, PAPER);
      ellipse(ctx, 270, TABLE - 4, 90, 17, [0, 0.82, 0.14]);
      bun(270, TABLE - 24, 1);
      // a torn-off piece leaves a notch: draw a lighter crumb where the piece came from once she has it
      if (t > 1.3) ellipse(ctx, 312, TABLE - 32, 9, 4.4, [0.2, 0, 0.75]);
      coffeeCup(ctx, 360, TABLE - 14, 13, PAPER, PINK);
      // near arms over the table
      const restA = fig(A, [176, TABLE - 8]), mouthA: P = [pA.head[0] + 5, pA.head[1] + 6.5];
      const handA: P = [lerp(restA[0], mouthA[0], sip), lerp(restA[1], mouthA[1], sip)];
      const hA = nearArm(A, shA, handA, [0, 0.95, 0.05]);
      coffeeCup(ctx, hA[0] + 8, hA[1] - 13, 13, PAPER, TEAL);
      ellipse(ctx, hA[0], hA[1] - 2, 2.4 * S, 2.6 * S, YELLOW);
      const restB = fig(B, [356, TABLE - 4]), bunB = fig(B, [318, TABLE - 32]);
      const handB: P = [lerp(restB[0], bunB[0], reach), lerp(restB[1], bunB[1], reach)];
      const hB = nearArm(B, shB, handB, [1, 0, 0.1]);
      if (t > 1.3) ellipse(ctx, hB[0] - 4, hB[1] - 6, 8, 6, [0.42, 0.1, 0.92]);
      ctx.restore();
      // the window: navy frame, transom bar, glass sheen, sill with snow
      ctx.fillStyle = ink(NAVY); ctx.fillRect(L - 12, TOP - 10, 12, BOT - TOP + 20); ctx.fillRect(R, TOP - 10, 12, BOT - TOP + 20); ctx.fillRect(L - 12, TOP - 10, R - L + 24, 12);
      ctx.fillRect(L, 300, R - L, 7);
      ctx.save(); ctx.globalAlpha = 0.24; poly(ctx, [[L + 40, TOP], [L + 110, TOP], [L - 10, BOT], [L - 80, BOT]], PAPER); poly(ctx, [[R - 120, TOP], [R - 80, TOP], [R - 200, BOT], [R - 240, BOT]], PAPER); ctx.restore();
      ctx.fillStyle = ink(SLATE); ctx.fillRect(L - 24, BOT, R - L + 48, 16);
      ctx.fillStyle = ink(PAPER); ctx.beginPath(); ctx.moveTo(L - 24, BOT + 2); ctx.bezierCurveTo(100, BOT - 10, 300, BOT - 4, R + 24, BOT - 8); ctx.lineTo(R + 24, BOT + 4); ctx.lineTo(L - 24, BOT + 4); ctx.closePath(); ctx.fill();
      street();
      // snowbank at the foot of the wall
      ctx.fillStyle = ink(PAPER); ctx.beginPath(); ctx.moveTo(-80, 800); ctx.bezierCurveTo(100, 770, 300, 790, 640, 772); ctx.lineTo(640, 812); ctx.lineTo(-80, 812); ctx.closePath(); ctx.fill();
      fall(t, 7);
    },
  };
}
