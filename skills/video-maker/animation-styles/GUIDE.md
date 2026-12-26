
# Animation styles

Seven ways to draw the pictures of a video (an explainer, a presentation clip, a Short or a Reel), vertical or horizontal, all built and tested on the same two sample shots (a tropical cove at golden hour with a price tag, and a person working at a café with a view). Line art has the longest track record; the others are newer, so judge them on your own audience's numbers.

Paths below are relative to this folder (`<video-maker skill>/animation-styles/`). The skill's normal steps stay in charge of the topic, script, fact check, voice, captions, music and packaging. This package only replaces the pictures.

`styles-contact-sheet.jpg` shows six of the styles side by side (the photo collage has no bundled sample, since it depends on the photos of each story). Each style folder has `STYLE.md` (look, palette slots, techniques, motion rules, render cost, pitfalls) and, for most styles, `sample/` (both shots as mp4 and three stills each). The skill's `examples/` folder has finished Shorts in four of the styles.

## The styles

| Style | Folder | Built with | Capture per 4 s shot | Suits | Known weak spots |
|---|---|---|---|---|---|
| Line art | `kit/styles/line-art/` (template: `kit/reels/_template/`) | SVG in Chrome | 20 to 60 s | Any place story; proven | Needs care with figure poses |
| Paper cut-out | `kit/styles/paper-cut/` | Canvas in Chrome | 60 to 80 s | Cosy, handmade, family and island stories | Small, simple figures; bushes look blobby |
| Travel poster | `kit/styles/travel-poster/` | SVG in Chrome | about 27 s | Iconic places, "dream trip" and price hooks | Jungle caps look blobby; café has no second person |
| Risograph | `kit/styles/risograph/` | Canvas in Chrome | about 85 s | Cities, food, night markets, young and trendy topics | Heavy files (needs bitrate); faces are solid colour |
| Watercolour | `kit/styles/watercolour/` | SVG filters in Chrome | 2 to 6.5 min | Slow, romantic places: old towns, lakes, cafés | Slowest code style; faces have no features |
| Diorama 3D | `kit/styles/diorama-3d/` | Blender 5.3, headless | about 4 min (1080) | Islands, towns, "whole place in one view" stories | People tiny on a phone; café frame has empty sky |
| Collage v2 | `kit/styles/collage-v2/` | Blender plus real photos | 1 to 3 min | Stories that must show a real place or object | Needs licensed photos and a rights log |

## Step 0: pick one style for a batch

- Show the person `styles-contact-sheet.jpg` and the two sample mp4s of the styles they're considering, then let them choose. If they want a recommendation, travel poster and paper cut-out are the closest to line art's strengths: bright, simple shapes that read at phone size, and quick to capture.
- Use one style for a whole batch (for example 3 reels), never two styles inside one reel, so the numbers say whether the style works. Compare the batch's views, skip rate and average watch time with the account's earlier reels.
- Record the choice in the project's CLAUDE.md.

## Step 1: set up and pin the look

1. Copy `kit/` into the project as `animation/`, unless a `line-art/` copy of this kit already exists there. In that case copy just `styles/` and `tools/capture_shot.sh` into it. Needs Node 22.18 or newer, ffmpeg, and Google Chrome or Playwright's chrome-headless-shell. The 3D styles need Blender 5.3 or newer.
2. `cd animation && npm install` (local packages only: vite, typescript). Ask before any global install.
3. Copy the chosen style folder to `kit/reels/<reel-slug>/` for its toolkit (theme, `common.ts`, the `_*.ts` helpers, fonts), and delete its sample scenes there (Blender styles: see their STYLE.md).
4. Fill the style's palette slots in `theme.ts` (Blender: the palette dict at the top of the kit file) and its tag font from the account's own brand (`brand.json`, its CLAUDE.md, recent reels). If the account defines nothing, ask, offering 2 or 3 palettes that suit the style. The style's own default palette is fine to keep when it doesn't clash with the brand. The frames page (`frames-page/page.html`) reads its colours, fonts, logo and end card from the project's `brand.json`, so it needs no editing.

## Step 2: a look test, then a yes

Build only the cover shot (and at most one more) for the reel's real topic, capture it, make a cover still with the hook words, and show the person before anything else. A whole set built at once comes back generic.

## Step 3: shot plan, after the voice is approved

Plan from the approved voice's `words.json` (word start times), never from the script alone:

- One shot per beat, 2.3 to 4.8 s, each cut on the first word of the line it illustrates.
- A tag only where the voice says a number (or the closing question): `tag_t = word start - shot start`.
- The hook shot is frame 0 and is the cover: the most beautiful scene, with room for the hook words in the upper middle.
- Dark scenes need `tone: "dark"` in the page timeline, or the captions turn dark-on-dark.

`kit/styles/line-art/example-timeline.json` is a full worked page timeline; `kit/styles/line-art/example-scenes/` has every scene of an earlier line-art Short.

## Step 4: draw the scenes

Topic first, then earlier work. Before opening any earlier reel, decide from the topic alone what each beat must show and this reel's look within the style (setting, palette, framing, mood), and write both down. Only then look at what exists (earlier reels' scenes and helpers, the style's samples) and reuse a piece only when it shows exactly that beat's subject. Everything else is drawn new; the style carries over, the design and the content don't. The sample scenes (`cove.ts`, `cafe.ts`) and earlier reels show technique, so read them for how, never copy them as a starting scene.

One file per scene, `kit/reels/<reel>/scenes/<name>.ts`, exporting `build(...)` that returns `{ draw(t, dt) }`. Helpers go in files starting with `_`. Pages follow one contract: `index.html?scene=<name>&dur=<s>&tag=<s>&debug`, deterministic under `?debug` (seeded randomness only, no wall clock).

- **Beauty test on every frame:** would someone screenshot it? Attractive places, attractive people doing enviable things. No filler.
- **Motion by 0.5 s**, and one slow camera move over the whole shot.
- **Figures** must read as people doing the reel's action. Animate with easing, springs and pendulums (`kit/lib/motion.ts`, `kit/lib/gait.ts`), never jittery free sine waves on limbs. Faces are tiny in every style except travel poster and watercolour close-ups, so tell the story with pose and props.
- **Shape:** tall 9:16 is the default. For a wide 16:9 video (presentations, screens), set `WIDE = true` in the reel's `common.ts`: scene units become 960×540 and capture switches to 1920×1080 on its own. Compose for landscape: horizons and bands across the frame, subjects crossing it, a diagram beside the scene rather than above it.
- **Layout, tall** (540×960 scene units, ×2 = pixels): keep the corner logo area clear (top left, about x 28 to 178, y 75 to 110); captions sit around y 740 to 860, so nothing essential there; tags between y 260 and 640.
- **Layout, wide** (960×540 scene units): keep 5% clear on every edge (x 48 to 912, y 27 to 513); corner logo top left (about x 48 to 158, y 30 to 60); captions sit low, around y 455 to 495; tags and labels between y 70 and 400.
- **One piece of text on screen at a time** besides the captions.
- **Parallel work:** split the scenes across sub-agents, about 3 each. Each touches only its own scene files and captures on its own port, so they never share a server.

## Step 5: capture and check each shot

```
tools/capture_shot.sh reels/<reel> <scene> <seconds> ../assets/frames/<prefix>-<id> [tagSeconds] [port]
```

It starts a server with live reload off, writes `ceil(seconds × 30) + 2` JPGs (1-based, 4 digits) at 1080×1920, or 1920×1080 when `common.ts` says `WIDE = true` (or with `SHAPE=wide` in front of the command), then runs the jump check. A flagged jump at the tag time is the tag popping in, which is fine. Never capture from `npm run dev` while anyone is editing: a reload mid-capture restarts the clock and leaves a visible jump. Then look at the first, middle and last frame yourself and fix anything ugly, overlapping or empty.

Blender styles render with their own scripts (`kit/styles/diorama-3d/build_shot.py`, `kit/styles/collage-v2/render_reel.py`) to the same frame-folder format.

## Step 6: put the reel together

With the skill's engine, exactly as for line art:

1. Frames in `assets/frames/<prefix>-<id>/`, plus `assets/frames/<prefix>-manifest.json` = `{ "<prefix>-<id>": frameCount, ... }`.
2. `shorts/<slug>/timeline-v2.json` (see `kit/styles/line-art/example-timeline.json`). `cap_y` moves the captions (1290 keeps them inside the platforms' safe area; leave it out for wide, which defaults to 950 of 1080), `end_card` 0 skips the brand end card.
3. Copy `kit/frames-page/page.html` to `shorts/<slug>/page.html` (wide: set its canvas to `width="1920" height="1080"`; captions, logo, hook and end card follow), then `node build/render_short.mjs <slug> layout`, `stills <times>` (check the cover and every dark shot), `video --final`, and `node build/py.mjs build/mix_short.py <slug> <music or none> --final`.
4. Measure loudness (`ffmpeg -i <file> -af ebur128 -f null -`) and bring the upload copy to −14 LUFS.
5. Run `node build/py.mjs kit/tools/check_jumps.py <final.mp4>`: only the planned cuts and tag pops should show.
6. Risograph only: encode the upload copy at a high bitrate (crf 16 to 18), or the platforms' compression muddies the dots.
