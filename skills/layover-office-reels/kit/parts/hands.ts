// parts/hands.ts — hands in common poses, drawn in metres with the wrist at (0, 0) and the hand pointing along +x
// (palm down, +y toward the surface it rests on). Place with `at` (metres, in the parent's frame) and `ang` (degrees).
// Adult hand ≈ 0.18 m long. Every pose has a thumb (as an edge or lobe) and finger lines; outlines are a little lighter
// than body outlines so small hands don't turn into blobs.
//   rest       flat on an armrest or table, side view
//   lap        relaxed, fingers curled over the thigh, side view
//   clasp      two hands together (far hand peeks ahead), side view
//   phone      holding a phone up, thumb on the screen, side view
//   book       holding an open book, side view
//   front      back of the hand toward the viewer, fingers down (front view, on the lap)
//   frontClasp two hands overlapping, front view
//   top        seen from above, fingers along +x
//   hang       hanging at the side (rest, rotate ~80°)
import { g, shape, detail, line, rr, ell, shadeOf, f, type Ctx, type P } from './core.ts';

export type HandPose = 'rest' | 'lap' | 'phone' | 'book' | 'clasp' | 'front' | 'frontClasp' | 'top' | 'hang';
export interface HandOpts { pose: HandPose; at: P; ang?: number; skin: string; flip?: boolean; scale?: number; prop?: string; propShade?: string; far?: boolean }

const D = {
  // side views: back of the hand, knuckles, then fingers as round bumps; the thumb is its own small lobe on top
  rest: 'M-0.004 -0.024C0.03 -0.032 0.07 -0.032 0.098 -0.024A0.017 0.017 0 0 1 0.126 -0.01A0.015 0.015 0 0 1 0.15 0.0A0.012 0.012 0 0 1 0.156 0.016L0.016 0.016Q-0.002 0.012 -0.004 -0.024Z',
  lap: 'M0 -0.026C0.03 -0.034 0.066 -0.033 0.088 -0.024A0.018 0.018 0 0 1 0.11 -0.004A0.017 0.017 0 0 1 0.11 0.022A0.016 0.016 0 0 1 0.084 0.034L0.012 0.024C-0.004 0.021 -0.007 0.0 0 -0.026Z',
  thumbSide: 'M0.03 -0.026Q0.058 -0.05 0.082 -0.044Q0.094 -0.036 0.084 -0.026Q0.062 -0.024 0.046 -0.018Z',
  front: 'M-0.03 -0.032Q0 -0.038 0.03 -0.032Q0.04 -0.004 0.037 0.03Q0.035 0.058 0.024 0.066Q0.016 0.07 0.009 0.066Q0.0 0.072 -0.008 0.067Q-0.016 0.071 -0.024 0.064Q-0.035 0.056 -0.037 0.03Q-0.04 -0.004 -0.03 -0.032Z',
  frontThumb: 'M0.026 -0.018Q0.052 -0.01 0.055 0.016Q0.055 0.032 0.044 0.034Q0.036 0.03 0.032 0.016Z',
  // from above, palm down: a rounded back of the hand, knuckles, short curled fingers; thumb along the inner (-y) side
  top: 'M0 -0.03Q0.05 -0.038 0.088 -0.032Q0.118 -0.026 0.124 -0.004Q0.126 0.016 0.11 0.028Q0.09 0.036 0.05 0.034Q0.02 0.034 0 0.03Z',
  topThumb: 'M0.03 -0.028Q0.055 -0.05 0.078 -0.046Q0.086 -0.04 0.078 -0.032Q0.06 -0.03 0.05 -0.022Z',
};

/** Draw one hand. Returns its group (transform it to animate). */
export function hand(parent: Element, c0: Ctx, o: HandOpts) {
  const c: Ctx = { ...c0, line: c0.line * 0.8 };
  const s = o.scale ?? 1, skin = o.far ? shadeOf(o.skin, 0.16) : o.skin, sk2 = shadeOf(skin, 0.13);
  const G = g(parent, { transform: `translate(${f(o.at[0])} ${f(o.at[1])}) rotate(${f(o.ang ?? 0)}) scale(${f(s)} ${f(o.flip ? -s : s)})` });
  const prop = o.prop ?? '#5A5F73', propShade = o.propShade ?? shadeOf(prop, 0.25);
  const lapHand = (P: Element, sk: string, sk2b: string) => {
    shape(P, c, D.lap, sk, sk2b, [0, 0.01]);
    shape(P, c, D.thumbSide, sk, sk2b, [0, 0.004]);                                              // thumb lobe
    detail(P, c, 'M0.094 -0.006Q0.086 0.002 0.092 0.008M0.094 0.018Q0.084 0.024 0.088 0.03', sk);   // finger splits
  };
  switch (o.pose) {
    case 'rest': case 'hang': {
      shape(G, c, D.rest, skin, sk2, [0, 0.01]);
      // the thumb always rides on top: palm down it lies along the back of the hand, palm up (flip) it stands above the palm
      shape(o.flip ? g(G, { transform: 'scale(1 -1) translate(0.01 0.004)' }) : G, c, D.thumbSide, skin, sk2, [0, 0.004]);
      detail(G, c, 'M0.112 -0.006L0.116 0.014M0.138 0.002L0.14 0.015', skin);
      if (o.flip) detail(G, c, 'M0.02 0.004Q0.06 0.012 0.096 0.004', skin);   // palm crease
      break;
    }
    case 'lap': lapHand(G, skin, sk2); break;
    case 'clasp': {
      lapHand(g(G, { transform: 'translate(0.028 -0.012)' }), shadeOf(skin, 0.14), shadeOf(skin, 0.24));
      lapHand(G, skin, sk2);
      break;
    }
    case 'phone': {
      const PH = g(G, { transform: 'translate(0.075 -0.035) rotate(-62)' });
      shape(PH, c, rr(-0.008, -0.075, 0.016, 0.15, 0.006), prop, propShade, [0.004, 0]);
      line(PH, 'M0.009 -0.066L0.009 0.066', (c.line * 0.5) / c.ppm, '#A9BBEA');
      lapHand(G, skin, sk2);
      detail(G, c, 'M0.05 -0.024Q0.075 -0.045 0.098 -0.058', skin, 1.2);   // thumb reaching onto the screen
      break;
    }
    case 'book': {
      const BK = g(G, { transform: 'translate(0.07 -0.012) rotate(-75)' });
      shape(BK, c, 'M0 0L0.2 -0.035L0.205 -0.012L0.004 0.012Z', prop, propShade, [0, 0.006]);
      shape(BK, c, 'M0 0L0.19 0.05L0.186 0.07L-0.002 0.016Z', propShade, null);
      shape(BK, c, 'M0.004 0.004L0.19 -0.024L0.185 0.044Z', '#FBF8F1', '#E9E3D6', [0, 0.008]);
      detail(BK, c, 'M0.05 0.0L0.16 -0.012M0.05 0.012L0.16 0.012', '#FBF8F1');
      lapHand(G, skin, sk2);
      break;
    }
    case 'front': case 'frontClasp': {
      const one = (P: Element, sk: string, sk2b: string) => {
        shape(P, c, D.frontThumb, sk, sk2b, [0.004, 0]);
        shape(P, c, D.front, sk, sk2b, [0.008, 0.008]);
        detail(P, c, 'M-0.016 0.034L-0.016 0.062M0.0 0.036L0.0 0.066M0.016 0.034L0.016 0.062M-0.026 0.022Q0 0.03 0.026 0.022', sk);
      };
      if (o.pose === 'frontClasp') one(g(G, { transform: 'translate(-0.03 0.014) scale(-1 1)' }), shadeOf(skin, 0.14), shadeOf(skin, 0.24));
      one(G, skin, sk2);
      break;
    }
    case 'top': {
      shape(G, c, D.topThumb, skin, sk2, [0, 0.004]);
      shape(G, c, D.top, skin, sk2, [0, 0.008]);
      detail(G, c, 'M0.084 -0.024Q0.09 0.002 0.084 0.026', skin);                                  // knuckles
      detail(G, c, 'M0.1 -0.012L0.12 -0.01M0.102 0.006L0.122 0.008M0.098 0.02L0.114 0.022', skin);  // finger splits
      break;
    }
  }
  return G;
}
export { ell };
