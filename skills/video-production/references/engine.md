# Engine

Every frame is a pure function of time: `renderAt(t)` draws one 1920×1080 frame on an HTML canvas (2D, plus an optional Three.js layer for 3D objects). `render.mjs` opens the page in headless Chrome, steps `t` frame by frame at 30 fps, and pipes JPEGs to ffmpeg. Nothing may depend on wall-clock time, timers, CSS animation or `Math.random` (use `rnd(n)`).

## Scaffold

```bash
node "<skills>/video-production/engine/new_project.mjs" "<projects folder>/<Project>" --profile <page id>
```

It creates the folders, copies the engine into `build/` (and runs `npm install` there), copies the page's `brand.json` to the project and its logos and fonts into `assets/`, plus the default fonts (Clash Display, Epilogue, Cairo) from `video-short/assets/fonts/`. Optional: `assets/fonts/Caveat-600.woff2` for the `hand()` handwriting, and `Vazirmatn-Variable.ttf` for Farsi (`video-locale-fa`). `examples/oktoberfest/` is a complete film: `scenes.js` (all shots), `video.html` (asset loading), `scene3d.js` (the 3D keg), `script.json`. It was made for an earlier brand: copy techniques, not its branding or structure.

## Files

| File | Role |
|---|---|
| `core.js` | palette `C` (filled from `brand.json` by `applyBrand()`), easing `E`, primitives, UI kit, globe and map, chapter cards, brand helpers, the timeline registry `TL`, `fx()`, `music()` |
| `scenes.js` | the film: `buildTimeline()` creates shots, sound cues and music sections from narration times |
| `video.html` | loads narration, `brand.json` (colours, fonts, logos), clips, photos (`PHOTOS` map) and maps; `renderAt(t)` picks the shot, applies the drift camera and the corner logo |
| `render.mjs` | finds Chrome or Edge by itself (or `CHROME_PATH`); `node render.mjs timeline` (writes `build/timeline.json`), `stills t1,t2,...` (to `out/stills/`), `video <out.mp4> [from] [to] [--final]` (720p draft by default; `--final` for 1080p, only when asked) |
| `tts_elevenlabs.py` (the page's voices), `tts_kokoro.py` (free local option) | narration to `out/vo/<voice>/lines.json`; both point `out/vo/current` at the result (see `narration.md`) |
| `frames.py` | cuts clips to JPEG frames (`CLIPS` table at the top) |
| `mix.py` | music per section, sound effects from `TL.fx`, ambience beds, real-clip audio, voice, ducking, loudness |
| `qa.py`, `srt.py` | contact sheets and freeze scan; captions. Layout check: `node render.mjs layout` (see qa.md) |
| `py.mjs`, `setup.mjs` | run a Python script with the right Python in UTF-8 mode (`node build/py.mjs build/mix.py ...`); check the tools |

Per project you edit `scenes.js`, the `PHOTOS`, `NOBUG` and `DRIFT` settings in `video.html`, the `CLIPS` table in `frames.py`, and the ambience `bed(...)` lines in `mix.py` (they reference shot ids).

## Building shots

```js
const S = id => LN[id].start, En = id => LN[id].end;
at('c3_beer', 'more than', false)   // time when that phrase starts in the line's caption text
shot('c3_beer', t0, t1, async (t, lt, d) => { ... })   // lt = time inside the shot, d = its length
fx(t, 'pop', 0.8, pan)               // sound cue
music(t0, t1, 'numbers', { track: 'glee_club_polka' })
```

Anchors use the caption `text` (numerals and all), so `at()` phrases must match it exactly; `node render.mjs timeline` prints "no phrase" for any that don't. Timing inside a line follows the narration: with ElevenLabs, `at()` uses the per-character timings in `lines.json` first. Otherwise it uses the measured pauses: both narration scripts store each line's silent stretches in `lines.json`, and `at()` maps every comma, colon and full stop in the text to one of those pauses, so list items (brewery names, lost-and-found items) land on the word. Without pauses it falls back to character position, which ran up to 1.5 s late on long lists. When the phrase also appears in `say` (the spoken text), positions are measured there, because a numeral like "478" takes far longer to say than to write. To show a number as it is spoken, anchor on the numeral itself with `end = false` (`at('c2_wait', '478', false)`), never on the words after it, and give the line a `pause` so the number holds before the next cut.

Useful primitives (all in `core.js`): `footage(src, lt, d, {enter, grade, z0, z1})`, `cover`, `coverRect`, `text`, `reveal`, `revealLines`, `headline`, `label`, `tagPill`, `pill`, `card`, `box`, `mixBox` (morph), `withBlurFade`, `cursorAt` + `cursor`, `odometer` + `countVal`, `statCard`, `checkCircle`, `stamp`, `postcard`, `faceCircle`, `globe` + `geoPin` + `geoArc`, `drawMap` + `mapPin` (OpenStreetMap mosaic), `chapterCard`, `datePicker` (booking-style two-month picker with event tint, selections and price chips), `wallet` + `euroNote` + `deskBG`, `hand` (Caveat handwriting) + `dashedArrow` + `scribbleOval`, `neonBars` + `glowArrow`, `brandLogo` (the page's logo, or its handle as a text mark), `brandBug` (the corner mark, light or dark to suit the frame).

## Right-to-left films

Set `"lang": "ar"` (or `"fa"`) in `script.json` and `video.html` turns on `RTL`. Write every scene in the normal left-to-right layout: `renderAt` draws the whole frame through `mirrored()`, so headlines at x = 110 land at the right edge, lists, timelines, calendars, arrows, cards, `sideShade`, sources (bottom-right), credits (bottom-left), the corner logo (top-left) and sound-effect pan all swap sides. What is never mirrored: text (a string is un-mirrored where it is drawn, and Arabic-script text gets right-to-left shaping), photos and footage (`cover`, `coverRect`, `postcard`), maps (`drawMap`), globes (`ortho`), logos, odometer digits and the cursor.

Rules for scenes:
- Put overlays on a photo, map or globe at the coordinates the helper returns (the function `cover()` and `drawMap()` return, `ortho()`, `geoPin()`), never at raw numbers, so they land on the right spot in both directions.
- Text drawn by hand, such as a per-letter or per-word loop that measures the text so far, must be wrapped: `ltrAbout(centerX, () => { ... })`. Without it the letters come out reversed. Prefer `text()`, `reveal()` and `revealLines()`.
- Layers drawn from another canvas, such as the 3D keg, stay where they were authored; mirror their position per scene if the layout needs it.
- After the first build, render stills of the title, a list card, a number and any map or globe, and read them.

## Gotchas

1. `reveal()` sets its own alpha; pass `{ alpha }` instead of relying on `ctx.globalAlpha`.
2. Odometer leading digits fade in as the value passes the power of ten; the band is 5% so values like 10,000 and 105,000 show at full strength (a 20% band left the leading 1 faint).
3. Text measured at one size and drawn at another overflows cards; check every card at its longest value (the "1 IN 5 FROM ABROAD" bug).
4. Line drawings that animate along a path must use progress for length and alpha for fades, never multiply the length by a fade (the train lines that "retracted").
5. Clips shorter than their shot freeze on the last frame; slow them (`rate`) or offset them.
6. The corner logo samples the frame behind it; keep that area free of busy text.
7. Renders take about 2 s of wall time per film second on a fast machine (more on a laptop on battery: keep it plugged in and awake); render stills first, then a 720p draft, re-render only changed ranges, and render 1080p once at the end when asked (see Render rules in SKILL.md).
8. Arabic, Farsi and other right-to-left text: the engine picks the page's RTL font (alias `Cairo`; Vazirmatn for Farsi when present) and right-to-left shaping on its own, and mirrors the layout (see "Right-to-left films"). Don't draw text with your own `ctx.fillText` loops without `ltrAbout`.
