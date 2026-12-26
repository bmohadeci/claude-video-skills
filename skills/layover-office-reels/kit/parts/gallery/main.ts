// Parts gallery: every part in parts/ at 2× a typical reel scale (ppm 160, line 3 in a 540-wide viewBox),
// for review. Open /parts/gallery/index.html?debug (or capture it).
import { run } from '../../lib/ink.ts';
import { el, g, layers, OUT } from '../core.ts';
import { seatSide, seatRowFront, seatTop } from '../seat.ts';
import { seatedProfile, seatedFront, standingProfile, personTop, type Look } from '../people.ts';
import { hand, type HandPose } from '../hands.ts';
import { ctx } from '../core.ts';

const W = 540, H = 1640, PPM = 160, LINE = 3;
const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMin meet' });
document.body.appendChild(svg);
const defs = el('defs', {}, svg);
el('rect', { x: 0, y: 0, width: W, height: H, fill: '#F5EFE3' }, svg);

const cast: Record<string, Partial<Look>> = {
  you: { skin: '#D9A47C', hair: '#2E2420', style: 'bun', top: '#7E8BB3', bottom: '#4F5672', collar: 'crew' },
  woman: { skin: '#F1C9A5', hair: '#5A3A28', style: 'ponytail', top: '#E8E2D4', bottom: '#8C97B8', mouth: 'smile' },
  man: { skin: '#A86F4C', hair: '#2A2220', style: 'short', top: '#B9C2E2', bottom: '#5E6680', collar: 'shirt' },
  elder: { skin: '#E8B895', hair: '#B8B4AE', style: 'curly', top: '#9C8AA8', bottom: '#4F5672' },
  hijab: { skin: '#C48A62', hair: '#8C97B8', style: 'hijab', top: '#D9D3C4', bottom: '#6E7591' },
  sleeper: { skin: '#7A4B32', hair: '#1F1A18', style: 'buzz', top: '#D9D3C4', bottom: '#8C97B8', eyes: 'closed' },
  kid: { skin: '#E8B895', hair: '#6A4A30', style: 'short', top: '#FFE79A', bottom: '#8C97B8', kid: true, mouth: 'smile' },
  bob: { skin: '#F1C9A5', hair: '#8A5A3A', style: 'bob', top: '#C9B8A6', bottom: '#5E6680' },
};
const label = (x: number, y: number, t: string) => { const n = el('text', { x, y, 'font-family': 'Space Mono', 'font-size': 9, fill: OUT, opacity: 0.7 }, svg); n.textContent = t; };

// Row 1: side view seats, seated profile (lap / book / phone / armrest)
{
  const y = 300;
  const L = layers(svg, ['back', 'body', 'front', 'arms'] as const);
  seatSide(L.back, defs, { x: 50, y, ppm: PPM, line: LINE });
  label(10, y + 22, 'seatSide base');
  const s2 = { back: L.back, front: L.front };
  seatSide(s2, defs, { x: 215, y, ppm: PPM, kind: 'hero', line: LINE });
  seatedProfile({ body: L.body, arms: L.arms }, defs, { x: 215, y, ppm: PPM, look: cast.you, line: LINE });
  label(170, y + 22, 'hero + seatedProfile lap');
  seatSide(s2, defs, { x: 395, y, ppm: PPM, kind: 'warn', line: LINE });
  seatedProfile({ body: L.body, arms: L.arms }, defs, { x: 395, y, ppm: PPM, look: cast.woman, hands: 'book', prop: '#8C97B8', line: LINE });
  label(350, y + 22, 'warn + seatedProfile book');
}
// Row 2: standing profiles, seated with phone and on armrest
{
  const y = 640;
  standingProfile(svg, defs, { x: 50, y, ppm: PPM, look: cast.man, pose: 'clasp', line: LINE });
  label(15, y + 22, 'standing clasp');
  standingProfile(svg, defs, { x: 150, y, ppm: PPM, look: cast.hijab, pose: 'phone', line: LINE });
  label(120, y + 22, 'standing phone');
  const L = layers(svg, ['back', 'body', 'front', 'arms'] as const);
  seatSide({ back: L.back, front: L.front }, defs, { x: 285, y, ppm: PPM, line: LINE });
  seatedProfile({ body: L.body, arms: L.arms }, defs, { x: 285, y, ppm: PPM, look: cast.elder, hands: 'phone', line: LINE });
  label(245, y + 22, 'seated phone');
  standingProfile(svg, defs, { x: 470, y, ppm: PPM, look: cast.man, dir: -1, pose: 'offer', lean: 6, line: LINE });
  label(420, y + 22, 'standing offer');
}
// Row 3: front view block with seated fronts, single warn seat with a kid
{
  const y = 1000;
  const L = layers(svg, ['back', 'body', 'front', 'arms'] as const);
  const row = seatRowFront({ back: L.back, front: L.front }, defs, { x: 14, y, ppm: PPM, kinds: ['base', 'base', 'hero'], line: LINE });
  seatedFront({ body: L.body, arms: L.arms }, defs, { x: row.cx[0], y, ppm: PPM, look: cast.sleeper, tilt: -14, hands: 'fold', pillow: '#E4DCC8', line: LINE });
  seatedFront({ body: L.body, arms: L.arms }, defs, { x: row.cx[1], y, ppm: PPM, look: cast.woman, gaze: 0.8, tilt: 5, arms: { left: 'lap', right: 'armrest' }, line: LINE });
  seatedFront({ body: L.body, arms: L.arms }, defs, { x: row.cx[2], y, ppm: PPM, look: cast.you, gaze: 0.5, up: 1, hands: 'phone', line: LINE });
  label(14, y + 22, 'seatRowFront + seatedFront (fold+pillow, lap/armrest, phone)');
  const r2 = seatRowFront({ back: L.back, front: L.front }, defs, { x: 300, y, ppm: PPM, kinds: ['warn', 'base'], line: LINE });
  seatedFront({ body: L.body, arms: L.arms }, defs, { x: r2.cx[0], y, ppm: PPM, look: cast.kid, line: LINE });
  seatedFront({ body: L.body, arms: L.arms }, defs, { x: r2.cx[1], y, ppm: PPM, look: cast.bob, gaze: -0.6, arms: { left: 'armrest', right: 'lap' }, line: LINE });
  label(300, y + 40, 'warn + kid, bob');
}
// Row 4: top views
{
  const y = 1150;
  seatTop(svg, defs, { x: 60, y, ppm: PPM, line: LINE });
  seatTop(svg, defs, { x: 170, y, ppm: PPM, kind: 'hero', line: LINE });
  personTop(svg, defs, { x: 170, y, ppm: PPM, look: cast.you, line: LINE });
  seatTop(svg, defs, { x: 280, y, ppm: PPM, kind: 'warn', line: LINE });
  personTop(svg, defs, { x: 280, y, ppm: PPM, look: cast.kid, hands: 'plane', line: LINE });
  seatTop(svg, defs, { x: 390, y, ppm: PPM, line: LINE });
  personTop(svg, defs, { x: 390, y, ppm: PPM, look: cast.woman, hands: 'armrest', line: LINE });
  seatTop(svg, defs, { x: 490, y, ppm: PPM, line: LINE, rot: 25 });
  personTop(svg, defs, { x: 490, y, ppm: PPM, look: cast.man, hands: 'phone', line: LINE, rot: 25 });
  label(14, y + 80, 'seatTop base / hero+personTop / warn+kid plane / armrest / rotated+phone');
}
// Row 5: hands at 3× (ppm 480)
{
  const y = 1480, c = ctx(defs, 480, LINE);
  const poses: HandPose[] = ['rest', 'lap', 'clasp', 'phone', 'book', 'front', 'frontClasp', 'top'];
  poses.forEach((p, i) => {
    const G = g(svg, { transform: `translate(${20 + i * 65} ${y}) scale(480)` });
    hand(G, c, { pose: p, at: [0, 0], skin: ['#E8B895', '#A86F4C', '#D9A47C', '#7A4B32'][i % 4], prop: '#8C97B8' });
    label(18 + i * 65, y + 75, p);
  });
}
run(() => {});
