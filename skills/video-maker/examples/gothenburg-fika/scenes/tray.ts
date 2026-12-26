// tray: a home kitchen on Cinnamon Bun Day. A tray of fresh kanelbullar steams on the counter while a hand
// sprinkles pearl sugar over them; a striped tea towel, a rolling pin, a pot of herbs. The "4 OCTOBER" ticket pops
// on the date. Camera: slow push down onto the tray.
import { type Riso, type P, ellipse, line, over, vgrad, rgrad, poly, ink, limb } from '../_draw.ts';
import { camera, DUR, seeded, priceTag, spring, lerp } from '../common.ts';
import { NAVY, PINK, YELLOW, TEAL, GREEN, GREEN_DARK } from '../_kit.ts';
import { cinnamonBun, steam, PAPER } from '../_haga.ts';

const COUNTER = 330;

export function build(r: Riso) {
  const { ctx } = r;
  const rnd = seeded(8123);
  const cam = camera(ctx, [-10, 0, 560, 0], [36, 70, 468, 0], DUR);
  const buns = Array.from({ length: 6 }, (_, i) => ({ draw: cinnamonBun(ctx, seeded(900 + i), 62, 0.5, 2.7 + (i % 3) * 0.2), x: 128 + (i % 3) * 142 + (i > 2 ? -10 : 10), y: i < 3 ? 452 : 572 }));
  const steams = buns.slice(0, 3).map((b) => steam(ctx, b.x + 4, b.y - 26, 100, 1.5, 2));
  const tag = priceTag(ctx, { text: '4 OCTOBER', sub: 'KANELBULLENS DAG', x: 270, y: 300, size: 58, rot: -4 });
  const sugar = Array.from({ length: 70 }, () => ({ ph: rnd(0, 1), dx: rnd(-14, 14), r: rnd(1.6, 3) }));
  const mugSteam = steam(ctx, 420, 740, 120, 1.6, 2);
  const leaves = Array.from({ length: 9 }, (_, i) => ({ a: -Math.PI / 2 + (i - 4) * 0.28 + rnd(-0.1, 0.1), l: rnd(26, 44), s: spring(16, 3) }));

  return {
    draw(t: number, dt: number) {
      cam(t);
      // tiled wall: teal glazed tiles with paper grout, window light across them
      ctx.fillStyle = ink([0, 0.55, 0.08]); ctx.fillRect(-80, -80, 700, COUNTER + 80);
      ctx.fillStyle = ink(PAPER); for (let y = -80; y < COUNTER; y += 34) ctx.fillRect(-80, y, 700, 3); for (let x = -80; x < 620; x += 34) ctx.fillRect(x, -80, 3, COUNTER + 80);
      over(ctx, () => poly(ctx, [[60, -80], [260, -80], [420, COUNTER], [180, COUNTER]], [0.12, 0, 0.3]));
      // counter: warm birch with a front edge
      ctx.fillStyle = vgrad(ctx, COUNTER, 1000, [[0, [0.2, 0.04, 0.55]], [1, [0.38, 0.12, 0.72]]]); ctx.fillRect(-80, COUNTER, 700, 700);
      ctx.fillStyle = ink([0.5, 0.3, 0.5]); ctx.fillRect(-80, COUNTER, 700, 6);
      over(ctx, () => { for (let k = 0; k < 14; k++) line(ctx, [[-80, COUNTER + 30 + k * 48], [640, COUNTER + 20 + k * 50]], 1.2, [0.12, 0.08, 0]); });
      // herbs in a pot, back left
      { const px = 40, py = 350;
        leaves.forEach((l) => { const a = l.a + l.s.step(Math.sin(t * 1.1 + l.a * 4) * 0.06, dt); const tip: P = [px + Math.cos(a) * l.l, py - 34 + Math.sin(a) * l.l];
          line(ctx, [[px, py - 30], tip], 1.6, GREEN_DARK); ellipse(ctx, tip[0], tip[1], 9, 5, GREEN, a); });
        poly(ctx, [[px - 24, py - 34], [px + 24, py - 34], [px + 18, py + 10], [px - 18, py + 10]], [0.85, 0.1, 0.5]); }
      // rolling pin and a tea towel
      { ctx.save(); ctx.translate(478, 372); ctx.rotate(-0.25); ctx.fillStyle = ink([0.1, 0, 0.5]); ctx.beginPath(); ctx.roundRect(-70, -10, 140, 20, 10); ctx.fill();
        ctx.fillStyle = ink([0.35, 0.15, 0.6]); ctx.fillRect(-92, -4, 24, 8); ctx.fillRect(68, -4, 24, 8); ctx.restore(); }
      poly(ctx, [[40, 700], [250, 690], [270, 880], [30, 900]], PAPER);
      over(ctx, () => { [0.14, 0.22, 0.78, 0.86].forEach((u) => line(ctx, [[lerp(40, 30, u), lerp(700, 900, u)], [lerp(250, 270, u), lerp(690, 880, u)]], 6, [0.9, 0, 0])); });
      // the tray: dark enamel with a rim, baking paper on it
      ctx.fillStyle = ink([0.3, 0.4, 0.05]); ctx.beginPath(); ctx.moveTo(30, 384); ctx.lineTo(510, 384); ctx.lineTo(560, 664); ctx.lineTo(-20, 664); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ink([0.85, 0.95, 0.1]); ctx.beginPath(); ctx.moveTo(38, 376); ctx.lineTo(502, 376); ctx.lineTo(548, 652); ctx.lineTo(-8, 652); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ink([0.04, 0.04, 0.1]); ctx.beginPath(); ctx.moveTo(54, 388); ctx.lineTo(486, 388); ctx.lineTo(528, 638); ctx.lineTo(12, 638); ctx.closePath(); ctx.fill();
      over(ctx, () => { for (let k = 0; k < 6; k++) line(ctx, [[64 + k * 80, 390], [24 + k * 94, 636]], 1, [0.08, 0.08, 0.02]); });
      buns.forEach((b) => b.draw(b.x, b.y, 1));
      steams.forEach((s) => s(t));
      // pearl sugar falling from above, sprinkled over the back row
      sugar.forEach((g, i) => { const a = (g.ph + t * 0.9) % 1, bx = 128 + (i % 3) * 142 + 10, y = -40 + a * 500, x = bx + g.dx * 2.4 + Math.sin(a * 7 + g.dx) * 2;
        if (y < 440) { ellipse(ctx, x + 0.8, y + 0.8, g.r * 1.3, g.r, [0.3, 0.3, 0.05]); ellipse(ctx, x, y, g.r * 1.3, g.r, PAPER); } });
      // a mug of coffee waiting on the counter, front right
      { const mx = 420, my = 760; ellipse(ctx, mx + 6, my + 70, 56, 14, [0.3, 0.35, 0.05]);
        ctx.fillStyle = ink([0, 0.8, 0.12]); ctx.beginPath(); ctx.moveTo(mx - 48, my); ctx.lineTo(mx - 44, my + 66); ctx.quadraticCurveTo(mx, my + 82, mx + 44, my + 66); ctx.lineTo(mx + 48, my); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 10; ctx.strokeStyle = ink([0, 0.8, 0.12]); ctx.beginPath(); ctx.ellipse(mx + 52, my + 30, 16, 20, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        ellipse(ctx, mx, my, 48, 13, PAPER); ellipse(ctx, mx, my + 2, 42, 10, [0.85, 0.82, 0.45]); ellipse(ctx, mx - 6, my + 1, 22, 5, [0.45, 0.25, 0.8]);
        ctx.fillStyle = ink(PAPER); for (let k = 0; k < 5; k++) ctx.beginPath(), ctx.ellipse(mx - 30 + k * 15, my + 38, 4, 4, 0, 0, Math.PI * 2), ctx.fill(); }
      mugSteam(t);
      tag.draw(t);
    },
  };
}
