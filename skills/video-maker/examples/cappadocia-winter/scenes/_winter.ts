// _winter.ts — Cappadocia-in-winter props for the paper cut-out style: fairy chimneys (tuff cone, hard dark cap,
// snow on the cap and at the foot, optional carved doors and windows), snowy valley ridges with eroded gullies,
// torn sky bands, bare poplars, hot-air balloons (gored envelope, basket, live burner flame) and snowfall.
// Static props draw into a sheet (baked). Moving props are baked groups moved by transform.
import { el, f } from '../../lib/ink.ts';
import { THEME, tone, darker, lighter, smoothPath, oval, type P } from './common.ts';
import { piece } from './_paper.ts';
import { strip, capsule } from './_props.ts';

type D = SVGDefsElement;
export const SNOW = THEME.sand;                       // fresh snow
export const SNOW_SH = tone(THEME.sand, THEME.water, 0.42); // snow in shade (cool blue)
export const SNOW_MID = tone(THEME.sand, THEME.water, 0.18);
export const CAP = '#6E5853';                          // hard basalt-like cap rock
let uid = 0;

/** Torn sky bands from skyTop to skyLow, down to the horizon hz. Pass an R.group container. */
export const SKY_MID = '#EFA9A6'; // rose band between the lavender top and the peach horizon
export function skyBands(R: { obj: (p: Element, o?: any) => SVGGElement }, g: Element, hz: number, ys: number[], top = THEME.skyTop, low = THEME.skyLow, seed = 10, mid: string | null = SKY_MID) {
  const grad = (u: number) => !mid ? tone(top, low, u) : u < 0.5 ? tone(top, mid, u * 2) : tone(mid, low, (u - 0.5) * 2);
  const base = R.obj(g, { lift: 0, rough: 0, rim: false, tex: true, seed });
  el('rect', { x: -140, y: -160, width: 820, height: hz + 260, fill: top }, base);
  ys.forEach((y, i) => {
    const b = R.obj(g, { lift: 1.3, rough: 3.2, torn: 1.0, shade: 0.22, seed: seed + 1 + i });
    const yb = i < ys.length - 1 ? ys[i + 1] + 24 : hz + 40;
    el('path', { d: strip(y, yb, 5 + (i % 3), 230 + i * 40, i * 1.9, -130, 670), fill: grad(0.12 + (i / Math.max(1, ys.length - 1)) * 0.88) }, b);
  });
}

/** Fairy chimney: a tuff cone narrowing to a neck under a hard dark cap; snow on the cap and drifted at its foot.
 *  (x, y) = centre of the base. lit: which side the low sun lights. detail: strata bands and streaks.
 *  holes: carved openings [dx, dy, w, h] relative to the base centre (dy negative = up). glow: colour for lit windows. */
export function chimney(parent: Element, defs: D, o: {
  x: number; y: number; h: number; w: number; lit?: 'left' | 'right'; rock?: string; detail?: boolean; cap?: number;
  snow?: number; holes?: [number, number, number, number][]; glow?: string | null; lean?: number; seed?: number; foot?: boolean;
}) {
  const g = el('g', {}, parent);
  const rock = o.rock ?? THEME.rock, lit = o.lit ?? 'left', s = o.seed ?? 1, lean = o.lean ?? 0;
  const { x, y, h, w } = o;
  const wob = (k: number) => Math.sin(k * 2.3 + s * 1.7) * w * 0.05;
  const L: P[] = [[x - w, y + 4], [x - w * 0.72 + wob(1), y - h * 0.16], [x - w * 0.5 + wob(2), y - h * 0.36], [x - w * 0.36 + wob(3), y - h * 0.58], [x - w * 0.28 + lean * 0.7, y - h * 0.8], [x - w * 0.22 + lean, y - h * 0.97]];
  const Rr: P[] = [[x + w * 0.22 + lean, y - h * 0.97], [x + w * 0.27 + lean * 0.7, y - h * 0.8], [x + w * 0.37 - wob(4), y - h * 0.56], [x + w * 0.52 - wob(5), y - h * 0.34], [x + w * 0.74 - wob(6), y - h * 0.14], [x + w, y + 4]];
  const body = smoothPath([...L, ...Rr], true, 0.8);
  piece(g, defs, rock, 1.6, body);
  const id = `cw-ch${uid++}`;
  const clip = el('clipPath', { id }, defs); el('path', { d: body }, clip);
  const cg = el('g', { 'clip-path': `url(#${id})` }, g);
  // shade side
  const sd = lit === 'left' ? 1 : -1;
  piece(cg, defs, tone(darker(rock, 0.22), THEME.far, 0.35), 1.2, smoothPath([[x + sd * w * 0.08 + lean, y - h * 1.05], [x + sd * (w + 30), y - h * 1.05], [x + sd * (w + 30), y + 20], [x + sd * w * 0.3, y + 20], [x + sd * w * 0.12, y - h * 0.45]]));
  if (o.detail !== false && w > 70) {
    // strata: thin wavy bands of lighter and darker ash, the layers the cone was cut from
    for (let i = 1; i < 5; i++) {
      const yy = y - h * (i / 5.6) + wob(i + 20) * 2, th = 1.6 + (i % 3) * 1.4;
      const c = i % 2 ? lighter(rock, 0.16) : darker(rock, 0.06);
      piece(cg, defs, c, 0.5, `M${f(x - w - 10)} ${f(yy)} Q${f(x)} ${f(yy - 6 + (i % 2) * 12)} ${f(x + w + 10)} ${f(yy + 2)} L${f(x + w + 10)} ${f(yy + th)} Q${f(x)} ${f(yy + th - 6 + (i % 2) * 12)} ${f(x - w - 10)} ${f(yy + th + 1)}Z`);
    }
  }
  // carved openings (doors, windows, dovecote holes)
  for (const [dx, dy, ww, hh] of o.holes ?? []) {
    const hx = x + dx, hy = y + dy;
    const arch = `M${f(hx - ww / 2)} ${f(hy)} L${f(hx - ww / 2)} ${f(hy - hh + ww / 2)} A${f(ww / 2)} ${f(ww / 2)} 0 0 1 ${f(hx + ww / 2)} ${f(hy - hh + ww / 2)} L${f(hx + ww / 2)} ${f(hy)}Z`;
    piece(cg, defs, lighter(rock, 0.25), 0, `M${f(hx - ww / 2 - 2)} ${f(hy + 2)} L${f(hx - ww / 2 - 2)} ${f(hy - hh + ww / 2)} A${f(ww / 2 + 2)} ${f(ww / 2 + 2)} 0 0 1 ${f(hx + ww / 2 + 2)} ${f(hy - hh + ww / 2)} L${f(hx + ww / 2 + 2)} ${f(hy + 2)}Z`);
    piece(cg, defs, o.glow ?? darker(rock, 0.6), 0.8, arch);
    if (o.glow) { const iw = ww * 0.5, ih = hh * 0.62; piece(cg, defs, lighter(o.glow, 0.5), 0, `M${f(hx - iw / 2)} ${f(hy)} L${f(hx - iw / 2)} ${f(hy - ih + iw / 2)} A${f(iw / 2)} ${f(iw / 2)} 0 0 1 ${f(hx + iw / 2)} ${f(hy - ih + iw / 2)} L${f(hx + iw / 2)} ${f(hy)}Z`); }
  }
  // the hard cap and its snow
  const cw = (o.cap ?? 0.4) * w, cx = x + lean, cy = y - h * 0.97;
  piece(g, defs, darker(CAP, 0.18), 1.2, smoothPath([[cx - cw, cy + 4], [cx - cw * 0.9, cy - cw * 0.28], [cx - cw * 0.35, cy - cw * 0.5], [cx + cw * 0.4, cy - cw * 0.46], [cx + cw * 0.95, cy - cw * 0.22], [cx + cw, cy + 4], [cx, cy + cw * 0.18]]));
  piece(g, defs, CAP, 0, smoothPath([[cx - cw * 0.92, cy - 1], [cx - cw * 0.8, cy - cw * 0.3], [cx - cw * 0.3, cy - cw * 0.48], [cx + cw * 0.1, cy - cw * 0.46], [cx - cw * 0.2, cy - cw * 0.2], [cx - cw * 0.6, cy]]));
  const sn = o.snow ?? 1;
  if (sn > 0) {
    const top = cy - cw * 0.44, sh = cw * 0.38 * sn;
    const snowCap = smoothPath([[cx - cw * 1.05, cy - cw * 0.16], [cx - cw * 0.95, top - sh * 0.4], [cx - cw * 0.5, top - sh * 0.95], [cx, top - sh * 1.15], [cx + cw * 0.5, top - sh * 0.9], [cx + cw * 0.98, top - sh * 0.3], [cx + cw * 1.06, cy - cw * 0.12], [cx + cw * 0.7, cy - cw * 0.02], [cx + cw * 0.6, cy + cw * 0.12], [cx + cw * 0.45, cy - cw * 0.05], [cx - cw * 0.2, cy - cw * 0.08], [cx - cw * 0.55, cy + cw * 0.08], [cx - cw * 0.7, cy - cw * 0.06]]);
    piece(g, defs, SNOW, 1.4, snowCap);
    piece(g, defs, SNOW_SH, 0, smoothPath(lit === 'left'
      ? [[cx + cw * 0.15, top - sh * 1.0], [cx + cw * 0.6, top - sh * 0.8], [cx + cw * 1.0, top - sh * 0.2], [cx + cw * 1.04, cy - cw * 0.13], [cx + cw * 0.5, cy - cw * 0.12], [cx + cw * 0.35, top - sh * 0.3]]
      : [[cx - cw * 0.15, top - sh * 1.0], [cx - cw * 0.6, top - sh * 0.8], [cx - cw * 1.0, top - sh * 0.2], [cx - cw * 1.04, cy - cw * 0.13], [cx - cw * 0.5, cy - cw * 0.12], [cx - cw * 0.35, top - sh * 0.3]]));
  }
  // snow drifted at its foot
  if (o.foot !== false) {
    const fy = y + 2, fw = w * 1.25;
    piece(g, defs, SNOW, 1.2, smoothPath([[x - fw, fy + 8], [x - fw * 0.8, fy - h * 0.05], [x - fw * 0.45, fy - h * 0.09], [x - fw * 0.1, fy - h * 0.05], [x + fw * 0.3, fy - h * 0.1], [x + fw * 0.75, fy - h * 0.05], [x + fw, fy + 8]]));
  }
  return g;
}

/** A snowy valley ridge: tuff wall with rounded eroded ribs, snow along the top and in the gullies.
 *  top: the crest points left to right; yb: bottom. */
export function ridge(parent: Element, defs: D, o: { top: P[]; yb: number; rock?: string; snow?: number; ribs?: number; rnd: () => number; lit?: 'left' | 'right' }) {
  const g = el('g', {}, parent);
  const rock = o.rock ?? THEME.rock, sn = o.snow ?? 10;
  const x0 = o.top[0][0], x1 = o.top[o.top.length - 1][0];
  const outline = smoothPath(o.top, false) + ` L${f(x1)} ${f(o.yb)} L${f(x0)} ${f(o.yb)}Z`;
  piece(g, defs, rock, 1.8, outline);
  const id = `cw-rd${uid++}`;
  const clip = el('clipPath', { id }, defs); el('path', { d: outline }, clip);
  const cg = el('g', { 'clip-path': `url(#${id})` }, g);
  const yAt = (x: number) => { for (let i = 0; i < o.top.length - 1; i++) { const [ax, ay] = o.top[i], [bx, by] = o.top[i + 1]; if (x >= ax && x <= bx) return ay + (by - ay) * ((x - ax) / (bx - ax)); } return o.top[0][1]; };
  // eroded ribs: rounded vertical sheets alternating light and shade, each topped by snow in its gully
  const n = o.ribs ?? 9;
  for (let i = 0; i < n; i++) {
    const xc = x0 + ((i + 0.5) / n) * (x1 - x0) + (o.rnd() - 0.5) * 18, ww = ((x1 - x0) / n) * (0.55 + o.rnd() * 0.3);
    const yt = yAt(xc) + 10 + o.rnd() * 20, yb2 = o.yb + 10;
    const lightSide = (o.lit ?? 'left') === 'left' ? -1 : 1;
    piece(cg, defs, tone(darker(rock, 0.2), THEME.far, 0.35), 0.8, smoothPath([[xc, yt], [xc - lightSide * ww * 0.5, yt + (yb2 - yt) * 0.35], [xc - lightSide * ww * 0.6, yb2], [xc + lightSide * ww * 0.05, yb2], [xc + lightSide * ww * 0.05, yt + (yb2 - yt) * 0.4]]));
    piece(cg, defs, lighter(rock, 0.18), 0.6, smoothPath([[xc + lightSide * ww * 0.12, yt + 6], [xc + lightSide * ww * 0.45, yt + (yb2 - yt) * 0.4], [xc + lightSide * ww * 0.5, yb2], [xc + lightSide * ww * 0.2, yb2], [xc + lightSide * ww * 0.18, yt + (yb2 - yt) * 0.3]]));
    // snow streak down the gully
    const len = 10 + o.rnd() * 22;
    piece(cg, defs, tone(SNOW_MID, rock, 0.35), 0.3, `M${f(xc - 3)} ${f(yt - 4)} Q${f(xc - 1)} ${f(yt + len * 0.6)} ${f(xc + 0.5)} ${f(yt + len)} Q${f(xc + 2.5)} ${f(yt + len * 0.5)} ${f(xc + 3)} ${f(yt - 4)}Z`);
  }
  // the snow blanket along the crest, with drips
  const pts: P[] = o.top.map(([x, y]) => [x, y - 2]);
  const under: P[] = o.top.slice().reverse().map(([x, y], i) => [x, y + sn * (0.6 + 0.5 * Math.abs(Math.sin(i * 2.1 + x * 0.05)))]);
  piece(g, defs, SNOW, 1.4, smoothPath([...pts, ...under], true, 0.9));
  piece(g, defs, SNOW_SH, 0, smoothPath([...o.top.map(([x, y]): P => [x, y + sn * 0.45]), ...o.top.slice().reverse().map(([x, y], i): P => [x, y + sn * (0.6 + 0.5 * Math.abs(Math.sin((o.top.length - 1 - i) * 2.1 + x * 0.05))) - 0.5])], true, 0.9));
  return g;
}

/** Snowy ground: a soft white field from y down, with gentle drifts and cool shade hollows. */
export function snowField(parent: Element, defs: D, y: number, yb: number, rnd: () => number, amp = 6) {
  const g = el('g', {}, parent);
  piece(g, defs, SNOW, 2, strip(y, yb, amp, 260, rnd() * 6, -160, 700));
  for (let i = 0; i < 9; i++) {
    const cx = -40 + rnd() * 620, cy = y + 24 + (i / 9) * Math.min(260, yb - y - 40) + rnd() * 16, rx = 60 + rnd() * 90;
    piece(g, defs, tone(SNOW, THEME.water, 0.2 + rnd() * 0.12), 0.6, `M${f(cx - rx)} ${f(cy)} Q${f(cx - rx * 0.2)} ${f(cy - 12)} ${f(cx + rx)} ${f(cy + 2)} Q${f(cx)} ${f(cy + 5)} ${f(cx - rx)} ${f(cy)}Z`);
    piece(g, defs, SNOW, 0, `M${f(cx - rx * 0.8)} ${f(cy - 1)} Q${f(cx - rx * 0.2)} ${f(cy - 10)} ${f(cx + rx * 0.7)} ${f(cy - 1)} Q${f(cx - rx * 0.1)} ${f(cy - 5)} ${f(cx - rx * 0.8)} ${f(cy - 1)}Z`);
  }
  return g;
}

/** Bare winter poplar: tall narrow trunk with upswept twigs. Base at (x, y). */
export function poplar(parent: Element, defs: D, x: number, y: number, h: number, rnd: () => number, c = darker(THEME.wood, 0.25)) {
  const g = el('g', {}, parent);
  let d = capsule([x, y], [x + (rnd() - 0.5) * 4, y - h], 2.4, 0.8);
  for (let i = 0; i < 14; i++) {
    const t = 0.18 + (i / 14) * 0.78, by = y - h * t, side = i % 2 ? 1 : -1, len = h * (0.22 - t * 0.12) * (0.7 + rnd() * 0.5);
    d += ' ' + capsule([x, by], [x + side * len * 0.35, by - len], 1.1 - t * 0.5, 0.4);
  }
  piece(g, defs, c, 0.8, d);
  piece(g, defs, SNOW, 0.6, oval(x, y + 1, 10, 3));
  return g;
}

/** Hot-air balloon, mouth at (0, 0) after you translate it; envelope radius r. Colours alternate per gore.
 *  The envelope, skirt, ropes and basket go into `parent` (bake it, then move it); the burner flame is returned as a
 *  live piece in `flameParent` (same transform) with set(k) to size it 0…1. */
export function balloon(parent: Element, flameParent: Element | null, defs: D, o: { r: number; cols: string[]; gores?: number; band?: string; people?: number }) {
  const g = el('g', {}, parent);
  const r = o.r, cy = -r * 1.42; // envelope centre relative to the mouth
  const hw = (y: number) => { // half-width of the envelope at height y (relative to centre)
    if (y <= r * 0.25) return Math.sqrt(Math.max(0, r * r - y * y));
    const k = (y - r * 0.25) / (r * 1.17), w0 = Math.sqrt(r * r - (r * 0.25) ** 2);
    return w0 + (r * 0.24 - w0) * (k ** 1.2) - Math.sin(k * Math.PI) * r * 0.04;
  };
  const N = 28, ys: number[] = [];
  for (let i = 0; i <= N; i++) ys.push(-r + (i / N) * (r * 2.42));
  const lon = (u: number) => ys.map((y): P => [u * hw(y), cy + y]);
  const env = smoothPath([...lon(-1), ...lon(1).reverse()], true, 0.9);
  const shadow = el('g', {}, g);
  piece(shadow, defs, darker(o.cols[0], 0.2), 1.8, env);
  const id = `cw-bl${uid++}`;
  const clip = el('clipPath', { id }, defs); el('path', { d: env }, clip);
  const cg = el('g', { 'clip-path': `url(#${id})` }, g);
  const G = o.gores ?? 8;
  for (let k = 0; k < G; k++) {
    const a0 = -Math.PI / 2 + (k / G) * Math.PI, a1 = -Math.PI / 2 + ((k + 1) / G) * Math.PI;
    const u0 = Math.sin(a0), u1 = Math.sin(a1);
    const d = smoothPath([...lon(u0), ...lon(u1).reverse()], true, 0.9);
    const lightK = 1 - (k + 0.5) / G; // lit from the left
    piece(cg, defs, tone(o.cols[k % o.cols.length], lightK > 0.5 ? '#FFF8EC' : '#2A1E26', Math.abs(lightK - 0.55) * 0.32), 0.6, d);
  }
  // a band round the equator and a highlight
  if (o.band) piece(cg, defs, o.band, 0.8, `M${-r * 1.2} ${f(cy + r * 0.32)} Q0 ${f(cy + r * 0.46)} ${r * 1.2} ${f(cy + r * 0.32)} L${r * 1.2} ${f(cy + r * 0.46)} Q0 ${f(cy + r * 0.6)} ${-r * 1.2} ${f(cy + r * 0.46)}Z`);
  piece(cg, defs, '#FFFFFF', 0, oval(-r * 0.42, cy - r * 0.42, r * 0.16, r * 0.3)).p.setAttribute('opacity', '0.28');
  // skirt at the mouth
  piece(g, defs, darker(o.cols[0], 0.35), 0.6, `M${f(-r * 0.25)} ${f(-r * 0.02)} L${f(r * 0.25)} ${f(-r * 0.02)} L${f(r * 0.2)} ${f(r * 0.12)} L${f(-r * 0.2)} ${f(r * 0.12)}Z`);
  // ropes and basket
  const by = r * 0.55, bw = r * 0.2, bh = r * 0.18;
  const ropes = el('path', { d: `M${f(-r * 0.2)} ${f(r * 0.1)} L${f(-bw)} ${f(by)} M${f(r * 0.2)} ${f(r * 0.1)} L${f(bw)} ${f(by)} M${f(-r * 0.07)} ${f(r * 0.1)} L${f(-bw * 0.35)} ${f(by)} M${f(r * 0.07)} ${f(r * 0.1)} L${f(bw * 0.35)} ${f(by)}`, stroke: darker(THEME.wood, 0.45), 'stroke-width': Math.max(0.5, r * 0.018), fill: 'none' }, g);
  ropes.setAttribute('opacity', '0.9');
  // tiny passengers' heads over the rim
  const ppl = o.people ?? 0;
  for (let i = 0; i < ppl; i++) {
    const px = -bw * 0.6 + (i + 0.5) * (bw * 1.2 / ppl);
    piece(g, defs, i % 2 ? '#3E4A66' : THEME.accent, 0.4, `M${f(px - r * 0.045)} ${f(by + 1)} Q${f(px)} ${f(by - r * 0.07)} ${f(px + r * 0.045)} ${f(by + 1)}Z`);
    piece(g, defs, i % 2 ? darker(THEME.skin, 0.2) : THEME.skin, 0.4, oval(px, by - r * 0.085, r * 0.03, r * 0.033));
  }
  piece(g, defs, THEME.wood, 1, `M${f(-bw)} ${f(by)} L${f(bw)} ${f(by)} L${f(bw * 0.9)} ${f(by + bh)} L${f(-bw * 0.9)} ${f(by + bh)}Z`);
  piece(g, defs, lighter(THEME.wood, 0.3), 0, `M${f(-bw - 1)} ${f(by - 1)} L${f(bw + 1)} ${f(by - 1)} L${f(bw + 1)} ${f(by + bh * 0.22)} L${f(-bw - 1)} ${f(by + bh * 0.22)}Z`);
  piece(g, defs, darker(THEME.wood, 0.2), 0, `M${f(-bw * 0.3)} ${f(by + bh * 0.3)} L${f(-bw * 0.26)} ${f(by + bh)} M${f(bw * 0.3)} ${f(by + bh * 0.3)} L${f(bw * 0.26)} ${f(by + bh)}`);
  // burner flame (live, unfiltered)
  let set = (_k: number) => {};
  if (flameParent) {
    const fg = el('g', {}, flameParent);
    const outer = el('path', { fill: '#FF9A3C', opacity: 0.95 }, fg), inner = el('path', { fill: '#FFE9A8' }, fg);
    set = (k: number) => {
      const fh = r * (0.08 + 0.3 * k), fw = r * (0.05 + 0.04 * k), yb = r * 0.2;
      outer.setAttribute('d', `M${f(-fw)} ${f(yb)} Q${f(-fw * 1.1)} ${f(yb - fh * 0.5)} 0 ${f(yb - fh)} Q${f(fw * 1.1)} ${f(yb - fh * 0.5)} ${f(fw)} ${f(yb)}Z`);
      inner.setAttribute('d', `M${f(-fw * 0.5)} ${f(yb)} Q${f(-fw * 0.55)} ${f(yb - fh * 0.35)} 0 ${f(yb - fh * 0.62)} Q${f(fw * 0.55)} ${f(yb - fh * 0.35)} ${f(fw * 0.5)} ${f(yb)}Z`);
      fg.setAttribute('opacity', k < 0.04 ? '0' : '1');
    };
    set(0);
  }
  return { g, set };
}

/** Snowfall: little cut-paper flakes (live, no filter). step(t) moves them; seeded and deterministic. */
export function snowfall(parent: Element, rnd: () => number, n: number, o: { x0?: number; x1?: number; y0?: number; y1?: number; size?: number; speed?: number; drift?: number; c?: string; op?: number } = {}) {
  const x0 = o.x0 ?? -40, x1 = o.x1 ?? 580, y0 = o.y0 ?? -40, y1 = o.y1 ?? 1000, size = o.size ?? 2.2, sp = o.speed ?? 40, dr = o.drift ?? 8;
  const flakes = Array.from({ length: n }, () => ({ x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0), s: size * (0.5 + rnd()), v: sp * (0.6 + rnd() * 0.8), ph: rnd() * 6.28, n: el('path', { fill: o.c ?? '#FFFFFF', opacity: (o.op ?? 0.9) * (0.6 + rnd() * 0.4) }, parent) }));
  return (t: number) => flakes.forEach((fl) => {
    const yy = y0 + (((fl.y - y0) + fl.v * t) % (y1 - y0)), xx = fl.x + Math.sin(t * 0.9 + fl.ph) * dr + t * dr * 0.4;
    const s = fl.s;
    fl.n.setAttribute('d', `M${f(xx - s)} ${f(yy)} L${f(xx - s * 0.2)} ${f(yy - s * 0.8)} L${f(xx + s)} ${f(yy - s * 0.1)} L${f(xx + s * 0.3)} ${f(yy + s * 0.9)}Z`);
  });
}
