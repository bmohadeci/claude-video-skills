// _poster.ts — the travel-poster kit: print texture, banded skies, sun rays, flat clouds, karst towers,
// reflections, glints, palms and birds. Everything is a flat filled shape: no strokes as outlines, ever.
// Colours always come in from the scene (mixed from THEME with tone()), so a re-theme reaches every prop.
import { el, f, W, H, THEME, tone, smoothPath, poly, oval, clamp, type P } from './common.ts';
import { spring, seeded, type Spring } from '../../lib/motion.ts';

export interface Kit { defs: SVGDefsElement }

/** The print filter, applied by CSS to the whole <svg> (badge included): edges displaced by fine noise
 *  (screen-printed, not vector-crisp) and a "darken" blend with a copy nudged 2 px right and 1.5 px down, so darker
 *  inks overlap lighter ones by a hair on one side, like a plate printed slightly out of register.
 *  Applied as a CSS filter on the <svg> element it runs 4–5× faster than the same filter on a <g> inside it
 *  (Chrome rasterises a <g> filter in software once a scene gets busy). Units are screen pixels at 1080 wide. */
export function printDefs(svg: SVGSVGElement): Kit {
  const defs = el('defs', {}, svg);
  const flt = el('filter', { id: 'tp-print', x: 0, y: 0, width: 1, height: 1, filterUnits: 'objectBoundingBox', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.21', numOctaves: 1, seed: 4, result: 'n' }, flt);
  el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 3, xChannelSelector: 'R', yChannelSelector: 'G', result: 'rough' }, flt);
  el('feOffset', { in: 'rough', dx: 2.2, dy: 1.6, result: 'shift' }, flt);
  el('feBlend', { in: 'rough', in2: 'shift', mode: 'darken', result: 'dk' }, flt);
  el('feComposite', { in: 'rough', in2: 'dk', operator: 'arithmetic', k1: 0, k2: 0.45, k3: 0.55, k4: 0 }, flt);
  svg.style.filter = 'url(#tp-print)';
  return { defs };
}

/** Print texture over the whole page, painted ONCE into a canvas with a seeded generator (deterministic):
 *  a fine diagonal dot screen, sparse ink specks and paper flecks, soft paper mottling and a worn-edge vignette.
 *  The mottling and the vignette are posterised into a few flat steps, like the stepped skies, because smooth
 *  per-pixel variation makes every captured PNG slow to encode (an SVG feTurbulence overlay tripled capture time). */
export function grainOverlay(parent: HTMLElement) {
  const c = document.createElement('canvas');
  c.id = 'grain';
  const w = (c.width = Math.round(innerWidth * devicePixelRatio)), h = (c.height = Math.round(innerHeight * devicePixelRatio));
  c.style.width = '100%'; c.style.height = '100%';
  parent.appendChild(c);
  const x = c.getContext('2d')!, rnd = seeded(9);
  const FW = 5, FH = 9, field = Array.from({ length: (FW + 1) * (FH + 1) }, () => rnd(0, 1));
  const mott = (px: number, py: number) => {
    const fx = (px / w) * FW, fy = (py / h) * FH, ix = Math.floor(fx), iy = Math.floor(fy), ux = fx - ix, uy = fy - iy;
    const at = (a: number, b: number) => field[Math.min(FH, b) * (FW + 1) + Math.min(FW, a)];
    const sx = ux * ux * (3 - 2 * ux), sy = uy * uy * (3 - 2 * uy);
    return (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy;
  };
  const img = x.createImageData(w, h), d = img.data, cx = w / 2, cy = h * 0.48, R = Math.hypot(w, h) * 0.5;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const i = (py * w + px) * 4, r = rnd(0, 1);
    // layers, bottom to top: vignette and mottle (warm brown, stepped), then screen/specks (ink) or flecks (paper)
    const rr = Math.hypot(px - cx, (py - cy) * 0.82) / R, v = Math.floor(Math.max(0, (rr - 0.62) / 0.38) * 4) * 0.055;
    const m = mott(px, py) > 0.6 ? 0.028 : 0;
    let a = 1 - (1 - v) * (1 - m), cr = 96, cg = 62, cb = 30;
    let a2 = 0, c2 = [31, 36, 52];
    if (r < 0.025) a2 = 0.22; else if (r > 0.994) { a2 = 0.42; c2 = [250, 242, 224]; } else if ((px + py) % 4 === 0 && py % 2 === 0) a2 = 0.07;
    if (a2) { const out = a2 + a * (1 - a2); cr = (c2[0] * a2 + cr * a * (1 - a2)) / out; cg = (c2[1] * a2 + cg * a * (1 - a2)) / out; cb = (c2[2] * a2 + cb * a * (1 - a2)) / out; a = out; }
    if (!a) continue;
    d[i] = cr; d[i + 1] = cg; d[i + 2] = cb; d[i + 3] = a * 255;
  }
  x.putImageData(img, 0, 0);
}

export const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);
export const fill = (parent: Element, colour: string, d = '', attrs: Record<string, string | number> = {}) => el('path', { d, fill: colour, ...attrs }, parent);

/** Sunburst sky: concentric flat rings around the sun, outermost first (stepped, not smooth, gradient). */
export function ringSky(parent: Element, cx: number, cy: number, rings: [number, string][]) {
  const s = g(parent);
  el('rect', { x: -100, y: -100, width: W + 200, height: H + 200, fill: rings[0][1] }, s);
  rings.slice(1).forEach(([r, c]) => el('circle', { cx, cy, r, fill: c }, s));
  return s;
}

/** Geometric sun rays: n wedges from (cx, cy), in one tint at low opacity, rotating slowly. */
export function rays(parent: Element, cx: number, cy: number, n: number, r: number, colour: string, opacity: number, spread = 0.5) {
  const s = g(parent, { opacity });
  const wedges: string[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = a0 + (Math.PI * 2 / n) * spread;
    wedges.push(poly([[0, 0], [Math.cos(a0) * r, Math.sin(a0) * r], [Math.cos(a1) * r, Math.sin(a1) * r]]));
  }
  const p = fill(s, colour, wedges.join(' '));
  return (t: number, speed = 1.6) => p.setAttribute('transform', `translate(${f(cx)} ${f(cy)}) rotate(${f(t * speed)})`);
}

/** Flat poster cloud: a row of rounded lobes on a flat base, a lit top and a warm underside band. */
export function cloud(parent: Element, rnd: (a?: number, b?: number) => number, w: number, h: number, top: string, under: string) {
  const s = g(parent);
  const lobes: string[] = [], lobes2: string[] = [];
  let x = -w / 2;
  while (x < w / 2) {
    const r = h * (0.45 + rnd(0, 0.55)), cx = x + r * 0.8;
    const rr = Math.min(r, (w / 2 - Math.abs(cx)) * 0.9 + h * 0.3);
    lobes.push(oval(cx, -rr * 0.55, rr, rr * 0.75));
    x += r * 1.2;
  }
  lobes.push(`M${f(-w / 2)} 0 L${f(w / 2)} 0 L${f(w / 2 - h * 0.4)} ${f(-h * 0.5)} L${f(-w / 2 + h * 0.4)} ${f(-h * 0.5)}Z`);
  lobes2.push(`M${f(-w / 2 + h * 0.2)} 0 L${f(w / 2 - h * 0.2)} 0 Q${f(w / 2 - h * 0.6)} ${f(-h * 0.32)} ${f(w * 0.1)} ${f(-h * 0.3)} Q${f(-w / 2 + h * 0.5)} ${f(-h * 0.34)} ${f(-w / 2 + h * 0.2)} 0Z`);
  fill(s, top, lobes.join(' '));
  fill(s, under, lobes2.join(' '));
  return s;
}

export interface KarstOpts {
  pts: P[];
  /** colours: lit face (outermost), half-lit band, shade body, erosion streaks, jungle, jungle highlight */
  lit: string; mid: string; shade: string; streak: string; jungle: string; jungleLit: string;
  /** +1: the sun is to the left (lit rim on the left edge); -1: sun to the right */
  sunSide: 1 | -1;
  rim: number;
  base: number;
  /** jungle tufts: [x, y, r] blobs along the crown and ledges */
  tufts?: [number, number, number][];
  /** a continuous jungle cap along the outline between point indices from…to, blobs of radius r */
  cap?: { from: number; to: number; r: number };
  streaks?: number;
  seed?: number;
}

/** A limestone karst tower in flat layers. The lit rim is the silhouette minus a shifted copy of itself
 *  (clip-path), so it hugs the outline at a constant width; two shifts give a stepped light → half-light → shade. */
export function karst(parent: Element, defs: SVGDefsElement, id: string, o: KarstOpts) {
  const rnd = seeded(o.seed ?? 5);
  const s = g(parent);
  const d = smoothPath(o.pts, true);
  const cp = el('clipPath', { id }, defs);
  el('path', { d }, cp);
  fill(s, o.lit, d);
  const inner = g(s, { 'clip-path': `url(#${id})` });
  fill(inner, o.mid, d, { transform: `translate(${f(o.sunSide * o.rim * 0.38)} ${f(o.rim * 0.12)})` });
  fill(inner, o.shade, d, { transform: `translate(${f(o.sunSide * o.rim)} ${f(o.rim * 0.3)})` });
  // erosion streaks: long thin tapered drips from ledges, in the shade side mostly
  const xs = o.pts.map((p) => p[0]), ys = o.pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys);
  const st: string[] = [];
  for (let i = 0; i < (o.streaks ?? 26); i++) {
    const x = rnd(x0, x1), y = rnd(y0 + 20, o.base - 60), len = rnd(30, 140), w = rnd(1.2, 3.4);
    st.push(`M${f(x - w)} ${f(y)} Q${f(x)} ${f(y - 4)} ${f(x + w)} ${f(y)} L${f(x + w * 0.2)} ${f(y + len)} Q${f(x)} ${f(y + len + 3)} ${f(x - w * 0.2)} ${f(y + len)}Z`);
  }
  fill(inner, o.streak, st.join(' '), { opacity: 0.55 });
  // notch at the waterline: dark undercut band with hanging stalactite teeth
  const teeth: string[] = [`M${f(x0 - 20)} ${f(o.base - 16)} L${f(x1 + 20)} ${f(o.base - 16)} L${f(x1 + 20)} ${f(o.base + 10)} L${f(x0 - 20)} ${f(o.base + 10)}Z`];
  for (let x = x0; x < x1; x += rnd(5, 11)) { const l = rnd(6, 22); teeth.push(`M${f(x)} ${f(o.base - 15)} L${f(x + 3.5)} ${f(o.base - 15)} L${f(x + 1.6)} ${f(o.base - 15 - l)}Z`); }
  fill(inner, tone(o.shade, '#000000', 0.25), teeth.join(' '));
  // jungle: blobs that break the outline (not clipped), lit tops on the sun side
  const tufts = [...(o.tufts ?? [])];
  if (o.cap) for (let i = o.cap.from; i < o.cap.to; i++) {
    const a = o.pts[i], b = o.pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (o.cap.r * 0.9)));
    for (let k = 0; k < n; k++) { const u = k / n; tufts.push([a[0] + (b[0] - a[0]) * u + rnd(-2, 2), a[1] + (b[1] - a[1]) * u + o.cap.r * 0.35, o.cap.r * rnd(0.8, 1.2)]); }
  }
  if (tufts.length) {
    const dark: string[] = [], litB: string[] = [];
    tufts.forEach(([x, y, r]) => {
      for (let k = 0; k < 4; k++) { const ox = rnd(-r, r) * 0.8, oy = rnd(-r, r) * 0.35, rr = r * rnd(0.45, 0.8); dark.push(oval(x + ox, y + oy, rr, rr * 0.82));
        if (k === 0) litB.push(`M${f(x + ox - rr * 0.9)} ${f(y + oy - rr * 0.05)} A${f(rr * 0.9)} ${f(rr * 0.7)} 0 0 1 ${f(x + ox + rr * 0.9)} ${f(y + oy - rr * 0.05)} Q${f(x + ox)} ${f(y + oy - rr * 0.35)} ${f(x + ox - rr * 0.9)} ${f(y + oy - rr * 0.05)}Z`); }
    });
    fill(s, o.jungle, dark.join(' '));
    fill(s, o.jungleLit, litB.join(' '));
  }
  return { g: s, d };
}

/** Reflection of a shape in the water: the silhouette flipped about `base`, squashed, broken by drifting slits
 *  of water colour so it shimmers. Returns draw(t). */
export function reflection(parent: Element, d: string, base: number, colour: string, water: string, depth = 140, squash = 0.42) {
  const s = g(parent);
  fill(s, colour, d, { transform: `translate(0 ${f(base * (1 + squash))}) scale(1 ${f(-squash)})` });
  const slits = Array.from({ length: Math.round(depth / 7) }, (_, i) => ({ n: fill(s, water), y: base + 6 + i * 7 + (i % 3), ph: i * 1.7 }));
  return (t: number, x0: number, x1: number) => {
    slits.forEach((sl) => {
      const k = (sl.y - base) / depth, w = 1 + k * 2.6, ox = Math.sin(t * 1.1 + sl.ph) * 14;
      const segs: string[] = [];
      for (let x = x0 - 40 + ((sl.ph * 37) % 60); x < x1 + 40; x += 70 + (sl.ph % 3) * 18) segs.push(`M${f(x + ox)} ${f(sl.y)} h${f(38 + k * 30)} l-3 ${f(w)} h${f(-32 - k * 30)}Z`);
      sl.n.setAttribute('d', segs.join(' '));
    });
  };
}

/** Sun glint on the water: stacked horizontal capsules under the sun that breathe in width.
 *  Returns draw(t). y0 is the horizon; the column widens toward the viewer. */
export function glint(parent: Element, cx: number, y0: number, y1: number, colour: string, colour2: string, n = 22) {
  const s = g(parent);
  const a = fill(s, colour), b = fill(s, colour2);
  const rnd = seeded(77);
  const bars = Array.from({ length: n }, (_, i) => { const k = i / (n - 1); return { y: y0 + 4 + Math.pow(k, 1.35) * (y1 - y0), k, ph: rnd(0, 6.28), sp: rnd(0.8, 1.6), dx: rnd(-1, 1) }; });
  return (t: number) => {
    const A: string[] = [], B: string[] = [];
    bars.forEach((r, i) => {
      const half = (8 + r.k * 46) * (0.55 + 0.45 * Math.sin(t * r.sp + r.ph)), h = 1.2 + r.k * 3.2, x = cx + r.dx * (6 + r.k * 26);
      const d = `M${f(x - half)} ${f(r.y)} h${f(half * 2)} a${f(h / 2)} ${f(h / 2)} 0 0 1 0 ${f(h)} h${f(-half * 2)} a${f(h / 2)} ${f(h / 2)} 0 0 1 0 ${f(-h)}Z`;
      (i % 3 === 1 ? B : A).push(d);
    });
    a.setAttribute('d', A.join(' ')); b.setAttribute('d', B.join(' '));
  };
}

/** Palm frond: a curved, tapering spine with a comb of narrow leaflets that sweep toward the tip and hang down
 *  (more on the outer half), all in one flat path. `width` is the longest leaflet; `teeth` leaflets per side. */
export function frondPath(c: P, ang: number, len: number, droop: number, width: number, teeth = 11): string {
  const N = teeth, spine: P[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N; spine.push([c[0] + Math.cos(ang) * len * u, c[1] + Math.sin(ang) * len * u + droop * len * u * u * 0.6]); }
  const parts: string[] = [];
  const sL: P[] = [], sR: P[] = [];
  for (let i = 0; i <= N; i++) {
    const p = spine[i], q = spine[Math.min(N, i + 1)], o = spine[Math.max(0, i - 1)];
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, tx = dx / l, ty = dy / l, nx = -ty, ny = tx;
    const u = i / N, sw = 1.6 * (1 - u) + 0.3;
    sL.push([p[0] + nx * sw, p[1] + ny * sw]); sR.push([p[0] - nx * sw, p[1] - ny * sw]);
    if (i === 0 || i === N) continue;
    const L = width * Math.pow(Math.sin(Math.PI * (0.12 + u * 0.88)), 0.7) * (1.1 - u * 0.25);
    for (const side of [1, -1]) {
      // leaflet direction: out from the spine, swept toward the tip, pulled down by gravity
      let lx = nx * side * 0.7 + tx * 0.72, ly = ny * side * 0.7 + ty * 0.72 + 0.45 + u * 0.55;
      const ll = Math.hypot(lx, ly); lx /= ll; ly /= ll;
      const tip: P = [p[0] + lx * L, p[1] + ly * L], bw = width * (0.075 - u * 0.03) + 0.8;
      const b0: P = [p[0] - tx * bw, p[1] - ty * bw], b1: P = [p[0] + tx * bw, p[1] + ty * bw];
      const m0: P = [(b0[0] + tip[0]) / 2 - tx * bw * 0.6, (b0[1] + tip[1]) / 2 - ty * bw * 0.6], m1: P = [(b1[0] + tip[0]) / 2 + tx * bw * 0.4, (b1[1] + tip[1]) / 2 + ty * bw * 0.4];
      parts.push(`M${f(b0[0])} ${f(b0[1])} Q${f(m0[0])} ${f(m0[1])} ${f(tip[0])} ${f(tip[1])} Q${f(m1[0])} ${f(m1[1])} ${f(b1[0])} ${f(b1[1])}Z`);
    }
  }
  parts.push(poly([...sL, ...sR.reverse()]));
  return parts.join(' ');
}

export interface PalmOpts { base: P; top: P; bend: number; w0: number; w1: number; fronds: number; len: number; trunk: string; trunkLit: string; ring: string; front: string; back: string; nuts: string; sunSide: 1 | -1; seed?: number }

/** Palm: tapered banded trunk with a lit side, a crown of sawtooth fronds on springs. draw(t, dt, wind). */
export function palm(parent: Element, o: PalmOpts) {
  const rnd = seeded(o.seed ?? 3);
  const s = g(parent);
  const trunk = fill(s, o.trunk), lit = fill(s, o.trunkLit), rings = fill(s, o.ring);
  const backG = g(s), nuts = fill(s, o.nuts), frontG = g(s);
  const fr = Array.from({ length: o.fronds }, (_, i) => {
    const a = -Math.PI + (i / (o.fronds - 1)) * Math.PI * 1.0 + rnd(-0.12, 0.12);
    const back = i % 2 === 1;
    return { n: fill(back ? backG : frontG, back ? o.back : o.front), a: a + (back ? 0.15 : 0), len: o.len * rnd(0.8, 1.1) * (back ? 0.88 : 1), sp: spring(rnd(14, 26), rnd(2.5, 4)), droop: rnd(0.8, 1.25) };
  });
  const crown = spring(9, 2.6);
  return (t: number, dt: number, wind: number) => {
    const sway = crown.step(wind * 6, dt);
    const top: P = [o.top[0] + sway, o.top[1] + Math.abs(sway) * 0.15];
    const ctrl: P = [(o.base[0] + top[0]) / 2 + o.bend, (o.base[1] + top[1]) / 2];
    const N = 18, L: P[] = [], R: P[] = [], ringD: string[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, v = 1 - u;
      const p: P = [v * v * o.base[0] + 2 * u * v * ctrl[0] + u * u * top[0], v * v * o.base[1] + 2 * u * v * ctrl[1] + u * u * top[1]];
      const dx = 2 * v * (ctrl[0] - o.base[0]) + 2 * u * (top[0] - ctrl[0]), dy = 2 * v * (ctrl[1] - o.base[1]) + 2 * u * (top[1] - ctrl[1]);
      const l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, w = (o.w0 + (o.w1 - o.w0) * u) / 2;
      L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]);
      if (i > 0 && i < N) ringD.push(`M${f(p[0] - nx * w)} ${f(p[1] - ny * w)} Q${f(p[0] + dx / l * 3)} ${f(p[1] + dy / l * 3)} ${f(p[0] + nx * w)} ${f(p[1] + ny * w)} L${f(p[0] + nx * w + dx / l * 1.6)} ${f(p[1] + ny * w + dy / l * 1.6)} Q${f(p[0] + dx / l * 4.4)} ${f(p[1] + dy / l * 4.4)} ${f(p[0] - nx * w + dx / l * 1.6)} ${f(p[1] - ny * w + dy / l * 1.6)}Z`);
    }
    trunk.setAttribute('d', poly([...L, ...R.slice().reverse()]));
    const m = N >> 1, litSide = (o.sunSide === 1) === (L[m][0] < R[m][0]) ? L : R;
    const mid = litSide.map((p, i): P => [(p[0] * 0.55 + (L[i][0] + R[i][0]) / 2 * 0.45), (p[1] * 0.55 + (L[i][1] + R[i][1]) / 2 * 0.45)]);
    lit.setAttribute('d', poly([...litSide, ...mid.slice().reverse()]));
    rings.setAttribute('d', ringD.join(' '));
    nuts.setAttribute('d', [oval(top[0] - 4, top[1] + 4, 4, 4), oval(top[0] + 3, top[1] + 5, 4, 4), oval(top[0], top[1] + 8, 4, 4)].join(' '));
    fr.forEach((q, i) => {
      const flex = q.sp.step(wind * (0.18 + 0.1 * Math.sin(t * 0.7 + i)), dt);
      const a = q.a + flex * (Math.cos(q.a) > 0 ? 1 : 0.6);
      q.n.setAttribute('d', frondPath(top, a, q.len, q.droop * (0.9 + 0.25 * Math.abs(Math.cos(a))), q.len * 0.3, 12));
    });
  };
}

/** Flat gull: two curved wings and a body, flapping with an eased stroke (fast down, slow up). */
export function gull(parent: Element, colour: string, s = 1) {
  const n = fill(parent, colour);
  return (x: number, y: number, phase: number) => {
    const u = ((phase % 1) + 1) % 1, k = u < 0.4 ? Math.sin((u / 0.4) * Math.PI / 2) : Math.cos(((u - 0.4) / 0.6) * Math.PI / 2);
    const lift = (k * 2 - 1) * 6 * s, tip = 13 * s;
    n.setAttribute('d', `M${f(x - tip)} ${f(y - lift)} Q${f(x - tip * 0.45)} ${f(y - lift * 0.6 - 3 * s)} ${f(x - 1.2 * s)} ${f(y)} L${f(x)} ${f(y + 1.6 * s)} L${f(x + 1.2 * s)} ${f(y)} Q${f(x + tip * 0.45)} ${f(y - lift * 0.6 - 3 * s)} ${f(x + tip)} ${f(y - lift)} Q${f(x + tip * 0.45)} ${f(y - lift * 0.3 - 0.6 * s)} ${f(x)} ${f(y + 0.4 * s)} Q${f(x - tip * 0.45)} ${f(y - lift * 0.3 - 0.6 * s)} ${f(x - tip)} ${f(y - lift)}Z`);
  };
}

/** Slow wind for props: layered low-frequency sines, ~0.3…1. Never use it on limbs. */
export const breeze = (t: number) => 0.62 + 0.24 * Math.sin(t * 0.8) + 0.12 * Math.sin(t * 1.9 + 1.3);

export { spring, seeded, clamp, THEME, type Spring };
