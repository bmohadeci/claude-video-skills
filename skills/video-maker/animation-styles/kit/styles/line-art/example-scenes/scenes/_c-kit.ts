// Shared drawing helpers for scenes bungalow, room and night (fork C).
import { el, pen, shape, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { pendulum } from '../../../../lib/motion.ts';
import { SP, smoothPath, sampleSmooth, edgesAt, lerp, smooth } from '../common.ts';

export type P = [number, number];
export const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);

/** A bumpy paper-filled foliage blob with leaf ticks. */
export function clump(parent: Element, rnd: (a?: number, b?: number) => number, cx: number, cy: number, rx: number, ry: number, vines = 0, fill = PAPER, ink = 'currentColor') {
  const n = Math.max(6, Math.round((rx + ry) * 0.7));
  const pts: P[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 0.82 + rnd(0, 0.3); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 0.75 : 1)]); }
  let s = `M${pt(pts[0])}`;
  for (let i = 1; i <= n; i++) {
    const a = pts[i - 1], b = pts[i % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ox = mx - cx, oy = my - cy, l = Math.hypot(ox, oy) || 1, bulge = 0.25 * Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.8;
    s += ` Q${f(mx + (ox / l) * bulge)} ${f(my + (oy / l) * bulge)} ${pt(b)}`;
  }
  el('path', { d: s + 'Z', fill, stroke: ink, 'stroke-width': SP * 0.6, 'stroke-linejoin': 'round' }, parent);
  const ticks: string[] = [];
  for (let k = 0; k < (rx * ry) / 7; k++) { const a = rnd(0, Math.PI * 2), r = Math.sqrt(rnd(0, 1)) * 0.75, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; ticks.push(`M${f(x)} ${f(y)} q${f(rnd(0.8, 1.4))} ${f(-rnd(0.8, 1.6))} ${f(rnd(1.8, 2.8))} ${f(rnd(-0.4, 0.4))}`); }
  for (let v = 0; v < vines; v++) { const x = cx + rnd(-rx * 0.6, rx * 0.6), y = cy + ry * 0.55, len = rnd(6, 18); ticks.push(`M${f(x)} ${f(y)} q${f(rnd(-1.5, 1.5))} ${f(len / 2)} ${f(rnd(-1, 1))} ${f(len)}`); }
  el('path', { d: ticks.join(' '), fill: 'none', stroke: ink, 'stroke-width': SP * 0.38, 'stroke-linecap': 'round' }, parent);
}

/** A limestone karst: smooth outline, stained streaks, shade hatching, a jungle crown and a dark tidal notch. */
export function karst(parent: Element, defs: SVGDefsElement, id: string, rnd: (a?: number, b?: number) => number, pts: P[], base: number, o: { shade?: 'left' | 'right'; crown?: number; fill?: string; ink?: string; detail?: number; notch?: boolean; notchFill?: string } = {}) {
  const shade = o.shade ?? 'right', crown = o.crown ?? 30, fill = o.fill ?? PAPER, ink = o.ink ?? 'currentColor', det = o.detail ?? 1;
  const poly = sampleSmooth(pts, false, 10);
  const d = smoothPath(pts, false) + 'Z';
  const cp = el('clipPath', { id }, defs); el('path', { d }, cp);
  const top = Math.min(...poly.map((p) => p[1])), bot = base;
  const R = g(parent);
  el('path', { d, fill, stroke: ink, 'stroke-width': SP * 1.1, 'stroke-linejoin': 'round' }, R);
  const inner = g(R, { 'clip-path': `url(#${id})` });
  const fine: string[] = [], hatch: string[] = [];
  for (let i = 0; i < 60 * det; i++) {
    const y0 = rnd(top + 20, bot - 10), e = edgesAt(poly, y0); if (!e) continue;
    const x = rnd(e[0] + 3, e[1] - 3), len = rnd(12, 80) * Math.min(1, (bot - top) / 300);
    let s = `M${f(x)} ${f(y0)}`, xx = x;
    for (let k = 1; k <= 4; k++) { xx += rnd(-0.9, 0.9); s += ` L${f(xx)} ${f(y0 + (len * k) / 4)}`; }
    fine.push(s);
  }
  for (let y = top + 6; y < bot; y += 2.6) {
    const e = edgesAt(poly, y); if (!e) continue;
    const depth = (6 + 22 * smooth(top, bot, y)) * Math.min(1, (e[1] - e[0]) / 80);
    if (shade === 'right') hatch.push(`M${f(e[1] - depth + rnd(0, 5))} ${f(y + 3)} L${f(e[1])} ${f(y - 2)}`);
    else hatch.push(`M${f(e[0])} ${f(y + 2)} L${f(e[0] + depth * 0.7 + rnd(-2, 2))} ${f(y - 2)}`);
  }
  const line = (dd: string, w: number) => el('path', { d: dd, fill: 'none', stroke: ink, 'stroke-width': w, 'stroke-linecap': 'round' }, inner);
  line(fine.join(' '), SP * 0.42); line(hatch.join(' '), SP * 0.4);
  if (o.notch !== false) {
    const ny = bot - Math.max(5, (bot - top) * 0.05), nb = edgesAt(poly, ny);
    if (nb) {
      let ns = `M${f(nb[0] - 20)} ${f(ny)}`;
      for (let x = nb[0] - 20; x <= nb[1] + 20; x += 6) ns += ` L${f(x + 6)} ${f(ny + Math.sin(x * 0.21) * 1.2)}`;
      el('path', { d: ns + ` L${f(nb[1] + 20)} ${f(bot + 2)} L${f(nb[0] - 20)} ${f(bot + 2)}Z`, fill: o.notchFill ?? ink }, inner);
    }
  }
  // crown of jungle along the summit
  const ridge = poly.filter((p) => p[1] <= top + crown);
  for (let i = 0; i < ridge.length; i += 3) {
    const [x, y] = ridge[i], r = rnd(5, 10) * Math.min(1, crown / 30 + 0.3);
    clump(R, rnd, x, y + r * 0.3, r * 1.25, r * 0.85, i % 9 === 0 ? 2 : 0, fill, ink);
  }
  return { poly, top, bot };
}

/** A palm tree whose fronds swing on pendulums. Returns draw(t, dt, breeze). */
export function palm(parent: Element, rnd: (a?: number, b?: number) => number, root: P, top: P, bend: number, fronds: number, s: number, o: { fill?: string; ink?: string } = {}) {
  const fill = o.fill ?? PAPER, ink = o.ink ?? 'currentColor';
  const [rx, ry] = root, [tx, ty] = top, cx = (rx + tx) / 2 + bend, cy = (ry + ty) / 2;
  const pt2 = (u: number): P => [(1 - u) * (1 - u) * rx + 2 * (1 - u) * u * cx + u * u * tx, (1 - u) * (1 - u) * ry + 2 * (1 - u) * u * cy + u * u * ty];
  const L: P[] = [], R: P[] = [], rs: string[] = [];
  for (let k = 0; k <= 16; k++) {
    const u = k / 16, p = pt2(u), q = pt2(Math.min(1, u + 0.02)), q0 = pt2(Math.max(0, u - 0.02));
    const dx = q[0] - q0[0], dy = q[1] - q0[1], l = Math.hypot(dx, dy) || 1, w = (5.5 - 2.5 * u) * s;
    L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); R.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
    if (k > 0 && k < 16) rs.push(`M${pt(L[k])} Q${f(p[0] + dx * 2)} ${f(p[1] + dy * 2 + 1)} ${pt(R[k])}`);
  }
  el('path', { d: 'M' + L.map(pt).join('L') + 'L' + R.slice().reverse().map(pt).join('L') + 'Z', fill, stroke: ink, 'stroke-width': SP * 0.9, 'stroke-linejoin': 'round' }, parent);
  el('path', { d: rs.join(' '), fill: 'none', stroke: ink, 'stroke-width': SP * 0.45 }, parent);
  const fr = Array.from({ length: fronds }, (_, i) => {
    const a0 = -Math.PI + (i / (fronds - 1)) * Math.PI * 1.15 - 0.1 + rnd(-0.12, 0.12);
    return { a0, len: (34 + rnd(-6, 10)) * s, p: pendulum(9 + rnd(-2, 2), 1.4),
      rib: el('path', { fill: 'none', stroke: ink, 'stroke-width': SP * 0.75, 'stroke-linecap': 'round' }, parent),
      lv: el('path', { fill: 'none', stroke: ink, 'stroke-width': SP * 0.5, 'stroke-linecap': 'round' }, parent) };
  });
  el('path', { d: [oval(tx - 3, ty + 4, 2.6, 2.6), oval(tx + 2.4, ty + 5, 2.4, 2.4), oval(tx, ty + 7.5, 2.4, 2.4)].join(' '), fill: ink }, parent);
  return (t: number, dt: number, breeze: number) => fr.forEach((fd, i) => {
    const a = fd.a0 + fd.p.step(breeze * 0.5 * Math.cos(fd.a0) + Math.sin(t * 1.7 + i) * 0.06, dt) * 0.25;
    const pts: Vec[] = [];
    for (let j = 0; j <= 8; j++) { const u = j / 8, r = fd.len * u; pts.push([tx + Math.cos(a) * r, ty + Math.sin(a) * r + 0.8 * r * u * 0.9]); }
    fd.rib.setAttribute('d', 'M' + pts.map(pt).join('L'));
    const lv: string[] = [];
    for (let j = 2; j <= 8; j++) {
      const [x, y] = pts[j], [px, py] = pts[j - 1], dx = x - px, dy = y - py, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sz = 7 * s * (1 - j / 10);
      lv.push(`M${f(x)} ${f(y)} q${f(nx * sz * 0.5 + dx * 0.4)} ${f(ny * sz * 0.5 + dy * 0.4 + 2)} ${f(nx * sz + dx * 0.6)} ${f(ny * sz + dy * 0.6 + 4)}`);
      lv.push(`M${f(x)} ${f(y)} q${f(-nx * sz * 0.5 + dx * 0.4)} ${f(-ny * sz * 0.5 + dy * 0.4 + 2)} ${f(-nx * sz + dx * 0.6)} ${f(-ny * sz + dy * 0.6 + 4)}`);
    }
    fd.lv.setAttribute('d', lv.join(' '));
  });
}

export const oval = (cx: number, cy: number, rx: number, ry: number) => `M${f(cx - rx)} ${f(cy)} a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0 a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;

/** Drifting cloud outline. */
export function cloud(parent: Element, rnd: (a?: number, b?: number) => number, s: number, ink = 'currentColor') {
  const n = el('path', { fill: 'none', stroke: ink, 'stroke-width': SP * 0.6, 'stroke-linecap': 'round' }, parent);
  const bumps: string[] = []; let cx = -40 * s;
  while (cx < 40 * s) { const r = (6 + rnd(0, 9)) * s; bumps.push(`a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.6)} 0`); cx += r * 1.6; }
  n.setAttribute('d', `M${f(-40 * s)} 0 ${bumps.join(' ')} M${f(-34 * s)} 3 Q0 ${f(6 * s)} ${f(30 * s)} 3`);
  return n;
}

/** Water ripples that drift sideways. */
export function ripples(parent: Element, rnd: (a?: number, b?: number) => number, n: number, x0: number, x1: number, y0: number, y1: number, o: { glint?: string; ink?: string; v?: number } = {}) {
  const ink = o.ink ?? 'currentColor', glint = o.glint ?? '#F5EFE3';
  const rs = Array.from({ length: n }, () => {
    const y = y0 + Math.pow(rnd(0, 1), 1.2) * (y1 - y0), near = (y - y0) / (y1 - y0), isG = rnd(0, 1) < 0.4;
    const node = el('path', { fill: 'none', 'stroke-linecap': 'round', stroke: isG ? glint : ink, 'stroke-width': f(SP * (isG ? 0.6 + near * 0.8 : 0.35 + near * 0.35)), opacity: isG ? 0.85 : f(0.3 + near * 0.3) }, parent);
    return { x: rnd(x0, x1), y, len: 5 + near * 22 + rnd(0, 6), v: (o.v ?? 1) * (1.5 + near * 4), node, near };
  });
  return (t: number) => rs.forEach((r) => {
    const span = x1 - x0; let x = r.x + r.v * t; x = ((x - x0) % span + span) % span + x0;
    const y = r.y + Math.sin(0.05 * x - 1.4 * t) * (0.3 + r.near * 0.6), bow = 0.7 + r.near * 1.4;
    r.node.setAttribute('d', `M${f(x)} ${f(y)} Q${f(x + r.len / 2)} ${f(y - bow)} ${f(x + r.len)} ${f(y)}`);
  });
}

export { lerp, smooth, pen, shape };
