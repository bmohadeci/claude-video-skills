// Demo film: two sets, 7 seconds. Replace the pictures, the words and the sets with your own story.
import { load, I, stage, plane, painted, backdrop, floor, figure, poster, sign, face, put, size, mix, k, cam, track, V } from 'kit';
import { run } from 'film';

await load({ hero: 'img/drinker-1923.png', left: 'img/lady-1900.png', right: 'img/lady-1912.png' });
const RED = '#D00A14';

// 1. the hook: her face fills the first frame, then the camera pulls back and the others pop out from behind her
function hook() {
  const S = stage(0x8c0710, { amb: 1.1, env: .45 }), { scene } = S;
  S.spot(0xfff0d8, 90, [2, 7, 6], [0, 2.5, 0]);
  put(scene, plane(17, 17, painted(backdrop('#FF4A3D', RED, '#5E040B', { rays: .085 }))), 0, 3.2, -3.6);
  const halo = put(scene, sign(1.6, face(['PAPER', 'CUT'])), 0, 3.5, -1.5);
  const hero = put(scene, figure('hero', 3.9), -.1, 0, 0);
  // [picture, height, resting place, turn, pop time]
  const gang = [['left', 2.7, [-1.35, .9, -.8], .12, .5], ['right', 2.1, [1.4, 1.3, -.8], -.14, .72]]
    .map(([n, h, p, turn, pop], i) => ({ m: put(scene, figure(n, h, { seed: i + 2 }), ...p), p, turn, pop, side: Math.sign(p[0]) }));
  function update(t) {
    const crack = k(t, 2.5, 2.6), burst = k(t, 2.62, 3.5, 'expo.out'), away = k(t, 2.7, 3.2, 'power2.in');
    halo.userData.broken(crack * 2.4, burst); halo.rotation.z = Math.sin(t * .7) * .03;
    gang.forEach(({ m, p, turn, pop, side }, i) => {
      const q = k(t, pop - .3, pop + .25, 'back.out(1.5)');
      size(m, mix(.5, 1, q));
      m.position.set(mix(p[0] * .3, p[0], q) + side * away * 4.5, p[1], p[2] + away);
      m.rotation.z = mix(-side * .9, turn + Math.sin(t * 2 + i) * .025, q) - side * away * 1.5;
    });
    hero.position.x = -.1 - away * 4.4; hero.rotation.z = Math.sin(t * 1.6) * .012 + away * .9;
  }
  return {
    ...S, update,
    track: track([
      [0, cam(.1, 2.75, 3.5, 0, 2.7, 0, -6, 42, .02)], [.6, cam(-.1, 2.8, 4.6, 0, 2.7, 0, -1, 42, .03)], [1.5, cam(-.3, 2.5, 6.3, 0, 2.4, 0, 3, 45, .05)],
      [2.4, cam(.15, 2.7, 5.9, 0, 2.6, 0, -2, 45, .05)], [3.3, cam(0, 3.4, 2.6, 0, 3.5, -1.5, 14, 45, 0)],
    ]),
    exit: { p: () => V(0, 3.5, -1.55), d: .85, roll: 30 },
  };
}

// 2. a room: the cut-outs swing up from the floor like a pop-up book
function room() {
  const S = stage(0x1d4a48, { fog: .012, env: .55, amb: .9 }), { scene } = S;
  S.spot(0xffd9a8, 150, [2.4, 7, 4.2], [0, .8, 0], .62, true);
  put(scene, plane(16, 12, painted(backdrop('#6FB5A6', '#2E7470', '#102B2B', { dots: .13 }))), 0, 3.5, -4.6);
  put(scene, floor('#E9DCC6', '#241812'));
  put(scene, poster('left', 2.0, { glow: .5 }), -1.9, 3.6, -4.2).rotation.z = .06;
  const cast = [['left', 2.6, -1.15, -.9, .16], ['hero', 3.0, .15, -2.0, 0], ['right', 2.0, 1.25, -.7, -.18]].map(([n, h, x, z, ry]) => { const m = put(scene, figure(n, h), x, 0, z); m.rotation.y = ry; return m; });
  return {
    ...S, update: t => cast.forEach((m, i) => { m.rotation.x = -1.45 * (1 - k(t, 3.3 + i * .16, 4.05 + i * .16, 'back.out(1.5)')); }),
    track: track([[3.2, cam(-.4, 3.4, 3.6, -.4, 1.6, 0, 12, 52, .04)], [4.3, cam(.8, 2.3, 5.4, 0, 1.8, 0, 3, 54, .07)], [7, cam(-.5, 1.5, 5.2, 0, 1.8, 0, -2, 54, .06)]]),
    entry: { p: () => V(-.4, 1.6, 0), dir: [0, .2, 1], d: .55, roll: 20 },
  };
}

run({
  sets: [[hook(), 0], [room(), 3.3]], duration: 7, accent: RED,
  shakes: [[2.55, .07], [4.6, .03]],
  rows: [   // keep words in y 300-1450, and never over the face
    { a: 0, b: 1.7, text: 'What if photos', y: 1290, size: 92, style: 'slip', rot: -2, instant: true },
    { a: 0, b: 1.7, text: 'CAME ALIVE?', y: 1420, size: 130, style: 'accent', rot: -2, instant: true, hit: .9 },
    { a: 1.8, b: 3.1, text: 'Cut them out.', y: 1290, size: 96, style: 'slip', rot: 1 },
    { a: 2.5, b: 3.1, text: 'BREAK THE FRAME', y: 1420, size: 118, style: 'accent', rot: -2.5, slam: true },
    { a: 3.8, b: 6.9, text: 'Stand them', y: 380, size: 96, style: 'serif' },
    { a: 4.6, b: 6.9, text: 'IN A ROOM', y: 510, size: 150, style: 'heavy', rot: -2, slam: true },
  ],
});
