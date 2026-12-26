---
name: "paper-cut"
description: "Makes paper cut-out films: people and objects cut out of real photos, posters and old ads, with torn cream paper edges, standing in lit 3D rooms, one camera that never stops and dives through circles from scene to scene, real motion blur and depth of field, and headline words on paper slips. Vertical Shorts and Reels, rendered in code with three.js. Use for a paper cut, cut-out, photo cut-out, pop-up book or vintage ad collage look, brand and history stories. Not for paper landscapes drawn from scratch (video-maker's paper cut-out style) or framed photos on a wall (video-maker's photo collage)."
---

# Paper cut-out films

`<skill>` is this folder. The look: real pictures become paper puppets with a torn edge, in deep, lit, colourful sets, under one restless camera.

| File | What it does |
|---|---|
| `setup.mjs` | Installs the engine; `--cutter` adds the cut-out model; `new <folder>` copies the demo film |
| `cut.py` | Cuts one subject per crop out of a picture, locally |
| `engine/kit.js` | Parts: `stage`, `backdrop`, `floor`, `figure` (the cut-out), `poster`, `sign` (breaks into shards), `face`, `cap`, `cam`, `track`, `k`, `at`, `load` |
| `engine/film.js` | `run({sets, duration, rows, credits, shakes, tag, accent, loops})`: joins, shake, headline words |
| `engine/motion.js` | Renderer: many sub-frames averaged for motion blur, focus and smooth edges |
| `template/` | A 7 second demo with two sets. Read `main.js` before writing your own |
| `render.mjs` | Stills and video |

## Steps

1. **Set up once.** `node <skill>/setup.mjs --check`. If the engine is missing, `node <skill>/setup.mjs`. For cutting out pictures, ask first, then `node <skill>/setup.mjs --cutter` (about 490 MB).
2. **Script and voice** come from `video-short` or the person. Word times go in `words.json` as `{"duration": s, "words": [{"w": "word", "s": start, "e": end}]}`; `at('word', 4.2)` then gives the start of that word nearest 4.2 s.
3. **Collect real pictures** of the story's own people, products and places. Large scans with whole, unobstructed subjects cut best. Prefer public domain and Creative Commons, and keep a rights log with link, licence and author.
4. **Cut them.** Write `jobs.json` (format at the top of `cut.py`) and run it with the Python path that `--check` prints. Look at `_check.jpg`; re-crop anything with leftovers, missing hands or a cut-off head.
5. **Plan the sets.** One idea per set, 3 to 7 seconds each: a colour, the cast, one thing that happens, and the circle the camera leaves through (a sign, a cap, a lens, a plate).
6. **Build.** `node <skill>/setup.mjs new <project>/film`, then edit `main.js` and put the pictures in `img/`.
7. **Stills first.** `node <skill>/render.mjs <film> stills 0,0.6,1.4,...` with about two per second. Look at `stills/sheet.jpg`, fix, and show the person a sheet before the full render.
8. **Render.** `node <skill>/render.mjs <film> video` makes a silent `picture.mp4`. Add the voice, music and effects with ffmpeg or `video-short`'s mixer, at -14 LUFS.

## A set

```js
function shop() {
  const S = stage(0x1d4a48), { scene } = S;            // background colour
  S.spot(0xffd9a8, 150, [2.4, 7, 4.2], [0, .8, 0], .62, true);
  put(scene, plane(16, 12, painted(backdrop('#6FB5A6', '#2E7470', '#102B2B', { dots: .13 }))), 0, 3.5, -4.6);
  const man = put(scene, figure('man', 3), 0, 0, -1);  // 3 units tall, standing on y = 0
  return {
    ...S,
    update: t => { man.rotation.x = -1.45 * (1 - k(t, 4, 4.8, 'back.out(1.5)')); },   // swings up from the floor
    track: track([[4, cam(0, 2, 6, 0, 1.8, 0)], [8, cam(.6, 1.7, 5, 0, 1.8, 0, 3)]]),  // absolute film seconds
    entry: { p: () => V(0, 1.8, 0), dir: [0, 0, 1], d: .55, roll: 20 },                // where the camera comes out
    exit: { p: () => V(1, 2, -1), d: .85, roll: 30 },                                  // the circle it dives into
  };
}
```

`update(t)` must depend on `t` alone: no random numbers, no saved state. Otherwise blur and single stills break.

## What makes it good

- **Frame 0 is the cover.** A real face, large, with the question already readable. The first three seconds matter most.
- **The camera never stops**, but it eases. Something new happens about every half second: a cut-out pops, a word lands, a thing falls.
- **Depth.** Put cut-outs at different distances (z from -3 to 1) so they slide past each other. Small turns, never flat rows.
- **Hinge, pop, slide, fall.** Paper swings up from its base or pops with a small overshoot; it doesn't bend or morph.
- **Words are designed, not captioned.** Print each spoken phrase once, on slips, sized by importance, and never over a face. Keep x 70-1010 and y 300-1450. At most three rows at a time.
- **Only pictures of the actual story.** No generic filler.
- **Colour per set**, from the brand or period, so each dive lands somewhere new.
- **Sound:** at most three whooshes in a video, other effects sparse.
- **Loop:** end on the first camera key and pass `loops: true`.

## Check before showing

Frame sheet at 2 per second: words clear of faces, no ragged cut edges, no cut-off figure bottoms floating in view, nothing hidden in a dive, credits readable, first and last frame match when it loops.
