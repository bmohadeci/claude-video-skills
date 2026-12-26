// Shared drawing helpers for fork B's scenes (islands, speedboat, kayak): karst towers and foliage clumps in the cove's hand.
import { el, pen, shape, blot, f, pt, PAPER } from '../../../../lib/ink.ts';
import { SP, PAPER_HEX, smoothPath, sampleSmooth, edgesAt, lerp, smooth } from '../common.ts';

export type P = [number, number];
export type Rnd = (a?: number, b?: number) => number;

export interface KarstSpec { pts: P[]; base: number; notch: number; ledges: number; clumps: number; shade: 'right' | 'left'; crownDepth: number; fill?: string; streaks?: number }

/** A bumpy blob of foliage: paper-filled, scalloped edge, leaf ticks inside, a few hanging vines. */
export function clump(parent: Element, rnd: Rnd, cx: number, cy: number, rx: number, ry: number, vines: number, fill = PAPER) {
  const n = Math.max(6, Math.round((rx + ry) * 0.7));
  const pts: P[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 0.82 + rnd(0, 0.3); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 0.75 : 1)]); }
  let s = `M${pt(pts[0])}`;
  for (let i = 1; i <= n; i++) {
    const a = pts[i - 1], b = pts[i % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ox = mx - cx, oy = my - cy, l = Math.hypot(ox, oy) || 1, bulge = 0.25 * Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.8;
    s += ` Q${f(mx + (ox / l) * bulge)} ${f(my + (oy / l) * bulge)} ${pt(b)}`;
  }
  const sh = shape(parent, SP * 0.6); sh.setAttribute('d', s + 'Z'); if (fill !== PAPER) sh.setAttribute('fill', fill);
  const ticks: string[] = [];
  for (let k = 0; k < (rx * ry) / 7; k++) { const a = rnd(0, Math.PI * 2), r = Math.sqrt(rnd(0, 1)) * 0.75, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; ticks.push(`M${f(x)} ${f(y)} q${f(rnd(0.8, 1.4))} ${f(-rnd(0.8, 1.6))} ${f(rnd(1.8, 2.8))} ${f(rnd(-0.4, 0.4))}`); }
  for (let v = 0; v < vines; v++) { const x = cx + rnd(-rx * 0.6, rx * 0.6), y = cy + ry * 0.55, len = rnd(6, 18); ticks.push(`M${f(x)} ${f(y)} q${f(rnd(-1.5, 1.5))} ${f(len / 2)} ${f(rnd(-1, 1))} ${f(len)}`); }
  pen(parent, SP * 0.38).setAttribute('d', ticks.join(' '));
}

/** A limestone karst in the cove's style: streaks, contour arcs, shade hatching, ledges, a tidal notch and a jungle crown. */
export function karst(parent: Element, defs: SVGDefsElement, id: string, K: KarstSpec, rnd: Rnd, W: number) {
  const g = el('g', {}, parent);
  const poly = sampleSmooth(K.pts, false, 10);
  const d = smoothPath(K.pts, false) + 'Z';
  const cp = el('clipPath', { id }, defs); el('path', { d }, cp);
  const top = Math.min(...poly.map((p) => p[1])), bot = K.base, fill = K.fill ?? PAPER;
  const body = shape(g, SP * 1.15); body.setAttribute('d', d); body.setAttribute('fill', fill);
  const inner = el('g', { 'clip-path': `url(#${id})` }, g);
  const marks: string[] = [], fine: string[] = [];
  for (let i = 0; i < (K.streaks ?? 80); i++) {
    const y0 = rnd(top + 30, bot - 20), e = edgesAt(poly, y0); if (!e) continue;
    const x = rnd(e[0] + 3, e[1] - 3), len = rnd(16, 110), n = rnd(0, 1) < 0.3 ? 3 + Math.floor(rnd(0, 2)) : 1;
    for (let b = 0; b < n; b++) {
      let s = `M${f(x + b * 1.7)} ${f(y0 + rnd(0, 4))}`, xx = x + b * 1.7;
      for (let k = 1; k <= 5; k++) { xx += rnd(-0.9, 0.9); s += ` L${f(xx)} ${f(y0 + (len * (1 - b * 0.12) * k) / 5)}`; }
      fine.push(s);
    }
  }
  for (let i = 0; i < (K.ledges > 2 ? 7 : 2); i++) {
    const y = rnd(top + 40, bot - 40), e = edgesAt(poly, y); if (!e) continue;
    const a = lerp(e[0], e[1], rnd(0, 0.3)), b = lerp(e[0], e[1], rnd(0.55, 1)), sag = rnd(4, 10);
    marks.push(`M${f(a)} ${f(y)} Q${f((a + b) / 2)} ${f(y + sag)} ${f(b)} ${f(y + rnd(-2, 3))}`);
  }
  pen(inner, SP * 0.42).setAttribute('d', fine.join(' '));
  pen(inner, SP * 0.5).setAttribute('d', marks.join(' '));
  const hatch: string[] = [];
  for (let y = top + 6; y < bot; y += 2.5) {
    const e = edgesAt(poly, y); if (!e) continue;
    const depth = (K.ledges > 2 ? 10 : 6) + 26 * smooth(top, bot, y) + 7 * Math.sin(y * 0.06);
    if (K.shade === 'right') { const x1 = e[1], x0 = x1 - depth; hatch.push(`M${f(x0 + rnd(0, 6))} ${f(y + 3)} L${f(x1)} ${f(y - 2)}`); }
    else if (y > top + 30) { const x0 = e[0] + 1, x1 = x0 + depth * 0.7; hatch.push(`M${f(x0)} ${f(y + 2)} L${f(x1 + rnd(-3, 3))} ${f(y - 2)}`); }
  }
  for (let li = 0; li < K.ledges; li++) {
    const ly = lerp(top + 60, bot - 40, (li + 0.5) / K.ledges) + rnd(-14, 14), e = edgesAt(poly, ly); if (!e) continue;
    const span = (e[1] - e[0]) * rnd(0.22, 0.42), x0 = lerp(e[0] + 4, e[1] - span - 4, rnd(0, 1)), x1 = x0 + span, tilt = rnd(-4, 4);
    pen(g, SP * 0.75).setAttribute('d', `M${f(x0)} ${f(ly)} Q${f((x0 + x1) / 2)} ${f(ly + 2.5)} ${f(x1)} ${f(ly + tilt)}`);
    for (let x = x0 + 1; x < x1 - 1; x += 2.3) { const yy = ly + (tilt * (x - x0)) / span; hatch.push(`M${f(x)} ${f(yy + 1.4)} l1.8 ${f(rnd(3, 8))}`); }
    clump(g, rnd, (x0 + x1) / 2 + rnd(-6, 6), ly - 3, span * 0.32, 5, 3);
  }
  pen(inner, SP * 0.4).setAttribute('d', hatch.join(' '));
  for (let c = 0; c < K.clumps; c++) {
    const y = lerp(top + K.crownDepth + 20, bot - 50, rnd(0, 1)), e = edgesAt(poly, y); if (!e) continue;
    const nearEdge = rnd(0, 1) < 0.6, x = nearEdge ? (K.shade === 'right' ? e[1] - rnd(6, 18) : e[0] + rnd(6, 18)) : rnd(e[0] + 20, e[1] - 20);
    clump(g, rnd, x, y, rnd(7, 14), rnd(5, 9), 4);
  }
  // tidal notch
  const nb = edgesAt(poly, K.notch);
  if (nb) {
    const lip: string[] = [];
    let ns = `M${f(nb[0] - 20)} ${f(K.notch)}`;
    for (let x = nb[0] - 20; x <= nb[1] + 20; x += 6) ns += ` L${f(x + 6)} ${f(K.notch + Math.sin(x * 0.21) * 1.4 + rnd(-0.8, 0.8))}`;
    blot(inner).setAttribute('d', ns + ` L${f(nb[1] + 20)} ${f(bot + 2)} L${f(nb[0] - 20)} ${f(bot + 2)}Z`);
    for (let x = nb[0] + 1; x < nb[1] - 1; x += rnd(1.8, 3.6)) { const y0 = K.notch + Math.sin(x * 0.21) * 1.4, len = rnd(3, 11); lip.push(`M${f(x - 0.9)} ${f(y0 - 1)} L${f(x)} ${f(y0 + len)} L${f(x + 0.9)} ${f(y0 - 1)}`); }
    el('path', { d: lip.join(' '), fill, stroke: 'currentColor', 'stroke-width': SP * 0.42, 'stroke-linejoin': 'round' }, inner);
    pen(g, SP * 0.7).setAttribute('d', `M${f(nb[0] - 30)} ${f(bot)} L${f(nb[1] + 3)} ${f(bot)}`);
  }
  // jungle crown
  const big = K.ledges > 2 ? 1 : 0.6;
  const ridge = poly.filter((p) => p[1] <= top + K.crownDepth && p[0] > -40 && p[0] < W + 40);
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
    const cr = shape(g, SP * 0.75); cr.setAttribute('d', cs + 'Z'); cr.setAttribute('fill', fill);
    const leaf: string[] = [];
    ridge.forEach((p, i) => {
      const [nx, ny] = nrm(i);
      for (let k = 0; k < 4 * big + 1; k++) {
        const dd = rnd(-1, 13) * big, x = p[0] - nx * flip * dd, y = p[1] - ny * flip * dd;
        leaf.push(`M${f(x)} ${f(y)} q${f(rnd(0.8, 1.4))} ${f(-rnd(0.8, 1.6))} ${f(rnd(1.8, 3))} ${f(rnd(-0.4, 0.4))}`);
      }
      if (i % 4 === 0) { const x = inn[i][0], y = inn[i][1]; leaf.push(`M${f(x)} ${f(y)} q${f(rnd(-1.5, 1.5))} ${f(rnd(4, 8))} ${f(rnd(-1, 1))} ${f(rnd(8, 20) * big)}`); }
    });
    pen(g, SP * 0.4).setAttribute('d', leaf.join(' '));
    ridge.forEach((p, i) => { if (i % 7 !== 3) return; const [nx, ny] = nrm(i); const r = rnd(6, 10) * big; clump(g, rnd, p[0] + nx * flip * r * 0.5, p[1] + ny * flip * r * 0.5, r * 1.2, r * 0.85, 0, fill); });
    ridge.filter((_, i) => i % 13 === 6).slice(0, 3).forEach(([x, y]) => {
      const h = rnd(14, 24) * big;
      pen(g, SP * 0.7).setAttribute('d', `M${f(x)} ${f(y - 4)} Q${f(x + 1.5)} ${f(y - h * 0.5)} ${f(x + rnd(-2, 2))} ${f(y - h)}`);
      clump(g, rnd, x, y - h - 3, h * 0.6, h * 0.34, 0, fill);
    });
  }
  const e = edgesAt(poly, bot - 20) || [0, 0];
  return { g, poly, top, bx0: e[0], bx1: e[1] };
}

/** Gull flap keys (shared timing with the cove). */
export const GULL_KEYS: P[] = [[0, 6], [0.22, -3.5], [0.5, 5], [0.62, 6.2], [1, 6]];
export const paperStroke = (parent: Element, w: number, op = 1) => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': w, 'stroke-linecap': 'round', opacity: op }, parent);
