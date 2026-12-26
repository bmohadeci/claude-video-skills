# Travel poster (animated)

A 1930s to 1950s railway and airline poster brought to life: bold flat shapes with no outlines, stepped skies, a handful of printing inks, strong silhouettes, geometric sun rays, sun glints drawn as shapes, a fine print screen with sparse ink specks, and depth built from flat layers that drift apart in a gentle parallax. Every frame should look like a poster you would frame.

Samples: `sample/cove.mp4` (the cover shot, with the badge) and `sample/cafe.mp4`, plus three stills of each (`sample/<scene>-1.jpg`, `-2.jpg`, `-3.jpg` for start, middle and end).

## What it suits

- One dream place with a money or insider angle: coves, islands, old towns, mountain lakes, a skyline at golden hour. The style flatters scenery and makes a price badge look like part of the art.
- Airline and stopover topics: the seaplane in `cafe` shows how a vintage aircraft sits naturally in the sky.
- Work-from-anywhere moments (a laptop on a terrace, a train window), as long as the view carries the frame.
- Not for crowded queues, cabins or small indoor objects: the style needs a horizon, a sky and big shapes.

## Palette and re-theming

All colour comes from seven inks in `theme.ts`. Scenes never type a hex value of their own: every band, shade and tint is mixed from these with `tone(a, b, t)` (`common.ts`), so changing the seven values re-themes every scene at once.

| Slot | Default | Role |
| --- | --- | --- |
| `paper` | `#F4E6CB` | poster paper: clouds, foam, highlights, lightest sky band |
| `ink` | `#1F2B45` | key plate: near silhouettes, hair, deepest shadow |
| `sun` | `#F6C14B` | sun disc, glints, lit sand, the badge |
| `warm` | `#EB8A3E` | golden-hour orange: lit cliff faces, sky near the sun |
| `hot` | `#CF4B37` | vermilion accent: one dress, a stripe, the badge rim (sparingly) |
| `sea` | `#2BA39C` | turquoise: water and the cool half of the sky |
| `deep` | `#1C5E70` | deep teal: jungle, far water, mid-distance shadow |

Tag slots: `tagBg`, `tagRim`, `tagText`, `tagFont` and `tagWeight`. The tag font is Bricolage Grotesque (`fonts/`, SIL OFL 1.1, licence beside it), declared as "Poster Grotesque" in `index.html`.

To re-theme for an account, change the seven inks and the tag slots, keep `SET = true`, and keep the roles: `ink` must stay the darkest, `paper` the lightest, `sun` and `warm` the light side of the picture, `sea` and `deep` the cool side. A night palette works the same way (paper as moonlight, sun as lamp light).

## Signature techniques and where they live

- **Stepped sunburst sky.** Concentric flat rings around the sun, outermost first, instead of a smooth gradient (`ringSky` in `_poster.ts`; used in `scenes/cove.ts`). `scenes/cafe.ts` uses horizontal bands and an art-deco sun with stripes cut across its lower half.
- **Geometric rays.** One path of thin wedges from the sun at low opacity, rotating about 1.5° a second, so the sky moves from frame 1 (`rays`).
- **Lit rims without outlines.** A karst tower is its silhouette filled in the lit colour, with two shifted copies of itself in half-light and shade on top, clipped to the silhouette. What shows through is a rim of constant width on the sun side, stepped light to shade (`karst`). Jungle caps are blobs that break the outline, with a lit crescent on one in four.
- **Reflections and glints as shapes.** Reflections are the silhouette flipped and squashed, broken by drifting slits of lighter water (`reflection`). The sun's glint is a stack of capsules under the sun that widen toward the viewer and breathe in width (`glint`). Shore sparkles are four-point diamonds that twinkle in size (`cove.ts`).
- **Banded water.** Sea bands with gently swelling edges; shallows are bands offset from the shoreline along its normals, so they follow any beach shape (`off()` in `cove.ts`).
- **Flat people.** `_figure.ts` draws a side-view person from round-capped strokes and filled shapes in flat skin and cloth colours, far-side limbs one step darker, a profile head with a nose and lips cut into the silhouette, hair, hat and dress options. Legs come from `lib/gait.ts`; arms, hair and hem are springs. `cafe.ts` shows a hand-built seated figure at a larger scale (eye, earring, sunglasses, bangle, typing hands).
- **Palms and fronds.** A tapered, ringed trunk with a lit strip, and fronds built as a spine plus a comb of narrow leaflets that sweep toward the tip and droop (`palm`, `frondPath`). The same frond makes framing leaves in the corners and leaf shadows on a deck.
- **Print texture.** Two layers. An SVG filter applied by CSS to the whole `<svg>` displaces edges by fine noise (screen-printed, not vector-crisp) and blends in a copy nudged 2 px right and 1.5 px down with "darken", so darker inks overlap lighter ones by a hair, like a plate out of register; the badge gets it too (`printDefs`, called from `main.ts`, so scenes do nothing). Over the page, a canvas painted once with a seeded generator holds a fine diagonal dot screen, sparse ink specks, paper flecks, very faint mottling and a stepped worn-edge vignette (`grainOverlay`).
- **Flat-layer parallax.** Each scene builds its layers with a depth (sky 0 to foreground 1.25) and calls `parallax()` with the camera's eased progress, so near layers slide further than far ones during the single slow camera move.
- **Poster badge for the tag.** `priceTag` in `common.ts` keeps the template's options but draws a serrated seal in the rim colour, a paper ring, a sun disc, the number in the tag font and an optional ribbon for the small print. It pops with a damped overshoot and settles at its angle.

## Motion rules

- One slow camera move per shot (`camera()`), plus parallax driven by the same eased progress.
- Visible motion by 0.5 s: rays turn, figures walk or type, the boat or the paddleboarder moves, palms and pennants sway.
- Natural motion only: walking from `lib/gait.ts`, boats on springs fed by a swell function, fronds, ribbons, pennants and sandals on springs or pendulums, typing as quick uneven presses (eased bumps chosen by a seeded hash). Free sine waves are fine for water and wind (`breeze()`), never on limbs.
- Determinism: no `Math.random` and no clock. Use `seeded()` for scattering and the springs' `dt` from `run()`; `?debug` then steps exactly.
- Layout rules: keep x 28 to 178, y 75 to 110 clear for the logo; nothing essential in y 740 to 860; tags between y 260 and 640; on a cover shot keep y 150 to 400 calm sky for the hook words.

## Render cost

About 0.2 s per frame at 1080 × 1920 on this computer: a 4 s shot (122 frames) takes about 26 to 28 s wall time with `tools/capture_shot.sh`, server start included (`cove` 26 s, `cafe` 28 s). Encoding with `tools/encode_shot.sh` adds a few seconds.

## Pitfalls hit and how they were fixed

- **The print filter on a `<g>` was 4× slower in busy scenes.** With the filter on the scene group, `cove` ran at 0.25 s a frame but `cafe` at 0.8 s (Chrome falls back to software rasterising once a filtered group gets complex). The same filter applied as a CSS filter on the `<svg>` element runs at about 0.2 s a frame in both. Its units are then screen pixels, so the values were doubled; the noise is fixed to the screen rather than the scene, which shows no crawl at this displacement (the jump check passes).
- **Grain tripled the capture time.** An SVG `feTurbulence` grain overlay and then per-pixel random grain made every screenshot slow to PNG-encode (0.5 to 0.7 s a frame). Fixed by painting the texture once into a canvas, using a regular dot screen with only sparse random specks, and posterising the mottling and vignette into flat steps (0.25 s a frame).
- **Posterised mottling read as stains** at 7% strength; it is now 2.8% with very large blobs.
- **Stale frames.** The capture server (`vite.capture.config.ts`) does not watch files, so a server left running keeps serving old code. Restart it after every edit (the capture script starts a fresh one each run).
- **Shallows covering the boat.** The shoreline bands were a fixed width and reached up over the far water; they now taper toward the far end of the beach.
- **Thin palm leaves.** Sawtooth fronds read as saw blades and the first comb fronds as needles; leaflets now have a base width proportional to their length.
- **Small background people look like children.** On a terrace close to the camera, anyone walking behind the hero must be drawn at the hero's scale, which crowds the frame. Life in the background went to the sea and sky instead (a paddleboarder in the glint, a seaplane, a sailboat).
- **Lit rim on the wrong side.** In `karst`, the shade copy shifts toward the sun (`sunSide` +1 means the sun is on the left), which is what leaves the rim on the sun side.

## Starting a reel from it

1. Copy the folder to `kit/reels/<slug>/` (drop `sample/` and this file if you like).
2. Set the account's inks and tag font in `theme.ts`.
3. Add one scene file per beat in `scenes/`, each exporting `build(svg, kit)` that returns `{ draw(t, dt) }`. Draw each new for its beat; `cove.ts` (scenery, a figure, a badge) and `cafe.ts` (a person at work with a view) show the technique. Draw into `g(svg)` layers (the print filter is already on the whole `<svg>`), give each layer a depth for `parallax()`, use one `camera()` per shot, and add `priceTag()` last so it sits on top.
4. Capture each shot with `tools/capture_shot.sh reels/<slug> <scene> <seconds> <outDir> [tagSeconds] [port]`, look at the first, middle and last frames, then encode with `tools/encode_shot.sh`.
