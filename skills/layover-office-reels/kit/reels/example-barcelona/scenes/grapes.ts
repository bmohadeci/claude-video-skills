// s11 grapes — "Bring 12 grapes."
// Close shot from your own eyes: your left hand (slate-blue coat sleeve) holds a paper cone; twelve green grapes drop in, all there by 0.9 s.
// Scale 18 units per cm: grape 2.3 cm, cone mouth 11 cm, fingers 1.6 cm thick, palm behind the cone, thumb and four fingertips in front.
import { W, H, camera, DUR, smooth } from '../common.ts';
import * as K from './_bcn.ts';
import { grape } from './_d_kit.ts';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, shape, detail, line, fill, FW, HERO } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: 800, seed: 3, clouds: false });
  K.glow(svg, defs, 270, 640, 420, '#FFE3B0', 0.6, 220);
  const show = g(svg, { opacity: 0.75 }), fire = K.fireworks(show, defs, [
    { t0: -0.55, x: 84, y: 250, r: 78, col: FW.tang, col2: FW.white, kind: 'peony' }, { t0: -0.35, x: 470, y: 300, r: 84, col: FW.rose, col2: FW.white, kind: 'chrys' }, { t0: 0.35, x: 430, y: 160, r: 70, col: FW.white, col2: FW.tang, kind: 'peony' }, { t0: 0.55, x: 96, y: 410, r: 66, col: FW.white, col2: FW.rose, kind: 'chrys' },
  ], { pw: 1.2 });
  const B = g(svg, { filter: ink.filter, opacity: 0.8 });
  K.palauNacional(B, defs, { x: 270, y: 676, ppm: 2.6, line: 0.7, fade: ['#F3BDB0', 0.55] }); K.foliage(B, defs, { x0: -30, x1: 580, y: 700, size: 24, seed: 4, fade: ['#D9B6BE', 0.5], line: 0.6 });
  el('rect', { x: -40, y: 692, width: 640, height: 330, fill: K.linGrad(defs, [[0, '#F4D3B6'], [1, '#D9B0A1']]) }, B);

  let pv = ''; for (const y of [796, 826, 868, 926]) pv += `M-40 ${y}H600`; for (let k = -7; k <= 7; k++) pv += `M${f(270 + k * 52)} 796L${f(270 + k * 52 * 2.9)} 1000`;
  line(B, pv, 1, '#B98A78', { opacity: 0.6 });

  const G0 = g(svg, { filter: ink.filter }), G = g(G0), c = K.ctx(defs, 1, 1.9), skin = HERO.skin, sk2 = K.mix(skin, '#B9745A', 0.42), skO = { ...c, out: '#7A4A3A', line: 1.7 };
  // ---- behind the cone: sleeve, wrist, palm, backs of the fingers ----
  const coat = HERO.coat, coatD = K.shadeOf(coat, 0.24);
  shape(G, skO, 'M96 548C122 530 138 520 156 508C176 494 190 474 214 452L352 400C376 404 380 424 372 440C384 452 384 468 372 478C380 490 376 506 362 512C364 526 354 538 338 538C306 552 262 578 232 594C206 606 182 616 158 632Z', skin, sk2, [5, 10]);
  shape(G, c, 'M-60 640C-10 606 46 572 92 536C104 530 112 534 118 544L168 624C174 634 172 642 164 648C104 684 30 730 -60 786Z', coat, coatD, [8, 18]);
  shape(G, c, 'M80 545C90 531 106 527 116 540L172 626C178 638 174 648 160 652C146 656 138 650 132 642L82 564C78 556 76 551 80 545Z', K.lightOf(coat, 0.1), coatD, [5, 8]);
  detail(G, c, 'M91 549L147 641', coat, 1.3);
  for (const [x, y] of [[120, 604], [131, 622]]) { shape(G, c, K.ell(x - 26, y + 14, 5.6, 5.6), '#3F5272', '#2E3D59', [1.4, 1.4], 1); fill(G, K.ell(x - 27.5, y + 12.5, 1.1, 1.1) + K.ell(x - 24.5, y + 15.5, 1.1, 1.1), '#A9BBD6'); }
  detail(G, c, 'M52 578Q48 600 58 622M20 602Q14 634 28 660M-6 700Q30 690 60 664', coat, 1.3);
  // ---- cone back wall, grapes, cone front ----
  const mx = 285, my = 338, rx = 104, ry = 27, apex: K.P = [289, 606], paper = '#F6E6CB', paperD = '#D9BC93';
  shape(G, c, K.ell(mx, my, rx, ry), '#D2B28A', '#B9966E', [0, -7]);
  const spots: [number, number, number, number][] = [   // x, y, tilt, tint: front row of five, then four, then three on top
    [214, 325, -48, 0.3], [250, 336, 10, -0.3], [287, 339, -30, 0.15], [324, 336, 36, -0.1], [358, 325, 58, 0.35],
    [232, 296, -20, -0.35], [268, 305, 34, 0.35], [305, 305, -10, -0.25], [341, 295, 44, 0.1],
    [250, 266, -40, 0.2], [286, 272, 6, -0.15], [322, 265, 28, 0.3],
  ];
  const gr = spots.map(() => null as unknown as SVGGElement);
  for (let i = 11; i >= 0; i--) { const G1 = g(G), [, , a, ti] = spots[i]; grape(G1, defs, 20.5, { tilt: a, tint: ti, line: 1.6 }); gr[i] = G1; }
  const front = `M${mx - rx} ${my}A${rx} ${ry} 0 0 0 ${mx + rx} ${my}L${apex[0] + 5} ${apex[1] - 4}Q${apex[0]} ${apex[1] + 3} ${apex[0] - 5} ${apex[1] - 4}Z`;
  const CO = g(G); shape(CO, c, front, paper, paperD, [20, 0]);
  fill(CO, `M${mx + 22} ${my + 26}L${apex[0] + 1} ${apex[1] - 6}L${mx + 46} ${my + 24}Z`, '#E4CBA5', { opacity: 0.8 });
  line(CO, `M${mx + 20} ${my + 26.5}Q${mx + 14} ${my + 130} ${apex[0]} ${apex[1] - 4}`, 1.2, '#9A7A5A');
  line(CO, `M${mx - rx + 3} ${my + 8}A${rx} ${ry} 0 0 0 ${mx + rx - 3} ${my + 8}`, 0.9, '#C2A47C');
  detail(CO, c, `M${mx - 70} ${my + 40}L${mx - 48} ${my + 92}M${mx - 40} ${my + 44}L${mx - 30} ${my + 74}M${mx + 66} ${my + 46}L${mx + 52} ${my + 74}`, paper, 0.9);
  // ---- in front: shadows, four fingertips from the right, the thumb from the left ----
  const FR = g(G); 
  // [knuckle x, y, tip x, y, thickness]
  const fingers: [number, number, number, number, number][] = [[366, 420, 306, 427, 30], [372, 451, 303, 456, 31], [365, 482, 301, 485, 30], [349, 512, 301, 512, 26]];
  for (let i = 3; i >= 0; i--) {
    const [kx, ky, tx, ty, w] = fingers[i], h = w / 2, mxx = (kx + tx) / 2;
    const d = `M${kx - 6} ${ky - h}C${mxx + 10} ${f(ky - h - 4)} ${mxx - 6} ${f(ty - h + 1)} ${tx + 9} ${f(ty - h + 2)}C${tx - 8} ${f(ty - h + 3)} ${tx - 9} ${f(ty + h - 3)} ${tx + 9} ${f(ty + h - 2)}C${mxx} ${f(ty + h)} ${mxx + 14} ${f(ky + h)} ${kx - 6} ${f(ky + h)}C${kx + 12} ${f(ky + h - 2)} ${kx + 12} ${f(ky - h + 2)} ${kx - 6} ${f(ky - h)}Z`;
    fill(FR, d, '#8A5D42', { opacity: 0.25, transform: 'translate(-4 5)' }); shape(FR, skO, d, skin, sk2, [0, 6]);
    line(FR, `M${tx + 5} ${f(ty - 7)}Q${tx + 20} ${f(ty - 8)} ${tx + 21} ${f(ty)}Q${tx + 20} ${f(ty + 7)} ${tx + 5} ${f(ty + 6)}Q${tx - 1} ${f(ty)} ${tx + 5} ${f(ty - 7)}Z`, 1, '#B47C66', { fill: '#F8D9C6' });
    detail(FR, skO, `M${mxx + 11} ${f(ky - h + 6)}Q${mxx + 14} ${ky} ${mxx + 11} ${f(ky + h - 7)}M${mxx + 15} ${f(ky - h + 8)}Q${mxx + 18} ${ky} ${mxx + 15} ${f(ky + h - 9)}`, skin, 1);
  }
  const TH = 'M150 534C172 520 186 500 200 478C212 458 226 440 242 426C252 416 268 418 272 429C276 440 268 450 260 460C250 474 246 488 240 504C232 526 216 546 194 556';
  fill(FR, 'M224 440C252 416 268 418 272 429C276 440 268 450 260 460C256 465 253 471 251 477L236 456Z', '#8A5D42', { opacity: 0.25, transform: 'translate(6 5)' });
  shape(FR, { ...skO, line: 0 }, TH + 'Z', skin, sk2, [7, 3.5], 0); line(FR, TH, 1.7, skO.out);
  line(FR, 'M247 430Q256 420 266 426Q271 433 263 443Q257 449 250 443Q243 438 247 430Z', 1, '#B47C66', { fill: '#F8D9C6' });
  detail(FR, skO, 'M219 462Q228 463 234 471M215 467Q224 469 230 476M176 552Q190 548 200 536', skin, 1.1);

  const at = (i: number) => 0.06 + i * 0.062, cam = camera(svg, [26, 60, W - 52, H - 92.4], [10, 22, W - 20, H - 35.6], DUR);
  return {
    draw(t: number) {
      cam(t); sky(t); fire(t); let bob = 0;
      spots.forEach(([x, y], i) => {
        const a = at(i), u = K.clamp((t - a + 0.16) / 0.16, 0, 1), s = t - a, land = s > 0 ? Math.exp(-s * 18) * Math.sin(s * 34) : 0; if (s > 0) bob += Math.exp(-s * 14) * Math.sin(s * 26) * 1.6;
        gr[i].setAttribute('transform', `translate(${x} ${f(y - 150 * (1 - u * u) - Math.max(0, land) * 7)})`); gr[i].setAttribute('opacity', f(smooth(0, 0.3, u)));
      });
      G.setAttribute('transform', `translate(0 ${f(bob - 50)}) rotate(${f(0.8 * Math.sin(t * 2.4))} 150 600)`);
    },
  };
}
