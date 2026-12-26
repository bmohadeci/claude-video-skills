# Page (page.html) and checks

Edit `shorts/<slug>/page.html`: `IMG`, `END`, scenes, `T` anchors, `SC` cut list, `buildFx` cues. Colours, fonts, logo and CTA come from `brand.json`.

## Scenes and motion

- Build `T` first, then scenes. Every arrival lands on its word with `Wt('<word>')`; cuts sit 0.04 s before the word.
- One bold idea per scene, subject mid-frame, big type. Vary shot size; no two similar frames in a row.
- Motion grows from the content (a level rising, a line drawing), one per scene. No stock pops, rings or spins on every beat. Camera shake only on the 2-3 biggest landings.
- Busy photo behind text: never darken the footage. No scrims, gradient bands, dark overlays or vignettes (the person's rule, 2026-11-14/15: "totally unnecessary"). Captions carry their own stroke and shadow; if a line still doesn't read, make it bigger, move it, or put it on a deliberate opaque chip/card. Frame reviewers must not ask for a scrim.
- Safe area: nothing important in the top 300 px or bottom 520 px, nor in the right 120 px from y 900 down (like/comment/share rail). Captions at y 1300, credits y 1392, corner mark (56,150).
- Colour follows the story: neutral for the problem, accent for the answer, alert for the surprise.
- **Hero text vs captions:** bold on-screen text is only for the important lines — key numbers, names, quotes. Never print the same words in both the hero text and the caption of the same moment: if a scene has hero text, that line's caption chip is omitted (or holds different words). Captions never echo what is already printed on the wall.
- End card: the page's lockup (logo or name) and CTA card, held ~0.9 s after the last word (built in).
- RTL (Arabic, Farsi): `RTL` switches on from `words.json`; mirror your own layouts by hand.

## Joining AI shots and real footage

- **One look:** end each scene with `grade(true)` (real footage) or `grade(false)` (AI/3D); keep `LOOK.dust = false` (viewers found the drifting specks distracting; only turn on if the person asks).
- **Zoom-through** entry `'zoom'` in `SC` where worlds meet, with a whoosh. Hard cuts only within one world.
- The narration motivates each world change ("So what happens in the pan?" right before the pan footage).
- Bursts: `flash(t, t0)` + a real pop sound + camera shake. `heat(f)` for heat moments.
- **Loop:** rewind the hero clip to its first frame over ~1 s, end card on that frame.
- `CAP_CHIP = true` puts the spoken word on an ink chip (readable on any backdrop).
- Reuse one AI clip by cutting it once with `frames_short.py` and indexing by time (`K(t, a)`, key seconds like `GP = { pop: 1.95, end: 4.5 }`).

## Before the final render

1. `render_short.mjs <slug> stills <t1,t2,...>` at the main cuts. Look at `stills/sheet-N.jpg` once and fix what's wrong. These stills are for you only.
2. `render_short.mjs <slug> layout` and fix every line it lists.
3. After rendering the video, check:
   - the hook is on screen in frame 0;
   - cuts land on words;
   - captions are readable;
   - the brand mark is on every frame (unless presence is `none`);
   - numbers match `facts.md`;
   - the mix is −14 LUFS.
