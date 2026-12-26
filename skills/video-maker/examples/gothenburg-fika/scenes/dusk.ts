// dusk: the same Haga street at blue hour, snow falling harder, every window warm, the street lamps glowing,
// two friends walking home arm in arm. Camera: slow pull back and up into the falling snow.
import { type Riso, ink, over, rgrad, ellipse } from '../_draw.ts';
import { camera, DUR, seeded } from '../common.ts';
import { PINK, YELLOW, NAVY, TEAL } from '../_kit.ts';
import { winterSky, house, lamp, cobbles, snow, walker, OCHRE, ROSE, SAGE, RUST, BUTTER, PAPER } from '../_haga.ts';

const STREET = 772, ST = 98;

export function build(r: Riso) {
  const { ctx } = r;
  const rnd = seeded(4101);
  const cam = camera(ctx, [30, 60, 470, 0], [-10, 20, 548, 0], DUR);
  const drawSky = winterSky(ctx, -60, 480, 1);
  const houses = [
    house(ctx, rnd, { x: -60, w: 140, street: STREET, storey: ST, body: ROSE, shop: 'door', chimney: 0.3 }),
    house(ctx, rnd, { x: 80, w: 160, street: STREET, storey: ST, body: OCHRE, shop: 'cafe', awning: PINK, chimney: 0.7 }),
    house(ctx, rnd, { x: 240, w: 140, street: STREET, storey: ST, body: SAGE, trim: PAPER, shop: 'shop' }),
    house(ctx, rnd, { x: 380, w: 150, street: STREET, storey: ST, body: RUST, shop: 'door', chimney: 0.25 }),
    house(ctx, rnd, { x: 530, w: 140, street: STREET, storey: ST, body: BUTTER, shop: 'cafe', awning: TEAL }),
  ];
  const street = cobbles(ctx, rnd, STREET, 1000, [0.1, 0, 0.3]);
  const posts = [lamp(ctx, 66, STREET + 16, 226), lamp(ctx, 396, STREET + 16, 226)];
  const fall = snow(ctx, rnd, [-60, -40, 680, 1060], 260, 1.1);
  const a = walker(ctx, { x: 214, y: STREET + 40, s: 1.7, dir: 1, phase: 0.1, period: 1.35, look: { coat: [0, 0.95, 0], hat: PINK, scarf: YELLOW, mitten: PINK, hairStyle: 'long' } });
  const b = walker(ctx, { x: 236, y: STREET + 44, s: 1.72, dir: 1, phase: 0.6, period: 1.35, look: { coat: [0.95, 0, 0.1], hat: YELLOW, pom: [0, 1, 0], scarf: [0, 1, 0], mitten: NAVY } });
  const stars = Array.from({ length: 22 }, () => [rnd(-40, 580), rnd(-40, 260), rnd(0.8, 1.8)]);

  return {
    draw(t: number, dt: number) {
      cam(t);
      drawSky();
      ctx.fillStyle = ink(PAPER); stars.forEach(([x, y, s]) => { ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); });
      houses.forEach((h) => h.draw(t, 1, 0.6));
      // a blue-hour wash over the facades so the lit windows glow against them
      street(1);
      posts.forEach((p) => p(t, dt, 1));
      // warm spill from the café windows onto the snow
      over(ctx, () => [[150, 0.5], [610, 0.5]].forEach(([x]) => { ctx.fillStyle = rgrad(ctx, x, STREET + 30, 4, 140, [[0, [0.2, 0, 0.55]], [1, [0, 0, 0]]]); ctx.beginPath(); ctx.ellipse(x, STREET + 30, 160, 50, 0, 0, Math.PI * 2); ctx.fill(); }));
      a.draw(t, dt); b.draw(t, dt);
      ctx.fillStyle = ink(PAPER);
      ctx.beginPath(); ctx.moveTo(-80, 1000); ctx.lineTo(-80, 930); ctx.bezierCurveTo(60, 900, 140, 925, 220, 935); ctx.bezierCurveTo(330, 948, 420, 915, 640, 930); ctx.lineTo(640, 1000); ctx.closePath(); ctx.fill();
      fall(t, 10);
    },
  };
}
