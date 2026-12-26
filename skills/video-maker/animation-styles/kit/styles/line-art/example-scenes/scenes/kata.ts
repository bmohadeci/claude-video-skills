// s10 kata: a quieter Phuket beach in late-afternoon light. A small cove between green headlands,
// a surfer riding a gentle wave, a lone swimmer, a sailboat at anchor, two umbrellas on the sand,
// palms framing it all. "$210" tag at ?tag=.
import { el, pen, shape, blot, paint, limb, solid, joint, place, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { seeded, spring, pendulum } from '../../../../lib/motion.ts';
import { W, H, SP, TANG, TURQ, TURQ_FAR, TURQ_SHALLOW, TURQ_DEEP, PAPER_HEX, SUN, camera, DUR, TAG_T, priceTag, smoothPath, sampleSmooth, oval, lerp, smooth } from '../common.ts';
import { g, SAND, SAND_WET, jungleHill, palm, umbrella, lounger, sunbather, beachWalker, ripples, sky, cloud, gull } from './beachkit.ts';

type P = [number, number];

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(210);
  const HOR = 432;
  const SHORE: P[] = [[-80, 770], [100, 794], [270, 806], [440, 796], [620, 772]];
  const shorePoly = sampleSmooth(SHORE, false, 10);
  const shoreY = (x: number) => { for (let i = 0; i < shorePoly.length - 1; i++) { const a = shorePoly[i], b = shorePoly[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 790; };

  // late-afternoon sky with a low sun and its glow (gradients only for sky and light)
  sky(svg, ink.defs, 'kt-sky', HOR + 4, W, [[0, '#F8F2E6'], [0.55, '#F6E9D3'], [1, '#F3D8B4']]);
  const glow = el('radialGradient', { id: 'kt-glow' }, ink.defs);
  el('stop', { offset: 0, 'stop-color': '#FCEBC8', 'stop-opacity': 0.95 }, glow);
  el('stop', { offset: 1, 'stop-color': '#FCEBC8', 'stop-opacity': 0 }, glow);
  el('circle', { cx: 318, cy: 384, r: 130, fill: 'url(#kt-glow)' }, svg);
  const scene = g(svg, { filter: ink.filter });
  const L = (n: number) => Array.from({ length: n }, () => g(scene));
  const [sunL, cloudL, birdL, farL, seaL, glintL, rippleL, waveL, boatL, surfL, hillL, sandL, beachL, peopleL, fgL] = L(15);

  el('circle', { cx: 318, cy: 384, r: 19, fill: '#FBF3E2', stroke: 'currentColor', 'stroke-width': SP * 0.8 }, sunL);
  const clouds = ([[250, 150, 1.0], [430, 220, 0.75], [320, 300, 0.55]] as const).map(([x, y, s]) => ({ n: cloud(cloudL, rnd, s), x, y, v: 0.8 + rnd(0, 0.8) }));
  const gulls = [gull(birdL), gull(birdL), gull(birdL)];

  // sea, with the sun's path on the water
  el('path', { d: `M-80 ${HOR} L${W + 80} ${HOR} L${W + 80} 490 L-80 490Z`, fill: TURQ_FAR }, seaL);
  el('path', { d: `M-80 488 L${W + 80} 488 L${W + 80} 800 L-80 800Z`, fill: TURQ }, seaL);
  el('path', { d: smoothPath(SHORE.map(([x, y]): P => [x, y - 34]), false) + ' ' + SHORE.slice().reverse().map((p) => `L${pt(p)}`).join(' ') + 'Z', fill: TURQ_SHALLOW }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-80 ${HOR} L${W + 80} ${HOR}`);
  const sunPath = Array.from({ length: 30 }, (_, i) => ({ y: HOR + 6 + Math.pow(i / 30, 1.4) * 230, n: el('path', { fill: 'none', stroke: '#FBF3E2', 'stroke-linecap': 'round' }, glintL), ph: rnd(0, 6) }));
  const rip = ripples(rippleL, rnd, 90, HOR + 4, 760, (x, y) => y < shoreY(x) - 36, W);

  // far island and the two headlands framing the cove
  jungleHill(farL, rnd, [[262, HOR], [272, 422], [288, 414], [304, 416], [318, 424], [326, HOR]], { opacity: 0.5, bumps: 7 });
  jungleHill(hillL, rnd, [[-80, 224], [-40, 230], [10, 246], [56, 272], [96, 306], [134, 350], [164, 392], [188, 430], [204, 462], [214, 488], [-80, 500]], { shade: 'right', bumps: 34 });
  jungleHill(hillL, rnd, [[620, 268], [574, 274], [530, 292], [494, 322], [462, 360], [436, 398], [412, 436], [394, 468], [384, 492], [620, 506]], { shade: 'left', bumps: 30 });
  // boulders and surf at both feet
  const surfFoot: Array<{ x: number; y: number; n: SVGPathElement }> = [];
  ([[[-80, 500], [214, 488]], [[384, 492], [620, 506]]] as Array<[P, P]>).forEach(([a, b]) => {
    const rk: string[] = [];
    for (let i = 0; i < 18; i++) { const u = i / 17, x = lerp(a[0], b[0], u) + rnd(-4, 4), y = lerp(a[1], b[1], u) + rnd(-2, 2), w = rnd(8, 16); rk.push(`M${f(x - w / 2)} ${f(y + 3)} Q${f(x - w * 0.45)} ${f(y - w * 0.55)} ${f(x)} ${f(y - w * 0.6)} Q${f(x + w * 0.5)} ${f(y - w * 0.5)} ${f(x + w / 2)} ${f(y + 3)}Z`); }
    shape(hillL, SP * 0.6).setAttribute('d', rk.join(' '));
    for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7; surfFoot.push({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) + 5, n: el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 1.1 }, hillL) }); }
  });

  // a sailboat at anchor and a moored longtail
  const sail = g(boatL);
  shape(sail, SP * 0.7).setAttribute('d', 'M-18 0 L18 0 Q14 6 8 7 L-12 7 Q-18 5 -18 0Z');
  pen(sail, SP * 0.6).setAttribute('d', 'M0 0 L0 -44 M0 -8 L16 -8');
  paint(sail, PAPER_HEX, SP * 0.6).setAttribute('d', 'M1.5 -42 Q12 -24 15 -9 L1.5 -9Z');
  paint(sail, TANG, SP * 0.5).setAttribute('d', 'M-1.5 -38 Q-10 -24 -12 -10 L-1.5 -10Z');
  const sailP = pendulum(4, 0.8);
  const lt = g(boatL);
  shape(lt, SP * 0.9 / 0.34).setAttribute('d', 'M-94 -12 Q-20 -8 50 -12 Q80 -15 92 -34 Q97 -46 103 -55 Q108 -53 104 -46 Q99 -30 92 -13 Q84 3 62 6 L-82 6 Q-94 4 -94 -12Z');
  paint(lt, TURQ_DEEP, SP * 0.6 / 0.34).setAttribute('d', 'M-93 -10 Q-20 -6 50 -10 Q74 -12 86 -24 L88 -18 Q74 -5.5 50 -4 Q-20 -1 -92 -4Z');
  paint(lt, TANG, SP * 0.5 / 0.34).setAttribute('d', 'M91 -30 L96 -33 L98 -28 L93 -25Z M95 -38 L100 -41 L101 -36 L96 -33Z');
  const ltP = spring(10, 2);

  // swells rolling in, a breaking line near the shore
  const swells = Array.from({ length: 4 }, (_, i) => ({ i, n: pen(waveL, SP * 0.7), foam: el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 1.2 }, waveL) }));
  const shoreBreak = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 1.6 }, waveL), shoreBreak2 = pen(waveL, SP * 0.5);

  // the surfer's wave: a face that peels to the right, foam behind him
  const SURF_Y = 644;
  const face = el('path', { fill: TURQ_DEEP, opacity: 0.45 }, surfL), lip = pen(surfL, SP * 0.9), foamBack = Array.from({ length: 22 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round' }, surfL));
  const surfer = g(surfL), FS = 0.6, FP = SP / FS;
  const board = paint(surfer, SUN, FP * 0.9), fin = blot(surfer);
  const sLegs = [limb(surfer, 5.2, FP), limb(surfer, 5.2, FP)];
  const shortsS = paint(surfer, TANG, FP);
  const sArmB = limb(surfer, 4.4, FP);
  const sTorso = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP, 'stroke-linejoin': 'round' }, surfer);
  const sHead = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, surfer), sHair = blot(surfer);
  const sArmF = limb(surfer, 4.4, FP);
  const lean = spring(18, 4), armS = spring(14, 3);
  const spray = Array.from({ length: 10 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 0.9 }, surfL));

  // lone swimmer
  const swim = { head: el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.8 }, peopleL), hair: blot(peopleL), arms: [limb(peopleL, 2.6, SP * 0.75), limb(peopleL, 2.6, SP * 0.75)], rings: [0, 1, 2].map(() => el('ellipse', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.7 }, peopleL)), b: spring(18, 3) };

  // sand, wet edge, wash
  el('path', { d: smoothPath(SHORE, false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SAND, stroke: 'currentColor', 'stroke-width': SP * 0.8 }, sandL);
  el('path', { d: smoothPath(SHORE, false) + ' ' + SHORE.slice().reverse().map(([x, y]) => `L${f(x)} ${f(y + 12)}`).join(' ') + 'Z', fill: SAND_WET }, sandL);
  const wash = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 1.3 }, sandL), wash2 = pen(sandL, SP * 0.45);
  const grains: string[] = []; for (let i = 0; i < 160; i++) { const x = rnd(-20, 560), y = rnd(shoreY(x) + 14, 958); grains.push(`M${f(x)} ${f(y)} l0.7 0.2`); }
  pen(sandL, SP * 0.5).setAttribute('d', grains.join(' '));
  const prints: string[] = []; for (let k = 0; k < 9; k++) prints.push(oval(60 + k * 11, 832 + (k % 2) * 4 - k * 0.6, 1.8, 0.9));
  el('path', { d: prints.join(' '), fill: 'currentColor', opacity: 0.4 }, sandL);
  // two umbrellas, loungers, someone reading in the sun; a sandcastle and a bucket
  lounger(beachL, 292, 868, 34); umbrella(beachL, 318, 860, 19, SUN, 0.04);
  lounger(beachL, 404, 918, 52); lounger(beachL, 470, 922, 52);
  sunbather(beachL, 404, 918, 52, TANG, 'hat');
  umbrella(beachL, 440, 914, 30, TURQ, -0.03);
  shape(beachL, SP * 0.7).setAttribute('d', 'M178 912 L178 896 L184 896 L184 892 L190 892 L190 896 L198 896 L198 892 L204 892 L204 896 L210 896 L210 912Z M188 912 L188 904 Q194 899 200 904 L200 912');
  paint(beachL, TANG, SP * 0.6).setAttribute('d', 'M222 914 L220 900 L232 900 L230 914Z');
  pen(beachL, SP * 0.5).setAttribute('d', 'M220 900 Q226 892 232 900 M194 892 L194 884 L200 886 L194 888');

  // a woman walking the wet sand
  const walker = beachWalker(peopleL, 132, 826, 1, 0.5, 0.15, { suit: TURQ_DEEP, bottom: 'sarong', hair: 'long' });

  // palms framing the cove
  const palmL = palm(fgL, rnd, [-40, 1010], [44, 600], 46, 10, 1.7);
  const palmR = palm(fgL, rnd, [606, 920], [544, 650], -14, 8, 1.1);

  const tag = priceTag(svg, { text: 'PRICE', x: 274, y: 250, t0: TAG_T, rot: 3 });
  const cam = camera(svg, [0, 0, W, H], [20, 28, W - 40, H - 50], DUR);

  return {
    draw(t: number, dt: number) {
      cam(t);
      const breeze = 0.3 + 0.12 * Math.sin(t * 0.6);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls[0](t, 230 + 10 * t, 196, 0.8, 0, 1); gulls[1](t, 470 - 8 * t, 170, 0.65, 0.5, -1); gulls[2](t, 380 + 6 * t, 250, 0.5, 0.25, 1);
      sunPath.forEach((s, i) => { const w = (8 + (s.y - HOR) * 0.22) * (0.5 + 0.5 * Math.sin(t * 1.6 + s.ph)), x = 318 + Math.sin(t * 0.8 + i * 1.7) * (4 + (s.y - HOR) * 0.04); s.n.setAttribute('d', `M${f(x - w / 2)} ${f(s.y)} L${f(x + w / 2)} ${f(s.y)}`); s.n.setAttribute('stroke-width', f(SP * (0.6 + (s.y - HOR) / 260))); s.n.setAttribute('opacity', f(0.95 - (s.y - HOR) / 320)); });
      rip(t);
      surfFoot.forEach((s, i) => { const ph = Math.sin(t * 1.4 + i * 1.3); s.n.setAttribute('d', `M${f(s.x - 10)} ${f(s.y + ph * 0.6)} q5 ${f(-2 - ph)} 10 0 q5 2 9 0`); s.n.setAttribute('opacity', f(0.55 + 0.35 * ph)); });
      { const a = sailP.step(Math.sin(t * 0.7) * 0.4, dt), y = 474 + Math.sin(t * 1.1) * 0.8; sail.setAttribute('transform', `translate(244 ${f(y)}) rotate(${f(a * 6)})`); }
      { const b = ltP.step(Math.sin(t * 1.4) * 1.2, dt); lt.setAttribute('transform', `translate(92 ${f(540 + b * 0.5)}) rotate(${f(b * 0.6)}) scale(-0.34 0.34)`); }
      // swells: each rolls toward the shore and fades as it nears the break
      swells.forEach((s) => {
        const u = ((t / 9 + s.i / 4) % 1), y = lerp(510, 740, u), amp = 2 + u * 4, op = Math.sin(Math.PI * u);
        const pts: P[] = []; for (let x = -60; x <= 600; x += 30) pts.push([x, y + Math.sin(x * 0.018 + s.i * 2 + t * 0.4) * amp + (Math.abs(x - 270) / 300) ** 2 * -14 * (1 - u)]);
        s.n.setAttribute('d', smoothPath(pts, false)); s.n.setAttribute('opacity', f(op * 0.55));
        const fo: string[] = []; pts.forEach(([x, yy], j) => { if (j % 3 === s.i % 3) fo.push(`M${f(x - 6)} ${f(yy - 1)} q6 -2 12 0`); });
        s.foam.setAttribute('d', fo.join(' ')); s.foam.setAttribute('opacity', f(op * 0.8));
      });
      { const u = (t / 3.6) % 1, k = u < 0.4 ? smooth(0, 1, u / 0.4) : 1 - smooth(0, 1, (u - 0.4) / 0.6);
        shoreBreak.setAttribute('d', smoothPath(SHORE.map(([x, y], i): P => [x, y - 22 + k * 10 + Math.sin(i * 1.7 + t) * 1.2]), false)); shoreBreak.setAttribute('opacity', f(0.65 + 0.3 * k));
        shoreBreak2.setAttribute('d', smoothPath(SHORE.map(([x, y], i): P => [x, y - 28 + k * 8 + Math.sin(i * 2.3 + t * 1.2) * 1]), false));
        wash.setAttribute('d', smoothPath(SHORE.map(([x, y]): P => [x, y - 1 + k * 9]), false));
        wash2.setAttribute('d', smoothPath(SHORE.map(([x, y], i): P => [x, y + 6 + k * 4 + Math.sin(i * 2 + t) * 0.8]), false)); }

      // surfer rides the face to the right; the wave peels with him
      const sx = 176 + 30 * t, crest = (x: number) => SURF_Y - 12 * Math.exp(-(((x - sx - 26) / 120) ** 2)) + Math.sin(x * 0.02 + t * 0.6) * 1.2;
      { const pts: P[] = []; for (let x = sx - 190; x <= sx + 250; x += 12) pts.push([x, crest(x)]);
        lip.setAttribute('d', smoothPath(pts, false));
        face.setAttribute('d', smoothPath(pts.filter(([x]) => x > sx - 10), false) + ` L${f(sx + 250)} ${SURF_Y + 6} Q${f(sx + 120)} ${SURF_Y + 18} ${f(sx - 10)} ${SURF_Y + 14}Z`);
        foamBack.forEach((fm, i) => { const b = i / foamBack.length, x = sx - 14 - b * 210, y = crest(x) + 2 + Math.sin(i * 2.1 + t * 3) * 1.6 + b * 4;
          fm.setAttribute('d', `M${f(x - 6)} ${f(y)} q5 ${f(-3 - (i % 3))} 10 -1 q4 2 8 0`); fm.setAttribute('stroke-width', f(SP * (1.5 - b * 0.7))); fm.setAttribute('opacity', f(0.95 - b * 0.55)); }); }
      const sy = crest(sx) + 4, slope = (crest(sx + 8) - crest(sx - 8)) / 16;
      const ln = lean.step(-slope * 0.6 + 0.08, dt), arm = armS.step(Math.sin(t * 0.9) * 0.12, dt);
      place(surfer, sx, sy, 1, FS);
      board.setAttribute('d', `M2 121 Q4 116.5 20 116.4 L74 116.8 Q84 117.4 86 119.6 Q84 122.4 72 123 L16 123.2 Q4 123.4 2 121Z`);
      fin.setAttribute('d', 'M14 123 L10 129 L18 123Z');
      surfer.setAttribute('transform', surfer.getAttribute('transform') + ` rotate(${f(-slope * 30)} 40 120)`);
      const hip: Vec = [42 + ln * 10, 84], aB: Vec = [22, 116], aF: Vec = [62, 116];
      sLegs[0].draw([hip, joint(hip, aB, 22, 22, 1), aB], [0.2, 0.5]); sLegs[1].draw([hip, joint(hip, aF, 22, 22, 1), aF], [0.2, 0.5]);
      shortsS.setAttribute('d', `M${f(hip[0] - 7)} ${f(hip[1] - 4)} L${f(hip[0] + 7)} ${f(hip[1] - 4)} L${f(hip[0] + 13)} ${f(hip[1] + 8)} L${f(hip[0] + 5)} ${f(hip[1] + 11)} L${f(hip[0])} ${f(hip[1] + 4)} L${f(hip[0] - 6)} ${f(hip[1] + 11)} L${f(hip[0] - 13)} ${f(hip[1] + 7)}Z`);
      const sh: Vec = [hip[0] + 8 + ln * 14, hip[1] - 25];
      sTorso.setAttribute('d', `M${f(hip[0] - 7)} ${f(hip[1] - 3)} L${f(sh[0] - 6)} ${f(sh[1] + 1)} Q${f(sh[0])} ${f(sh[1] - 3)} ${f(sh[0] + 6)} ${f(sh[1] + 1)} L${f(hip[0] + 7)} ${f(hip[1] - 3)}Z`);
      const hc: Vec = [sh[0] + 3, sh[1] - 9];
      sHead.setAttribute('d', oval(hc[0], hc[1], 4, 4.9));
      sHair.setAttribute('d', `M${f(hc[0] - 4.1)} ${f(hc[1] - 0.6)} Q${f(hc[0] - 3.8)} ${f(hc[1] - 6.2)} ${f(hc[0] + 0.6)} ${f(hc[1] - 6)} Q${f(hc[0] + 4.4)} ${f(hc[1] - 5.6)} ${f(hc[0] + 4.1)} ${f(hc[1] - 2.2)} Q${f(hc[0])} ${f(hc[1] - 3.8)} ${f(hc[0] - 4.1)} ${f(hc[1] - 0.6)}Z`);
      const sF: Vec = [sh[0] + 2, sh[1] + 3], sB: Vec = [sh[0] - 2, sh[1] + 3];
      const hF: Vec = [sF[0] + 22, sF[1] + 4 - arm * 30], hB: Vec = [sB[0] - 22, sB[1] - 2 + arm * 20];
      sArmF.draw([sF, [sF[0] + 11, sF[1] + 3 - arm * 14], hF], [0.2, 0.4]); sArmB.draw([sB, [sB[0] - 11, sB[1] + 1 + arm * 8], hB], [0.2, 0.4]);
      spray.forEach((s, i) => { const b = i / spray.length, x = sx - 22 - b * 30, y = sy + 2 - Math.sin(b * Math.PI) * 10 - (i % 2) * 3; s.setAttribute('d', `M${f(x)} ${f(y)} l-2.4 ${f(-1 - (i % 3))}`); s.setAttribute('opacity', f(0.95 - b * 0.7)); });

      // swimmer: breaststroke, rings spreading
      { const x = 420 - 3 * t, by = swim.b.step(Math.sin(t * 1.9) * 1, dt), y = 700 + by, sc = smooth(0, 1, (Math.sin(t * 2.6) + 1) / 2);
        swim.head.setAttribute('d', oval(x, y - 3, 3.6, 4)); swim.hair.setAttribute('d', `M${f(x - 3.7)} ${f(y - 2.4)} Q${f(x - 4)} ${f(y - 7.6)} ${f(x + 0.4)} ${f(y - 7.2)} Q${f(x + 4)} ${f(y - 6.8)} ${f(x + 3.7)} ${f(y - 3.4)} Q${f(x)} ${f(y - 5)} ${f(x - 3.7)} ${f(y - 2.4)}Z`);
        swim.arms[0].draw([[x - 3, y + 1], [x - 9, y + 1.5], [x - 14 - sc * 4, y + 0.4]], [0.2, 0.3]); swim.arms[1].draw([[x + 3, y + 1], [x + 9, y + 1.5], [x + 14 + sc * 4, y + 0.4]], [0.2, 0.3]);
        swim.rings.forEach((r, i) => { const a = ((t + i * 0.9) % 2.7) / 2.7; r.setAttribute('cx', f(x)); r.setAttribute('cy', f(y + 1)); r.setAttribute('rx', f(8 + a * 26)); r.setAttribute('ry', f(1.6 + a * 4.6)); r.setAttribute('opacity', f((1 - a) * 0.9)); }); }
      walker.draw(t, dt);
      palmL(t, dt, breeze); palmR(t, dt, breeze);
      tag.draw(t);
    },
  };
}
void solid; void TURQ; void PAPER_HEX;
