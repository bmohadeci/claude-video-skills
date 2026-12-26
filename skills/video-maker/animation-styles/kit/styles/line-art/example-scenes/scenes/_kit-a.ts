// Shared drawing helpers for fork A's scenes (terrace, climb, longtail): karsts, foliage, palms, ripples.
// Ported from cove.ts so the three shots match the approved cove.
import { el, pen, shape, blot, f, pt, PAPER } from '../../../../lib/ink.ts';
import { pendulum } from '../../../../lib/motion.ts';
import { SP, PAPER_HEX, TURQ_DEEP, smoothPath, sampleSmooth, edgesAt, lerp, smooth, oval } from '../common.ts';

export type P = [number, number];
type Rnd = (a?: number, b?: number) => number;

export const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);

export function sky(svg: SVGSVGElement, defs: SVGDefsElement, id: string, y0: number, y1: number, stops: [number, string][] = [[0, '#F7F3EA'], [0.75, '#F5EDDF'], [1, '#F2E3CC']]) {
  const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, lg));
  el('rect', { x: -80, y: y0, width: 700, height: y1 - y0, fill: `url(#${id})` }, svg);
}

/** A bumpy blob of foliage: paper-filled, scalloped edge, leaf ticks inside, a few hanging vines. */
export function clump(parent: Element, rnd: Rnd, cx: number, cy: number, rx: number, ry: number, vines: number, w = 1) {
  const n = Math.max(6, Math.round((rx + ry) * 0.7));
  const pts: P[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 0.82 + rnd(0, 0.3); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 0.75 : 1)]); }
  let s = `M${pt(pts[0])}`;
  for (let i = 1; i <= n; i++) {
    const a = pts[i - 1], b = pts[i % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ox = mx - cx, oy = my - cy, l = Math.hypot(ox, oy) || 1, bulge = 0.25 * Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.8;
    s += ` Q${f(mx + (ox / l) * bulge)} ${f(my + (oy / l) * bulge)} ${pt(b)}`;
  }
  shape(parent, SP * 0.6 * w).setAttribute('d', s + 'Z');
  const ticks: string[] = [];
  for (let k = 0; k < (rx * ry) / 7; k++) { const a = rnd(0, Math.PI * 2), r = Math.sqrt(rnd(0, 1)) * 0.75, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; ticks.push(`M${f(x)} ${f(y)} q${f(rnd(0.8, 1.4) * w)} ${f(-rnd(0.8, 1.6) * w)} ${f(rnd(1.8, 2.8) * w)} ${f(rnd(-0.4, 0.4))}`); }
  for (let v = 0; v < vines; v++) { const x = cx + rnd(-rx * 0.6, rx * 0.6), y = cy + ry * 0.55, len = rnd(6, 18) * w; ticks.push(`M${f(x)} ${f(y)} q${f(rnd(-1.5, 1.5))} ${f(len / 2)} ${f(rnd(-1, 1))} ${f(len)}`); }
  pen(parent, SP * 0.38 * w).setAttribute('d', ticks.join(' '));
}

export interface Karst { pts: P[]; base: number; notch?: number; ledges: number; clumps: number; shade: 'right' | 'left'; crownDepth: number; streaks?: number; hatchK?: number; w?: number; arcs?: number; ledgeSpan?: number }

/** A limestone karst: stained streaks, contour arcs, shade hatching, ledges with tufts, green patches, tidal notch, jungle crown. */
export function karst(parent: Element, defs: SVGDefsElement, id: string, K: Karst, rnd: Rnd) {
  const w = K.w ?? 1;
  const poly = sampleSmooth(K.pts, false, 10);
  const d = smoothPath(K.pts, false) + 'Z';
  const cp = el('clipPath', { id }, defs); el('path', { d }, cp);
  const top = Math.min(...poly.map((p) => p[1])), bot = K.base;
  const R = g(parent);
  shape(R, SP * 1.15 * w).setAttribute('d', d);
  const inner = g(R, { 'clip-path': `url(#${id})` });
  const marks: string[] = [], fine: string[] = [];
  for (let i = 0; i < (K.streaks ?? 80); i++) {
    const y0 = rnd(top + 30, bot - 20), e = edgesAt(poly, y0); if (!e) continue;
    const x = rnd(e[0] + 3, e[1] - 3), len = rnd(16, 110) * w, n = rnd(0, 1) < 0.3 ? 3 + Math.floor(rnd(0, 2)) : 1;
    for (let b = 0; b < n; b++) {
      let s = `M${f(x + b * 1.7 * w)} ${f(y0 + rnd(0, 4))}`, xx = x + b * 1.7 * w;
      for (let k = 1; k <= 5; k++) { xx += rnd(-0.9, 0.9) * w; s += ` L${f(xx)} ${f(y0 + (len * (1 - b * 0.12) * k) / 5)}`; }
      fine.push(s);
    }
  }
  for (let i = 0; i < (K.arcs ?? (K.ledges > 2 ? 7 : 2)); i++) {
    const y = rnd(top + 40, bot - 40), e = edgesAt(poly, y); if (!e) continue;
    const a = lerp(e[0], e[1], rnd(0, 0.3)), b = lerp(e[0], e[1], rnd(0.55, 1)), sag = rnd(4, 10) * w;
    marks.push(`M${f(a)} ${f(y)} Q${f((a + b) / 2)} ${f(y + sag)} ${f(b)} ${f(y + rnd(-2, 3))}`);
  }
  pen(inner, SP * 0.42 * w).setAttribute('d', fine.join(' '));
  pen(inner, SP * 0.5 * w).setAttribute('d', marks.join(' '));
  const hatch: string[] = [], hk = K.hatchK ?? 1;
  for (let y = top + 6; y < bot; y += 2.5 * w) {
    const e = edgesAt(poly, y); if (!e) continue;
    const depth = ((K.ledges > 2 ? 10 : 6) + 26 * smooth(top, bot, y) + 7 * Math.sin(y * 0.06)) * hk;
    if (K.shade === 'right') { const x1 = e[1], x0 = x1 - depth; hatch.push(`M${f(x0 + rnd(0, 6))} ${f(y + 3)} L${f(x1)} ${f(y - 2)}`); }
    else if (y > top + 90) { const x0 = e[0] + 1, x1 = x0 + depth * 0.55; hatch.push(`M${f(x0)} ${f(y + 2)} L${f(x1 + rnd(-3, 3))} ${f(y - 2)}`); }
  }
  for (let li = 0; li < K.ledges; li++) {
    const ly = lerp(top + 60, bot - 40, (li + 0.5) / K.ledges) + rnd(-14, 14), e = edgesAt(poly, ly); if (!e) continue;
    const span = Math.min((e[1] - e[0]) * rnd(0.22, 0.42), K.ledgeSpan ?? 1e9), x0 = lerp(e[0] + 4, e[1] - span - 4, rnd(0, 1)), x1 = x0 + span, tilt = rnd(-4, 4);
    pen(R, SP * 0.75 * w).setAttribute('d', `M${f(x0)} ${f(ly)} Q${f((x0 + x1) / 2)} ${f(ly + 2.5)} ${f(x1)} ${f(ly + tilt)}`);
    for (let x = x0 + 1; x < x1 - 1; x += 2.3 * w) { const yy = ly + (tilt * (x - x0)) / span; hatch.push(`M${f(x)} ${f(yy + 1.4)} l${f(1.8 * w)} ${f(rnd(3, 8) * w)}`); }
    clump(R, rnd, (x0 + x1) / 2 + rnd(-6, 6), ly - 3, span * 0.32, 5 * w, 3, w);
  }
  pen(inner, SP * 0.4 * w).setAttribute('d', hatch.join(' '));
  for (let c = 0; c < K.clumps; c++) {
    const y = lerp(top + K.crownDepth + 20, bot - 50, rnd(0, 1)), e = edgesAt(poly, y); if (!e) continue;
    const nearEdge = rnd(0, 1) < 0.6, x = nearEdge ? (K.shade === 'right' ? e[1] - rnd(6, 18) : e[0] + rnd(6, 18)) : rnd(e[0] + 20, e[1] - 20);
    clump(R, rnd, x, y, rnd(7, 14) * w, rnd(5, 9) * w, 4, w);
  }
  if (K.notch !== undefined) {
    const nb = edgesAt(poly, K.notch)!, lip: string[] = [];
    let ns = `M${f(nb[0] - 20)} ${f(K.notch)}`;
    for (let x = nb[0] - 20; x <= nb[1] + 20; x += 6) ns += ` L${f(x + 6)} ${f(K.notch + Math.sin(x * 0.21) * 1.4 + rnd(-0.8, 0.8))}`;
    blot(inner).setAttribute('d', ns + ` L${f(nb[1] + 20)} ${f(bot + 2)} L${f(nb[0] - 20)} ${f(bot + 2)}Z`);
    for (let x = nb[0] + 1; x < nb[1] - 1; x += rnd(1.8, 3.6)) { const y0 = K.notch + Math.sin(x * 0.21) * 1.4, len = rnd(3, 11) * w; lip.push(`M${f(x - 0.9)} ${f(y0 - 1)} L${f(x)} ${f(y0 + len)} L${f(x + 0.9)} ${f(y0 - 1)}`); }
    el('path', { d: lip.join(' '), fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.42, 'stroke-linejoin': 'round' }, inner);
    pen(R, SP * 0.7).setAttribute('d', `M${f(nb[0] - 30)} ${f(bot)} L${f(nb[1] + 3)} ${f(bot)}`);
  }
  // jungle crown over the summit
  const big = (K.ledges > 2 ? 1 : 0.6) * w;
  const ridge = poly.filter((p) => p[1] <= top + K.crownDepth && p[0] > -40 && p[0] < 580);
  const nrm = (i: number): P => { const a = ridge[Math.max(0, i - 1)], b = ridge[Math.min(ridge.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; };
  if (ridge.length > 4) {
    const mid = Math.floor(ridge.length / 2), tn = nrm(mid), probe = edgesAt(poly, ridge[mid][1] + tn[1] * 4);
    const flip = probe && ridge[mid][0] + tn[0] * 4 > probe[0] && ridge[mid][0] + tn[0] * 4 < probe[1] && ridge[mid][1] + tn[1] * 4 > top ? -1 : 1;
    const out: P[] = [], inn: P[] = [];
    ridge.forEach((p, i) => {
      const [nx, ny] = nrm(i), u = (p[1] - top) / K.crownDepth, endFade = Math.min(1, i / 4, (ridge.length - 1 - i) / 4);
      out.push([p[0] + nx * flip * 2.5 * big * endFade, p[1] + ny * flip * 2.5 * big * endFade]);
      const dep = (lerp(16, 7, u) + rnd(-3, 4)) * big * endFade;
      inn.push([p[0] - nx * flip * dep, p[1] - ny * flip * dep]);
    });
    let cs = `M${pt(out[0])}`;
    for (let i = 2; i < out.length; i += 2) {
      const a = out[i - 2], b = out[i], [nx, ny] = nrm(i - 1), bump = rnd(3.5, 7.5) * big;
      cs += ` Q${f((a[0] + b[0]) / 2 + nx * flip * bump)} ${f((a[1] + b[1]) / 2 + ny * flip * bump)} ${pt(b)}`;
    }
    for (let i = inn.length - 1; i >= 0; i -= 3) cs += ` L${pt(inn[i])}`;
    shape(R, SP * 0.75 * w).setAttribute('d', cs + 'Z');
    const leaf: string[] = [];
    ridge.forEach((p, i) => {
      const [nx, ny] = nrm(i);
      for (let k = 0; k < 4 * big + 1; k++) {
        const dd = rnd(-1, 13) * big, x = p[0] - nx * flip * dd, y = p[1] - ny * flip * dd;
        leaf.push(`M${f(x)} ${f(y)} q${f(rnd(0.8, 1.4) * w)} ${f(-rnd(0.8, 1.6) * w)} ${f(rnd(1.8, 3) * w)} ${f(rnd(-0.4, 0.4))}`);
      }
      if (i % 4 === 0) { const x = inn[i][0], y = inn[i][1]; leaf.push(`M${f(x)} ${f(y)} q${f(rnd(-1.5, 1.5))} ${f(rnd(4, 8))} ${f(rnd(-1, 1))} ${f(rnd(8, 20) * big)}`); }
    });
    pen(R, SP * 0.4 * w).setAttribute('d', leaf.join(' '));
    ridge.forEach((p, i) => { if (i % 7 !== 3) return; const [nx, ny] = nrm(i); const r = rnd(6, 10) * big; clump(R, rnd, p[0] + nx * flip * r * 0.5, p[1] + ny * flip * r * 0.5, r * 1.2, r * 0.85, 0, w); });
  }
  return { poly, top, bot, R };
}

/** Reflection under a karst with paper-coloured ripples; returns its per-frame update. */
export function reflection(parent: Element, poly: P[], bot: number) {
  const [bx0, bx1] = edgesAt(poly, bot - 20) || [0, 0];
  el('path', { d: smoothPath([[bx0 - 6, bot], [bx0 + 4, bot + 30], [(bx0 + bx1) / 2, bot + 46], [bx1 - 4, bot + 28], [bx1 + 6, bot]], false) + 'Z', fill: TURQ_DEEP, opacity: 0.5 }, parent);
  const n = Array.from({ length: 8 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.9, 'stroke-linecap': 'round', opacity: 0.75 }, parent));
  return (t: number) => n.forEach((s, k) => {
    const y = bot + 5 + k * 5.2, w = (bx1 - bx0) * (0.25 + 0.1 * Math.sin(t * 1.3 + k * 2.1)), cx = bx0 + (bx1 - bx0) * (0.3 + 0.4 * ((k * 0.37) % 1)) + Math.sin(t * 1.1 + k) * 4;
    s.setAttribute('d', `M${f(cx - w / 2)} ${f(y)} L${f(cx + w / 2)} ${f(y)}`);
  });
}

export const waveH = (x: number, t: number) => 1.1 * Math.sin(0.045 * x - 1.5 * t) + 0.55 * Math.sin(0.11 * x + 2.2 * t + 1);

/** Ink and paper ripples drifting across a band of sea, longer and bolder toward the viewer. */
export function ripples(parent: Element, rnd: Rnd, n: number, y0: number, y1: number, x0 = -40, x1 = 580, k = 1) {
  const rs = Array.from({ length: n }, () => {
    const y = y0 + Math.pow(rnd(0, 1), 1.25) * (y1 - y0), near = (y - y0) / (y1 - y0);
    const r = { x: rnd(x0, x1), y, len: (6 + near * 30 + rnd(0, 8)) * k, v: 2 + near * 6, glint: rnd(0, 1) < 0.35, n: el('path', { fill: 'none', 'stroke-linecap': 'round' }, parent), near };
    r.n.setAttribute('stroke', r.glint ? PAPER_HEX : 'currentColor');
    r.n.setAttribute('stroke-width', f(SP * (r.glint ? 0.6 + near : 0.35 + near * 0.4) * Math.sqrt(k)));
    r.n.setAttribute('opacity', r.glint ? '0.9' : f(0.35 + near * 0.3));
    return r;
  });
  const span = x1 - x0;
  return (t: number) => rs.forEach((r) => {
    let x = r.x + r.v * t; x = ((x - x0) % span + span) % span + x0;
    const y = r.y + waveH(x, t) * (0.2 + r.near * 0.6), bow = (0.8 + r.near * 1.6) * k;
    r.n.setAttribute('d', `M${f(x)} ${f(y)} Q${f(x + r.len / 2)} ${f(y - bow)} ${f(x + r.len)} ${f(y)}`);
  });
}

/** A coconut palm: banded trunk on a bow, nuts, fronds on pendulums. Returns update(t, dt, breeze). */
export function palm(parent: Element, rnd: Rnd, root: P, top: P, bend: number, fronds: number, s: number) {
  const trunk = shape(parent, SP * 0.9 * Math.min(1.6, s));
  const rings = pen(parent, SP * 0.45 * Math.min(1.6, s));
  const [rx, ry] = root, [tx, ty] = top, cx = (rx + tx) / 2 + bend, cy = (ry + ty) / 2;
  const pt2 = (u: number): P => [(1 - u) * (1 - u) * rx + 2 * (1 - u) * u * cx + u * u * tx, (1 - u) * (1 - u) * ry + 2 * (1 - u) * u * cy + u * u * ty];
  const L: P[] = [], R: P[] = [], rs: string[] = [];
  for (let k = 0; k <= 18; k++) {
    const u = k / 18, p = pt2(u), q = pt2(Math.min(1, u + 0.02)), o = pt2(Math.max(0, u - 0.02));
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = (5.5 - 2.5 * u) * s;
    L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); R.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
    if (k > 0 && k < 18) rs.push(`M${pt(L[k])} Q${f(p[0] + dx * 2)} ${f(p[1] + dy * 2 + 1)} ${pt(R[k])}`);
  }
  trunk.setAttribute('d', 'M' + L.map(pt).join('L') + 'L' + R.slice().reverse().map(pt).join('L') + 'Z');
  rings.setAttribute('d', rs.join(' '));
  el('path', { d: [oval(tx - 3 * s, ty + 4 * s, 2.6 * s, 2.6 * s), oval(tx + 2.4 * s, ty + 5 * s, 2.4 * s, 2.4 * s), oval(tx, ty + 7.5 * s, 2.4 * s, 2.4 * s)].join(' '), fill: 'currentColor' }, parent);
  const fr = Array.from({ length: fronds }, (_, i) => {
    const a0 = -Math.PI + (i / (fronds - 1)) * Math.PI * 1.15 - 0.1 + rnd(-0.12, 0.12);
    return { a0, len: (34 + rnd(-6, 10)) * s, p: pendulum(9 + rnd(-2, 2), 1.4), rib: pen(parent, SP * 0.75 * Math.min(1.6, s)), lv: pen(parent, SP * 0.5 * Math.min(1.6, s)) };
  });
  return (t: number, dt: number, breeze: number) => fr.forEach((q, i) => {
    const a = q.a0 + q.p.step(breeze * 0.5 * Math.cos(q.a0) + Math.sin(t * 1.7 + i) * 0.06, dt) * 0.25;
    const pts: P[] = [];
    for (let j = 0; j <= 8; j++) { const u = j / 8, r = q.len * u; pts.push([tx + Math.cos(a) * r, ty + Math.sin(a) * r + 0.8 * r * u * 0.9]); }
    q.rib.setAttribute('d', 'M' + pts.map(pt).join('L'));
    const lv: string[] = [];
    for (let j = 2; j <= 8; j++) {
      const [x, y] = pts[j], [px, py] = pts[j - 1], dx = x - px, dy = y - py, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ss = 7 * (1 - j / 10) * s;
      lv.push(`M${f(x)} ${f(y)} q${f(nx * ss * 0.5 + dx * 0.4)} ${f(ny * ss * 0.5 + dy * 0.4 + 2 * s)} ${f(nx * ss + dx * 0.6)} ${f(ny * ss + dy * 0.6 + 4 * s)}`);
      lv.push(`M${f(x)} ${f(y)} q${f(-nx * ss * 0.5 + dx * 0.4)} ${f(-ny * ss * 0.5 + dy * 0.4 + 2 * s)} ${f(-nx * ss + dx * 0.6)} ${f(-ny * ss + dy * 0.6 + 4 * s)}`);
    }
    q.lv.setAttribute('d', lv.join(' '));
  });
}

/** A distant longtail boat (side view, small) with its wake; returns update(x, y). */
export function tinyLongtail(parent: Element, s: number, tang: string) {
  const G = g(parent);
  const hull = shape(G, SP * 0.7);
  hull.setAttribute('d', 'M-30 -3 Q0 -1 22 -4 Q30 -6 34 -14 L36 -13 Q33 -3 26 1 L-27 1 Q-31 0 -30 -3Z');
  el('path', { d: 'M33 -12 l2 -1 l0.6 2 l-2 1Z', fill: tang }, G);
  pen(G, SP * 0.6).setAttribute('d', 'M-27 -4 L-28 -12 M-31 -14 l7 0 M-28 -12 L-48 3 M-12 -3 l0 -7 M-12 -10 q-2 -4 0 -6 q2 2 0 6 M4 -3 l0 -6');
  const wake = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.8, 'stroke-linecap': 'round' }, parent);
  return (x: number, y: number) => {
    G.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${s})`);
    wake.setAttribute('d', `M${f(x - 50 * s)} ${f(y + 3 * s)} q${f(-30 * s)} ${f(1 * s)} ${f(-70 * s)} ${f(6 * s)} M${f(x - 46 * s)} ${f(y + 1 * s)} q${f(-26 * s)} ${f(-2 * s)} ${f(-60 * s)} ${f(-3 * s)} M${f(x + 26 * s)} ${f(y + 1.5 * s)} q4 -1.5 8 0`);
  };
}

/** Gull: two bowed wing strokes flapping on a keyed curve. */
export function gull(parent: Element, w: number) {
  const n = pen(parent, SP * 0.85);
  return (x: number, y: number, k: number, dir: number) => n.setAttribute('d', `M${f(x - w)} ${f(y + k * 0.4)} Q${f(x - w * 0.45)} ${f(y - k)} ${f(x)} ${f(y)} Q${f(x + w * 0.45)} ${f(y - k)} ${f(x + w)} ${f(y + k * 0.4)} M${f(x)} ${f(y)} l${f(dir * 1.6)} 0.8`);
}
