// _figure.ts — a watercolour person: transparent washes for skin, hair and clothes (one knockout layer, so the figure
// sits on clean paper and its own parts occlude each other), with loose tapered ink on top. Limbs keep the kit's
// signature: two open strokes, never a closed tube. Works in the kit's figure space (≈95 units tall, feet on y = 120,
// facing +x, standing on x = 40); place the returned group with place() from lib/ink.ts.
// Poses come from mechanics, not sines: legs from gait() (walk) or a seated rig, arms from springs, hair and hems from
// springs driven by the breeze. See scenes/cove.ts (walker) and scenes/cafe.ts (seated typist, waiter with a tray).
import { el, joint, type Vec, type Pt } from '../../lib/ink.ts';
import { THEME, tone, smoothPath, oval, type P } from './common.ts';
import { layer, inkLayer, stroke, densify, type Part } from './_wash.ts';

export interface FigureLook {
  skin?: string;
  hair?: string;
  hairStyle?: 'long' | 'bun' | 'short';
  top: string;                 // shirt or dress colour
  bottom?: string;             // trousers/shorts colour (ignored for a dress)
  dress?: 'midi' | 'none';     // a dress from shoulders to mid-calf, or separate top and trousers
  trousers?: 'long' | 'shorts';
  hat?: 'sun' | 'none';
  hatColour?: string;
  ribbon?: string;             // hat ribbon colour
}

export interface Arm { shoulder?: Vec; hand: Vec; bend?: 1 | -1 }
export interface FigurePose {
  hip: Vec;
  feet: Array<{ ankle: Vec; knee: Vec; pitch: number }>;
  front: 0 | 1;                // which leg is nearer the viewer (drawn on top)
  lean?: number;               // torso lean in degrees (forward +)
  arms: [Arm, Arm];            // [far arm, near arm]
  headTurn?: number;           // degrees, nods/turns the head about the neck
  hem?: number;                // dress hem flutter (units, back +)
  hair?: number;               // hair swing (units, back +)
  ribbon?: number;             // hat-ribbon flutter
  sitting?: boolean;           // seated: the skirt drapes over the thighs instead of hanging
}

const ARM_UP = 14.5, ARM_LO = 13.5;

/**
 * Build a figure. `scale` is the scale you will place() it at: it keeps the pen and the wash texture the same size in
 * the scene whatever the figure's size. Returns { g, draw(pose) }.
 */
export function figure(parent: Element, defs: SVGDefsElement, inkF: string, look: FigureLook, scale: number, seed = 1) {
  const skin = look.skin ?? THEME.skin, hair = look.hair ?? tone(THEME.ink, '#6b4a2e', 0.35);
  const g = el('g', {}, parent);
  const pen = 1.05 / scale;                                        // ≈ 1 scene unit, like the scenery ink
  const lay = layer(g, defs, 'figure', seed, { warp: 0.035 * scale, disp: 0.9 / scale, blur: 0.7 / scale, grain: 0.75 * scale }, { knockout: true, opacity: 0.86 });
  const ink = inkLayer(g, inkF, 0.9);
  const part = (c: string): Part => lay.part(c, 1);
  const inkP = () => el('path', {}, ink);

  // draw order (back to front): hair behind, far arm, far leg, body, near leg, near arm, head, hat
  const hairBack = part(hair);
  const armF = part(tone(skin, THEME.shade, 0.18)), legF = part(tone(look.dress === 'midi' ? skin : (look.bottom ?? skin), THEME.shade, 0.15));
  const footF = part(tone(skin, THEME.shade, 0.2));
  const body = part(look.top), bodyShade = part(tone(look.top, THEME.shade, 0.45));
  const legN = part(look.dress === 'midi' ? skin : (look.bottom ?? skin)), footN = part(skin);
  const shinF = look.trousers === 'shorts' ? part(tone(skin, THEME.shade, 0.18)) : null;
  const shinN = look.trousers === 'shorts' ? part(skin) : null;
  const armN = part(skin);
  const neck = part(skin), head = part(skin), hairTop = part(hair);
  const hatB = look.hat === 'sun' ? part(look.hatColour ?? tone(THEME.sand, THEME.accent2, 0.3)) : null;
  const hatR = look.hat === 'sun' ? part(look.ribbon ?? THEME.ink) : null;
  const inkLines = inkP();

  const band = (j: readonly Pt[], w: number): { fill: string; L: P[]; R: P[] } => {
    const s = j[0], e = j[j.length - 1];
    let c: P = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
    if (j.length === 3) { const m = j[1]; c = [m[0] + 0.55 * (m[0] - c[0]), m[1] + 0.55 * (m[1] - c[1])]; }
    const pts: P[] = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t; pts.push([u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]]); }
    const side = (sg: number): P[] => pts.map((p, i) => {
      const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, hw = (w / 2) * (1 - 0.18 * (i / 14));
      return [p[0] - (dy / l) * hw * sg, p[1] + (dx / l) * hw * sg];
    });
    const L = side(1), R = side(-1);
    const fill = 'M' + L.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L') + 'L' + [...R].reverse().map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L') + 'Z';
    return { fill, L, R };
  };
  // ink for a limb: the two open side strokes, nudged off the wash (misregistration reads as hand-made)
  const limbInk = (b: { L: P[]; R: P[] }, w: number, gapEnd = 3) => {
    const nud = (arr: P[]) => arr.map(([x, y]) => [x + 0.35, y - 0.25] as P);
    return stroke(nud(b.L.slice(0, b.L.length - gapEnd)), w, [0.15, 0.4]) + stroke(nud(b.R.slice(1, b.R.length - 1)), w * 0.85, [0.3, 0.3]);
  };
  const footPath = (a: Vec, pitch: number) => {
    const r = (pitch * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    const S = (x: number, y: number): P => [a[0] + x * c - y * s, a[1] + x * s + y * c];
    return smoothPath([S(-1.6, -1.2), S(2, -0.8), S(5.6, 0.6), S(5.2, 1.7), S(-1.5, 1.6)], true);
  };
  const footInk = (a: Vec, pitch: number) => {
    const r = (pitch * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    const S = (x: number, y: number): P => [a[0] + x * c - y * s, a[1] + x * s + y * c];
    return stroke([S(-1.8, 1.7), S(2, 1.9), S(5.8, 1.5)], pen * 1.3, [0.2, 0.3]);
  };

  return {
    g,
    draw(p: FigurePose) {
      const lean = ((p.lean ?? 3) * Math.PI) / 180;
      const hip = p.hip;
      const sh: Vec = [hip[0] + Math.sin(lean) * 27, hip[1] - Math.cos(lean) * 27];
      const neckB: Vec = [sh[0] + 0.8, sh[1] - 2.2];
      const ht = ((p.headTurn ?? 0) * Math.PI) / 180;
      const hc: Vec = [neckB[0] + 1.4 + Math.sin(lean + ht) * 6.8, neckB[1] - Math.cos(lean + ht) * 6.8];
      const inks: string[] = [];

      // legs
      const legW = 4.5, near = p.feet[p.front], far = p.feet[1 - p.front];
      const legs = (f: typeof near, partL: Part, partFoot: Part, partShin: Part | null, isNear: boolean) => {
        const b = band([hip, f.knee, f.ankle], legW);
        partL.set(b.fill);
        partFoot.set(footPath(f.ankle, f.pitch));
        if (partShin) { const bs = band([f.knee, f.ankle], legW * 0.82); partShin.set(bs.fill); }
        if (look.dress === 'midi') {
          // only the calf shows below the hem
          const lower = band([[(f.knee[0] * 0.6 + f.ankle[0] * 0.4), f.knee[1] * 0.6 + f.ankle[1] * 0.4], f.ankle], legW * 0.8);
          inks.push(limbInk(lower, pen * (isNear ? 1 : 0.8), 1));
        } else inks.push(limbInk(b, pen * (isNear ? 1 : 0.8)));
        inks.push(footInk(f.ankle, f.pitch));
      };
      legs(far, legF, footF, shinF, false);

      // far arm
      const arm = (a: Arm, partA: Part, isNear: boolean) => {
        const s0 = a.shoulder ?? ([sh[0] + (isNear ? 0.6 : -0.6), sh[1] + 1.5] as Vec);
        const el2 = joint(s0, a.hand, ARM_UP, ARM_LO, a.bend ?? -1);
        const b = band([s0, el2, a.hand], 3.3);
        partA.set(b.fill + oval(a.hand[0], a.hand[1] + 0.6, 1.9, 2.2));
        inks.push(limbInk(b, pen * (isNear ? 0.95 : 0.75), 2));
      };
      arm(p.arms[0], armF, false);

      // torso: dress or shirt
      const hy = hip[1], hx = hip[0];
      const bx = (k: number) => sh[0] + (hx - sh[0]) * k, by = (k: number) => sh[1] + (hy - sh[1]) * k;
      const torso: P[] = [[sh[0] - 3.2, sh[1] - 1], [bx(0.3) - 5, by(0.3)], [bx(0.75) - 4.4, by(0.75)], [hx - 4.8, hy + 1],
        [hx + 4.4, hy + 1], [bx(0.75) + 3.8, by(0.75)], [bx(0.3) + 5.2, by(0.3) + 1], [sh[0] + 3.6, sh[1] + 0.5], [sh[0] + 1, sh[1] - 1.8]];
      let bodyD = smoothPath(torso, true);
      const hemFl = p.hem ?? 0;
      if (look.dress === 'midi') {
        const ks = p.feet.map((f) => f.knee[0]), as = p.feet.map((f) => f.ankle[0]);
        const front = Math.max(...ks, ...as) + 3.2, back = Math.min(...ks, ...as) - 3.5 - hemFl;
        const hemY = p.sitting ? Math.max(...p.feet.map((f) => f.knee[1])) + 6 : (p.feet[0].knee[1] + p.feet[0].ankle[1]) / 2 + 1;
        const sk: P[] = p.sitting
          ? [[hx - 5.4, hy - 4], [hx - 6, hy + 4], [Math.max(...ks) - 2, hy + 2], [Math.max(...ks) + 3, hemY - 3], [Math.max(...ks) - 4, hemY], [hx + 4, hy - 4]]
          : [[hx - 5, hy - 3], [back + 1.5, hemY - 6], [back, hemY + 0.6], [(back + front) / 2, hemY + 2 + Math.sin(hemFl) * 0.8], [front, hemY - 0.6], [front - 1.2, hemY - 7], [hx + 4.8, hy - 3]];
        bodyD += ' ' + smoothPath(sk, true);
        inks.push(stroke(densify([[hx - 4.6, hy - 2], [back + 1.2, hemY - 6], [back - 0.3, hemY + 0.6]], false, 1.5), pen * 0.9, [0.2, 0.3]));
        inks.push(stroke(densify([[back + 1, hemY + 1], [(back + front) / 2, hemY + 2.2 + Math.sin(hemFl) * 0.8], [front, hemY - 0.4]], false, 1.5), pen, [0.1, 0.3]));
        inks.push(stroke(densify([[front - 1.5, hemY - 7], [front, hemY - 0.6]], false, 1.5), pen * 0.7, [0.3, 0.3]));
        // a fold line from the rear knee
        const rk = p.feet[1 - p.front].knee;
        inks.push(stroke(densify([[hx - 1, hy + 4], [rk[0] - 0.5, rk[1] + 2], [rk[0] - 1.5, hemY - 1]], false, 1.5), pen * 0.5, [0.3, 0.4]));
      }
      body.set(bodyD);
      // shade side of the body (the back), wet-in-wet darker
      bodyShade.set(smoothPath([[sh[0] - 3.2, sh[1]], [bx(0.4) - 4.8, by(0.4)], [hx - 4.6, hy], [hx - 1, hy - 2], [bx(0.4) - 1.6, by(0.4)], [sh[0] - 0.8, sh[1] + 1]], true));
      inks.push(stroke(densify(torso.slice(0, 4), false, 1.5), pen, [0.15, 0.35]));
      inks.push(stroke(densify(torso.slice(4, 9), false, 1.5), pen * 0.9, [0.3, 0.2]));
      if (look.dress !== 'midi') {
        // trousers or shorts: waistband and the hem lines
        inks.push(stroke([[hx - 4.6, hy - 0.5], [hx + 4.3, hy - 0.5]], pen * 0.6, [0.2, 0.2]));
      }

      // near leg on top of the body for trousers; under the dress for a dress (only calves show anyway)
      legs(near, legN, footN, shinN, true);
      arm(p.arms[1], armN, true);

      // neck, head, hair
      neck.set(band([neckB, [neckB[0] + 0.6, neckB[1] - 3.2]], 2.6).fill);
      const tilt = (lean + ht) * 57.3 * 0.6;
      head.set(oval(hc[0], hc[1], 4.9, 6.1));
      head.el.setAttribute('transform', `rotate(${tilt.toFixed(2)} ${hc[0].toFixed(2)} ${hc[1].toFixed(2)})`);
      inks.push(stroke(densify([[hc[0] + 3.6, hc[1] - 3.8], [hc[0] + 4.9, hc[1] + 0.5], [hc[0] + 3.8, hc[1] + 4.2], [hc[0] + 0.6, hc[1] + 6.2]], false, 1), pen * 0.9, [0.2, 0.35]));
      // nose hint and ear: tiny, faceless like the kit
      inks.push(stroke([[hc[0] + 4.6, hc[1] - 0.6], [hc[0] + 5.6, hc[1] + 1.1], [hc[0] + 4.7, hc[1] + 1.5]], pen * 0.6, [0.3, 0.3]));
      const hs = look.hairStyle ?? 'long', sw = p.hair ?? 0;
      const top: P[] = [[hc[0] + 4.4, hc[1] - 3.5], [hc[0] + 1, hc[1] - 6.6], [hc[0] - 3.5, hc[1] - 5.6], [hc[0] - 5.4, hc[1] - 1.5], [hc[0] - 4.6, hc[1] + 2.5], [hc[0] - 1, hc[1] + 0.8], [hc[0] + 1.5, hc[1] - 2.8]];
      hairTop.set(smoothPath(top, true));
      if (hs === 'long') hairBack.set(smoothPath([[hc[0] - 1, hc[1] - 4], [hc[0] - 5.6, hc[1] - 1], [hc[0] - 6 - sw * 0.4, hc[1] + 8], [hc[0] - 6.5 - sw, hc[1] + 15], [hc[0] - 2.5 - sw * 0.7, hc[1] + 14], [hc[0] - 1.2, hc[1] + 6]], true));
      else if (hs === 'bun') hairBack.set(oval(hc[0] - 5.4 - sw * 0.2, hc[1] - 3.4, 2.8, 2.6));
      else hairBack.set('');
      inks.push(stroke(densify([[hc[0] + 4, hc[1] - 4], [hc[0] + 0.5, hc[1] - 6.8], [hc[0] - 4, hc[1] - 5.2], [hc[0] - 5.6, hc[1] - 0.5]], false, 1), pen * 1.1, [0.2, 0.3]));
      if (hs === 'long') inks.push(stroke(densify([[hc[0] - 5.6, hc[1] - 0.5], [hc[0] - 6.2 - sw * 0.4, hc[1] + 8], [hc[0] - 6.4 - sw, hc[1] + 14.6]], false, 1.2), pen * 0.8, [0.2, 0.5]));

      // sun hat: a wide brim and a crown, a ribbon tail fluttering behind
      if (hatB && hatR) {
        const cx = hc[0] - 0.3, cy = hc[1] - 4.6, rb = p.ribbon ?? 0;
        const brim = `M${(cx - 11.5).toFixed(2)} ${(cy + 1.6).toFixed(2)} Q${cx.toFixed(2)} ${(cy - 3).toFixed(2)} ${(cx + 12).toFixed(2)} ${(cy + 0.8).toFixed(2)} Q${cx.toFixed(2)} ${(cy + 3.6).toFixed(2)} ${(cx - 11.5).toFixed(2)} ${(cy + 1.6).toFixed(2)}Z`;
        const crown = smoothPath([[cx - 5, cy + 0.6], [cx - 4.4, cy - 4], [cx, cy - 5.8], [cx + 4.4, cy - 4], [cx + 5, cy + 0.4]], false) + 'Z';
        hatB.set(brim + ' ' + crown);
        hatR.set(`M${(cx - 4.8).toFixed(2)} ${(cy - 0.8).toFixed(2)} L${(cx + 4.9).toFixed(2)} ${(cy - 1).toFixed(2)} L${(cx + 4.9).toFixed(2)} ${(cy + 0.6).toFixed(2)} L${(cx - 4.8).toFixed(2)} ${(cy + 0.7).toFixed(2)}Z ` +
          smoothPath([[cx - 4.6, cy - 0.4], [cx - 8 - rb * 0.5, cy + 2.5], [cx - 11 - rb, cy + 6 - rb * 0.3], [cx - 10 - rb, cy + 7], [cx - 7.4 - rb * 0.4, cy + 3.6], [cx - 4.4, cy + 0.8]], true));
        inks.push(stroke(densify([[cx - 11.8, cy + 1.6], [cx, cy - 2.6], [cx + 12.3, cy + 0.8]], false, 1.2), pen * 0.9, [0.15, 0.2]));
        inks.push(stroke(densify([[cx - 11, cy + 2], [cx, cy + 3.6], [cx + 11.6, cy + 1.2]], false, 1.2), pen * 0.8, [0.3, 0.3]));
        inks.push(stroke(densify([[cx - 4.6, cy - 0.5], [cx - 4, cy - 4.2], [cx, cy - 6], [cx + 4.2, cy - 4.2], [cx + 4.8, cy - 0.6]], false, 1), pen * 0.9, [0.2, 0.2]));
      }
      inkLines.setAttribute('d', inks.join(' '));
    },
  };
}

/** Arms swinging opposite the legs, through springs (call every frame with the gait pose). */
export function swingArms(p: { hip: Vec; feet: Array<{ ankle: Vec }> }, springs: Array<{ step(t: number, dt: number): number }>, dt: number, lean = 3, carry: (Vec | null)[] = [null, null]): [Arm, Arm] {
  const l = (lean * Math.PI) / 180, sh: Vec = [p.hip[0] + Math.sin(l) * 27, p.hip[1] - Math.cos(l) * 27];
  return [0, 1].map((i) => {
    if (carry[i]) return { hand: carry[i]!, bend: -1 } as Arm;
    // the arm swings opposite its own side's leg: arm i follows foot (1 - i)
    const target = (p.feet[1 - i].ankle[0] - 40) * 1.25;
    const a = (springs[i].step(target, dt) * Math.PI) / 180;
    const len = ARM_UP + ARM_LO - 1.5;
    return { hand: [sh[0] + Math.sin(a) * len + 1.5, sh[1] + 1.5 + Math.cos(a) * len] as Vec, bend: -1 } as Arm;
  }) as [Arm, Arm];
}
