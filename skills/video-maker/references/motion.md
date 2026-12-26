# Motion design: product-style animation for work videos

Use motion design when a video should feel designed, not presented: a dashboard walkthrough, a results reel, a launch teaser, a short opener for a talk. It sits on the professional look (`references/professional.md` for set-up, script, sound and finish) and swaps calm crossfades for continuous movement: a camera that flies over a board, type that rises out of a mask, numbers that roll, cards that land in 3D, colour wipes. Two working pages show the full range: `examples/dashboard-tour/page.html` (horizontal, a camera tour of one large dashboard) and `examples/kinetic-update/page.html` (vertical, kinetic type, a 3D card, a cascading list, a wipe and a pill that becomes a tick).

## Set-up

- Start with `new_short.mjs ... --pro` and the shape you need, then build the page around one continuous scene: `SC = [[0, DUR, sMain, 'd', 0]]`, `NOCAP` over the whole length when the words are on screen rather than spoken, and `DUR` set in `setup()`.
- Set `const MBLUR = 6;` on the page for motion blur (6 sub-frames per frame; 4 is enough for drafts).
- A silent piece needs only `{"duration": <seconds>, "words": []}` in `words.json`.
- When the board or the design carries the logo, set `BR.corner = 'none'` in `setup()` so the corner logo doesn't sit on top of it.

## Building blocks (in `engine/short-engine.js`)

- `plane3d(sheet, cam, o)`: draws a canvas as a flat sheet seen by a 3D camera. `cam = { x, y, z, rx, ry, rz, dx, dy }`: the sheet point at the centre of the frame, zoom, tilt, turn and roll in degrees, and a screen offset. It returns a function that maps a sheet point to the screen, so labels can stay pinned to the board.
- `sheet(w, h)` and `onSheet(cv, fn)`: an offscreen canvas and a way to draw on it with every helper. Draw the board each frame so its charts can animate.
- `kinetic(words, x, y, t0, t, o)`: words rise out of a mask one by one and sharpen as they land. `o.mask = false` gives a soft fade-in for a serif lead-in, `o.out` sends the words out again, and `o.colors` colours single words.
- `rollTo(from, to, t0, d, t, x, y, o)` and `roll(v, x, y, o)`: an odometer number. Each digit turns as the one to its right rolls over, and leading digits appear as the number grows.
- `pop(t, t0, d)` and `spring(p)`: a springy 0 to 1 that overshoots about 15% and settles. Use them for anything that lands.
- `card`, `glow`, `peakWipe`, `circleWipe`, `checkMark`: a soft UI card, light behind an object, a curved peak that floods the frame, a circular reveal, and a tick that draws on.

## Craft

- One idea per stop. A camera tour stops on four or five things at most and holds each for 2 to 3 s; the flights between stops take about 1 s and ease in and out hard (a quintic curve).
- Pair a small italic serif lead-in with a heavy line in capitals: the lead-in sets up the point, the heavy line lands it.
- Motion follows the eye: what the words name is what moves or lights up at that moment (a focus ring, a highlighted bar, a marker on the peak).
- Hold the last frame at least 1.5 s, with "Sample data for illustration" on screen when the figures aren't real.
- Check motion the way it will be watched: render the draft and look at a 20 fps contact sheet (`ffmpeg -i draft.mp4 -vf "fps=20,scale=240:-1,tile=8x5" sheet-%02d.jpg`), not only single stills.
