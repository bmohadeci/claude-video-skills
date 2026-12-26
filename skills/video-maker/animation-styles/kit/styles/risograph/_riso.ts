// _riso.ts: the print engine. Scenes paint ink DENSITIES into one RGB canvas (red = ink a, green = ink b,
// blue = ink c, 0..255). Each frame this turns that canvas into a risograph print:
//   1. every ink plate is sampled with its own slowly drifting misregistration offset (bilinear, sub-pixel),
//   2. its density is screened into round halftone dots on a grid fixed to the paper, at its own angle,
//   3. ink coverage gets the riso faults: rough dot edges, mottled solids, faint roller streaks, white pinholes
//      and the odd stray speck,
//   4. the plates are multiplied over uncoated paper, so overlaps make new colours.
// Everything that does not move (screens, paper, faults) is computed once at start-up, so the dots never
// shimmer: only the densities under them change. No randomness at run time, so ?debug capture is deterministic.
import { THEME } from './theme.ts';

const hexRGB = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Integer hash → [0, 1). */
function hash(x: number, y: number, s: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise over the whole frame at a lattice spacing of `scale` px, 0..1. */
function valueNoise(W: number, H: number, scale: number, seed: number, out: Float32Array = new Float32Array(W * H), amp = 1, add = false): Float32Array {
  const gw = Math.ceil(W / scale) + 2, gh = Math.ceil(H / scale) + 2;
  const g = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) g[j * gw + i] = hash(i, j, seed);
  for (let y = 0; y < H; y++) {
    const gy = y / scale, j = gy | 0; let fy = gy - j; fy = fy * fy * (3 - 2 * fy);
    for (let x = 0; x < W; x++) {
      const gx = x / scale, i = gx | 0; let fx = gx - i; fx = fx * fx * (3 - 2 * fx);
      const a = g[j * gw + i], b = g[j * gw + i + 1], c = g[(j + 1) * gw + i], d = g[(j + 1) * gw + i + 1];
      const v = (a + (b - a) * fx + (c - a + (a - b + d - c) * fx) * fy) * amp;
      const k = y * W + x;
      out[k] = add ? out[k] + v : v;
    }
  }
  return out;
}

export interface Compositor { render(src: Uint8ClampedArray, t: number, dst: Uint8ClampedArray): void }

export function compositor(W: number, H: number): Compositor {
  const N = W * H, TAU = Math.PI * 2;
  const cell = THEME.cell * (Math.min(W, H) / 1080);
  const inks = THEME.inks.map((k) => hexRGB(k.hex));

  // --- per ink, fixed to the paper: screen function S (1 at dot centres, 0 between), coverage multiplier M, stray specks
  const S: Float32Array[] = [], M: Float32Array[] = [], X: Uint8Array[] = [];
  THEME.inks.forEach((k, i) => {
    const a = (k.angle * Math.PI) / 180, ca = Math.cos(a) / cell, sa = Math.sin(a) / cell;
    const rough = valueNoise(W, H, 2.2, 11 + i);
    valueNoise(W, H, 7, 21 + i, rough, 0.6, true);
    const s = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * W + x, u = x * ca + y * sa, v = -x * sa + y * ca;
      s[p] = 0.5 + 0.25 * (Math.cos(TAU * u) + Math.cos(TAU * v)) + (rough[p] - 0.8) * 0.07;
    }
    S.push(s);
    // mottled solids (big soft clouds), roller streaks along the paper feed, pinholes in 2 px clusters
    const m = valueNoise(W, H, 110, 31 + i);
    const streak = new Float32Array(H);
    { const sn = valueNoise(1, H, 9, 41 + i); const sl = valueNoise(1, H, 160, 51 + i); for (let y = 0; y < H; y++) streak[y] = 1 - 0.07 * Math.pow(sn[y], 3) - 0.04 * sl[y]; }
    const x8 = new Uint8Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * W + x, h = hash(x >> 1, y >> 1, 61 + i), h2 = hash(x / 3 | 0, y / 3 | 0, 71 + i);
      let v = (0.9 + 0.1 * m[p]) * streak[y];
      if (h < 0.006) v *= 0.15;                      // white pinholes in the ink film
      m[p] = v;
      if (i < 2 && h2 < 0.00035) x8[p] = 210;          // stray specks of ink on bare paper
    }
    M.push(m); X.push(x8);
  });

  // --- paper: uncoated stock with fibre, a little cloudiness and dark inclusions
  const pr = hexRGB(THEME.paper);
  const fib = valueNoise(W, H, 2.5, 81);
  valueNoise(W, H, 14, 82, fib, 0.5, true);
  valueNoise(W, H, 90, 83, fib, 0.6, true);
  const P = new Float32Array(N * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x;
    let k = 0.958 + 0.028 * (fib[p] / 2.1);
    if (hash(x >> 1, y >> 1, 91) < 0.0012) k *= 0.86;
    P[p * 3] = pr[0] * k; P[p * 3 + 1] = pr[1] * k; P[p * 3 + 2] = pr[2] * k * 0.995;
  }

  // ink absorbance per channel: out = paper × Π(1 − cov × q)
  const op = THEME.opacity;
  const q = inks.map((c) => c.map((v) => op * (1 - v / 255)));
  const q0 = q[0], q1 = q[1], q2 = q[2];

  // misregistration: a fixed offset per plate plus a slow, gentle drift (px)
  const base = [[1.6, -1.1], [-1.3, 0.9], [0.4, 1.7]];
  const drift = (i: number, t: number) => {
    const k = THEME.misreg * (Math.min(W, H) / 1080);
    return [
      k * (base[i][0] + 0.9 * Math.sin(t * (0.37 + 0.11 * i) + i * 2.1) + 0.3 * Math.sin(t * 0.83 + i)),
      k * (base[i][1] + 0.9 * Math.sin(t * (0.29 + 0.07 * i) + i * 1.3 + 0.7) + 0.3 * Math.cos(t * 0.71 + 2 * i)),
    ];
  };

  const c0 = [new Int32Array(W), new Int32Array(W), new Int32Array(W)], c1 = [new Int32Array(W), new Int32Array(W), new Int32Array(W)];
  const r0 = [new Int32Array(H), new Int32Array(H), new Int32Array(H)], r1 = [new Int32Array(H), new Int32Array(H), new Int32Array(H)];
  const wt = new Float32Array(12);
  const clampI = (v: number, n: number) => (v < 0 ? 0 : v >= n ? n - 1 : v);

  return {
    render(src, t, dst) {
      for (let i = 0; i < 3; i++) {
        const [ox, oy] = drift(i, t);
        const nx = Math.floor(-ox), fx = -ox - nx, ny = Math.floor(-oy), fy = -oy - ny;
        for (let x = 0; x < W; x++) { c0[i][x] = clampI(x + nx, W) * 4 + i; c1[i][x] = clampI(x + nx + 1, W) * 4 + i; }
        for (let y = 0; y < H; y++) { r0[i][y] = clampI(y + ny, H) * W * 4; r1[i][y] = clampI(y + ny + 1, H) * W * 4; }
        const s = 1 / 255;
        wt[i * 4] = (1 - fx) * (1 - fy) * s; wt[i * 4 + 1] = fx * (1 - fy) * s; wt[i * 4 + 2] = (1 - fx) * fy * s; wt[i * 4 + 3] = fx * fy * s;
      }
      const [A0, A1, B0, B1, C0, C1] = [c0[0], c1[0], c0[1], c1[1], c0[2], c1[2]];
      const Sa = S[0], Sb = S[1], Sc = S[2], Ma = M[0], Mb = M[1], Mc = M[2], Xa = X[0], Xb = X[1];
      const wa0 = wt[0], wa1 = wt[1], wa2 = wt[2], wa3 = wt[3], wb0 = wt[4], wb1 = wt[5], wb2 = wt[6], wb3 = wt[7], wc0 = wt[8], wc1 = wt[9], wc2 = wt[10], wc3 = wt[11];
      for (let y = 0; y < H; y++) {
        const ra0 = r0[0][y], ra1 = r1[0][y], rb0 = r0[1][y], rb1 = r1[1][y], rc0 = r0[2][y], rc1 = r1[2][y];
        let p = y * W;
        for (let x = 0; x < W; x++, p++) {
          const da = src[ra0 + A0[x]] * wa0 + src[ra0 + A1[x]] * wa1 + src[ra1 + A0[x]] * wa2 + src[ra1 + A1[x]] * wa3;
          const db = src[rb0 + B0[x]] * wb0 + src[rb0 + B1[x]] * wb1 + src[rb1 + B0[x]] * wb2 + src[rb1 + B1[x]] * wb3;
          const dc = src[rc0 + C0[x]] * wc0 + src[rc0 + C1[x]] * wc1 + src[rc1 + C0[x]] * wc2 + src[rc1 + C1[x]] * wc3;
          // density → dot: ink where the screen rises above the threshold; a 0.1-wide soft edge keeps dots round and calm
          let ca = 0, cb = 0, cc = 0;
          if (da > 0.015) { ca = (Sa[p] - 1.02 + da * 1.1) * 10 + 0.5; ca = ca < 0 ? 0 : ca > 1 ? 1 : ca; ca *= Ma[p]; }
          if (db > 0.015) { cb = (Sb[p] - 1.02 + db * 1.1) * 10 + 0.5; cb = cb < 0 ? 0 : cb > 1 ? 1 : cb; cb *= Mb[p]; }
          if (dc > 0.015) { cc = (Sc[p] - 1.02 + dc * 1.1) * 10 + 0.5; cc = cc < 0 ? 0 : cc > 1 ? 1 : cc; cc *= Mc[p]; }
          if (Xa[p] && ca < 0.5) ca = 0.8;
          if (Xb[p] && cb < 0.5) cb = 0.8;
          const o = p * 4, pp = p * 3;
          dst[o] = P[pp] * (1 - ca * q0[0]) * (1 - cb * q1[0]) * (1 - cc * q2[0]);
          dst[o + 1] = P[pp + 1] * (1 - ca * q0[1]) * (1 - cb * q1[1]) * (1 - cc * q2[1]);
          dst[o + 2] = P[pp + 2] * (1 - ca * q0[2]) * (1 - cb * q1[2]) * (1 - cc * q2[2]);
        }
      }
    },
  };
}
