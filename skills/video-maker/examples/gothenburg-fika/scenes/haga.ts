// haga (hook, cover): a row of Haga's wooden landshövdingehus in low winter sun, snow on the roofs and sills,
// chimney smoke, a café window glowing, two people walking the cobbles while snow drifts down. Open sky up top
// for the hook words. Camera: slow drift right and in.
import { type Riso } from '../_draw.ts';
import { camera, DUR, seeded } from '../common.ts';
import { sun, streaks, birds } from '../_kit.ts';
import { winterSky, house, lamp, cobbles, snow, walker, OCHRE, ROSE, SAGE, RUST, BUTTER, SEA, PAPER } from '../_haga.ts';
import { PINK, TEAL, YELLOW, NAVY } from '../_kit.ts';

const STREET = 772, ST = 98;

export function build(r: Riso) {
  const { ctx } = r;
  const rnd = seeded(4101);
  const cam = camera(ctx, [-14, 20, 528, 0], [12, 34, 488, 0], DUR);
  const drawSky = winterSky(ctx, -60, 480, 0);
  const drawSun = sun(ctx, 452, 420, 28);
  const clouds = streaks(ctx, rnd, [[-60, 150, 220, 6], [260, 240, 240, 7], [40, 350, 180, 5]]);
  const flock = birds(ctx, [[120, 300, 8, 0], [146, 312, 8, 0.5]]);
  const houses = [
    house(ctx, rnd, { x: -60, w: 140, street: STREET, storey: ST, body: ROSE, shop: 'door', chimney: 0.3 }),
    house(ctx, rnd, { x: 80, w: 160, street: STREET, storey: ST, body: OCHRE, shop: 'cafe', awning: PINK, chimney: 0.7 }),
    house(ctx, rnd, { x: 240, w: 140, street: STREET, storey: ST, body: SAGE, trim: PAPER, shop: 'shop' }),
    house(ctx, rnd, { x: 380, w: 150, street: STREET, storey: ST, body: RUST, shop: 'door', chimney: 0.25 }),
    house(ctx, rnd, { x: 530, w: 140, street: STREET, storey: ST, body: BUTTER, shop: 'cafe', awning: TEAL }),
  ];
  const street = cobbles(ctx, rnd, STREET, 1000);
  const post = lamp(ctx, 236, STREET + 16, 226);
  const fall = snow(ctx, rnd, [-60, -40, 680, 1060], 150);
  const a = walker(ctx, { x: 40, y: STREET + 22, s: 1.55, dir: 1, phase: 0.1, period: 1.25, look: { coat: [0, 0.95, 0], hat: PINK, scarf: YELLOW, mitten: PINK, hairStyle: 'long' } });
  const b = walker(ctx, { x: 528, y: STREET + 30, s: 1.6, dir: -1, phase: 0.55, period: 1.3, look: { coat: [0.95, 0, 0.1], hat: YELLOW, pom: [0, 1, 0], scarf: [0, 1, 0], mitten: NAVY, trousers: NAVY }, carry: 'bag' });

  return {
    draw(t: number, dt: number) {
      cam(t);
      const wind = 0.8 + 0.2 * Math.sin(t * 0.7);
      drawSky(); clouds(t); drawSun(); flock(t);
      houses.forEach((h) => h.draw(t, 0, wind));
      street();
      // long winter shadows across the street from the low sun (to the left)
      post(t, dt, 0);
      a.draw(t, dt); b.draw(t, dt);
      // a snowbank along the kerb in the foreground
      ctx.fillStyle = 'rgb(0,0,0)';
      ctx.beginPath(); ctx.moveTo(-80, 1000); ctx.lineTo(-80, 930); ctx.bezierCurveTo(60, 900, 140, 925, 220, 935); ctx.bezierCurveTo(330, 948, 420, 915, 640, 930); ctx.lineTo(640, 1000); ctx.closePath(); ctx.fill();
      fall(t, 8 * wind);
    },
  };
}
