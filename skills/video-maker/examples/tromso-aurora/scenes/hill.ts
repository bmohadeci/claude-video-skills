// b2 — "350 km north of the Arctic Circle": a person in a red parka on a snowy crest above the fjord, footprints behind,
// lifting an arm toward the aurora rippling overhead; breath puffs, scarf in the wind, snow glinting. Tag: 350 KM NORTH.
import { el, f, limb, solid, shape, shoe, blot, place, type Vec } from '../../../lib/ink.ts';
import { seeded, spring, pendulum, minJerk } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, smoothPath, priceTag, TAG_T, THEME, clamp, oval } from '../common.ts';
import { g, sky, stars, aurora, peaks, spruce, NINK, DEEP, NAVY, DUSK, SNOW, SNOW_SH, ROCK, type P } from './_arctic.ts';

const CREST: P = [404, 594];

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(3202), defs = ink.defs;
  sky(svg, defs, 'hl-sky', [[0, DEEP], [0.4, NAVY], [0.7, DUSK], [0.75, '#2d4470']], -80, 1040);
  const twinkle = stars(svg, rnd, 160, -70, 600);
  const back = aurora(svg, defs, 'hl-a2', rnd, { x0: -80, x1: 620, base: 300, slope: -0.08, h: 170, amp: 14, fold: 12, speed: 0.9, rays: 80, seed: 5, width: 1.2 });
  back.g.setAttribute('opacity', '0.6');
  const main = aurora(svg, defs, 'hl-a1', rnd, { x0: -80, x1: 620, base: 480, slope: -0.14, h: 270, amp: 22, fold: 18, speed: 1.2, rays: 140, seed: 2 });

  const gl = el('radialGradient', { id: 'hl-gl' }, defs);
  el('stop', { offset: 0, 'stop-color': '#59f0a6', 'stop-opacity': 0.5 }, gl); el('stop', { offset: 1, 'stop-color': '#59f0a6', 'stop-opacity': 0 }, gl);
  const scene = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  // far fjord and peaks seen past the crest on the left
  peaks(scene, rnd, [[-80, 640], [-30, 612], [30, 590], [80, 618], [140, 586], [200, 622], [250, 640]], 652, { fill: ROCK, cap: 0.4, pen: SP * 0.8 });
  el('path', { d: `M-80 652 L300 652 L300 720 L-80 720Z`, fill: '#1c2c58' }, scene);
  el('path', { d: 'M-80 652 L300 652', stroke: NINK, 'stroke-width': SP * 0.6, opacity: 0.7, fill: 'none' }, scene);
  const shoreLights: string[] = []; for (let i = 0; i < 16; i++) shoreLights.push(`M${f(rnd(-70, 240))} ${f(650 - rnd(0, 4))} l0.01 0`);
  el('path', { d: shoreLights.join(' '), stroke: '#FFC56B', 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' }, scene);

  // the hill: a snowy slope rising from bottom-left to the crest, falling away to the right
  const hill: P[] = [[-80, 706], [60, 694], [180, 662], [300, 618], [CREST[0], CREST[1]], [480, 600], [540, 616], [620, 636]];
  el('path', { d: smoothPath(hill, false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW_SH, stroke: NINK, 'stroke-width': SP * 1.0 }, scene);
  // lit snow face and drift lines
  el('path', { d: smoothPath([[-80, 770], [120, 730], [300, 652], [CREST[0] - 6, CREST[1] + 8], [480, 616], [620, 660]], false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW, opacity: 0.55 }, scene);
  const drifts: string[] = []; for (let i = 0; i < 18; i++) { const x = rnd(-40, 560), y = rnd(700, 940), l = rnd(20, 60); drifts.push(`M${f(x)} ${f(y)} q${f(l / 2)} ${f(-rnd(2, 5))} ${f(l)} 0`); }
  el('path', { d: drifts.join(' '), fill: 'none', stroke: NINK, 'stroke-width': SP * 0.45, opacity: 0.5, 'stroke-linecap': 'round' }, scene);
  // two spruces on the right flank
  spruce(scene, rnd, 512, 622, 64); spruce(scene, rnd, 548, 640, 48);
  el('ellipse', { cx: 300, cy: 700, rx: 360, ry: 120, fill: 'url(#hl-gl)', opacity: 0.5 }, scene);
  // footprints climbing from the bottom-left to the crest
  const trail: P[] = [[250, 990], [270, 880], [300, 780], [340, 690], [372, 630], [CREST[0] - 20, CREST[1] + 4]];
  const prints: string[] = [];
  for (let k = 0; k < 26; k++) {
    const u = k / 25, i = Math.min(trail.length - 2, Math.floor(u * (trail.length - 1))), v = u * (trail.length - 1) - i;
    const a = trail[i], b = trail[i + 1], x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v, s = 1.5 - u * 0.8;
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny), side = k % 2 ? 1 : -1;
    prints.push(oval(x + (nx / nl) * 5 * s * side, y + (ny / nl) * 5 * s * side, 4.2 * s, 2 * s));
  }
  el('path', { d: prints.join(' '), fill: '#6f7ea6', opacity: 0.85 }, scene);
  const glints = Array.from({ length: 50 }, () => ({ x: rnd(-40, 580), y: rnd(660, 950), ph: rnd(0, 6.28), sp: rnd(1.5, 3.5), n: el('path', { fill: '#ffffff' }, scene) }));

  spruce(scene, rnd, 18, 1010, 250); spruce(scene, rnd, 104, 1000, 170); spruce(scene, rnd, 520, 1010, 200);

  // ---- the person (figure space: feet y = 120, x = 40, facing +x; placed mirrored so they face the aurora on the left)
  const fig = g(scene);
  const TROUSERS = '#252b47', PARKA = THEME.accent, HAT = '#FFC93C';
  const legB = solid(limb(fig, 7.2, 1.1), TROUSERS), legF = solid(limb(fig, 7.6, 1.1), TROUSERS);
  const bootB = blot(fig), bootF = blot(fig);
  const armB = solid(limb(fig, 7, 1.1), PARKA);
  const mittenB = el('path', { fill: '#2b3463', stroke: NINK, 'stroke-width': 0.8 }, fig);
  const coat = shape(fig, 1.2); coat.setAttribute('fill', PARKA); coat.classList.remove('pp');
  const scarf = el('path', { fill: '#e9e2cf', stroke: NINK, 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, fig);
  const headG = g(fig);
  const head = shape(headG, 1.1); head.setAttribute('fill', '#e8c4a8'); head.classList.remove('pp');
  const hair = blot(headG); hair.setAttribute('fill', '#3a2a24');
  const hat = el('path', { fill: HAT, stroke: NINK, 'stroke-width': 1.0, 'stroke-linejoin': 'round' }, headG);
  const pom = el('path', { fill: '#f6f1e7', stroke: NINK, 'stroke-width': 0.8 }, headG);
  const nose = el('path', { fill: 'none', stroke: NINK, 'stroke-width': 0.9, 'stroke-linecap': 'round' }, headG);
  const armF = solid(limb(fig, 7.4, 1.1), PARKA);
  const mitten = el('path', { fill: '#2b3463', stroke: NINK, 'stroke-width': 0.8 }, fig);
  const puffs = [0, 1, 2].map(() => el('path', { fill: 'none', stroke: '#dfe6f5', 'stroke-width': 0.9, 'stroke-linecap': 'round' }, fig));
  const scarfP = pendulum(9, 1.4, 0.2), sway = spring(6, 3), look = spring(7, 3.4, -10);
  place(fig as unknown as SVGGElement, CREST[0] - 2, CREST[1] + 3, -1, 1.9);

  const tag = priceTag(svg, { text: '350 KM NORTH', sub: 'OF THE ARCTIC CIRCLE', x: 230, y: 312, t0: TAG_T, size: 40, rot: -3 });
  const cam = camera(svg, [12, 34, W - 24, H - 43], [0, -4, W, H], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      twinkle(t, 0.8);
      back.draw(t * 0.8 + 7); main.draw(t);
      glints.forEach((s) => { const k = Math.max(0, Math.sin(t * s.sp + s.ph)); s.n.setAttribute('d', k > 0.6 ? oval(s.x, s.y, 0.9 * k, 0.9 * k) : ''); s.n.setAttribute('opacity', f(k)); });

      // pose: weight shifts slightly; the front arm rises from the side to point at the sky between 0.3 s and 1.5 s
      const lift = minJerk(clamp((t - 0.3) / 1.2, 0, 1)), sw = sway.step(Math.sin(t * 0.9) * 0.8, dt);
      const hip: Vec = [40 + sw * 0.4, 76], neck: Vec = [41 + sw * 0.7, 44];
      const ankB: Vec = [33, 117], ankF: Vec = [48, 118];
      const kneeOf = (a: Vec, h: Vec): Vec => [(a[0] + h[0]) / 2 + 2.5, (a[1] + h[1]) / 2];
      legB.draw([[hip[0] - 3, hip[1]], kneeOf(ankB, [hip[0] - 3, hip[1]]), ankB]); legF.draw([[hip[0] + 3, hip[1]], kneeOf(ankF, [hip[0] + 3, hip[1]]), ankF]);
      shoe(bootB, ankB, 0); shoe(bootF, ankF, 0);
      coat.setAttribute('d', `M${f(neck[0] - 9)} ${f(neck[1] + 2)} Q${f(neck[0] - 12)} ${f(neck[1] + 22)} ${f(hip[0] - 12)} ${f(hip[1] + 12)} Q${f(hip[0])} ${f(hip[1] + 15)} ${f(hip[0] + 12)} ${f(hip[1] + 12)} Q${f(neck[0] + 12)} ${f(neck[1] + 22)} ${f(neck[0] + 9)} ${f(neck[1] + 2)} Q${f(neck[0])} ${f(neck[1] - 3)} ${f(neck[0] - 9)} ${f(neck[1] + 2)}Z`);
      // back arm hangs, front arm reaches up toward the aurora
      const shB: Vec = [neck[0] - 5, neck[1] + 5], shF: Vec = [neck[0] + 4, neck[1] + 5];
      const handB: Vec = [shB[0] - 3, shB[1] + 31];
      armB.draw([shB, [shB[0] - 4, shB[1] + 16], handB]);
      const down: Vec = [shF[0] + 4, shF[1] + 31], up: Vec = [shF[0] + 27, shF[1] - 20];
      const handF: Vec = [down[0] + (up[0] - down[0]) * lift, down[1] + (up[1] - down[1]) * lift];
      const elbow: Vec = [shF[0] + 6 + 8 * lift, shF[1] + 16 - 24 * lift];
      armF.draw([shF, elbow, handF]);
      mitten.setAttribute('d', oval(handF[0] + 1, handF[1] - lift * 2 + (1 - lift) * 2, 3.4, 3.8));
      mittenB.setAttribute('d', oval(handB[0], handB[1] + 2, 3.2, 3.6));
      // head tilts back to look up; scarf tail blows behind
      const tilt = look.step(-24 - 6 * lift, dt), hx = neck[0] + 1, hy = neck[1] - 9;
      headG.setAttribute('transform', `rotate(${f(tilt)} ${f(neck[0])} ${f(neck[1])})`);
      head.setAttribute('d', oval(hx, hy, 7.6, 8.4));
      hair.setAttribute('d', `M${f(hx - 8)} ${f(hy - 1)} Q${f(hx - 8.6)} ${f(hy + 4)} ${f(hx - 6)} ${f(hy + 6)} L${f(hx - 4.6)} ${f(hy)}Z ${oval(hx + 3.6, hy - 0.6, 0.95, 1.1)}`);
      hat.setAttribute('d', `M${f(hx - 8.4)} ${f(hy - 1)} Q${f(hx - 8)} ${f(hy - 11)} ${f(hx)} ${f(hy - 11.5)} Q${f(hx + 8)} ${f(hy - 11)} ${f(hx + 8.4)} ${f(hy - 1)} Q${f(hx)} ${f(hy - 3)} ${f(hx - 8.4)} ${f(hy - 1)}Z`);
      pom.setAttribute('d', oval(hx - 1, hy - 13.5, 3.2, 3));
      nose.setAttribute('d', `M${f(hx + 7.4)} ${f(hy)} q2 1.6 0 2.8 M${f(hx + 2)} ${f(hy + 4.6)} q1.6 0.8 3 0`);
      const sa = scarfP.step(0.5 + 0.4 * Math.sin(t * 1.7), dt);
      const sx = neck[0] - 5, sy = neck[1] + 2, ex = sx - 3 - 7 * Math.sin(sa), ey = sy + 17;
      scarf.setAttribute('d', `M${f(neck[0] - 8)} ${f(neck[1] - 1)} Q${f(neck[0])} ${f(neck[1] + 3)} ${f(neck[0] + 8)} ${f(neck[1] - 1)} L${f(neck[0] + 7)} ${f(neck[1] + 3)} Q${f(neck[0])} ${f(neck[1] + 7)} ${f(sx + 3)} ${f(sy + 2)} Q${f(sx + 1 - 2 * Math.sin(sa))} ${f(sy + 9)} ${f(ex + 4)} ${f(ey)} L${f(ex)} ${f(ey - 1)} Q${f(sx - 3 - 2 * Math.sin(sa))} ${f(sy + 8)} ${f(neck[0] - 8)} ${f(neck[1] - 1)}Z`);
      // breath: a small cloud every 1.4 s drifting up from the mouth
      puffs.forEach((p, i) => {
        const age = ((t + i * 1.4 / 3 * 3 - 0.2) % 1.4) / 1.4, on = t > 0.2 + i * 0.47;
        const r = (tilt * Math.PI) / 180, mx = neck[0] + (hx + 8 - neck[0]) * Math.cos(r) - (hy + 3 - neck[1]) * Math.sin(r), my = neck[1] + (hx + 8 - neck[0]) * Math.sin(r) + (hy + 3 - neck[1]) * Math.cos(r);
        const px = mx + 4 + age * 10, py = my - 4 - age * 12, rr = 1.5 + age * 4;
        p.setAttribute('d', on ? `M${f(px - rr)} ${f(py)} a${f(rr)} ${f(rr * 0.8)} 0 1 1 ${f(rr * 1.6)} ${f(-rr * 0.4)} a${f(rr * 0.8)} ${f(rr * 0.7)} 0 1 1 ${f(rr * 0.4)} ${f(rr * 1.1)}` : '');
        p.setAttribute('opacity', f(on ? (1 - age) * 0.8 : 0));
      });
      tag.draw(t);
    },
  };
}
void W; void H;
