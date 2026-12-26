// cove: the cover shot. A limestone cove at golden hour built as a paper diorama: torn sky bands, a paper sun,
// hazy far islands, torn sea strips, two karst cliffs, a long-tail boat crossing, a woman in a coral sundress
// walking the waterline, palms framing the frame and blurred foreground leaves. Hook room: y 150–400.
// "$35 a night" paper tag drops in at ?tag= (2.0 s on the sample).
import { el, f, place } from '../../../lib/ink.ts';
import { seeded, spring, pendulum } from '../../../lib/motion.ts';
import { W, H, THEME, DUR, TAG_T, tone, darker, lighter, oval, smoothPath, stepT, breeze, smooth, type P } from '../common.ts';
import { rig, piece, paperTag, vignette } from '../_paper.ts';
import { strip, cloud, sun, karst, palm, bigLeaf, hibiscus, longtail } from '../_props.ts';
import { walker } from '../_figures.ts';
import type { Kit } from '../main.ts';

const HZ = 455;

export function build(svg: SVGSVGElement, { defs }: Kit) {
  const rnd = seeded(35);
  const R = rig(svg, defs, { from: [-8, 8, 1.0], to: [10, -8, 1.075], dur: DUR });

  // ---------------------------------------------------------------- sky: torn bands from apricot to butter (baked)
  const skyL = R.layer(0.02);
  const skyAll = R.group(skyL, 1.4); // base + bands + sun baked into one bitmap
  const sky = R.obj(skyAll, { lift: 0, rough: 0, rim: false, tex: true, seed: 9 });
  el('rect', { x: -120, y: -140, width: W + 240, height: HZ + 200, fill: THEME.skyTop }, sky);
  const bandY = [96, 170, 236, 296, 350, 404], bandAmp = [6, 8, 7, 6, 5, 4];
  bandY.forEach((y, i) => {
    const b = R.obj(skyAll, { lift: 1.3, rough: 3.4, torn: 1.0, shade: 0.24, seed: 10 + i });
    const yb = i < bandY.length - 1 ? bandY[i + 1] + 24 : HZ + 30; // only down to where the next band covers it
    el('path', { d: strip(y, yb, bandAmp[i], 240 + i * 50, i * 1.9, -110, W + 110), fill: tone(THEME.skyTop, THEME.skyLow, 0.14 + i * 0.17) }, b);
  });
  sun(R.obj(skyAll, { lift: 1.6, rough: 1.2, shade: 0.25, seed: 20 }), defs, 190, 436, 34, tone(THEME.skyTop, THEME.skyLow, 0.95));
  const clouds = [[420, 222, 128, 0.9], [96, 344, 96, 0.6], [300, 140, 74, 0.45]].map(([x, y, w, v], i) => {
    const g = R.sheet(skyL, { lift: 2.6, rough: 1.4, shade: 0.3, seed: 30 + i }, 2);
    cloud(g, defs, 0, 0, w, tone(THEME.skyTop, THEME.accent, 0.18));
    return { g, x, y, v };
  });
  // gulls: two cut-paper ticks gliding (live, tiny, no filter)
  const gullL = R.layer(0.1);
  const gulls = [[150, 252, 14, 0], [196, 270, 11, 1.4]].map(([x, y, v, ph]) => ({ p: piece(gullL, defs, THEME.ink, 0), x, y, v, ph }));

  // ---------------------------------------------------------------- far islands, two hazy rows (baked)
  const far1 = R.sheet(R.layer(0.1), { lift: 1.2, rough: 2.2, torn: 0.6, shade: 0.25, seed: 50 }, 1.6);
  el('path', { d: smoothPath([[214, HZ + 6], [238, 428], [262, 414], [290, 420], [318, 434], [338, HZ + 6]]), fill: tone(THEME.far, THEME.skyLow, 0.4) }, far1);
  el('path', { d: smoothPath([[350, HZ + 6], [372, 430], [400, 422], [430, 426], [470, 440], [494, HZ + 6]]), fill: tone(THEME.far, THEME.skyLow, 0.4) }, far1);
  const far2 = R.sheet(R.layer(0.14), { lift: 1.6, rough: 2.4, torn: 0.7, shade: 0.3, seed: 51 }, 1.8);
  el('path', { d: smoothPath([[250, HZ + 6], [258, 420], [268, 398], [282, 396], [292, 414], [300, HZ + 6]]), fill: THEME.far }, far2);
  el('path', { d: smoothPath([[410, HZ + 6], [418, 418], [430, 400], [446, 394], [460, 408], [470, 432], [482, HZ + 6]]), fill: THEME.far }, far2);
  el('path', { d: smoothPath([[132, HZ + 6], [140, 430], [152, 418], [166, 426], [172, HZ + 6]]), fill: THEME.far }, far2);

  // ---------------------------------------------------------------- sea: a deep base sheet, then live torn strips
  const sea0L = R.layer(0.18);
  const sea0 = R.sheet(sea0L, { lift: 0, rough: 0, rim: false, seed: 60 }, 1.2);
  el('rect', { x: -100, y: HZ, width: W + 200, height: 360, fill: darker(THEME.water, 0.12) }, sea0);
  const glintG = el('g', {}, sea0L);
  const glints = Array.from({ length: 14 }, () => el('path', { fill: THEME.sun, opacity: 0.85 }, glintG));
  // wave strips are baked once and slid sideways / bobbed on the step: rigid motion keeps them cheap
  const seaStrips = [
    { y: 492, c: THEME.water, p: 0.24, amp: 2.4, wl: 120, v: 5 },
    { y: 548, c: tone(THEME.water, THEME.shallow, 0.25), p: 0.34, amp: 3.2, wl: 150, v: -6 },
    { y: 606, c: tone(THEME.water, THEME.shallow, 0.5), p: 0.46, amp: 3.6, wl: 170, v: 7 },
  ].map((s, i) => {
    const g = R.sheet(R.layer(s.p), { lift: 1.8 + i * 0.5, rough: 2.6, torn: 1.3, shade: 0.32, seed: 61 + i }, 1.6);
    el('path', { d: strip(s.y, s.y + 76, s.amp, s.wl, i * 2.1, -140, W + 140), fill: s.c }, g);
    return { ...s, g, ph: i * 2.1 };
  });

  // ---------------------------------------------------------------- cliffs (baked)
  const leftS = R.sheet(R.layer(0.4), { lift: 3.2, rough: 2.2, torn: 0.9, shade: 0.38, seed: 70 }, 2.2);
  karst(leftS, defs, 'cv-k1', {
    rnd, lit: 'right',
    pts: [[-60, 590], [-60, 236], [-24, 208], [14, 192], [48, 196], [78, 214], [96, 242], [104, 274], [118, 304], [132, 348], [144, 394], [156, 444], [168, 494], [178, 540], [176, 582], [160, 594]],
    tops: [[-10, 210], [22, 196], [54, 200], [82, 222], [100, 258]],
    ledges: [[122, 330], [146, 420], [40, 400], [90, 470]],
  });
  const rightS = R.sheet(R.layer(0.5), { lift: 3.6, rough: 2.2, torn: 0.9, shade: 0.4, seed: 71 }, 2.2);
  karst(rightS, defs, 'cv-k2', {
    rnd, lit: 'left',
    pts: [[620, 640], [620, 74], [580, 58], [548, 62], [520, 80], [498, 106], [482, 140], [476, 182], [462, 220], [450, 262], [440, 306], [430, 352], [418, 398], [410, 446], [402, 496], [398, 548], [402, 600], [418, 636]],
    tops: [[516, 84], [548, 66], [584, 62], [498, 112], [480, 150]],
    ledges: [[452, 250], [430, 360], [520, 300], [560, 420], [418, 470]],
  });

  // ---------------------------------------------------------------- the long-tail boat crossing
  const boatL = R.layer(0.55);
  const wake = R.sheet(boatL, { lift: 0.8, rough: 2.2, torn: 1.2, shade: 0.2, seed: 80 }, 2);
  for (let i = 0; i < 3; i++) {
    const x0 = -80 - i * 46, len = 60 - i * 10, y = 3 + i * 3.4;
    el('path', { d: `M${f(x0 - len)} ${f(y + 2)} Q${f(x0 - len / 2)} ${f(y - 2.6)} ${f(x0 + 10)} ${f(y - 0.4)} Q${f(x0 - len / 2)} ${f(y + 2.4)} ${f(x0 - len)} ${f(y + 2)}Z`, fill: lighter(THEME.water, 0.4) }, wake);
  }
  const boatG = R.sheet(boatL, { lift: 2.4, rough: 0.9, shade: 0.42, seed: 81 }, 3);
  const ribbonG = el('g', {}, boatL);
  // everything below the waterline is hidden: the hull sits IN the water
  const clip = el('clipPath', { id: 'cv-wl' }, defs);
  el('rect', { x: -260, y: -200, width: 460, height: 201.5 }, clip);
  const hullG = el('g', { 'clip-path': 'url(#cv-wl)' }, boatG);
  const boat = longtail(hullG, ribbonG, defs);
  const foam = R.sheet(boatL, { lift: 0.8, rough: 2, torn: 1.1, shade: 0.2, seed: 83 }, 2);
  el('path', { d: 'M-76 2.5 Q0 -1.6 80 0 Q90 2 78 4 Q0 2.6 -76 4.6Z', fill: lighter(THEME.shallow, 0.55) }, foam);
  const heave = spring(16, 2.6), pitch = pendulum(9, 1.5);

  // ---------------------------------------------------------------- shallows and beach
  const shallowO = R.sheet(R.layer(0.62), { lift: 2.2, rough: 2.8, torn: 1.4, shade: 0.3, seed: 90 }, 1.6);
  el('path', { d: strip(662, 730, 3.4, 190, 1, -150, W + 150), fill: THEME.shallow }, shallowO);
  const beachL = R.layer(0.75);
  const beachAll = R.group(beachL, 1.6);
  const beach = R.obj(beachAll, { lift: 3, rough: 3, torn: 1.2, shade: 0.36, seed: 91 });
  const SHORE: P[] = [[-120, 712], [40, 704], [160, 712], [300, 706], [420, 696], [560, 690], [680, 696]];
  el('path', { d: smoothPath(SHORE, false) + ` L680 ${H + 100} L-120 ${H + 100}Z`, fill: THEME.sand }, beach);
  el('path', { d: smoothPath(SHORE, false) + ' L' + SHORE.slice().reverse().map(([x, y], i) => `${f(x)} ${f(y + 30 + Math.sin(i * 2.3) * 3)}`).join(' L') + 'Z', fill: darker(THEME.sand, 0.12) }, beach);
  // ripples drawn into the dry sand, a few shells and a starfish
  for (let i = 0; i < 9; i++) { const y = 770 + i * 22 + rnd(-4, 4), x = rnd(-40, 520); el('path', { d: `M${f(x)} ${f(y)} q40 -4 80 0 q-40 -1 -80 2Z`, fill: darker(THEME.sand, 0.08) }, beach); }
  [[120, 800, 4], [300, 850, 3], [214, 790, 3.4]].forEach(([x, y, r]) => piece(beach, defs, '#FBF1E4', 0.8, `M${f(x - r)} ${f(y)} Q${f(x)} ${f(y - r * 1.8)} ${f(x + r)} ${f(y)}Z`));
  { const sx = 360, sy = 812, star: P[] = []; for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 4 : 10; star.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.8]); }
    piece(beach, defs, THEME.accent, 1, smoothPath(star, true, 0.5)); }
  // soft frond shadows from the left palm falling across the sand
  { const sh = el('g', { opacity: 0.16 }, beach);
    for (let k = 0; k < 4; k++) el('path', { d: `M${f(-20 + k * 40)} ${f(760 + k * 6)} q60 -14 120 6 q-60 6 -120 -6Z`, fill: THEME.shadow }, sh); }
  // beach umbrella and towel, right
  const umb = R.obj(beachAll, { lift: 2.2, rough: 0.9, shade: 0.35, seed: 92 });
  piece(umb, defs, '#FBF5EA', 1, 'M372 786 L452 774 L470 806 L388 820Z');
  piece(umb, defs, THEME.accent, 0, 'M386 784 L398 782 L414 816 L402 818Z M410 780.6 L422 778.8 L438 812.6 L426 814.4Z M434 777 L446 775.2 L462 808 L450 810Z');
  piece(umb, defs, '#3FA7B5', 1.2, 'M430 792 Q440 786 446 794 Q440 800 430 792Z');
  piece(umb, defs, darker(THEME.wood, 0.3), 0.6, 'M478 668 L481 668 L486 790 L483 790Z');
  piece(umb, defs, THEME.accent, 1.6, 'M436 690 Q478 640 526 684 Q512 678 503 686 Q494 676 481 684 Q470 676 459 686 Q448 680 436 690Z');
  piece(umb, defs, '#FBF5EA', 0, 'M481 662 Q470 676 459 686 Q470 680 481 684Z M481 662 Q494 676 503 686 Q494 680 481 684Z');
  const printsG = el('g', {}, beachL);
  const prints = Array.from({ length: 12 }, () => el('path', { fill: darker(THEME.sand, 0.26), opacity: 0 }, printsG));
  const wash = R.sheet(beachL, { lift: 0.9, rough: 2.6, torn: 1.6, shade: 0.22, seed: 93 }, 1.6);
  el('path', { d: smoothPath(SHORE.map(([x, y]): P => [x, y - 6]), false) + ' L' + SHORE.slice().reverse().map(([x, y], i) => `${f(x)} ${f(y + 5 + Math.sin(i * 1.7) * 2)}`).join(' L') + 'Z', fill: lighter(THEME.shallow, 0.4) }, wash);
  const womanG = R.obj(beachL, { lift: 2.2, rough: 0.5, shade: 0.42, seed: 94, pad: 0.4, tex: false });
  const woman = walker(womanG, defs, {
    kind: 'dress', top: THEME.accent, hair: '#3A231B', longHair: true, hat: '#E8C47A', band: THEME.ink, bag: '#D7A35A', period: 1.15, stride: 22,
  });
  const WX0 = 96, WY = 742, WS = 1.5;

  // ---------------------------------------------------------------- palms (focus plane; trunk and each frond baked)
  const palmL = R.layer(1.0);
  const look = { lift: 4, rough: 1.2, shade: 0.42, seed: 100 };
  const palmA = palm(palmL, defs, { base: [-40, 1010], top: [72, 474], bend: -40, width: 22, len: 96, fronds: 9, seed: 1 }, look);
  const palmB = palm(palmL, defs, { base: [600, 1010], top: [500, 640], bend: 26, width: 18, len: 74, fronds: 8, seed: 2 }, { ...look, seed: 130 });

  // ---------------------------------------------------------------- foreground leaves, out of focus
  const fgL = R.layer(1.45);
  const fgLook = { lift: 5, rough: 1.4, shade: 0.45, blur: 1.3, seed: 160 };
  const leaves = ([
    [[-40, 990], -34, 250, darker(THEME.leaf, 0.32), true], [[-20, 1000], -60, 220, darker(THEME.leaf, 0.16), true], [[50, 1004], -88, 150, THEME.leaf, false],
    [[590, 990], -142, 250, darker(THEME.leaf, 0.26), true], [[570, 1004], -116, 200, darker(THEME.leaf, 0.08), true], [[490, 1008], -92, 140, lighter(THEME.leaf, 0.1), false],
  ] as [P, number, number, string, boolean][]).map(([at, ang, len, c, cuts], i) => bigLeaf(fgL, defs, { at, ang, len, c, cuts }, { ...fgLook, seed: 160 + i }));
  const flowers = R.sheet(fgL, { ...fgLook, seed: 170 }, 1.6);
  hibiscus(flowers, defs, 468, 896, 22, THEME.accent);
  hibiscus(flowers, defs, 500, 930, 16, lighter(THEME.accent, 0.2));
  hibiscus(flowers, defs, 84, 906, 17, THEME.accent2);

  // beach-grass tufts along the very bottom: fringes cut into strips of green paper
  const grass = R.sheet(fgL, { ...fgLook, blur: 1.6, seed: 175 }, 1.4);
  [[150, 972, 90], [250, 980, 70], [360, 974, 80]].forEach(([x, y, w], j) => {
    let d = `M${x - w / 2} ${y + 20}`;
    for (let k = 0; k <= 8; k++) { const bx = x - w / 2 + (w * k) / 8, h = 46 + Math.sin(k * 2.3 + j) * 16; d += ` L${f(bx - 2)} ${f(y)} L${f(bx + Math.sin(k + j) * 10)} ${f(y - h)} L${f(bx + 3)} ${f(y)}`; }
    piece(grass, defs, j % 2 ? darker(THEME.leaf, 0.2) : tone(THEME.leaf, THEME.accent2, 0.25), 1.4, d + ` L${x + w / 2} ${y + 20}Z`);
  });
  vignette(svg, defs, 0.3);

  const tag = paperTag(svg, defs, { text: '$35', sub: 'A NIGHT', x: 356, y: 520, t0: TAG_T, rot: -7, size: 62 });

  let lastK = -1;
  return {
    draw(t: number, dt: number) {
      R.draw(t);
      tag.draw(t, dt);
      const tq = stepT(t), k = Math.round(tq * 1000), show = k !== lastK; lastK = k;
      const wind = breeze(t);
      palmA(t, dt, wind, show); palmB(t, dt, wind, show);
      leaves.forEach((l) => l(t, dt, wind * 0.6, show));
      heave.step(Math.sin(t * 2.1) * 2.2 + Math.sin(t * 3.4 + 1) * 0.8, dt);
      pitch.step(Math.cos(t * 2.1) * 0.9, dt);
      boat.step(t, dt, 1, show);
      woman.step(tq, dt, show);
      if (!show) return;
      clouds.forEach((c) => c.g.setAttribute('transform', `translate(${f(c.x + c.v * tq * 3)} ${f(c.y)})`));
      gulls.forEach((b) => {
        const x = b.x + b.v * tq, y = b.y - tq * 2 + Math.sin(tq * 1.4 + b.ph) * 2, fl = Math.sin(tq * 5.5 + b.ph) * 4;
        b.p.d(`M${f(x - 9)} ${f(y + fl)} Q${f(x - 4)} ${f(y - 3)} ${f(x)} ${f(y + 1)} Q${f(x + 4)} ${f(y - 3)} ${f(x + 9)} ${f(y + fl)} Q${f(x + 4)} ${f(y - 1.2)} ${f(x)} ${f(y + 2.6)} Q${f(x - 4)} ${f(y - 1.2)} ${f(x - 9)} ${f(y + fl)}Z`);
      });
      glints.forEach((gl, i) => {
        const y = HZ + 6 + i * 4.2 + (i * i) * 0.25, w = 30 - i * 1.2 + ((Math.floor(tq * 6) + i) % 3) * 4, x = 190 + Math.sin(i * 2.7 + Math.floor(tq * 4)) * (6 + i);
        gl.setAttribute('d', `M${f(x - w / 2)} ${f(y)} L${f(x + w / 2)} ${f(y - 0.6)} L${f(x + w / 2 - 2)} ${f(y + 1.6)} L${f(x - w / 2 + 2)} ${f(y + 1.8)}Z`);
        gl.setAttribute('opacity', ((Math.floor(tq * 12) + i * 5) % 7) < 2 ? '0.35' : '0.9');
      });
      // wave strips slide and bob (baked, rigid)
      seaStrips.forEach((s) => s.g.setAttribute('transform', `translate(${f(s.v * tq)} ${f(Math.sin(tq * 1.3 + s.ph) * 1.6)})`));
      shallowO.setAttribute('transform', `translate(${f(-4 * tq)} ${f(Math.sin(tq * 1.1) * 1.4)})`);
      // boat and its wake
      const bx = 52 + 58 * tq, by = 618, pa = (pitch.a * 180) / Math.PI * 1.6 - 1.2;
      const bt = `translate(${f(bx)} ${f(by + heave.x)}) rotate(${f(pa)}) scale(0.82)`;
      boatG.setAttribute('transform', bt); ribbonG.setAttribute('transform', bt);
      foam.setAttribute('transform', `translate(${f(bx)} ${f(by + 1 + heave.x)})`);
      wake.setAttribute('transform', `translate(${f(bx)} ${f(by)}) scale(${f(1 + 0.05 * Math.sin(tq * 5))} 1)`);
      // shore wash slides up and back (eased in, slow drain)
      const u = ((tq + 0.6) / 3.2) % 1, reach = u < 0.4 ? smooth(0, 1, u / 0.4) : 1 - smooth(0, 1, (u - 0.4) / 0.6);
      wash.setAttribute('transform', `translate(0 ${f(8 - reach * 14)})`);
      // the walker and her footprints
      const wx = WX0 + woman.gait.speed * WS * tq;
      place(womanG, wx, WY, 1, WS);
      const step = woman.gait.stride * WS;
      prints.forEach((pr, i) => {
        const px = WX0 - 60 + i * (step / 2) + 10;
        pr.setAttribute('opacity', px < wx - 10 ? '0.55' : '0');
        pr.setAttribute('d', oval(px, WY - 1 + (i % 2 ? 2.4 : -0.6), 3.2, 1.2));
      });
    },
  };
}
