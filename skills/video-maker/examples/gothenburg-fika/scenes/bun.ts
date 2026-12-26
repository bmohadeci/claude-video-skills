// bun: fika close-up at a café window table. A giant cinnamon bun with pearl sugar on a plate, a cup of coffee
// steaming beside it, a candle flickering, snow falling on the Haga street outside, someone passing by.
// The FIKA tag pops on the word. Camera: slow push in on the bun.
import { type Riso, ellipse, line, over, vgrad, rgrad, poly, ink } from '../_draw.ts';
import { camera, DUR, seeded, priceTag, pendulum, minJerk, clamp, lerp } from '../common.ts';
import { NAVY, PINK, YELLOW, TEAL } from '../_kit.ts';
import { cinnamonBun, coffeeCup, steam, snow, walker, OCHRE, RUST, SAGE, ROSE, PAPER } from '../_haga.ts';

const SILL = 300;

export function build(r: Riso) {
  const { ctx } = r;
  const rnd = seeded(5207);
  const cam = camera(ctx, [-10, 10, 560, 0], [46, 84, 440, 0], DUR);
  const bun = cinnamonBun(ctx, rnd, 150, 0.44, 3.3);
  const plume = steam(ctx, 462, 380, 250, 1.4, 3);
  const fall = snow(ctx, rnd, [-40, -40, 620, SILL + 40], 90, 1.2);
  const passer = walker(ctx, { x: 520, y: SILL - 6, s: 1.9, dir: -1, phase: 0.3, period: 1.3, look: { coat: [0.6, 0.8, 0], hat: [0, 0, 1], scarf: PINK, mitten: PINK } });
  const flame = pendulum(30, 2.2);
  const tag = priceTag(ctx, { text: 'FIKA', x: 170, y: 262, size: 80, rot: -6 });
  // knit placemat stripes, wood grain
  const grain = Array.from({ length: 22 }, () => ({ y: rnd(SILL + 30, 1000), x: rnd(-60, 560), w: rnd(80, 260), d: rnd(0.12, 0.3) }));

  return {
    draw(t: number, dt: number) {
      cam(t);
      // outside: a soft, faded Haga street in winter light (far = light tints only)
      ctx.fillStyle = vgrad(ctx, -60, SILL, [[0, [0.02, 0.04, 0.12]], [1, [0.2, 0, 0.32]]]); ctx.fillRect(-80, -80, 700, SILL + 90);
      const fac: [number, number, [number, number, number]][] = [[-60, 150, [0.7, 0.05, 0.2]], [90, 170, [0.1, 0, 0.85]], [260, 150, [0, 0.6, 0.45]], [410, 180, [0.75, 0.15, 0.45]]];
      fac.forEach(([x, w, m]) => { ctx.fillStyle = ink(m); ctx.fillRect(x, 60, w, SILL); ctx.fillStyle = ink(PAPER); ctx.fillRect(x - 4, 50, w + 8, 14);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = ink([0.3, 0.6, 0]); ctx.fillRect(x + 20 + i * (w - 40) / 2.6, 90 + j * 80, 22, 40); } });
      ctx.fillStyle = ink([0, 0.06, 0.02]); ctx.fillRect(-80, SILL - 22, 700, 30);
      passer.draw(t, dt);
      fall(t, 10);
      // window frame: thick paper mullions and a deep sill
      ctx.fillStyle = ink(PAPER); ctx.fillRect(-80, -80, 700, 26); ctx.fillRect(244, -80, 18, SILL + 80);
      ctx.fillStyle = ink([0.04, 0.12, 0.02]); ctx.fillRect(-80, SILL - 6, 700, 6);
      // glass sheen
      ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = ink(PAPER); poly(ctx, [[20, -60], [90, -60], [-40, 330], [-110, 330]], PAPER); poly(ctx, [[330, -60], [370, -60], [250, 260], [210, 260]], PAPER); ctx.restore();
      // the table: pale marble with teal veins, cool window light
      ctx.fillStyle = vgrad(ctx, SILL, 1000, [[0, [0.02, 0.06, 0.03]], [1, [0.1, 0.2, 0.06]]]); ctx.fillRect(-80, SILL, 700, 700);
      over(ctx, () => grain.forEach((g) => line(ctx, [[g.x, g.y], [g.x + g.w * 0.4, g.y + 14], [g.x + g.w * 0.7, g.y + 4], [g.x + g.w, g.y + 22]], 1.6, [0, g.d * 1.6, 0.02], true)));
      ctx.fillStyle = ink([0.6, 0.7, 0.1]); ctx.fillRect(-80, SILL, 700, 8);
      // candle in a glass, flickering
      ctx.save(); ctx.translate(58, 410); ctx.scale(1.5, 1.5); ctx.translate(-58, -410);
      { const cx = 58, cy = 410, f = flame.step(Math.sin(t * 7.3) * 4 + Math.sin(t * 11.1) * 3, dt);
        over(ctx, () => ellipse(ctx, cx, cy - 46, 46, 46, rgrad(ctx, cx, cy - 46, 2, 46, [[0, [0.3, 0, 0.6]], [1, [0, 0, 0]]])));
        ellipse(ctx, cx, cy + 6, 26, 8, [0.12, 0.16, 0.04]);
        poly(ctx, [[cx - 22, cy + 4], [cx + 22, cy + 4], [cx + 24, cy - 40], [cx - 24, cy - 40]], [0.15, 0.08, 0.2]);
        poly(ctx, [[cx - 14, cy - 4], [cx + 14, cy - 4], [cx + 14, cy - 30], [cx - 14, cy - 30]], PAPER);
        line(ctx, [[cx, cy - 30], [cx, cy - 36]], 1.4, NAVY);
        ctx.save(); ctx.translate(cx, cy - 36); ctx.rotate(f * 0.05); ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-5, -10, 0, -20 - Math.abs(f) * 0.4); ctx.quadraticCurveTo(5, -10, 5, 0); ctx.closePath(); ctx.fillStyle = ink([0.6, 0, 1]); ctx.fill();
        ellipse(ctx, 0, -5, 2.4, 4, YELLOW); ctx.restore();
        ellipse(ctx, cx, cy - 40, 24, 5, [0.06, 0.1, 0.02]); }
      ctx.restore();
      // linen napkin with pink stripes, coffee cup on its saucer (right, behind the plate)
      poly(ctx, [[392, 392], [560, 372], [600, 480], [420, 506]], [0, 0, 0.06]);
      over(ctx, () => { for (let k = 0; k < 6; k++) line(ctx, [[398 + k * 28, 390 - k * 3.4], [428 + k * 28, 504 - k * 3.4]], 2.4, [0.6, 0, 0]); });
      coffeeCup(ctx, 462, 380, 48, [0, 0.8, 0.12], PAPER);
      plume(t);
      // a deep teal plate and the giant bun on it
      ellipse(ctx, 276, 552, 232, 88, [0.2, 0.35, 0.02]);
      ellipse(ctx, 268, 540, 228, 86, [0, 0.82, 0.14]);
      ctx.lineWidth = 4; ctx.strokeStyle = ink(PAPER); ctx.beginPath(); ctx.ellipse(268, 540, 210, 78, 0, 0, Math.PI * 2); ctx.stroke();
      ellipse(ctx, 268, 546, 172, 62, [0.25, 1, 0.2]);
      bun(266, 448, 1);
      // a fork resting on the plate rim
      line(ctx, [[90, 610], [190, 590]], 5, [0.35, 0.45, 0.15]); for (let k = 0; k < 4; k++) line(ctx, [[188, 588 + k * 1.6], [214, 582 + k * 2.6]], 1.4, [0.35, 0.45, 0.15]);
      // crumbs and loose pearl sugar on the marble
      [[120, 680, 3], [150, 700, 2], [360, 668, 2.6], [420, 706, 2], [300, 720, 3.4]].forEach(([x, y, r2]) => ellipse(ctx, x, y, r2, r2 * 0.8, x > 280 ? [0, 0.04, 0] : [0.42, 0.1, 0.92]));
      // a friend's hands round a second cup in the foreground (pink knit sleeves), lifting it a little
      { const lift = minJerk(clamp((t - 1.2) / 1.1, 0, 1)) * 16, cx = 262, cy = 752 - lift;
        coffeeCup(ctx, cx, cy, 52, [0, 0, 0.95], [1, 0, 0]);
        const arm = (x0: number, hx: number, hy: number, dir: number) => {
          ctx.lineCap = 'round'; ctx.strokeStyle = ink([1, 0, 0.12]); ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(x0, 1060); ctx.quadraticCurveTo(x0 + dir * 6, hy + 110, hx - dir * 26, hy + 22); ctx.stroke();
          over(ctx, () => { for (let k = 0; k < 5; k++) { ctx.strokeStyle = ink([0, 0.2, 0]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx - dir * 40 - k * dir * 4, hy + 34 + k * 12); ctx.lineTo(hx - dir * 14 - k * dir * 4, hy + 24 + k * 12); ctx.stroke(); } });
          ctx.fillStyle = ink([1, 0, 0.12]); ctx.beginPath(); ctx.ellipse(hx - dir * 22, hy + 20, 20, 14, dir * 0.5, 0, Math.PI * 2); ctx.fill();
          ellipse(ctx, hx, hy + 10, 20, 15, YELLOW, dir * 0.3);
          for (let k = 0; k < 3; k++) ellipse(ctx, hx + dir * 14, hy - 2 + k * 9, 8, 4.2, YELLOW, dir * 0.15);
          ellipse(ctx, hx + dir * 4, hy - 6, 9, 4.6, YELLOW, -dir * 0.6);
        };
        arm(150, cx - 58, cy + 18, 1); arm(380, cx + 58, cy + 18, -1); }
      tag.draw(t);
    },
  };
}
