// cafe: a woman works on her laptop at a beach-café table on a teal-railed deck at golden hour. She types, pauses to
// look up at the sea, and goes back to it. A waiter walks past behind her with a tray; a sailboat drifts, string lights
// and a hanging plant sway in the breeze. No tag.
import { type Riso, type P, vgrad, rgrad, curve, shape, ellipse, line, over, ink, poly, limb } from '../_draw.ts';
import { camera, DUR, seeded, spring, pendulum, lerp } from '../common.ts';
import { sky, sun, streaks, birds, karst, waveDashes, glitter, NAVY, PINK, YELLOW, TEAL, GREEN, GREEN_DARK, GREEN_LIGHT } from '../_kit.ts';
import { person, toScene, type Pose } from '../_people.ts';
import { gait } from '../../../lib/gait.ts';

const HORIZON = 430, RAIL = 640, FLOOR = 768;

export function build(r: Riso) {
  const { ctx } = r;
  const rnd = seeded(7711);
  const cam = camera(ctx, [30, 100, 480, 480 * 960 / 540], [62, 132, 424, 424 * 960 / 540], DUR);
  const drawSky = sky(ctx, HORIZON, 0.6);
  const drawSun = sun(ctx, 392, 402, 24);
  const clouds = streaks(ctx, rnd, [[220, 190, 200, 6], [-40, 270, 220, 7], [300, 334, 200, 6], [40, 384, 160, 4]]);
  const flock = birds(ctx, [[150, 318, 9, 0], [176, 330, 9, 0.4], [320, 290, -7, 0.8]]);
  const islL = karst(ctx, rnd, { pts: [[-30, 423], [-30, 352], [4, 340], [36, 346], [60, 366], [76, 394], [84, 423]], base: 423, light: 'right', rim: 4, streaks: 10, crown: 16, ledges: 1, far: 0.45 });
  const islM = karst(ctx, rnd, { pts: [[110, 423], [116, 402], [128, 390], [144, 388], [156, 400], [162, 423]], base: 423, light: 'right', rim: 3, streaks: 4, crown: 6, ledges: 0, far: 0.62 });
  const islR = karst(ctx, rnd, { pts: [[440, 423], [452, 384], [470, 364], [496, 356], [528, 362], [570, 380], [570, 423]], base: 423, light: 'left', rim: 4, streaks: 10, crown: 14, ledges: 1, far: 0.5 });
  const waves = waveDashes(ctx, rnd, HORIZON + 6, RAIL, 34);
  const glint = glitter(ctx, rnd, 392, HORIZON + 4, RAIL, 30);

  // string lights on a sagging wire, swaying as one pendulum
  const wire = pendulum(4, 0.9);
  const bulbs = Array.from({ length: 11 }, (_, i) => i / 10);
  // hanging plant in the top right
  const vines = Array.from({ length: 7 }, (_, i) => ({ x: 442 + i * 9 + rnd(-3, 3), len: rnd(50, 130), s: spring(14 + rnd(0, 8), 2.5), leaves: Array.from({ length: 8 }, () => rnd(-1, 1)) }));
  // foreground potted palm, bottom left
  const potLeaves = Array.from({ length: 7 }, (_, i) => ({ a: -Math.PI / 2 + (i - 3) * 0.32 + rnd(-0.08, 0.08), len: rnd(120, 175), s: spring(16, 3) }));

  // the woman
  const WX = 196, S = 2.8, SEAT = 704;
  const k = S / 1.9;                              // props were sized for a 1.9 figure
  const WY = SEAT + 48 * S;                       // figure feet line so that the hip lands on the seat
  const toS = (q: P): P => toScene(WX, WY, S, 1, q);
  const hands = [spring(260, 18), spring(260, 18)], handX = [spring(80, 12), spring(80, 12)];
  const look = spring(10, 5.5), lean = spring(12, 5), bunS = pendulum(9, 1.4), strand = spring(20, 3.5);
  // a fixed, seeded tap schedule (alternating hands, uneven rhythm), paused while she looks up
  const taps: { t: number; h: number; x: number }[] = [];
  { let tt = 0.05, h = 0; while (tt < 8) { if (tt < 2.05 || tt > 3.25) taps.push({ t: tt, h, x: rnd(-2.5, 2.5) }); tt += rnd(0.09, 0.2) + (rnd() < 0.12 ? 0.3 : 0); h = rnd() < 0.75 ? 1 - h : h; } }

  // the waiter
  const walk = gait({ kind: 'walk', period: 1.25, stride: 20 });
  const WS = 1.85, WAY = 716;
  let wPhase = 0.2, wx = 560;
  const tray = spring(30, 5), armSw = spring(20, 4);

  // a sailboat drifting far out
  const boatHeave = spring(14, 3);

  return {
    draw(t: number, dt: number) {
      cam(t);
      const breeze = 0.55 + 0.3 * Math.sin(t * 0.8) + 0.15 * Math.sin(t * 2.1 + 1);
      drawSky(); clouds(t); drawSun(); flock(t);
      // sea
      ctx.fillStyle = vgrad(ctx, HORIZON, RAIL, [[0, [0.14, 0.9, 0.04]], [1, [0.02, 0.7, 0.18]]]); ctx.fillRect(-60, HORIZON, 680, RAIL - HORIZON + 20);
      over(ctx, () => { ctx.fillStyle = rgrad(ctx, 392, 432, 6, 110, [[0, [0.45, 0, 0.3]], [1, [0, 0, 0]]]); ctx.beginPath(); ctx.ellipse(392, 432, 150, 40, 0, 0, Math.PI * 2); ctx.fill(); });
      islL.reflect(t, [0.4, 1, 0], 40); islR.reflect(t, [0.4, 1, 0], 44);
      glint(t); waves(t);
      islM.draw(t); islL.draw(t); islR.draw(t);
      // sailboat: hull bobs on a spring, sails lean with the breeze
      { const bx = 204 - 3.5 * t, by = 478 + boatHeave.step(Math.sin(t * 1.5) * 1.6, dt), lean2 = breeze * 2;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(-lean2 * Math.PI / 180);
        poly(ctx, [[0, -2], [0, -48], [24, -4]], [0, 0, 0]); poly(ctx, [[-2, -4], [-2, -40], [-18, -5]], PINK);
        line(ctx, [[-1, 0], [-1, -50]], 1.4, NAVY);
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(bx - 22, by - 2); ctx.lineTo(bx + 26, by - 2); ctx.lineTo(bx + 18, by + 5); ctx.lineTo(bx - 16, by + 5); ctx.closePath(); ctx.fillStyle = ink(NAVY); ctx.fill();
        line(ctx, [[bx - 30, by + 7], [bx + 30, by + 7]], 1.4, [0, 0, 0]); }

      // string lights
      { const sw = wire.step(breeze * 0.9 + Math.sin(t * 1.3) * 0.3, dt);
        const a: P = [236, 150], b: P = [600, 214], sag = 56;
        const pt = (u: number): P => [lerp(a[0], b[0], u) + Math.sin(u * Math.PI) * sw * 6, lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * sag];
        const wpts = Array.from({ length: 21 }, (_, i) => pt(i / 20));
        line(ctx, wpts, 1.4, NAVY, true);
        bulbs.forEach((u, i) => { if (i === 0) return; const p = pt(u), ang = sw * 0.12 * Math.sin(u * Math.PI);
          over(ctx, () => ellipse(ctx, p[0] - ang * 10, p[1] + 10, 13, 13, rgrad(ctx, p[0] - ang * 10, p[1] + 10, 2, 13, [[0, [0.25, 0, 0.6]], [1, [0, 0, 0]]])));
          line(ctx, [p, [p[0] - ang * 6, p[1] + 5]], 1.2, NAVY);
          ellipse(ctx, p[0] - ang * 10, p[1] + 10, 3.6, 4.6, i % 3 === 1 ? [0.5, 0, 1] : YELLOW); }); }

      // railing: teal rails, bare-paper balusters
      ctx.fillStyle = ink([0.08, 0.08, 0.3]); ctx.fillRect(-60, RAIL, 680, 64);
      for (let x = -40; x < 600; x += 16) { ctx.fillStyle = ink([0, 0, 0]); ctx.fillRect(x, RAIL + 8, 8, 52); }
      over(ctx, () => { for (let x = -40; x < 600; x += 16) { ctx.fillStyle = ink([0, 0.28, 0]); ctx.fillRect(x + 5.5, RAIL + 8, 2.5, 52); } });
      ctx.fillStyle = ink(TEAL); ctx.fillRect(-60, RAIL - 3, 680, 11); ctx.fillRect(-60, RAIL + 58, 680, 8);
      ctx.fillStyle = ink([0.5, 1, 0]); ctx.fillRect(-60, RAIL + 8, 680, 2.5);
      // deck in perspective
      ctx.fillStyle = vgrad(ctx, RAIL + 66, 1000, [[0, [0.2, 0.02, 0.48]], [1, [0.34, 0.05, 0.66]]]); ctx.fillRect(-60, RAIL + 66, 680, 400);
      over(ctx, () => { for (let i = -12; i <= 12; i++) { const x0 = 270 + i * 26, x1 = 270 + i * 74; line(ctx, [[x0, RAIL + 66], [x1, 1000]], 1.6, [0.35, 0.2, 0]); } });
      over(ctx, () => { [0.0, 0.18, 0.4, 0.68, 1].forEach((u) => line(ctx, [[-60, RAIL + 70 + u * u * 260], [620, RAIL + 70 + u * u * 260]], 1.2, [0.25, 0.12, 0])); });
      // long shadows across the deck from the low sun (toward the left and us)
      over(ctx, () => { poly(ctx, [[364, FLOOR], [382, FLOOR], [300, 846], [272, 846]], [0, 0.22, 0]); shape(ctx, [[300, 846], [420, 842], [334, 900], [196, 908]], [0, 0.18, 0]); shape(ctx, [[140, FLOOR], [236, FLOOR], [176, 850], [70, 866]], [0, 0.18, 0]); });

      // the waiter walks past behind the table, tray up on his near hand
      { wPhase += dt / walk.period; wx -= walk.speed * WS * dt;
        const p = walk.pose(wPhase), hip = p.hip;
        const chest: P = [hip[0] + 1.5, hip[1] - 25], head: P = [hip[0] + 3, hip[1] - 38.5];
        const trayY = tray.step(p.bob * 0.6, dt);
        const sw2 = armSw.step(Math.sin(wPhase * Math.PI * 2) * 22, dt);
        const sh: P = [chest[0] - 1, chest[1] + 1.5];
        const farA = (sw2 * Math.PI) / 180;
        const fe: P = [sh[0] + 14 * Math.sin(farA), sh[1] + 14 * Math.cos(farA)], fh: P = [fe[0] + 13 * Math.sin(farA * 1.3 + 0.2), fe[1] + 13 * Math.cos(farA * 1.3 + 0.2)];
        const ne: P = [sh[0] + 10, sh[1] + 9], nh: P = [sh[0] + 17, sh[1] - 4 + trayY * 0.3];
        const pose: Pose = { hip, chest, head, legs: [[hip, p.feet[1].knee, p.feet[1].ankle], [hip, p.feet[0].knee, p.feet[0].ankle]], arms: [[sh, fe, fh], [sh, ne, nh]], feet: [p.feet[1].pitch, p.feet[0].pitch] };
        person(ctx, wx, WAY, WS, -1, pose, { top: [0, 0, 0], bottom: NAVY, hairStyle: 'short', hair: NAVY });
        const tc = toScene(wx, WAY, WS, -1, [nh[0] + 2, nh[1] - 1.5]);
        ellipse(ctx, tc[0], tc[1], 18, 2.6, NAVY);
        ctx.fillStyle = ink(YELLOW); ctx.beginPath(); ctx.roundRect(tc[0] - 11, tc[1] - 15, 7, 13, 1.5); ctx.fill();
        ctx.fillStyle = ink(PINK); ctx.beginPath(); ctx.roundRect(tc[0] + 2, tc[1] - 12, 7, 10, 1.5); ctx.fill();
        line(ctx, [[tc[0] - 7, tc[1] - 15], [tc[0] - 4, tc[1] - 22]], 1.2, TEAL); }

      // her chair (rattan) behind her
      const seatL = toS([24, 72]), seatR = toS([52, 72]), backTop = toS([25, 40]), backBot = toS([28, 72]);
      { ctx.save(); ctx.beginPath(); curve(ctx, [backBot, [backTop[0] - 12, backTop[1] + 26], backTop, [backTop[0] + 14, backTop[1] - 2], [backBot[0] + 16, backBot[1] - 18], [backBot[0] + 10, backBot[1]]], true, 0.7);
        ctx.fillStyle = ink([0.12, 0, 0.62]); ctx.fill(); ctx.clip();
        over(ctx, () => { for (let k = -12; k < 12; k++) { line(ctx, [[backTop[0] + k * 9 - 40, backTop[1] - 10], [backTop[0] + k * 9 + 40, backBot[1] + 10]], 1.8, [0.6, 0, 0]); line(ctx, [[backTop[0] + k * 9 + 40, backTop[1] - 10], [backTop[0] + k * 9 - 40, backBot[1] + 10]], 1.8, [0.6, 0, 0]); } });
        ctx.restore();
        line(ctx, [seatL, [seatL[0] - 6 * k, FLOOR]], 3 * k, [0.7, 0.3, 0.9]); line(ctx, [seatR, [seatR[0] + 8 * k, FLOOR]], 3 * k, [0.7, 0.3, 0.9]);
        line(ctx, [[seatL[0] - 4 * k, seatL[1] + 3 * k], [seatR[0] + 4 * k, seatR[1] + 3 * k]], 7 * k, [0.3, 0, 0.8]); }

      // table (behind her near arm): pedestal, top; laptop and drink on it
      const tTop = toS([66, 61.5]);
      const tcx = tTop[0] + 48 * k, tcy = tTop[1];
      line(ctx, [[tcx, tcy + 6 * k], [tcx, FLOOR - 4]], 6 * k, NAVY);
      ellipse(ctx, tcx, FLOOR - 2, 26 * k, 4 * k, NAVY);

      // typing: each scheduled tap kicks one hand down; look-up pause between ~2.1 and 3.3 s
      taps.forEach((k) => { if (k.t > t - dt && k.t <= t) { hands[k.h].kick(-26); handX[k.h].x += k.x * 0.3; } });
      const hy = [hands[0].step(0, dt), hands[1].step(0, dt)], hx = [handX[0].step(0, dt), handX[1].step(0, dt)];
      const lk = look.step(t > 2.0 && t < 3.15 ? 1 : 0, dt), ln = lean.step(t > 2.0 && t < 3.15 ? -1 : 0.6 + 0.4 * Math.sin(t * 0.9), dt);
      const breathe = Math.sin(t * 1.6) * 0.4;
      const chest: P = [44.5 + ln * 1.4, 48.5 + breathe * 0.4 - lk * 0.6], head: P = [chest[0] + 3 + ln * 0.6 - lk * 1.4, chest[1] - 11.4 - lk * 1.1 + breathe * 0.2];
      const shN: P = [chest[0] + 0.5, chest[1] + 1.5], shF: P = [chest[0] - 1.5, chest[1] + 1];
      const kbY = 60.4, kbX = 61;
      const handN: P = lk > 0.5 ? [lerp(kbX + hx[1], 56, (lk - 0.5) * 2), lerp(kbY, 64, (lk - 0.5) * 2)] : [kbX + 1 + hx[1], kbY + hy[1] * 0.05];
      const handF: P = [kbX - 4 + hx[0] + lk * -3, kbY - 0.6 + hy[0] * 0.05 + lk * 2];
      const elN: P = [shN[0] + 3.5, shN[1] + 13], elF: P = [shF[0] + 2.5, shF[1] + 13];
      const pose: Pose = {
        hip: [40, 72], chest, head,
        legs: [[[39, 72], [61, 70.5], [58, 94.5]], [[41, 72], [63.5, 72], [64, 95.5]]],
        arms: [[shF, elF, handF], [shN, elN, handN]], feet: [-4, 0],
      };
      // her far arm, hair etc are drawn by person(); the table top goes between her body and her near arm,
      // so draw her first without the near arm, then the table, then the near arm on top
      person(ctx, WX, WY, S, 1, { ...pose, arms: [pose.arms[0], [shN, shN, shN]] }, { top: PINK, bottom: TEAL, shorts: true, hairStyle: 'bun', shoe: [0, 0, 0], eyesDown: lk < 0.5 });
      // a loose strand of hair and sunglasses pushed up on her head
      { const hs = toS([head[0] - 3, head[1] - 4]), st = strand.step(breeze * 3, dt);
        line(ctx, [hs, [hs[0] - (6 + st) * k, hs[1] + 12 * k], [hs[0] - (4 + st * 1.6) * k, hs[1] + 22 * k]], 1.6 * k, NAVY, true);
         }

      // table top (paper marble, thin dark edge)
      ellipse(ctx, tcx, tcy + 3 * k, 78 * k, 12 * k, [0.4, 0.5, 0]);
      ellipse(ctx, tcx, tcy, 78 * k, 12 * k, [0, 0, 0]);
      over(ctx, () => ellipse(ctx, tcx + 20 * k, tcy + k, 46 * k, 6 * k, [0, 0.12, 0.1]));
      // laptop: base under her hands, lid tilted away from her, back of the lid toward us with stickers
      { const b0 = toS([54, 60.6]), b1 = toS([78, 60.6]), hinge = b1, lidTop = toS([83, 42]);
        poly(ctx, [[b0[0], b0[1] - 2], [b1[0], b1[1] - 2], [b1[0] + 2, b1[1] + 1.5], [b0[0] - 1, b0[1] + 1.5]], [0.35, 0.45, 0]);
        poly(ctx, [[hinge[0] - 3, hinge[1]], [hinge[0] + 3, hinge[1]], [lidTop[0] + 4, lidTop[1]], [lidTop[0] - 2, lidTop[1] + 1]], NAVY);
        // the lid is seen nearly edge-on; give its back face a little width toward us
        poly(ctx, [[hinge[0] + 2, hinge[1]], [hinge[0] + 26 * k, hinge[1] - 4 * k], [lidTop[0] + 28 * k, lidTop[1] - 3 * k], [lidTop[0] + 3, lidTop[1]]], NAVY);
        const mid: P = [(hinge[0] + lidTop[0]) / 2 + 15 * k, (hinge[1] + lidTop[1]) / 2 - 2 * k];
        ellipse(ctx, mid[0], mid[1], 5.5 * k, 5.5 * k, PINK); ctx.save(); ctx.translate(mid[0] + 7 * k, mid[1] + 9 * k); ctx.rotate(0.3); ctx.fillStyle = ink(YELLOW); ctx.fillRect(-4 * k, -3 * k, 8 * k, 6 * k); ctx.restore();
        // screen glow on her face side (overprint)
        over(ctx, () => { const g = toS([62, 44]); ellipse(ctx, g[0], g[1], 30 * k, 22 * k, rgrad(ctx, g[0], g[1], 2, 30 * k, [[0, [0, 0.12, 0]], [1, [0, 0, 0]]])); }); }
      // coconut with a straw and a paper umbrella; a flower in a glass
      ctx.save(); ctx.translate(tcx, tcy); ctx.scale(k, k);
      { const cx = 48, cy = -2;
        ellipse(ctx, cx, cy - 10, 13, 12, GREEN); ellipse(ctx, cx - 4, cy - 15, 5, 3.4, GREEN_LIGHT); ellipse(ctx, cx + 1, cy - 21, 6, 2, [0, 0, 0.5]);
        line(ctx, [[cx + 2, cy - 21], [cx + 8, cy - 40]], 2, PINK);
        const um = Math.sin(t * 2.2) * 0.06 * breeze;
        ctx.save(); ctx.translate(cx - 6, cy - 22); ctx.rotate(-0.4 + um); line(ctx, [[0, 0], [0, -18]], 1.2, NAVY);
        ctx.beginPath(); ctx.moveTo(-10, -16); ctx.quadraticCurveTo(0, -27, 10, -16); ctx.closePath(); ctx.fillStyle = ink(YELLOW); ctx.fill(); ctx.restore();
        const gx = -38, gy = -4;
        poly(ctx, [[gx - 4, gy], [gx + 4, gy], [gx + 3, gy - 14], [gx - 3, gy - 14]], [0, 0.2, 0.1]);
        line(ctx, [[gx, gy - 12], [gx + 1, gy - 26]], 1.2, GREEN);
        for (let i = 0; i < 5; i++) { const a = i * 1.256 + t * 0.2 * breeze; ellipse(ctx, gx + 1 + Math.cos(a) * 3.4, gy - 28 + Math.sin(a) * 3.4, 2.6, 2.6, PINK); }
        ellipse(ctx, gx + 1, gy - 28, 1.6, 1.6, YELLOW); }
      ctx.restore();
      // her near arm over the table
      { const a = toS(shN), e = toS(elN), h = toS(handN);
        limb(ctx, [a, e, h], 3.5 * S, YELLOW, 3.1 * S); ellipse(ctx, h[0], h[1], 2.1 * S, 2.3 * S, YELLOW);
        limb(ctx, [a, [a[0] + (e[0] - a[0]) * 0.45, a[1] + (e[1] - a[1]) * 0.45]], 4.6 * S, PINK); }

      // tote bag by the chair
      ctx.save(); ctx.translate(WX - 70, FLOOR); ctx.scale(k, k);
      { const bx = 0, by = 0;
        poly(ctx, [[bx - 16, by], [bx + 16, by], [bx + 13, by - 26], [bx - 13, by - 26]], YELLOW);
        line(ctx, [[bx - 8, by - 26], [bx - 4, by - 38], [bx + 4, by - 38], [bx + 8, by - 26]], 1.8, NAVY, true);
        ctx.fillStyle = ink(PINK); ctx.fillRect(bx - 13, by - 14, 26, 4); }
      ctx.restore();

      // hanging plant in a basket, top right
      { const bx = 472, by = 138;
        line(ctx, [[bx - 14, by], [bx, by - 40]], 1.2, NAVY); line(ctx, [[bx + 14, by], [bx, by - 40]], 1.2, NAVY);
        vines.forEach((v) => { const sw = v.s.step(breeze * 4 + Math.sin(t * 1.1 + v.x) * 1.2, dt);
          const pts: P[] = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return [v.x + sw * u * u * 2.2, by + 6 + u * v.len]; });
          line(ctx, pts, 1.3, GREEN_DARK, true);
          pts.forEach((p, i) => { if (i === 0) return; const side = i % 2 ? 1 : -1; ellipse(ctx, p[0] + side * 5, p[1], 6, 3.4, i % 3 ? GREEN : GREEN_LIGHT, side * (0.5 + v.leaves[i] * 0.3)); }); });
        ctx.beginPath(); ctx.moveTo(bx - 20, by); ctx.lineTo(bx + 20, by); ctx.lineTo(bx + 14, by + 16); ctx.lineTo(bx - 14, by + 16); ctx.closePath(); ctx.fillStyle = ink([0.55, 0.15, 0.9]); ctx.fill();
        over(ctx, () => { for (let y = by + 3; y < by + 16; y += 4) line(ctx, [[bx - 18, y], [bx + 18, y]], 1.2, [0, 0.4, 0]); }); }

      // foreground potted palm, bottom left (below the action, frames the shot)
      { const px = 70, py = 930;
        potLeaves.forEach((l) => { const sw = l.s.step(breeze * 0.08 + Math.sin(t * 0.9 + l.a * 3) * 0.03, dt), a = l.a + sw;
          const tip: P = [px + Math.cos(a) * l.len, py - 30 + Math.sin(a) * l.len], mid: P = [px + Math.cos(a) * l.len * 0.5 + 10, py - 30 + Math.sin(a) * l.len * 0.5];
          const nx = -Math.sin(a), ny = Math.cos(a);
          ctx.beginPath(); ctx.moveTo(px, py - 30);
          for (let i = 1; i <= 8; i++) { const u = i / 8, w = Math.sin(u * Math.PI) * 22, q: P = [px + (tip[0] - px) * u + (mid[0] - (px + tip[0]) / 2) * Math.sin(u * Math.PI), py - 30 + (tip[1] - py + 30) * u + (mid[1] - (py - 30 + tip[1]) / 2) * Math.sin(u * Math.PI)]; ctx.lineTo(q[0] + nx * w - Math.cos(a) * 6, q[1] + ny * w - Math.sin(a) * 6); ctx.lineTo(q[0] + nx * w * 0.2, q[1] + ny * w * 0.2); }
          for (let i = 8; i >= 1; i--) { const u = i / 8, w = Math.sin(u * Math.PI) * 22, q: P = [px + (tip[0] - px) * u + (mid[0] - (px + tip[0]) / 2) * Math.sin(u * Math.PI), py - 30 + (tip[1] - py + 30) * u + (mid[1] - (py - 30 + tip[1]) / 2) * Math.sin(u * Math.PI)]; ctx.lineTo(q[0] - nx * w * 0.2, q[1] - ny * w * 0.2); ctx.lineTo(q[0] - nx * w - Math.cos(a) * 6, q[1] - ny * w - Math.sin(a) * 6); }
          ctx.closePath(); ctx.fillStyle = ink(l.len > 150 ? GREEN_DARK : GREEN); ctx.fill(); });
        poly(ctx, [[px - 40, py - 34], [px + 40, py - 34], [px + 30, py + 40], [px - 30, py + 40]], PINK);
        ctx.fillStyle = ink(YELLOW); ctx.fillRect(px - 38, py - 22, 76, 6); }
    },
  };
}
