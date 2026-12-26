// cove: the cover shot. A limestone cove at golden hour: towers framing the sun, turquoise water, a long-tail boat
// crossing with ribbons flying, two palms on the beach, a woman at the water's edge waving at the boat with her
// sandals in her other hand. The upper middle (y 150–400) stays open sky for the hook words. "$35 a night" at ?tag=.
import { type Riso, type P, type Mix, vgrad, rgrad, curve, shape, ellipse, line, over, ink, poly } from '../_draw.ts';
import { W, camera, DUR, priceTag, TAG_T, seeded, spring, pendulum, smooth, lerp, minJerk, swell } from '../common.ts';
import { sky, sun, streaks, birds, karst, palm, waveDashes, glitter, longtail, SAND, SAND_WET, NAVY, PINK, YELLOW, TEAL } from '../_kit.ts';
import { person, toScene, type Pose } from '../_people.ts';

const HORIZON = 500;
const SHORE: P[] = [[620, 590], [522, 628], [452, 672], [398, 732], [338, 800], [258, 868], [150, 932], [40, 985], [-40, 1010]];

export function build(r: Riso) {
  const { ctx } = r;
  const rnd = seeded(3505);
  const cam = camera(ctx, [0, 0, W, 960], [10, 18, W - 20, 924], DUR);
  const drawSky = sky(ctx, HORIZON);
  const drawSun = sun(ctx, 318, 468, 30);
  const clouds = streaks(ctx, rnd, [[40, 128, 170, 6], [300, 252, 230, 7], [-60, 352, 250, 8], [330, 412, 190, 6], [70, 448, 150, 4]]);
  const flock = birds(ctx, [[236, 432, 11, 0], [262, 446, 11, 0.37], [392, 410, -8, 0.71]]);

  const left = karst(ctx, rnd, { pts: [[-70, 520], [-70, 150], [-28, 128], [12, 134], [46, 154], [72, 186], [90, 226], [100, 270], [108, 318], [118, 364], [132, 410], [150, 456], [168, 494], [178, 520]], base: 520, light: 'right', rim: 8, streaks: 34, crown: 70, ledges: 5 });
  const right = karst(ctx, rnd, { pts: [[620, 512], [620, 168], [566, 172], [534, 192], [510, 222], [496, 262], [484, 304], [472, 352], [460, 402], [452, 452], [446, 492], [448, 512]], base: 512, light: 'left', rim: 7, streaks: 22, crown: 60, ledges: 3 });
  const mid = karst(ctx, rnd, { pts: [[188, 503], [194, 470], [200, 440], [212, 416], [230, 406], [248, 412], [258, 436], [266, 470], [272, 503]], base: 503, light: 'right', rim: 4, streaks: 8, crown: 9, ledges: 0, far: 0.55 });

  const waves = waveDashes(ctx, rnd, HORIZON + 8, 900, 60);
  const glint = glitter(ctx, rnd, 318, HORIZON + 6, 760, 46);
  const boat = longtail(ctx, rnd);
  const palmA = palm(ctx, rnd, [522, 806], [452, 482], { fronds: 10, len: 76, width: 10, bend: 26 });
  const palmB = palm(ctx, rnd, [590, 764], [526, 548], { fronds: 9, len: 60, width: 8, bend: 14 });

  // the woman at the waterline
  const WX = 412, WY = 734, WS = 1.12;
  const raise = spring(16, 6.5), waveS = spring(70, 9), hem = spring(30, 4), hairS = spring(18, 3.4), sandalP = pendulum(14, 1.6), farArm = spring(20, 5);
  const shells: [number, number, Mix][] = Array.from({ length: 40 }, (): [number, number, Mix] => { const y = rnd(700, 960), x = rnd(480 - (y - 700) * 0.9, 560); return [x, y, rnd() < 0.5 ? PINK : [0, 0, 0]]; }).filter(([x, y]) => x > 470 - (y - 700) * 0.85);
  const foot: P[] = Array.from({ length: 9 }, (_, k) => [482 - k * 9 + (k % 2) * 5, 892 - k * 18.5]);
  // a paddle-boarder in the foreground shallows: drive stroke, lift, recover; the body leans into each pull
  const sup = { lean: spring(24, 6), heave: spring(20, 4) };
  const paddler = (t: number, dt: number) => {
    const X = 76 + 9 * t, Y = 916, S = 1.0;
    const ph = ((t + 0.35) / 1.7) % 1, drive = ph < 0.58, u = drive ? minJerk(ph / 0.58) : minJerk((ph - 0.58) / 0.42);
    const bx = drive ? lerp(84, 26, u) : lerp(26, 84, u), by = drive ? 128 : 128 - Math.sin(u * Math.PI) * 14;   // blade, figure space
    const lean = sup.lean.step(drive ? 4 + 3 * Math.sin(u * Math.PI) : 2, dt), hv = sup.heave.step(swell(X, t) * 0.8, dt);
    const Yb = Y + hv;
    // board
    ctx.beginPath(); ctx.ellipse(X + 4, Yb + 2, 46, 4.2, 0, 0, Math.PI * 2); ctx.fillStyle = ink(YELLOW); ctx.fill();
    line(ctx, [[X - 38, Yb + 2], [X + 44, Yb + 1]], 1.6, PINK);
    const hip: P = [40 - lean * 0.2, 75], chest: P = [42 + lean, 50], head: P = [44 + lean * 1.2, 37];
    const top: P = [bx + (50 - bx) * 0.62 + 4, 44 + (by - 128) * 0.3], low: P = [bx + (56 - bx) * 0.45, 82 + (by - 128) * 0.6];
    const sh: P = [chest[0], chest[1] + 1];
    const elbowT: P = [(sh[0] + top[0]) / 2 + 2, (sh[1] + top[1]) / 2 - 3], elbowL: P = [(sh[0] + low[0]) / 2 - 1, (sh[1] + low[1]) / 2 + 3];
    const pose: Pose = { hip, chest, head, legs: [[[hip[0] - 1, hip[1]], [44, 97], [36, 118]], [[hip[0] + 1, hip[1]], [48, 97], [46, 118]]], arms: [[sh, elbowL, low], [sh, elbowT, top]] };
    // paddle: grip above the top hand through both hands to the blade
    const g0: P = [top[0] - (low[0] - top[0]) * 0.25, top[1] - (low[1] - top[1]) * 0.25];
    const toS = (q: P): P => toScene(X, Yb, S, 1, q);
    const pg = toS(g0), pb = toS([bx, by]);
    person(ctx, X, Yb, S, 1, pose, { top: TEAL, bottom: NAVY, hairStyle: 'short', shoe: null, shorts: true });
    line(ctx, [pg, pb], 2.2, NAVY);
    ctx.save(); ctx.translate(pb[0], pb[1]); ctx.rotate(Math.atan2(pb[1] - pg[1], pb[0] - pg[0]) - Math.PI / 2); ellipse(ctx, 0, 3, 3.4, 7, PINK); ctx.restore();
    if (drive && u > 0.05) { const e = Math.sin(u * Math.PI); line(ctx, [[pb[0] - 8 * e, Y + 4], [pb[0] + 8 * e, Y + 4]], 2.2 * e, [0, 0, 0]); }
    line(ctx, [[X - 50, Y + 6], [X - 10, Y + 7], [X + 52, Y + 6]], 1.8, [0, 0, 0], true);
  };
  const tag = priceTag(ctx, { text: '$35', sub: 'A NIGHT', x: 176, y: 540, t0: TAG_T, size: 52, rot: -6 });

  return {
    draw(t: number, dt: number) {
      cam(t);
      const breeze = 0.6 + 0.35 * Math.sin(t * 0.7) + 0.15 * Math.sin(t * 1.9 + 1);
      drawSky(); clouds(t); drawSun();
      // hazy far islands across the sun's lower half
      shape(ctx, [[300, 503], [312, 486], [330, 480], [350, 487], [362, 478], [384, 482], [402, 494], [420, 503]], [0.42, 0.24, 0.0]);
      shape(ctx, [[150, 503], [160, 492], [176, 488], [190, 503]], [0.4, 0.22, 0.0]);
      flock(t);

      // the sea
      ctx.fillStyle = vgrad(ctx, HORIZON, 900, [[0, [0.14, 0.9, 0.04]], [0.35, [0.02, 0.76, 0.14]], [1, [0, 0.6, 0.3]]]);
      ctx.fillRect(-60, HORIZON, 680, 520);
      line(ctx, [[-60, HORIZON], [620, HORIZON]], 1.4, [0.5, 0.9, 0]);
      left.reflect(t, [0.5, 1, 0], 150); right.reflect(t, [0.5, 1, 0], 110); mid.reflect(t, [0.36, 0.95, 0], 40);
      over(ctx, () => { ctx.fillStyle = rgrad(ctx, 318, 520, 10, 120, [[0, [0.45, 0, 0.35]], [1, [0, 0, 0]]]); ctx.beginPath(); ctx.ellipse(318, 520, 160, 50, 0, 0, Math.PI * 2); ctx.fill(); });
      glint(t); waves(t);
      mid.draw(t); right.draw(t); left.draw(t);

      // shallows, beach, wet sand and the wash sliding in and out
      const u = (t / 3.6 + 0.62) % 1, k = u < 0.42 ? smooth(0, 1, u / 0.42) : 1 - smooth(0, 1, (u - 0.42) / 0.58);
      ctx.beginPath(); curve(ctx, SHORE.map(([x, y]): P => [x - 46, y - 22]), false); curve(ctx, SHORE.slice().reverse(), false, 1, false); ctx.closePath();
      ctx.fillStyle = ink([0, 0.3, 0.42]); ctx.fill();
      ctx.beginPath(); curve(ctx, SHORE, false); ctx.lineTo(640, 1020); ctx.lineTo(640, 580); ctx.closePath(); ctx.fillStyle = vgrad(ctx, 600, 980, [[0, [0.06, 0, 0.32]], [1, [0.2, 0, 0.56]]]); ctx.fill();
      shells.forEach(([x, y, m]) => ellipse(ctx, x, y, 2.6, 1.7, m));
      const wet = SHORE.map(([x, y]): P => [x + 16, y + 9]);
      const edge = SHORE.map(([x, y], i): P => [x - 9 + k * 22, y - 5 + k * 13 + Math.sin(i * 1.7 + t * 1.2) * 1.2]);
      ctx.beginPath(); curve(ctx, wet, false); curve(ctx, edge.slice().reverse(), false, 1, false); ctx.closePath(); ctx.fillStyle = ink(SAND_WET); ctx.fill();
      ctx.beginPath(); curve(ctx, edge, false); curve(ctx, SHORE.map(([x, y]): P => [x - 30, y - 15]).reverse(), false, 1, false); ctx.closePath(); ctx.fillStyle = ink([0, 0.2, 0.34]); ctx.fill();
      line(ctx, edge, 3, [0, 0, 0], true);
      line(ctx, SHORE.map(([x, y], i): P => [x - 22 + k * 10, y - 12 + k * 6 + Math.sin(i * 2.3 - t) * 1.5]), 1.6, [0, 0, 0], true);

      // footprints, towel and bag on the sand, palm shadows overprinted toward us
      foot.forEach(([x, y]) => ellipse(ctx, x, y, 2.6, 1.3, SAND_WET, -0.5));
      over(ctx, () => {
        poly(ctx, [[514, 806], [532, 806], [600, 1000], [560, 1000]], [0, 0.22, 0]);
        poly(ctx, [[586, 764], [600, 764], [640, 900], [620, 900]], [0, 0.22, 0]);
        shape(ctx, [[540, 940], [600, 930], [640, 990], [560, 1000]], [0, 0.22, 0]);
      });
      ctx.save(); ctx.translate(472, 908); ctx.rotate(-0.22);
      ctx.fillStyle = ink([0, 0, 0]); ctx.fillRect(-34, -16, 68, 32);
      for (let i = 0; i < 5; i++) { ctx.fillStyle = ink(i % 2 ? YELLOW : PINK); ctx.fillRect(-34 + i * 13.6, -16, 6.8, 32); }
      ctx.restore();
      over(ctx, () => ellipse(ctx, 452, 872, 44, 10, [0, 0.3, 0]));
      line(ctx, [[446, 872], [436, 806]], 2.2, NAVY);
      { const tilt = Math.sin(t * 1.3) * 0.8; ctx.save(); ctx.translate(436, 808); ctx.rotate((-12 + tilt) * Math.PI / 180);
        const dome = () => { ctx.beginPath(); ctx.moveTo(-44, 4); ctx.bezierCurveTo(-40, -22, 40, -22, 44, 4);
          for (let i = 6; i > 0; i--) { const x0 = -44 + (88 * i) / 6, x1 = -44 + (88 * (i - 1)) / 6; ctx.quadraticCurveTo((x0 + x1) / 2, 0, x1, 4); } ctx.closePath(); };
        dome(); ctx.fillStyle = ink(PINK); ctx.fill();
        ctx.save(); dome(); ctx.clip(); for (let i = 0; i < 6; i += 2) { ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(-44 + (88 * i) / 6, 6); ctx.lineTo(-44 + (88 * (i + 1)) / 6, 6); ctx.closePath(); ctx.fillStyle = ink([0, 0, 0]); ctx.fill(); } ctx.restore();
        ellipse(ctx, 0, -17, 2.2, 2.2, NAVY); ctx.restore(); }
      ellipse(ctx, 522, 884, 13, 10, [0.15, 0, 0.75]); line(ctx, [[513, 878], [522, 868], [531, 878]], 1.8, NAVY, true);

      // the long-tail crossing
      boat(t, dt, 40 + 37.5 * t, 690, 1.15);

      // the woman: raises her arm at ~0.3 s and waves; dress and hair blow inland
      const up = raise.step(t > 0.3 ? 1 : 0, dt);
      const osc = waveS.step(t > 0.55 ? 20 * Math.sin((t - 0.55) * Math.PI * 2 * 1.6) : 0, dt);
      const hm = hem.step(breeze * 3.2, dt), hr = hairS.step(breeze * 4, dt);
      const shoulder: P = [41.5, 47.5];
      const a1 = (lerp(10, 106, up) * Math.PI) / 180, a2 = (lerp(16, 152 + osc, up) * Math.PI) / 180;
      const elbow: P = [shoulder[0] + 14 * Math.sin(a1), shoulder[1] + 14 * Math.cos(a1)];
      const hand: P = [elbow[0] + 13 * Math.sin(a2), elbow[1] + 13 * Math.cos(a2)];
      const fa = farArm.step(-breeze * 1.5, dt);
      const fShoulder: P = [38.5, 47.5], fElbow: P = [37 + fa * 0.3, 62], fHand: P = [38.5 + fa * 0.5, 75.5];
      const lift = up * 0.8;
      const pose: Pose = {
        hip: [40, 72], chest: [40.8, 47 - lift], head: [42.2, 34.2 - lift],
        legs: [[[39, 72], [37.2, 95.5], [36.5, 118]], [[41.5, 72], [45, 95], [46, 118]]],
        arms: [[fShoulder, fElbow, fHand], [shoulder, elbow, hand]],
      };
      // sandals hang from the far hand on a pendulum
      const sw = sandalP.step(-fa * 2 - breeze * 0.6, dt);
      const hs = toScene(WX, WY, WS, -1, fHand);
      ctx.save(); ctx.translate(hs[0], hs[1]); ctx.rotate(sw * 0.5);
      ellipse(ctx, -1, 7, 2.2, 6, NAVY, 0.1); ellipse(ctx, 2, 8, 2.2, 6, [1, 0.6, 0], -0.1);
      ctx.restore();
      person(ctx, WX, WY, WS, -1, pose, { dress: { colour: PINK, hem: 98, flare: 6, sway: -2 - hm, ripple: Math.sin(t * 3.1) * 0.8 * breeze }, hairStyle: 'long', hairSway: -2 - hr, hat: 'sun', shoe: null });
      // foam washing over her feet when the wash comes in
      if (k > 0.55) { const e = (k - 0.55) / 0.45; line(ctx, [[WX - 12, WY + 1], [WX, WY - 1 + e * 0.5], [WX + 12, WY + 1]], 2.6 * e, [0, 0, 0], true); }

      palmB(t, dt, breeze); palmA(t, dt, breeze);
      paddler(t, dt);
      tag.draw(t);
    },
  };
}
