// Kit gallery (not a shot): ?scene=gallery&dur=… — page 0 people, 1 landmarks, 2 street things and the gate, 3 the show, one per second.
import { W, H, DUR } from '../common.ts';
import * as K from './_bcn.ts';
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el } = K, defs = ink.defs, sky = K.duskSky(svg, defs, { clouds: false, horizon: 900 });
  const pages = [0, 1, 2, 3].map(() => g(svg)), P = pages.map((p, i) => (i === 3 ? p : g(p, { filter: ink.filter }))), draws: ((t: number) => void)[][] = [[], [], [], []];
  const floor = (p: Element, y: number, h = 12) => el('rect', { x: -10, y, width: 560, height: h, fill: '#EBCFB6' }, p);
  { // people
    const p = P[0]; [300, 560, 800].forEach((y) => floor(p, y - 6, 24));
    const b = K.hero(p, { view: 'back', x: 70, y: 300, ppm: 100 }), b2 = K.hero(p, { view: 'back', x: 180, y: 300, ppm: 100 }), s1 = K.hero(p, { view: 'side', x: 290, y: 300, ppm: 100 }), s2 = K.hero(p, { view: 'side', x: 400, y: 300, ppm: 100 });
    const c1 = K.personBack(p, { x: 490, y: 300, ppm: 100, look: K.winterLook(1) });
    const w = K.hero(p, { view: 'side', x: 80, y: 560, ppm: 100 }), r = K.hero(p, { view: 'side', x: 230, y: 560, ppm: 100 }), w2 = K.personSide(p, { x: 480, y: 560, ppm: 100, look: K.winterLook(3), dir: -1 });
    el('path', { d: K.rr(330, 514, 60, 46, 4), fill: '#A3A6BC', stroke: K.OUT, 'stroke-width': 1.2 }, p); const st = K.hero(p, { view: 'side', x: 356, y: 560, ppm: 100 });
    const more = [0, 2, 4, 5].map((i, j) => K.personBack(p, { x: 50 + j * 72, y: 800, ppm: 100, look: K.winterLook(i) })), sd = [2, 5].map((i, j) => K.personSide(p, { x: 340 + j * 80, y: 800, ppm: 100, look: K.winterLook(i) }));
    K.crowdBack(p, { rows: [{ y: 860, ppm: 14, x0: 10, x1: 250, gap: 9 }, { y: 880, ppm: 22, x0: 10, x1: 250, gap: 14 }] });
    K.hero(p, { view: 'top', defs, x: 300, y: 870, ppm: 90 }); K.personTop(p, defs, { x: 370, y: 870, ppm: 90, look: K.winterLook(1) }); K.personTop(p, defs, { x: 440, y: 875, ppm: 90, look: K.winterLook(2), phone: true, rot: 15 }); [0, 1, 3, 4, 5].forEach((i, j) => K.personTop(p, defs, { x: 490 + (j % 3) * 14, y: 850 + j * 9, ppm: 18, look: K.winterLook(i), rot: j * 30 }));
    draws[0].push((t) => { b.draw({}); b2.draw({ walk: t * 0.9 + 0.2, scarf: 0.4 }); s1.draw({ near: 'hip', far: 'down', t }); s2.draw({ near: 'strap', far: 'pocket', t }); c1.draw({ r: 'phone', l: 'pocket' }); w.draw({ legs: 'walk', u: t * 0.9 + 0.12, t }); r.draw({ legs: 'run', u: t * 1.3 + 0.1, t }); w2.draw({ legs: 'walk', u: t * 0.9 + 0.35, near: 'phone', t }); st.draw({ legs: 'sit', t }); more.forEach((m, j) => m.draw({ l: j === 1 ? 'phone' : 'pocket', r: j === 2 ? 'up' : 'down' })); sd[0].draw({ near: 'phone', far: 'pocket' }); sd[1].draw({ near: 'clasp', far: 'clasp' }); });
  }
  { // landmarks
    const p = P[1]; K.palauNacional(p, defs, { x: 270, y: 330, ppm: 2.85 }); K.venetianTower(p, defs, { x: 70, y: 720, ppm: 7 }); K.venetianTower(p, defs, { x: 170, y: 720, ppm: 7, side: { vx: 300, vy: 700 } });
    K.palauNacional(p, defs, { x: 390, y: 450, ppm: 1.3, detail: 'small' }); K.palauSide(p, defs, { x: 250, y: 600, ppm: 1.9 }); K.palauSilhouette(p, { x: 300, y: 690, ppm: 0.7, colour: '#B79CC0' }); K.palauSilhouette(p, { x: 390, y: 690, ppm: 0.9, colour: '#B79CC0', side: true });
    K.cascadeStairs(p, defs, { x: 330, y: 860, w: 170, h: 90 }); K.fourColumns(p, defs, { x: 330, y: 870, ppm: 4 }); K.foliage(p, defs, { x0: 10, x1: 200, y: 850, size: 22 }); K.palauDome(p, defs, { x: 480, y: 870, ppm: 3.4 });
  }
  { // street, trees, gate
    const p = P[2]; floor(p, 296, 20); floor(p, 640, 24); floor(p, 868, 14);
    const c = K.streetClock(p, defs, { x: 60, y: 300, ppm: 52 }); K.lampPost(p, defs, { x: 150, y: 300, ppm: 40 }); K.lampPost(p, defs, { x: 200, y: 300, ppm: 40, heads: 1, h: 4 });
    (['oak', 'pine', 'cypress', 'palm'] as const).forEach((k, i) => K.tree(p, defs, { x: 270 + i * 74, y: 300, ppm: 13, kind: k }));
    const f = K.clockFace(p, defs, { x: 470, y: 410, r: 56, numerals: true }), G = K.hillGate(p, defs, { x: 190, y: 646, ppm: 88 }), h = K.hero(p, { view: 'side', x: 110, y: 656, ppm: 88 });
    const G2 = K.hillGate(p, defs, { x: 200, y: 874, ppm: 60 });
    draws[2].push((t) => { c.set(11, 50 + t); f.set(12, 10); h.draw({ near: 'hip', t }); G.set({ open: 0, lock: 1 }); G2.set({ open: 0.6 }); });
  }
  { // show
    const p = P[3], kinds = ['peony', 'chrys', 'willow', 'palm', 'ring', 'crackle'] as const, cs = [K.FW.tang, K.FW.white, K.FW.sun, K.FW.tang, K.FW.rose, K.FW.white];
    const fw = K.fireworks(p, defs, kinds.map((k, i) => ({ t0: 0, x: 100 + (i % 3) * 170, y: 190 + Math.floor(i / 3) * 190, r: 78, col: cs[i], col2: i === 0 ? K.FW.sun : undefined, kind: k })));
    const d = K.drones(p, defs, { from: K.dronePoints.cloud(60, 130, 620, 90, 60), to: K.dronePoints.star(60, 130, 620, 80), size: 4 }), d2 = K.drones(p, defs, { from: K.dronePoints.cloud(40, 390, 620, 110, 70), to: K.dronePoints.sparkle(40, 390, 620, 85), size: 9 });
    draws[3].push((t) => { fw(t - 3 + 0.5); d(t, 1); d2(t, 0.3); });
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); void DUR;
  return { draw(t: number) { const i = Math.min(3, Math.floor(t + 1e-6)); sky(t); pages.forEach((p, j) => p.setAttribute('display', j === i ? 'inline' : 'none')); draws[i].forEach((d) => d(t)); } };
}
