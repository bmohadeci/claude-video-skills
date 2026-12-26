// s08 — inside a lovely hotel room near Krabi's beaches: crisp bed, breakfast tray, open balcony doors,
// sheer curtains billowing, a guest on the balcony with a coffee, the karst bay beyond, a ceiling fan turning.
import { el, pen, shape, blot, paint, limb, joint, curve, place, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { spring, seeded } from '../../../../lib/motion.ts';
import { W, H, SP, TURQ, TURQ_FAR, TURQ_DEEP, TANG, PAPER_HEX, smoothPath, camera, DUR, priceTag, TAG_T, lerp } from '../common.ts';
import { g, clump, karst, oval, cloud, ripples, type P } from './_c-kit.ts';

const OX0 = 118, OX1 = 422, OY0 = 168, OY1 = 612;   // the balcony opening
const HORIZON = 426, RAIL = 528, BFLOOR = 604;
const WALL = '#EFE4D1', WOOD = '#C99E6E', GLASS = '#cfe6e2';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(808), defs = ink.defs;
  const sky = el('linearGradient', { id: 'rm-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#F8F4EA' }, sky);
  el('stop', { offset: 1, 'stop-color': '#F4E4C9' }, sky);
  const sun = el('linearGradient', { id: 'rm-sun', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#FFF1CF', 'stop-opacity': 0.75 }, sun);
  el('stop', { offset: 1, 'stop-color': '#FFF1CF', 'stop-opacity': 0 }, sun);
  const cpWin = el('clipPath', { id: 'rm-win' }, defs); el('rect', { x: OX0, y: OY0, width: OX1 - OX0, height: OY1 - OY0 }, cpWin);

  // ---- the view outside (clipped to the opening)
  const view = g(svg, { 'clip-path': 'url(#rm-win)' });
  el('rect', { x: OX0, y: OY0, width: OX1 - OX0, height: HORIZON - OY0 + 2, fill: 'url(#rm-sky)' }, view);
  const out = g(view, { filter: ink.filter });
  const cloudL = g(out), seaL = g(out), rockL = g(out), boatL = g(out), balcL = g(out), womanL = g(out), railL = g(out);
  const clouds = [[180, 214, 0.8], [360, 250, 0.7], [270, 190, 0.55]].map(([x, y, s]) => ({ n: cloud(cloudL, rnd, s), x, y, v: 2 + rnd(0, 1) }));
  el('path', { d: `M${OX0} ${HORIZON} L${OX1} ${HORIZON} L${OX1} ${BFLOOR} L${OX0} ${BFLOOR}Z`, fill: TURQ }, seaL);
  el('path', { d: `M${OX0} ${HORIZON} L${OX1} ${HORIZON} L${OX1} ${HORIZON + 30} L${OX0} ${HORIZON + 30}Z`, fill: TURQ_FAR }, seaL);
  pen(seaL, SP * 0.8).setAttribute('d', `M${OX0} ${HORIZON} L${OX1} ${HORIZON}`);
  const seaRip = ripples(seaL, rnd, 40, OX0, OX1, HORIZON + 4, BFLOOR, { v: 0.7 });
  karst(rockL, defs, 'rm-k0', rnd, [[300, 436], [306, 400], [314, 360], [326, 322], [342, 296], [362, 284], [382, 290], [398, 312], [408, 344], [416, 384], [426, 414], [436, 436]], 436, { shade: 'right', crown: 22, detail: 0.7 });
  karst(rockL, defs, 'rm-k1', rnd, [[120, 432], [126, 404], [136, 376], [150, 356], [166, 350], [180, 360], [188, 384], [194, 410], [200, 432]], 432, { shade: 'left', crown: 14, detail: 0.5 });
  const far = g(rockL, { opacity: 0.5 });
  shape(far, SP * 0.7).setAttribute('d', smoothPath([[226, HORIZON], [232, 414], [244, 406], [256, 412], [262, HORIZON]], false) + 'Z');
  // a tiny longtail crossing the bay
  const boat = pen(boatL, SP * 0.8), wake = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.8, 'stroke-linecap': 'round' }, boatL);
  // balcony floor tiles
  el('path', { d: `M${OX0} ${BFLOOR - 2} L${OX1} ${BFLOOR - 2} L${OX1} ${OY1} L${OX0} ${OY1}Z`, fill: '#E9DCC6', stroke: 'currentColor', 'stroke-width': SP * 0.8 }, balcL);

  // the guest, leaning on the rail with a coffee (figure space, feet on y 120, facing +x)
  const FS = 1.32, FP = SP * 1.1 / FS * 1.35;
  const wm = g(womanL);
  const wLegs = [limb(wm, 5, FP), limb(wm, 5, FP)];
  const farArm = limb(wm, 3.8, FP);
  const hairBack = blot(wm);
  const dress = paint(wm, TANG, FP), dressFold = pen(wm, FP * 0.5);
  const wHead = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, wm);
  const hairFront = blot(wm);
  const nearArm = limb(wm, 3.8, FP);
  const cup = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP * 0.9 }, wm), steam = pen(wm, FP * 0.5);
  place(wm, 286, BFLOOR - 2, 1, FS);
  const sip = curve([[0, 0], [1.3, 0], [2.0, 1], [3.1, 1], [3.8, 0], [5, 0]], 5);
  const hairS = spring(16, 2.6), lean = spring(20, 4);

  // railing in front of her
  pen(railL, SP * 1.3).setAttribute('d', `M${OX0} ${RAIL} L${OX1} ${RAIL} M${OX0} ${RAIL + 5} L${OX1} ${RAIL + 5}`);
  const bal: string[] = []; for (let x = OX0 + 8; x < OX1; x += 13) bal.push(`M${x} ${RAIL + 5} L${x} ${BFLOOR - 2}`);
  pen(railL, SP * 0.9).setAttribute('d', bal.join(' '));
  pen(railL, SP * 0.9).setAttribute('d', `M${OX0} ${BFLOOR - 6} L${OX1} ${BFLOOR - 6}`);

  // ---- the room
  const room = g(svg, { filter: ink.filter });
  const wallL = g(room), doorL = g(room), curtL = g(room), bedL = g(room), plantL = g(room), fanL = g(room);
  const hole = `M${OX0} ${OY0} L${OX0} ${OY1} L${OX1} ${OY1} L${OX1} ${OY0}Z`;
  el('path', { d: `M-60 -60 L${W + 60} -60 L${W + 60} ${H + 60} L-60 ${H + 60}Z ${hole}`, fill: WALL, 'fill-rule': 'evenodd' }, wallL);
  // ceiling band and cornice
  el('path', { d: `M-60 -60 L${W + 60} -60 L${W + 60} 96 L-60 96Z`, fill: '#F4ECDD' }, wallL);
  pen(wallL, SP * 0.9).setAttribute('d', 'M-60 96 L600 96 M-60 102 L600 102');
  // limewash texture on the wall
  const wash: string[] = []; for (let i = 0; i < 90; i++) { const x = rnd(-40, W + 40), y = rnd(110, 820); if (x > OX0 - 60 && x < OX1 + 60 && y < OY1 + 10) continue; wash.push(`M${f(x)} ${f(y)} q${f(rnd(3, 6))} ${f(rnd(-1, 1))} ${f(rnd(8, 14))} ${f(rnd(-0.5, 0.5))}`); }
  el('path', { d: wash.join(' '), fill: 'none', stroke: 'currentColor', 'stroke-width': SP * 0.35, opacity: 0.35 }, wallL);
  // the frame of the opening
  el('path', { d: `M${OX0 - 8} ${OY0 - 8} L${OX1 + 8} ${OY0 - 8} L${OX1 + 8} ${OY1 + 6} L${OX0 - 8} ${OY1 + 6}Z ${hole}`, fill: WOOD, 'fill-rule': 'evenodd', stroke: 'currentColor', 'stroke-width': SP * 0.9 }, wallL);
  // french doors swung open into the room
  const door = (x0: number, x1: number, side: number) => {
    const y0 = OY0 + (side < 0 ? 2 : 2), sk = 16;
    const d = side < 0 ? `M${x0} ${y0 - sk} L${x1} ${y0} L${x1} ${OY1} L${x0} ${OY1 + sk}Z` : `M${x0} ${y0} L${x1} ${y0 - sk} L${x1} ${OY1 + sk} L${x0} ${OY1}Z`;
    el('path', { d, fill: WOOD, stroke: 'currentColor', 'stroke-width': SP * 0.9 }, doorL);
    const ix0 = x0 + 6, ix1 = x1 - 6, panes: string[] = [];
    const yAt = (x: number, top: boolean) => { const u = (x - x0) / (x1 - x0); return top ? (side < 0 ? lerp(y0 - sk, y0, u) : lerp(y0, y0 - sk, u)) + 8 : (side < 0 ? lerp(OY1 + sk, OY1, u) : lerp(OY1, OY1 + sk, u)) - 8; };
    el('path', { d: `M${ix0} ${yAt(ix0, true)} L${ix1} ${yAt(ix1, true)} L${ix1} ${yAt(ix1, false)} L${ix0} ${yAt(ix0, false)}Z`, fill: GLASS, stroke: 'currentColor', 'stroke-width': SP * 0.7 }, doorL);
    for (let k = 1; k < 5; k++) { const u = k / 5; panes.push(`M${ix0} ${f(lerp(yAt(ix0, true), yAt(ix0, false), u))} L${ix1} ${f(lerp(yAt(ix1, true), yAt(ix1, false), u))}`); }
    panes.push(`M${f((ix0 + ix1) / 2)} ${f(yAt((ix0 + ix1) / 2, true))} L${f((ix0 + ix1) / 2)} ${f(yAt((ix0 + ix1) / 2, false))}`);
    pen(doorL, SP * 0.6).setAttribute('d', panes.join(' '));
    // glints on the glass
    el('path', { d: `M${ix0 + 4} ${f(yAt(ix0, true) + 30)} l${f((ix1 - ix0) * 0.6)} -14 M${ix0 + 4} ${f(yAt(ix0, true) + 40)} l${f((ix1 - ix0) * 0.4)} -9`, fill: 'none', stroke: '#ffffff', 'stroke-width': SP * 1.1, opacity: 0.8 }, doorL);
  };
  door(64, OX0 - 8, -1); door(OX1 + 8, 476, 1);
  // curtain rod
  pen(curtL, SP * 1.2).setAttribute('d', `M36 ${OY0 - 22} L504 ${OY0 - 22}`);
  el('path', { d: [oval(34, OY0 - 22, 3.5, 3.5), oval(506, OY0 - 22, 3.5, 3.5)].join(' '), fill: 'currentColor' }, curtL);
  // sheer curtains on springs, billowing in from the balcony
  const curtains = [-1, 1].map((side) => ({ side, n: el('path', { fill: '#FFFDF8', 'fill-opacity': 0.72, stroke: 'currentColor', 'stroke-width': SP * 0.6, 'stroke-linejoin': 'round' }, curtL), folds: el('path', { fill: 'none', stroke: 'currentColor', 'stroke-width': SP * 0.38, opacity: 0.8 }, curtL), s: spring(7, 1.6), s2: spring(11, 2) }));
  const rings: string[] = []; for (let x = 40; x < 500; x += 12) if (x < 132 || x > 408) rings.push(oval(x, OY0 - 22, 2.2, 3));
  el('path', { d: rings.join(' '), fill: 'none', stroke: 'currentColor', 'stroke-width': SP * 0.5 }, curtL);

  // sunlight falling across the floor and bed
  el('path', { d: `M${OX0} ${OY1} L${OX1} ${OY1} L${OX1 + 80} 900 L${OX0 - 60} 900Z`, fill: 'url(#rm-sun)' }, bedL);
  // floor
  el('path', { d: `M-60 812 L${W + 60} 812 L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: '#D9B98F' }, bedL);
  const fl: string[] = []; for (let y = 826; y < H + 40; y += 18) { fl.push(`M-60 ${y} L${W + 60} ${y}`); for (let x = -40 + ((y / 18) % 2) * 50; x < W + 40; x += 110) fl.push(`M${x} ${y} l0 18`); }
  pen(bedL, SP * 0.45).setAttribute('d', fl.join(' '));
  pen(bedL, SP * 0.9).setAttribute('d', `M-60 812 L${W + 60} 812`);
  // the bed: headboard, base, crisp sheets, pillows, a turquoise throw, breakfast tray
  el('path', { d: 'M-40 560 Q-40 548 -28 548 L54 548 Q66 548 66 560 L66 790 L-40 790Z', fill: WOOD, stroke: 'currentColor', 'stroke-width': SP * 1 }, bedL);
  pen(bedL, SP * 0.45).setAttribute('d', Array.from({ length: 9 }, (_, i) => `M${-30 + i * 10} 558 l0 225`).join(' '));
  el('path', { d: 'M40 760 L462 760 L462 800 L40 800Z', fill: WOOD, stroke: 'currentColor', 'stroke-width': SP * 1 }, bedL);
  pen(bedL, SP * 1).setAttribute('d', 'M54 800 l0 22 M450 800 l0 22');
  shape(bedL, SP * 1).setAttribute('d', 'M40 688 Q40 676 54 676 L448 676 Q466 676 466 692 L466 762 L40 762Z');
  // duvet folded back, its folds
  shape(bedL, SP * 0.9).setAttribute('d', 'M150 680 Q250 668 452 678 Q470 690 466 730 L466 764 L140 764 Q128 720 150 680Z');
  pen(bedL, SP * 0.45).setAttribute('d', 'M170 694 Q240 690 300 700 M188 716 Q260 712 340 722 M320 690 Q380 686 440 694 M150 740 Q260 736 466 744');
  // turquoise throw across the foot
  paint(bedL, TURQ_DEEP, SP * 0.8).setAttribute('d', 'M360 674 L430 676 Q446 700 438 768 L368 768 Q376 720 360 674Z');
  pen(bedL, SP * 0.4).setAttribute('d', 'M372 682 l10 80 M386 680 l10 84 M400 678 l10 88 M414 678 l10 88');
  const fringe: string[] = []; for (let x = 368; x < 438; x += 3) fringe.push(`M${x} 768 l0.4 6`);
  pen(bedL, SP * 0.4).setAttribute('d', fringe.join(' '));
  // pillows
  shape(bedL, SP * 0.9).setAttribute('d', 'M56 642 Q54 626 74 624 Q120 618 140 628 Q150 650 140 676 L60 678 Q50 662 56 642Z');
  shape(bedL, SP * 0.9).setAttribute('d', 'M78 652 Q78 638 96 636 Q140 632 158 644 Q166 662 156 682 L84 684 Q74 670 78 652Z');
  pen(bedL, SP * 0.4).setAttribute('d', 'M88 646 q30 -4 60 2 M70 634 q30 -4 56 0');
  // breakfast tray: coffee, croissant, a slice of mango
  shape(bedL, SP * 0.9).setAttribute('d', 'M206 662 L300 660 L306 676 L200 678Z');
  pen(bedL, SP * 0.8).setAttribute('d', 'M210 676 l0 8 M296 674 l0 8');
  shape(bedL, SP * 0.8).setAttribute('d', 'M220 646 L238 646 L236 662 L222 662Z');
  pen(bedL, SP * 0.6).setAttribute('d', 'M238 650 q6 0 5 5 q-1 4 -6 3');
  const trayStm = pen(bedL, SP * 0.45);
  shape(bedL, SP * 0.8).setAttribute('d', 'M252 660 Q256 646 270 646 Q284 646 288 660 Q270 664 252 660Z');
  pen(bedL, SP * 0.4).setAttribute('d', 'M260 650 l2 10 M270 647 l0 13 M280 650 l-2 10');
  paint(bedL, '#FFC24A', SP * 0.6).setAttribute('d', 'M289 660 Q294 650 302 656 Q298 662 289 660Z');

  // a monstera in a woven pot on the right
  const leaves: Array<[number, number, number, number]> = [[512, 700, -0.9, 34], [534, 668, -0.4, 30], [486, 662, -1.6, 32], [520, 626, -1.1, 36], [500, 740, -2.4, 28], [540, 728, 0.1, 28], [470, 712, -2.0, 26], [548, 640, -0.2, 26]];
  const stems: string[] = [];
  leaves.forEach(([x, y]) => stems.push(`M505 812 Q${f((505 + x) / 2 + 4)} ${f((812 + y) / 2 + 20)} ${x} ${y}`));
  pen(plantL, SP * 0.8).setAttribute('d', stems.join(' '));
  leaves.forEach(([x, y, a, r]) => {
    const ca = Math.cos(a), sa = Math.sin(a), P2 = (u: number, v: number): string => `${f(x + ca * u - sa * v)} ${f(y + sa * u + ca * v)}`;
    el('path', { d: `M${P2(0, 0)} Q${P2(r * 0.3, -r * 0.55)} ${P2(r, -r * 0.08)} Q${P2(r * 0.4, r * 0.5)} ${P2(0, 0)}Z`, fill: '#7FAF8E', stroke: 'currentColor', 'stroke-width': SP * 0.8, 'stroke-linejoin': 'round' }, plantL);
    const cuts: string[] = [`M${P2(0, 0)} Q${P2(r * 0.5, -r * 0.12)} ${P2(r * 0.95, -r * 0.08)}`];
    for (let k = 1; k < 4; k++) { const u = r * (0.2 + k * 0.2); cuts.push(`M${P2(u, -r * 0.1)} L${P2(u + r * 0.12, -r * 0.42)} M${P2(u, -r * 0.04)} L${P2(u + r * 0.1, r * 0.34)}`); }
    pen(plantL, SP * 0.45).setAttribute('d', cuts.join(' '));
  });
  paint(plantL, '#D9C6A5', SP * 0.9).setAttribute('d', 'M482 806 L530 806 L524 868 L488 868Z');
  pen(plantL, SP * 0.4).setAttribute('d', Array.from({ length: 6 }, (_, i) => `M${484 + i * 8} 808 l${-1 + i * 0.4} 58`).join(' ') + ' M484 822 L528 822 M486 840 L526 840');

  // ceiling fan
  pen(fanL, SP * 1.0).setAttribute('d', 'M270 0 L270 48');
  shape(fanL, SP * 0.9).setAttribute('d', 'M258 48 Q258 42 270 42 Q282 42 282 48 L280 60 Q270 64 260 60Z');
  const blades = [0, 1, 2, 3].map(() => el('path', { fill: WOOD, stroke: 'currentColor', 'stroke-width': SP * 0.8, 'stroke-linejoin': 'round' }, fanL));
  const hub = shape(fanL, SP * 0.8); hub.setAttribute('d', oval(270, 62, 9, 4));

  const tag = priceTag(svg, { text: '$270', sub: 'A NIGHT', x: 270, y: 296, t0: TAG_T });
  const cam = camera(svg, [0, 0, W, H], [24, 20, W - 48, H - 85], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      const breeze = 0.5 + 0.35 * Math.sin(t * 0.9) + 0.15 * Math.sin(t * 2.3 + 1);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      seaRip(t);
      { const x = 150 + t * 9, y = 470;
        boat.setAttribute('d', `M${f(x)} ${y} L${f(x + 24)} ${y} Q${f(x + 30)} ${y - 1} ${f(x + 33)} ${y - 7} M${f(x + 4)} ${y} l-1 -5 l3 0 M${f(x + 12)} ${y - 1} l0 -4`);
        wake.setAttribute('d', `M${f(x - 2)} ${y + 1} q-10 1 -26 4 M${f(x)} ${y + 2} q-8 3 -18 6`); }

      // the guest: leans on the rail, lifts her coffee now and then; hair lifts in the breeze
      { const s = sip(t + 0.6), ln = lean.step(-0.12 - s * 0.05, dt);
        const hip: Vec = [42, 70];
        wLegs[0].draw([hip, joint(hip, [36, 118.5], 25, 25, 1), [36, 118.5]], [0.2, 0.5]);
        wLegs[1].draw([hip, joint(hip, [50, 118.5], 25, 25, 1), [50, 118.5]], [0.2, 0.5]);
        const sh: Vec = [hip[0] + Math.sin(ln) * 28 + 2, hip[1] - Math.cos(ln) * 28];
        dress.setAttribute('d', `M${f(sh[0] - 5)} ${f(sh[1] + 1)} Q${f(sh[0])} ${f(sh[1] - 2)} ${f(sh[0] + 5.5)} ${f(sh[1] + 1)} L${f(hip[0] + 7)} ${f(hip[1] - 2)} Q${f(hip[0] + 14)} ${f(hip[1] + 16)} ${f(hip[0] + 16)} ${f(hip[1] + 26)} Q${f(hip[0])} ${f(hip[1] + 30)} ${f(hip[0] - 14)} ${f(hip[1] + 26)} Q${f(hip[0] - 10)} ${f(hip[1] + 12)} ${f(hip[0] - 6)} ${f(hip[1] - 2)}Z`);
        dressFold.setAttribute('d', `M${f(hip[0] + 2)} ${f(hip[1] + 4)} Q${f(hip[0] + 4)} ${f(hip[1] + 16)} ${f(hip[0] + 3)} ${f(hip[1] + 27)} M${f(hip[0] - 6)} ${f(hip[1] + 6)} Q${f(hip[0] - 7)} ${f(hip[1] + 16)} ${f(hip[0] - 9)} ${f(hip[1] + 26)}`);
        const hc: Vec = [sh[0] + 2.5, sh[1] - 9.5], hw = hairS.step(breeze * 5, dt);
        wHead.setAttribute('d', oval(hc[0], hc[1], 4.4, 5.3));
        hairBack.setAttribute('d', `M${f(hc[0] + 1)} ${f(hc[1] - 5.6)} Q${f(hc[0] - 6)} ${f(hc[1] - 6)} ${f(hc[0] - 6)} ${f(hc[1])} Q${f(hc[0] - 8 - hw * 0.5)} ${f(hc[1] + 10)} ${f(hc[0] - 9 - hw)} ${f(hc[1] + 20)} Q${f(hc[0] - 4 - hw * 0.6)} ${f(hc[1] + 17)} ${f(hc[0] - 1)} ${f(hc[1] + 12)} Q${f(hc[0] - 2)} ${f(hc[1] + 2)} ${f(hc[0] + 1)} ${f(hc[1] - 5.6)}Z`);
        hairFront.setAttribute('d', `M${f(hc[0] - 4.4)} ${f(hc[1] - 1)} Q${f(hc[0] - 3)} ${f(hc[1] - 6.4)} ${f(hc[0] + 2)} ${f(hc[1] - 5.8)} Q${f(hc[0] + 5)} ${f(hc[1] - 5)} ${f(hc[0] + 4.4)} ${f(hc[1] - 2)} Q${f(hc[0])} ${f(hc[1] - 3.6)} ${f(hc[0] - 4.4)} ${f(hc[1] - 1)}Z`);
        // forearms rest on the rail (rail top at figure y = 120 - (BFLOOR - 2 - RAIL) / FS)
        const ry = 120 - (BFLOOR - 2 - RAIL) / FS;
        const sF: Vec = [sh[0] - 1.5, sh[1] + 3], hF: Vec = [sh[0] + 14, ry - 1];
        farArm.draw([sF, joint(sF, hF, 13, 13, -1), hF], [0.2, 0.4]);
        const sN: Vec = [sh[0] + 1.5, sh[1] + 3.5], hN: Vec = [lerp(sh[0] + 15, sh[0] + 10, s), lerp(ry - 2, sh[1] - 4, s)];
        nearArm.draw([sN, joint(sN, hN, 12.5, 13, -1), hN], [0.2, 0.4]);
        cup.setAttribute('d', `M${f(hN[0] - 1)} ${f(hN[1] - 6)} L${f(hN[0] + 5)} ${f(hN[1] - 6)} L${f(hN[0] + 4.4)} ${f(hN[1] + 1)} L${f(hN[0] - 0.4)} ${f(hN[1] + 1)}Z`);
        steam.setAttribute('d', `M${f(hN[0] + 1.5)} ${f(hN[1] - 8)} q${f(-1.5 + Math.sin(t * 2) * 0.6)} -3 0 -6 q1.5 -3 0 -6 M${f(hN[0] + 3.5)} ${f(hN[1] - 9)} q${f(1.2 + Math.sin(t * 2.4) * 0.6)} -3 0 -5`);
        steam.setAttribute('opacity', f(0.6)); }

      // curtains: each billows on a spring pushed by the breeze; the hem lags
      curtains.forEach((c) => {
        const b = c.s.step(breeze * 46, dt), b2 = c.s2.step(breeze * 30, dt), sd = c.side;
        const xr0 = sd < 0 ? 40 : 500, xr1 = sd < 0 ? 132 : 408, top = OY0 - 22;
        const inX = sd < 0 ? xr1 + b * 0.35 : xr1 - b * 0.35, hemIn = sd < 0 ? xr1 - 6 + b : xr1 + 6 - b, hemOut = sd < 0 ? xr0 + b2 * 0.5 : xr0 - b2 * 0.5;
        const hemY = 790 - b * 0.9, hemY2 = 806 - b2 * 0.3;
        c.n.setAttribute('d', `M${xr0} ${top} L${xr1} ${top} Q${f(inX + sd * 14)} ${f(top + 260)} ${f(hemIn)} ${f(hemY)} Q${f((hemIn + hemOut) / 2)} ${f(hemY + 18)} ${f(hemOut)} ${f(hemY2)} Q${f(xr0 + sd * -4)} ${f(top + 300)} ${xr0} ${top}Z`);
        const fd: string[] = [];
        for (let k = 1; k < 6; k++) { const u = k / 6, x0 = lerp(xr0, xr1, u), x1 = lerp(hemOut, hemIn, u); fd.push(`M${f(x0)} ${top + 2} Q${f(lerp(x0, x1, 0.4) + sd * Math.sin(t * 1.3 + k) * 3)} ${f(top + 300)} ${f(x1)} ${f(lerp(hemY2, hemY, u) + 8)}`); }
        c.folds.setAttribute('d', fd.join(' '));
      });

      // fan: four blades on a gentle spin, seen slightly from below
      { const a0 = t * 2.1;
        blades.forEach((b, i) => {
          const a = a0 + (i * Math.PI) / 2, ca = Math.cos(a), sa = Math.sin(a);
          const P = (r: number, w: number): Vec => [270 + (ca * r - sa * w), 62 + (sa * r + ca * w) * 0.16];
          b.setAttribute('d', `M${pt(P(10, -3))} L${pt(P(118, -9))} Q${pt(P(126, 0))} ${pt(P(118, 9))} L${pt(P(10, 3))}Z`);
        }); }
      trayStm.setAttribute('d', `M226 642 q${f(-2 + Math.sin(t * 2) * 0.8)} -5 0 -10 q2 -5 0 -10 M232 642 q${f(2 + Math.sin(t * 2.6) * 0.8)} -5 0 -9`);
      tag.draw(t);
    },
  };
}
void TURQ_FAR;
