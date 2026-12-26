# Risograph print (animated)

An indie-zine risograph look: three spot inks (fluorescent pink, teal, yellow) printed one over the other on uncoated off-white paper. Flat shapes, round halftone dots for every tint and gradient, overlaps that make new colours (pink + teal = navy, teal + yellow = leaf green, pink + yellow = sunset orange), plates that sit a couple of pixels out of register and drift very gently, white pinholes in the solids and the odd stray speck of ink. Each frame is a fresh print, so the dots stay put on the paper while the picture moves under them.

Samples: `sample/cove.mp4` (the cover shot, with the "$35 a night" sticker at 2.0 s) and `sample/cafe.mp4`, with stills `sample/<scene>-1.jpg`, `-2.jpg`, `-3.jpg` (start, middle, end).

**What it suits**

- Sunny, warm, upbeat topics: beaches, islands, golden-hour cities, cafés, markets, festivals, street food.
- Money and value reels: the ticket-shaped price sticker reads instantly and feels hand-made, not like an ad.
- Lists and comparisons, where a bold flat palette keeps every beat recognisable.
- Less suited to night scenes (three light inks have no true black; use a + b solids as the darkest tone) and to grey, rainy or corporate subjects.

## Ink slots and re-theming

All colours live in `theme.ts`. Scenes never name a colour; they ask for densities of three ink slots, written as a Mix `[a, b, c]` (0 = bare paper, 1 = solid ink, in between = halftone dots). To re-theme for an account, change the hex values in `THEME.inks` and keep each slot in its role:

- **a, the warm accent** (default Fluorescent Pink `#FF48B0`): dresses, sunset glow, flowers, rim light on rocks.
- **b, the cool dark** (default Teal `#00838A`): water, shade, foliage, outlines.
- **c, the light ink** (default Yellow `#FFE800`): sun, sand, skin, highlights.

After swapping, check the three overlaps the scenes rely on: a + b must be dark enough for hair, hulls and text; b + c must read as green; a + c must read as sunset orange. Other values in `theme.ts`: `paper` (stock colour), `opacity` (how much a solid covers), `cell` (halftone cell in output pixels, keep 12), `misreg` (misregistration scale, 1 = default), the tag font and the sticker's three mixes. `SET = true` must stay on or the page refuses to draw.

## Signature techniques and how they are coded

- **One canvas, three plates.** The scene paints into a single RGB canvas where red = ink a, green = ink b, blue = ink c (`main.ts`, `_draw.ts`). An ordinary fill therefore knocks out all three plates under it, like an opaque shape, and `over()` (canvas `lighter` blending) overprints by adding ink to some plates without removing the others: shadows, glows, drip streaks, stripes. `ink([a, b, c])` gives the fill style; `vgrad`/`rgrad` make halftone gradients.
- **Halftone locked to the paper** (`_riso.ts`). Each ink has a dot screen at its own angle (pink 75°, teal 15°, yellow 45°), computed once at start-up on a grid fixed to the frame, with a little noise in it so dot edges are slightly ragged. Ink prints where the screen rises above `1.02 − 1.1 × density`, with a soft edge 0.1 wide, so tones from tiny dots to solid all come from one formula and dots grow and shrink smoothly instead of popping.
- **Misregistration** (`_riso.ts`, `drift`). Each plate is sampled with its own offset of about 2 px plus a slow drift of about 1 px, read with bilinear sampling so the drift moves in sub-pixel steps. Text and navy shapes get thin pink and teal fringes, as on a real riso.
- **Riso faults and paper** (`_riso.ts`). Fixed per plate: soft mottling of the solids (±5%), faint roller streaks along the feed direction, 2 px white pinholes, a few stray 3 px ink specks on bare paper. The paper has fibre noise, a little cloudiness and dark inclusions. The plates are multiplied over the paper with a slightly transparent ink (`opacity` 0.94).
- **Price sticker** (`common.ts`, `priceTag`). A travel-ticket shape with notches and a perforation, solid yellow, with the pink plate printed offset behind it and the price knocked out in a + b. It pops with one soft overshoot.
- **Scenery kit** (`_kit.ts`): golden-hour sky, sun and halo, cloud streaks, birds, limestone karsts (mauve shade, pink rim light, overprinted drip streaks, notched base, jungle clumps and swaying vines, strip-broken reflections), coconut palms with serrated fronds on springs, wave dashes, sun glitter, and a long-tail boat with boatman, passengers, canopy, ribbons and prop spray.
- **Figures** (`_people.ts`): flat solid-ink people in the lib/ink.ts figure space (95 units tall, feet on y = 120), with a profile head (brow, nose, lips, chin), hair styles, sun hat, dress with hem sway, shorts. Pose them yourself or from `lib/gait.ts` (the waiter in `scenes/cafe.ts` walks on it).

## Motion rules

- One slow camera move per shot (`camera()` in `common.ts`, called first in `draw`), spanning the whole shot. The halftone does not move with it, which is the point.
- Visible motion by 0.5 s: in the samples the boat, the paddle stroke, the waiter, the typing and the misregistration drift are all moving from frame 1.
- Natural motion comes from springs and pendulums driven by a breeze value (`lib/motion.ts`): fronds lag the trunk, ribbons trail, the dress hem and hair blow inland, lights sway on one pendulum, the boat heaves and pitches on the swell. Paddle strokes and typing use keyed schedules (min-jerk drive and recovery, a seeded tap list) rather than free sine waves on limbs.
- Everything is deterministic: seeded random at build time only, no `Math.random`, no wall clock. `?debug` stepping gives identical frames on every capture.
- Layout: keep the logo area clear (x 28 to 178, y 75 to 110), nothing essential in the caption band (y 740 to 860), tags between y 260 and 640, and on a cover keep y 150 to 400 as open sky for the hook words.

## Render cost

- Capture: about 85 s per 4 s shot at 1080 × 1920 (122 frames, roughly 0.6 s a frame) on this computer, plus about 1.5 s at page load to build the screens and paper.
- Clip size: halftones are expensive to encode. At `tools/encode_shot.sh` settings (crf 15) a 4 s shot is about 20 to 26 MB (40 to 50 Mbit/s). That is fine for the mixing step; do not upload these masters anywhere directly.

## Platform compression and dot size

Fine halftone dots are the first thing Instagram's encoder destroys. Dots under about 6 px at 1080 wide are expected to blur into a flat tint, and to turn into moiré and blocky mush when Instagram serves the reel at 720 wide (I didn't test smaller cells, so treat that as the expected limit, not a measured one). I re-encoded `cove.mp4` at about 3.5 Mbit/s, at 1080 and scaled to 720, to imitate Instagram's delivery. With a 12 px cell (dots from about 6 to 10 px across, cells of about 8 px at 720) the dots stay round and separate at both sizes; only the darkest water gets slightly soft. Keep `cell` at 12 or above. Do not go below 10.

## Pitfalls I hit and how I fixed them

- **Separate canvas per ink made knockout awkward:** a shape on top has to erase the other inks under it. Packing the three plates into the RGB channels of one canvas makes every fill a knockout for free, and `lighter` gives overprint.
- **Three-ink tints look muddy**, like an inkjet test page. Mix tints from one ink, or one solid plus one tint, and save three-ink overlaps for small dark accents.
- **Small figures can't carry halftone:** a dot is bigger than a hand, so faces came out spotty. Skin, clothes and hair are solid inks (skin = solid yellow). A two-ink shade on far limbs read as orange stockings, so far limbs use the same solid.
- **Objects vanished against same-ink backgrounds:** a teal canopy on teal water, and karst rim light in the same orange as the sky. Pick an ink for each object that contrasts with what is behind it (yellow and pink canopy, pink rim light).
- **Mottling read as stains** at ±7%; ±5% looks like ink, not damage.
- **`__step(1/30)` runs two 1/60 s ticks**, and printing is the slow part. `main.ts` wraps `__step` so the print runs once per call, not once per tick.
- **Shimmer check:** in the captured cove frames the sky changes by about 0.3 grey levels between consecutive frames, so the dots don't crawl. The plates are drawn on a `willReadFrequently` (software) canvas, so readback is exact and repeatable.
- **Waving hand merged with the sun hat:** the wave now raises the arm out to the side, so the hand stays clear of the head.

## Start a reel from it

1. Copy this folder to `kit/reels/<slug>/` (same depth below `kit/`, so the `../../lib/` imports keep working). Delete `sample/` and the scenes you don't need.
2. Set the account's inks and tag font in `theme.ts`, keeping the slot roles above. Put any new font and its licence in `fonts/` and declare it in `index.html`.
3. Add one scene file per voice beat in `scenes/<name>.ts`, each exporting `build(r)` that returns `{ draw(t, dt) }`. Start `draw` with the camera, paint back to front with ink mixes, reuse `_kit.ts` and `_people.ts`, and draw the price tag last.
4. Check stills, then capture each shot on its own port: `tools/capture_shot.sh <slug> <scene> <seconds> <outDir> [tagSeconds] [port]`, and encode with `tools/encode_shot.sh` (crf 15 to 16, 30 fps, yuv420p).
