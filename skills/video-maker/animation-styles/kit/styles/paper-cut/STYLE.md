# Paper cut-out

Layered coloured paper, built like a handmade diorama: every sheet has a deckle or torn edge, a fibre texture, a lit top edge and a soft warm shadow on the sheet below it. The camera makes one slow move and the layers slide past each other at different speeds, so the depth reads at once. Puppets move "on twos" (12 steps a second) while the camera stays smooth at 30 fps, which is what makes it feel hand-animated rather than vector-animated.

## Look and suitable topics

- Warm, crafted, calm. Reads as "someone made this by hand", which suits dreamy places and slow, friendly narration.
- Best for: one beautiful place (a cove, a beach café, an old town, a mountain lake), a price or money reveal on a tag, "a day in" stories, stopover and layover ideas, anything where a gentle, storybook mood helps.
- Less good for: fast lists, dense numbers, real landmarks that must look exact (draw them simplified or use footage), anything urgent or newsy.

Samples: `sample/cove.mp4` (golden-hour limestone cove, long-tail boat, a woman walking the waterline, "$35 a night" tag at 2.0 s) and `sample/cafe.mp4` (a woman working on a laptop on a beach-café terrace, surfer, sailboat, bunting, a sleeping cat). Stills: `sample/<scene>-1.jpg`, `-2.jpg`, `-3.jpg` (start, middle, end).

## Palette slots and how to re-theme

All colours live in `theme.ts` (`SET = true`). Scenes never hard-code the main colours; they read `THEME` and derive lighter or darker sheets with `tone()`, `lighter()` and `darker()` from `common.ts`, so swapping the slots re-tints every scene.

- `paper`, `ink`, `fringe` (the white core seen on torn edges), `shadow` (warm, never black)
- `skyTop`, `skyLow`, `sun` (the sky bands are mixed between the two sky slots)
- `water`, `shallow`, `rock`, `far`, `leaf`, `sand`, `wood`
- `accent`, `accent2` (one bold sheet each: a dress, a flower, flags)
- `skin` (default; vary per figure in the scene for a mixed cast)
- `tagBg`, `tagText`, `tagFont`, `tagWeight` for the price or fact tag

To re-theme for an account: change the hex values, and for a new tag font copy the `.ttf` and its licence into `fonts/` and point the `@font-face "Tag Font"` in `index.html` at it. The shipped tag font is Space Mono Bold (`fonts/SpaceMono-Bold.ttf`, SIL OFL in `fonts/SpaceMono-OFL.txt`). The cafe scene shows a scene-level shift (a daytime blue sky mixed from `water`) without touching the theme.

## Signature techniques (with files)

- **The paper filter** (`_paper.ts`, `paperFilter`): one SVG filter per sheet stack. feTurbulence plus feDisplacementMap gives the deckle edge; a second, finer turbulence pass with feMorphology gives the torn white core (`torn`); a blurred, offset copy in `THEME.shadow` gives the drop shadow (`lift`); a fibre tile is blended soft-light inside the cut (`tex`); an offset "out" composite gives the lit top-left rim (`rim`); `blur` softens out-of-focus foreground sheets.
- **Fibre texture** (`_paper.ts`, `makeTextures`): a seeded 512 px tile of mottled noise, speckle and 1,400 wrapped fibres, made once at start-up on a canvas.
- **Soft shadows between pieces in one sheet** (`_paper.ts`, `piece`): each piece can carry its own small blurred shadow, so a sleeve, a collar or a shell sits visibly on top of what is under it.
- **Baking** (`_paper.ts`, `baked`, `bakeAll`): every static sheet is rasterised once before frame 0 (filtered SVG to canvas, shown through a `foreignObject`), then only moved with transforms. Rigid movers (clouds, the boat hull, each palm frond, the tag card, wave strips, flags) are baked and slid, bobbed or rotated. `R.group()` merges several sheets into one bitmap.
- **Parallax rig** (`_paper.ts`, `rig`): each layer gets `translate · scale(1 + (zoom − 1)·p) · translate(−x·p, −y·p)`; p = 0 is the backdrop, 1 the focus plane, above 1 nearer than focus. One eased move per shot.
- **Paper tag** (`_paper.ts`, `paperTag`): baked card with a punched hole and reinforcement ring, live text and string on top, pops in on a scale spring and swings on a pendulum around its hole.
- **Props** (`_props.ts`): torn strips (`strip`), lobed clouds, the paper sun, limestone karsts with a dusky back sheet, lit face, shade side, ledges, crevices and vines (`karst`), palms whose fronds are separate baked sheets rotating about the crown (`palm`), big foreground leaves (`bigLeaf`), hibiscus, the long-tail boat with live ribbons (`longtail`).
- **Puppets** (`_figures.ts`): `walker` (gait-driven planted feet, spring arm swing, dress hem, bag on a pendulum, hat, optional surfboard) and `typist` (seated, typing hands by two-bone IK, a glance up at the view on a spring, hair and earring on pendulums, screen glow on the face).

## Motion rules

- One slow camera move per shot (`rig` from/to, about 15 to 25 units of drift and 1.0 to 1.075 zoom). Camera uses raw time and stays smooth.
- Puppets and shape changes step at 12 fps (`stepT` in `common.ts`; `?twos=24` for smoother, `?twos=8` for choppier). Springs and pendulums integrate every frame so the motion stays physical; shapes only redraw when the step changes.
- Limbs move from gait, springs, IK and pendulums only, never free sines on joints. Wind is one shared `breeze(t)` signal feeding the palms, leaves, bunting and hair, so everything sways together.
- Something visibly moves by 0.5 s: the camera, a walking figure, a boat entering, the waves sliding.
- Layout rules from the brief: keep x 28 to 178, y 75 to 110 clear (logo); nothing essential in y 740 to 860 (captions); tags between y 260 and 640; the cove leaves y 150 to 400 clean for hook words.

## Render cost

Measured on this computer at 1080×1920 with `tools/capture_shot.sh`:

- cove (4.0 s, 122 frames): about 72 s capture, about 80 s total with server start, so roughly 0.6 s per frame. Bake before frame 0: about 3.8 s.
- cafe (4.0 s, 122 frames): about 58 s capture, so roughly 0.47 s per frame. Bake: about 2.2 s.
- Encode with `tools/encode_shot.sh` takes a few seconds per shot.

## Pitfalls hit and how they were fixed

- **Straight edges and seams instead of deckle edges.** Chrome ignores feDisplacementMap when its displacement input comes from feImage. Fix: drive edge displacement with feTurbulence only, and use feImage only for the fibre texture.
- **feImage pointing at a data-URL image mis-scaled.** Fix: put the tile in a `<pattern>`, fill a `<rect>` with it in `defs`, and point feImage at that element (`texSource`). Keep that rect only slightly larger than the frame: a huge rect costs time on every filtered sheet.
- **4.6 s per frame** with about 30 full-frame live filters. Fix: bake every static sheet once (`bakeAll`), make rigid movers baked-and-transformed, keep live filtered sheets small (puppets, steam, a cat's tail) and turn off `tex` on puppets. Result about 0.5 s per frame.
- **Baking through PNG blobs was slow** (1 to 2 s per sheet to encode). Fix: show the canvas itself through a `foreignObject` instead of encoding a PNG.
- **Capture timeout.** `scripts/capture.ts` waits about 15 s for `__step`; baking must finish before `run()` starts. Watch the bake time with `?bakelog` and merge sheets with `R.group()` if it grows. Each torn sky band only extends to where the next band covers it, which also cuts bake time.
- **Stale renders.** The capture server has file watching off, so restart it after every edit (`capture_shot.sh` starts its own; kill any leftover server on the same port first).
- **A rectangular "lip" under the boat.** Fix: clip the hull at the waterline (`clipPath` in `cove.ts`) and add a foam crescent and wake.
- **Fern-like palms, flat cliffs, tombstone clouds, empty sand.** Fixes: drooping, wider leaflets per frond; a three-sheet karst (dusky back, base, lit face) with shade, ledges and vines; lobed clouds on a flat base; shells, a starfish, frond shadows, an umbrella, grass tufts and larger foreground leaves.
- **Arms like straight rods.** The typing hands were at full arm reach. Fix: bring the laptop within reach and let the elbow drop (`joint(..., 1)` in `_figures.ts`).
- **The tag pop shows as a "jump" in `check_jumps.py`** (cove, around 2.1 s). That is the intended pop, not a glitch.

## How to start a reel

1. Copy this folder to `kit/reels/<slug>/` (it is self-contained: page, theme, helpers, fonts).
2. Set the account's colours and tag font in `theme.ts` (see above).
3. Add one scene file per beat in `scenes/<beat>.ts`, drawn new for the beat (read `cove.ts` and `cafe.ts` for technique): make a `rig`, add layers back to front, use `R.sheet` / `R.group` for anything static, `R.obj` only for what changes shape, and drive puppets with `walker` / `typist`.
4. Preview with `index.html?scene=<beat>&dur=<s>&tag=<s>&debug` and capture each beat with `tools/capture_shot.sh reels/<slug> <beat> <seconds> <outDir> <tagSeconds>`. Check the first, middle and last frames before moving on.
