// _paper.ts — what makes it read as paper: the fibre texture, the paper filter (deckle edge, torn white core,
// fibre, lit top edge, drop shadow), soft shadows between pieces, baking, the parallax camera rig and the paper tag.
//
// How a scene is built
//  1. const R = rig(svg, defs, { from: [x, y, zoom], to: [...], dur: DUR })   one slow camera move per shot
//  2. const L = R.layer(0.3)                       a container at parallax depth p (0 = backdrop, 1 = focus plane,
//                                                  > 1 = nearer than focus: moves more, can be blurred)
//  3. const s = R.sheet(L, { lift: 2, torn: 1.4 })  a STATIC paper sheet stack: filtered once, then baked to a bitmap
//     const o = R.obj(L, { lift: 2 })               a LIVE sheet whose shapes change every step (waves, a puppet)
//     const b = R.group(L); R.obj(b, {...}) x N     several static sheets baked into ONE bitmap (sky + bands + sun)
//  4. draw pieces into them with piece() / el(). Rigid movers (clouds, a boat hull, a palm frond) are sheets too:
//     bake them and move the baked group with a transform. Keep live sheets small: filter cost scales with area.
//  main.ts calls bakeAll() after build() and before the first frame (add ?bakelog to time it in the console).
import { el, f, NS } from '../../lib/ink.ts';
import { seeded } from '../../lib/motion.ts';
import { W, H, THEME, clamp, smooth, oval, lighter } from './common.ts';

// ------------------------------------------------------------------ textures (made once, seeded, deterministic)
const TILE = 256; // texture tile size in scene units
let FIBRE_URL = '';

function valueNoise(size: number, cells: number, rnd: () => number): Float32Array {
  const g = Array.from({ length: cells * cells }, () => rnd());
  const out = new Float32Array(size * size);
  const s = (x: number) => x * x * (3 - 2 * x);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const gx = (x / size) * cells, gy = (y / size) * cells;
    const x0 = Math.floor(gx), y0 = Math.floor(gy), fx = s(gx - x0), fy = s(gy - y0);
    const at = (i: number, j: number) => g[((j % cells) * cells) + (i % cells)];
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    out[y * size + x] = (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
  }
  return out;
}

/** Build the fibre texture tile. Call (and await) once before building a scene. */
export async function makeTextures(): Promise<void> {
  const rnd = seeded(2024);
  const r = () => rnd();
  // fibre: mid-grey (neutral for soft-light) with mottling, speckle and short fibres, drawn wrapped so it tiles
  {
    const n = TILE * 2, c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d')!, img = x.createImageData(n, n);
    const m1 = valueNoise(n, 8, r), m2 = valueNoise(n, 32, r);
    for (let i = 0; i < n * n; i++) {
      const v = 128 + (m1[i] - 0.5) * 22 + (m2[i] - 0.5) * 14 + (r() - 0.5) * 16;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = clamp(v, 0, 255); img.data[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    x.lineCap = 'round';
    for (let k = 0; k < 1400; k++) {
      const px = r() * n, py = r() * n, a = r() * Math.PI * 2, len = 4 + r() * 22, bend = (r() - 0.5) * 8;
      const light = r() < 0.55;
      x.strokeStyle = light ? `rgba(255,255,255,${0.10 + r() * 0.16})` : `rgba(40,30,20,${0.05 + r() * 0.08})`;
      x.lineWidth = 0.5 + r() * 0.9;
      for (let ox = -n; ox <= n; ox += n) for (let oy = -n; oy <= n; oy += n) {
        const sx = px + ox, sy = py + oy;
        if (sx < -40 || sx > n + 40 || sy < -40 || sy > n + 40) continue;
        x.beginPath(); x.moveTo(sx, sy);
        x.quadraticCurveTo(sx + Math.cos(a) * len / 2 - Math.sin(a) * bend, sy + Math.sin(a) * len / 2 + Math.cos(a) * bend, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
        x.stroke();
      }
    }
    FIBRE_URL = c.toDataURL('image/jpeg', 0.9);
  }
  { const i = new Image(); i.src = FIBRE_URL; await i.decode(); }
}

// ------------------------------------------------------------------ the paper filter
export interface PaperOpts {
  /** How high the sheet sits above the one behind it, in scene units: sets shadow offset and softness. 0 = no shadow. */
  lift?: number;
  /** Hand-cut irregularity: how far the edge wanders (scene units). ~1.2 for scissor cuts, 2.5–4 for torn sheets. */
  rough?: number;
  /** Width of the white torn core around the sheet (0 = cleanly cut, no fringe). */
  torn?: number;
  /** Depth-of-field blur for sheets far in front of the focus plane (scene units). */
  blur?: number;
  /** Shadow strength 0…1. */
  shade?: number;
  /** Lit top-left edge (the paper's thickness catching the light). */
  rim?: boolean;
  /** Fibre texture on the sheet. */
  tex?: boolean;
  /** Seed: shifts the texture tiles so neighbouring sheets don't share one pattern. */
  seed?: number;
  /** Filter region padding as a fraction of the element's box (default 0.15). */
  pad?: number;
}

let filterCount = 0;
function fe(parent: Element, tag: string, attrs: Record<string, string | number>) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, String(attrs[k]));
  parent.appendChild(n);
  return n;
}
// Fibre source: a big rect in <defs> filled with a pattern of the tile image, referenced by feImage as an element,
// so the tile is sized in scene units and tiles seamlessly at any render scale. Four offset variants inherit the one
// image pattern (keeps the baked SVG strings small).
const srcIds = new Map<number, string>();
function texSource(defs: SVGDefsElement, variant: number): string {
  if (srcIds.has(variant)) return srcIds.get(variant)!;
  if (!srcIds.size) {
    const base = el('pattern', { id: 'pc-fib', patternUnits: 'userSpaceOnUse', width: TILE, height: TILE }, defs);
    el('image', { width: TILE, height: TILE, preserveAspectRatio: 'none' }, base).setAttribute('href', FIBRE_URL);
  }
  const id = `pc-src-${variant}`;
  const pat = el('pattern', { id: id + '-p', patternTransform: `translate(${(variant * 61) % TILE} ${(variant * 113) % TILE})` }, defs);
  pat.setAttribute('href', '#pc-fib');
  el('rect', { id, x: -260, y: -260, width: W + 520, height: H + 520, fill: `url(#${id}-p)` }, defs);
  srcIds.set(variant, id);
  return id;
}

/** Make a paper filter and return its url(#…). */
export function paperFilter(defs: SVGDefsElement, o: PaperOpts = {}): string {
  const id = `pc${filterCount++}`;
  const lift = o.lift ?? 2, rough = o.rough ?? 1.4, torn = o.torn ?? 0, shade = o.shade ?? 0.42, seed = o.seed ?? filterCount, pad = o.pad ?? 0.15;
  const flt = el('filter', { id, x: -pad, y: -pad, width: 1 + 2 * pad, height: 1 + 2 * pad, 'color-interpolation-filters': 'sRGB' }, defs);
  // Edge noise must be feTurbulence: Chrome silently ignores feDisplacementMap when its map comes from feImage.
  fe(flt, 'feTurbulence', { type: 'fractalNoise', baseFrequency: 0.055, numOctaves: 2, seed, result: 'N' });
  fe(flt, 'feDisplacementMap', { in: 'SourceGraphic', in2: 'N', scale: rough, xChannelSelector: 'R', yChannelSelector: 'G', result: 'cut' });
  const merge: string[] = [];
  let silhouette = 'cut';
  if (torn > 0) {
    fe(flt, 'feTurbulence', { type: 'fractalNoise', baseFrequency: 0.32, numOctaves: 1, seed: seed + 7, result: 'N2' });
    fe(flt, 'feMorphology', { in: 'cut', operator: 'dilate', radius: torn, result: 'fat' });
    fe(flt, 'feDisplacementMap', { in: 'fat', in2: 'N2', scale: torn * 2.4, xChannelSelector: 'R', yChannelSelector: 'G', result: 'fatR' });
    fe(flt, 'feFlood', { 'flood-color': THEME.fringe, result: 'fc' });
    fe(flt, 'feComposite', { in: 'fc', in2: 'fatR', operator: 'in', result: 'fringe' });
    silhouette = 'fatR';
  }
  if (lift > 0) {
    const s = THEME.shadow, rgb = [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
    fe(flt, 'feGaussianBlur', { in: silhouette, stdDeviation: f(0.35 + lift * 0.55), result: 'sb' });
    fe(flt, 'feOffset', { in: 'sb', dx: f(lift * 0.45), dy: f(lift * 0.9), result: 'so' });
    fe(flt, 'feColorMatrix', { in: 'so', type: 'matrix', values: `0 0 0 0 ${rgb[0].toFixed(3)} 0 0 0 0 ${rgb[1].toFixed(3)} 0 0 0 0 ${rgb[2].toFixed(3)} 0 0 0 ${shade} 0`, result: 'shadow' });
    merge.push('shadow');
  }
  if (torn > 0) merge.push('fringe');
  if (o.tex !== false) {
    fe(flt, 'feImage', { result: 'F' }).setAttribute('href', '#' + texSource(defs, (seed + 1) % 4));
    fe(flt, 'feBlend', { in: 'F', in2: 'cut', mode: 'soft-light', result: 'tx' });
    fe(flt, 'feComposite', { in: 'tx', in2: 'cut', operator: 'in', result: 'tex' });
    merge.push('tex');
  } else merge.push('cut');
  if (o.rim !== false) {
    fe(flt, 'feOffset', { in: 'cut', dx: 0.7, dy: 0.9, result: 'co' });
    fe(flt, 'feComposite', { in: 'cut', in2: 'co', operator: 'out', result: 'rimA' });
    fe(flt, 'feColorMatrix', { in: 'rimA', type: 'matrix', values: '0 0 0 0 1 0 0 0 0 1 0 0 0 0 0.97 0 0 0 0.32 0', result: 'rim' });
    merge.push('rim');
  }
  const m = fe(flt, 'feMerge', { result: 'all' });
  merge.forEach((r) => fe(m, 'feMergeNode', { in: r }));
  if (o.blur) fe(flt, 'feGaussianBlur', { in: 'all', stdDeviation: o.blur });
  return `url(#${id})`;
}

// ------------------------------------------------------------------ pieces: paper shapes with their own soft shadow
let softUrl = '';
function soft(defs: SVGDefsElement) {
  if (!softUrl) {
    const flt = el('filter', { id: 'pc-soft', x: -0.4, y: -0.4, width: 1.8, height: 1.8 }, defs);
    fe(flt, 'feGaussianBlur', { stdDeviation: 0.9 });
    softUrl = 'url(#pc-soft)';
  }
  return softUrl;
}
export interface Piece { g: SVGGElement; p: SVGPathElement; d(d: string): Piece; fill(c: string): Piece }
/** A paper piece. sh > 0 gives it a soft shadow on the pieces below it in the same layer (pieces stacked
 *  inside one sheet stack: streaks on a cliff, a sleeve over a dress). Shadow falls down-right. */
export function piece(parent: Element, defs: SVGDefsElement, fill: string, sh = 0, d?: string): Piece {
  const g = el('g', {}, parent);
  const s = sh > 0 ? el('path', { fill: THEME.shadow, opacity: 0.3, transform: `translate(${f(sh * 0.5)} ${f(sh)})`, filter: soft(defs) }, g) : null;
  const p = el('path', { fill }, g);
  const api: Piece = {
    g, p,
    d(v) { p.setAttribute('d', v); if (s) s.setAttribute('d', v); return api; },
    fill(c) { p.setAttribute('fill', c); return api; },
  };
  if (d) api.d(d);
  return api;
}

// ------------------------------------------------------------------ baking static sheets to bitmaps
// Filters are what make it look like paper, and what make it slow: a dozen full-frame filters cost seconds per
// frame. Anything that doesn't change shape is rendered once, with its filter, into a bitmap (an SVG-as-image
// drawn to a canvas), then shown as an <image>. Moving it, rotating it slightly or zooming the camera costs nothing.
const pending: { g: SVGGElement; scale: number }[] = [];
/** Mark a filtered group to be baked before the first frame. scale = bitmap pixels per scene unit. */
export function baked<T extends SVGGElement>(g: T, scale = 2.4): T { pending.push({ g, scale }); return g; }

export async function bakeAll(defs: SVGDefsElement): Promise<void> {
  const ser = new XMLSerializer();
  const defsStr = ser.serializeToString(defs);
  const LOG = location.search.includes('bakelog'), T0 = performance.now(), log: string[] = [];
  for (const { g, scale } of pending.splice(0)) {
    let tt = performance.now();
    const lap = (k: string) => { const n = performance.now(); log.push(`${k}:${(n - tt).toFixed(0)}`); tt = n; };
    const bb = g.getBBox(), pad = 36;
    const x = Math.floor(bb.x - pad), y = Math.floor(bb.y - pad), w = Math.ceil(bb.width + 2 * pad), h = Math.ceil(bb.height + 2 * pad);
    const pw = Math.round(w * scale), ph = Math.round(h * scale);
    const clone = g.cloneNode(true) as SVGGElement;
    clone.removeAttribute('transform');
    const src = `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${pw}" height="${ph}" viewBox="${x} ${y} ${w} ${h}">${defsStr}${ser.serializeToString(clone)}</svg>`;
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
    await img.decode(); lap('decode');
    const c = document.createElement('canvas'); c.width = pw; c.height = ph;
    c.getContext('2d')!.drawImage(img, 0, 0, pw, ph);
    URL.revokeObjectURL(img.src); lap('draw');
    // show the canvas itself through a foreignObject: no PNG encode/decode round trip
    while (g.firstChild) g.removeChild(g.firstChild);
    g.removeAttribute('filter');
    const fo = el('foreignObject', { x, y, width: w, height: h }, g);
    c.style.cssText = 'display:block;width:100%;height:100%';
    fo.appendChild(c); lap(`fo ${w}x${h}|`);
  }
  if (LOG) console.error(`bake total ${(performance.now() - T0).toFixed(0)}ms defs ${defsStr.length} :: ` + log.join(' '));
}

// ------------------------------------------------------------------ the parallax camera rig
export interface Rig {
  /** A container at parallax depth p (no filter of its own). */
  layer(p: number): SVGGElement;
  /** A static paper sheet stack inside a layer: filtered, then baked. Move/rotate it with a transform if needed. */
  sheet(parent: Element, o?: PaperOpts, scale?: number): SVGGElement;
  /** A baked container with no filter of its own: put several filtered sheets (R.obj) inside and they are all baked
   *  into ONE bitmap. Fewer, bigger bitmaps = less overdraw per frame. */
  group(parent: Element, scale?: number): SVGGElement;
  /** A live paper sheet: filtered every frame (shapes that change). Keep it small. o = null for no filter. */
  obj(parent: Element, o?: PaperOpts | null): SVGGElement;
  draw(t: number): void;
}
/** from/to: [x, y, zoom]. x, y = how far the camera travels in scene units at the focus plane (depth 1). */
export function rig(svg: SVGSVGElement, defs: SVGDefsElement, cam: { from: number[]; to: number[]; dur: number }): Rig {
  const layers: { g: SVGGElement; p: number }[] = [];
  return {
    layer(p) { const g = el('g', {}, svg); layers.push({ g, p }); return g; },
    sheet(parent, o = {}, scale) { return baked(el('g', { filter: paperFilter(defs, o) }, parent), scale); },
    group(parent, scale) { return baked(el('g', {}, parent), scale); },
    obj(parent, o = {}) { return el('g', o ? { filter: paperFilter(defs, o) } : {}, parent); },
    draw(t) {
      const lin = clamp(t / cam.dur, 0, 1), u = smooth(0, 1, lin) * 0.6 + lin * 0.4;
      const x = cam.from[0] + (cam.to[0] - cam.from[0]) * u, y = cam.from[1] + (cam.to[1] - cam.from[1]) * u, z = cam.from[2] + (cam.to[2] - cam.from[2]) * u;
      for (const L of layers) {
        const s = 1 + (z - 1) * L.p;
        L.g.setAttribute('transform', `translate(${W / 2} ${H / 2}) scale(${s.toFixed(4)}) translate(${f(-W / 2 - x * L.p)} ${f(-H / 2 - y * L.p)})`);
      }
    },
  };
}

// ------------------------------------------------------------------ vignette
/** Warm vignette over the whole frame (screen space, static, cheap): the corners of a lit diorama fall off. */
export function vignette(svg: SVGSVGElement, defs: SVGDefsElement, strength = 0.32) {
  const gr = el('radialGradient', { id: 'pc-vig', cx: 0.5, cy: 0.46, r: 0.75 }, defs);
  el('stop', { offset: 0.55, 'stop-color': THEME.shadow, 'stop-opacity': 0 }, gr);
  el('stop', { offset: 1, 'stop-color': THEME.shadow, 'stop-opacity': strength }, gr);
  el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#pc-vig)', 'pointer-events': 'none' }, svg);
}

// ------------------------------------------------------------------ paper price tag
/** A luggage tag cut from the tag colour, on a string. It drops in at t0 on a spring, swings on its pin and settles.
 *  Add it LAST (after all layers) and call draw(t, dt) every frame. Keep y between 260 and 640. The card is baked;
 *  the printed text sits on top of it, crisp. */
export function paperTag(svg: SVGSVGElement, defs: SVGDefsElement, o: { text: string; x: number; y: number; t0: number; rot?: number; size?: number; sub?: string }) {
  const size = o.size ?? 56, rot0 = o.rot ?? -6;
  const outer = el('g', {}, svg);
  const swing = el('g', {}, outer);
  const str = el('path', { fill: 'none', stroke: THEME.ink, 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: 0.85 }, swing);
  const card = baked(el('g', { filter: paperFilter(defs, { lift: 5, rough: 0.9, shade: 0.5, seed: 91 }) }, swing), 3);
  const w = Math.max(o.text.length, (o.sub?.length ?? 0) * 0.42) * size * 0.62 + size * 1.5, h = size * 1.3 + (o.sub ? size * 0.5 : 0);
  const x0 = -w / 2, y0 = -h / 2, ch = h * 0.28, hx = x0 + size * 0.42, hr = size * 0.1;
  // body with the punched hole cut out (even-odd), plus a reinforcement ring
  el('path', { d: `M${f(x0 + ch)} ${f(y0)} L${f(-x0)} ${f(y0)} L${f(-x0)} ${f(-y0)} L${f(x0 + ch)} ${f(-y0)} L${f(x0)} ${f(-y0 - ch)} L${f(x0)} ${f(y0 + ch)}Z ` + oval(hx, 0, hr, hr), fill: THEME.tagBg, 'fill-rule': 'evenodd' }, card);
  el('path', { d: oval(hx, 0, size * 0.2, size * 0.2) + oval(hx, 0, hr, hr), fill: lighter(THEME.tagBg, 0.6), 'fill-rule': 'evenodd' }, card);
  const txt = (s: string, y: number, sz: number) => {
    const t = el('text', { x: f(size * 0.32), y: f(y), 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': THEME.tagFont, 'font-weight': THEME.tagWeight, 'font-size': sz, fill: THEME.tagText }, swing);
    t.textContent = s;
  };
  txt(o.text, o.sub ? -size * 0.24 : 0, size);
  if (o.sub) txt(o.sub, size * 0.56, size * 0.4);
  str.setAttribute('d', `M${f(hx)} 0 C${f(hx - 14)} ${f(-6)} ${f(hx - 26)} ${f(-26)} ${f(hx - 30)} ${f(-50)}`);
  let a = 0, v = 0, sc = 0, sv = 0, started = false;
  return {
    draw(t: number, dt: number) {
      if (o.t0 < 0 || t < o.t0) { outer.setAttribute('opacity', '0'); return; }
      outer.setAttribute('opacity', '1');
      if (!started) { started = true; sc = 0.35; sv = 9; a = 0.22; v = 0; }
      // scale: snappy spring with a little overshoot; swing: pendulum around the hole
      sv += (260 * (1 - sc) - 16 * sv) * dt; sc += sv * dt;
      v += (-a * 38 - v * 3.2) * dt; a += v * dt;
      outer.setAttribute('transform', `translate(${f(o.x)} ${f(o.y)}) scale(${sc.toFixed(4)})`);
      swing.setAttribute('transform', `translate(${f(hx)} 0) rotate(${f(rot0 + (a * 180) / Math.PI)}) translate(${f(-hx)} 0)`);
    },
  };
}
