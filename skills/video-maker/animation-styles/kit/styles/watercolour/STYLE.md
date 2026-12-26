# Watercolour (animated travel sketchbook)

A page from a travel sketchbook that moves: transparent washes that glaze over each other, pigment pooling at the edges, granulation in the shadows, white paper left bare for the sun and the sparkle on the water, and loose brush-pen ink on top. The paper grain stays still while the scene moves under it, so it reads as paint on paper, not a filter on a video.

Samples: `sample/cove.mp4` (the cover shot, with the washi-tape price tag at 2.0 s) and `sample/cafe.mp4`, plus three stills of each (`sample/<scene>-1.jpg`, `-2.jpg`, `-3.jpg` for start, middle and end).

## What it suits

- One dream place with a money or insider angle: coves, islands, old towns, a rooftop over the sea. Water, sky and foliage are where watercolour shines.
- Calm, warm reels with a slower voice: the look says "postcard I painted on the trip", which fits the account's beauty-first rules.
- Work-from-anywhere moments with a view (`cafe`): a café table, a laptop, a waiter, flowers.
- Not for hard-edged subjects (airport signage, screens, queues, cabin interiors) or fast cutting: washes need a second to be read, and tiny UI text looks wrong in paint.

## Palette and re-theming

All colour comes from `theme.ts`. Scenes never type a hex value of their own: every shade is mixed from the slots with `tone(a, b, t)` (`common.ts`), and strengths, not new colours, make a wash lighter or darker.

| Slot | Default | Role |
| --- | --- | --- |
| `paper` | `#FBF7EE` | the paper itself and knock-out fills |
| `ink` | `#2A2321` | brush-pen lines, deepest darks |
| `sky`, `skyCool` | `#F2B880`, `#9CC6DB` | warm and cool halves of the sky |
| `sun` | `#FFD66B` | sun glow, lit cliff faces, the gold on the water |
| `water`, `waterDeep` | `#2FB3AE`, `#1F7698` | turquoise shallows and deep water |
| `rock`, `shade` | `#C9B08A`, `#7D78A8` | limestone and the violet shadow glaze |
| `leaf`, `leafDark` | `#7BAA45`, `#2F6644` | foliage, lit and shaded |
| `sand`, `skin` | `#EDCC92`, `#D99B74` | beach and people |
| `accent`, `accent2`, `bloom` | `#E2553B`, `#E9A23B`, `#D4458C` | a dress, a stripe, terracotta, bougainvillea (sparingly) |

Tag slots: `tagBg`, `tagPrint`, `tagText`, `tagFont`, `tagWeight`. The tag font is Instrument Serif Italic (`fonts/`, SIL OFL 1.1, licence beside it), declared as "WC Tag" in `index.html`.

To re-theme for an account, change the values, keep `SET = true`, and keep the roles: `ink` the darkest, `paper` the lightest, `shade` a cool violet or blue (it is what makes shadows look painted rather than grey).

## Signature techniques and where they live

- **One filter per wash layer** (`washFilter` and `layer` in `_wash.ts`). Low-frequency noise displaces the edges (ragged, wet-in-wet look), an unsharp-mask composite against a blurred copy pools pigment at the rim, and two noise fields add blotches and granulation. Presets `wash`, `wet`, `soft`, `dry` and `figure` cover skies, crisp shapes, foliage, rock texture and small figures.
- **Glazing.** Every layer uses `mix-blend-mode: multiply`, so a violet shadow over sand turns warm grey, exactly as a second wash would.
- **Reserved whites.** The sun disc, sparkle on the water, foam, the sail and the wake are holes in the wash (`layer().holes()`), not white paint, so they get the same ragged rim as the paint around them (`scenes/cove.ts`, `scenes/cafe.ts`).
- **Knock-out layers** (`layer(..., { knockout: true })`). Figures, boats and props sit on a paper-coloured copy of themselves, displaced the same way, so the background doesn't glaze through them.
- **Frame-locked paper** (`_paper.ts`). Cold-press tooth, mottling and a soft vignette are painted once into a canvas fixed to the screen with multiply blending. The camera only moves the SVG viewBox, so the paper never slides.
- **Brush-pen ink** (`stroke`, `sketch`, `tick` in `_wash.ts`). Lines are filled tapered outlines, broken into a few strokes with overshoots and small gaps, plus a gentle wobble filter (`inkFilter`). Ink is drawn over the paint, slightly off-register.
- **Paint-in.** `paintIn` grows a ragged mask so a wash spreads across the page (the clouds from the sun in `cove`, late light across the floor in `cafe`).
- **Scenery helpers** (`_scenery.ts`). `karst` builds limestone towers from a gradient body, lit-face glaze, clipped shadow curtains with drip bottoms, rust streaks, a dark wave-cut notch and lush caps. `palm` gives a trunk and fronds on springs. `reflection` draws broken horizontal strokes.
- **Figures** (`_figure.ts`). Washes in one knock-out layer, limbs as two tapered side strokes, a sun hat and ribbon, a dress hem. `swingArms` swings arms against the legs on springs and can pin one hand (the waiter's tray).
- **Washi-tape price tag** (`priceTag` in `common.ts`). A printed tape strip with torn fibrous ends slaps down with a damped overshoot, the lettering is revealed left to right and underlined.

## Motion rules

- One slow camera move per shot (`camera()` in `common.ts`, a viewBox ease).
- Visible motion by 0.5 s: waves drift, sparkle twinkles, the boat or waiter moves, fronds sway, steam rises, she types.
- Natural motion only: walking from `lib/gait.ts`; boats heave and pitch on springs; fronds, ribbons, hems, hair, the bougainvillea mass and a falling petal on springs and pendulums driven by `breeze()`; typing as keyed finger taps (`curve`), not sines on limbs.
- Textures never swim: the noise lives in each filtered group's own space, so move a whole group with a transform, never by changing the filter. Only small things (wave dashes, footprints) move inside a still filter, and that is fine.
- Determinism: no `Math.random` and no clock. Use `seeded()` and the `dt` from `run()`; `?debug` steps exactly. Footprints are pre-simulated from a fixed time so frame 0 already has a trail.
- Layout: keep x 28 to 178, y 75 to 110 (screen) clear for the logo; nothing essential in y 740 to 860; tags between y 260 and 640; on a cover shot keep y 150 to 400 calm sky for the hook words.

## Render cost

Heavy for this kit, because around 40 SVG filters (noise, displacement, blurs) are recomputed every frame while the camera moves. Measured at 1080 × 1920 on this computer, 122 frames each: `cove` 392 s (about 3.2 s a frame: two cliffs, sea, beach, boat, walker, palm), `cafe` 114 s (about 0.9 s a frame). Budget 2 to 7 minutes per 4-second shot. The levers: fewer wash layers (merge static washes that share a preset into one layer), smaller shapes (filter regions follow each layer's bounding box plus 12%), and fewer moving holes in big layers like the sea. Encoding takes a few seconds.

## Pitfalls hit and how they were fixed

- **Granulation darkened the colour.** The noise colour matrix first greyed the RGB channels, which premultiplied into muddy washes. Fixed by outputting RGB = 1 and putting the noise in alpha only.
- **A solid gold sun path over teal multiplied to green** and looked like a road. Replaced with broken horizontal strokes cut as holes in the sea and painted gold underneath.
- **Plastic cliffs.** Smooth gradient blobs read as plastic. Fixed with drip-bottomed shadow curtains, streaks, ledge shadows and a shaded wet foot, all clipped to the tower outline so nothing spills into the sky.
- **Grey slab reflections.** Now broken strokes, lighter and bluer (`reflection`).
- **Ink over people.** Floor tiles and the chair back drew over the seated woman. Background ink now lives in its own layer under the figures (`bgInk`, `chairInk` in `cafe.ts`).
- **Edits not showing.** The capture Vite config has file watching off; restart the server after every edit.
- **Catmull-Rom loops** on short ink paths (the towel). Use `tick()` for straight edges.

## How to start a reel

1. Copy this folder to `kit/reels/<slug>/` (keep `fonts/`, `theme.ts`, `common.ts` and the `_*.ts` helpers).
2. Re-theme `theme.ts` if the reel needs it.
3. Add one scene file per beat in `scenes/`, each exporting `build(svg, ink)` that returns `{ draw(t, dt) }`. Draw each new for its beat; `cove.ts` (a landscape) and `cafe.ts` (a terrace with people) show the technique.
4. Preview with `index.html?scene=<name>&dur=<s>&tag=<s>`, then capture with `tools/capture_shot.sh <slug> <scene> <seconds> <outDir> [tagSeconds] [port]`.
