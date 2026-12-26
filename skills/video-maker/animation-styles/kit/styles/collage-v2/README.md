# Collage-v2 picture layer (Blender)

The 2.5D documentary-collage look for Shorts and Reels: off-white grainy paper, black-and-white cut-outs with soft shadows, framed colour photos on a plastered gallery wall under spotlights, thin black line icons, red radio waves, yellow torn-tape labels, small Instrument Serif words, film grain, scanlines and a vignette.

Blender only draws the picture. Voice, captions, hook, brand footnote, logo, end card, sound and thumbnails still come from the video-maker engine (`build/render_short.mjs`, `build/mix_short.py`).

## Files

- `collage_kit.py`: the library (sets, camera moves, materials, frames, cut-outs, tape labels, icons, waves, routes, receipt slips, the film-look compositor).
- `build_shot.py`: builds and renders one shot from a reel's resolved timeline.
- `render_reel.py`: resolves word anchors, renders stills or all frames, writes the frame manifest.
- `page-v2.html`: the page that plays the Blender frames with the engine's captions and overlays. Copy to `shorts/<slug>/page.html`.
- `thumbs-v2.html`: thumbnail page (option A is frame 0; the others come from `shorts/<slug>/thumbs-v2.json`). Copy to `shorts/<slug>/thumbs.html`.
- `reels/<slug>.json`: one shot plan per reel.

## Steps for a reel

1. Voice (or `--silent` timing) and `words.json` as usual.
2. Pictures in `shorts/<slug>/img/src/` (framed photos) and `img/cut/` (cut-outs from `build/bin/cutout`), logged in `rights-log.md`.
3. Write `blender/reels/<slug>.json`, then `python3 blender/render_reel.py <slug> plan` (shot lengths; aim for 2.5 to 4.5 s).
4. `python3 blender/render_reel.py <slug> stills --at 0.85` and look at `stills-blender/sheet-1.jpg`.
5. `python3 blender/render_reel.py <slug> render [--res 1080] [--jobs 3]` → `assets/frames/<prefix>-<shot>/`.
6. Copy `page-v2.html` and `thumbs-v2.html` in, write `thumbs-v2.json`, then `node build/render_short.mjs <slug> layout`, `stills`, `video [--final]`, and `node build/py.mjs build/mix_short.py <slug> <music or none>`. Check loudness: the mix has been landing 2 to 3 dB under −14 LUFS.

## Shot plan fields

Top level: `prefix` (frame folder prefix), `tail` (seconds after the last word), `end_card` (seconds), `hook` {`until`, `y`, `lines`: [{`text`, `size`, `font`: `serif`, `color`, `gap`}]}, `fx` (sound cues: {`t`, `n`, `g`}).

Each shot: `id`, `from` (`"@word"`, `"@word#n"` for the n-th time the word is spoken counting from 0, with an optional `+0.3`/`-0.2` offset, a number in seconds, or `"end"`), `set` (`paper`, `teal`, `ink`, `gallery`, `void`), `exposure` (gallery), `set_opts` (`rim_side`, `rim_energy`, `wash`, `fill`, `wall`, `wainscot`, `light`), `camera` {`preset`: `push_in`, `pull_out`, `truck`, `pedestal`, `arc`, `drift`, `fly`, plus its distances}, `lens`, `dof`, `film` (grain, scanlines, vignette) and `items`. Any time inside a shot can be a word anchor; it becomes seconds from the shot's start.

Items (`k`):

- `frame`: colour photo in a frame. `img`, `at` [x, y, z], `w`, `style` (`gold`, `black`, `wood`, `white`), `spot_energy`, `bw`.
- `cutout`: black-and-white cut-out with a soft shadow. `img`, `at`, `h`, `rot`, `gain`, `bw`.
- `title`: small centred words locked to the camera. `text`, `t0`, `t1`, `y`, `size`, `font`.
- `text`: words placed in the set. `text`, `at`, `size`, `font` (`serif`, `sans`, `mono`), `color`, `t0`, `t1`.
- `tape`: torn tape label that pops in. `text`, `at`, `rot`, `size`, `color` (`sun`, `tang`), `t0`.
- `icon`: line icon that draws on. `icon` (socket, clock, globe, ticket, calendar, desk, bed, wifi, receipt, plane), `at`, `s`, `width`, `color`, `draw` [t0, t1].
- `waves`: red concentric radio waves. `at`, `r0`, `step`, `n`, `span`, `t0`.
- `route`: dotted route that draws on. `points`, `draw`, `arc`.
- `slip`: receipt slip with mono lines. `lines` [[left, right]], `total`, `at`, `w`, `line_h`, `size`, `rot`.
- `light`: an extra spotlight. `at`, `aim`, `energy`.

Any item can also take `fly` {`t0`, `t1`, `from`, `spin`}, `pop` (time) or `slide` {`t0`, `t1`, `from`}.

## Rules that keep it on brand

- Text in the set at least 0.14 units (about 60 px at the usual camera distance); tapes 0.14 to 0.16.
- Keep tapes above z −0.45 so they stay clear of the captions (page caption line: `cap_y` in the plan, 1290 recommended).
- Real photos only (Pexels, Unsplash, Wikimedia Commons with credits). No AI images or video.
- Film grain is soft (0.035) and holds for 2 frames (`finish(grain_hold=2)`), so the picture compresses without blotching. The engine's `--final` output is a large crf-17 master (about 350 MB for 40 s); make the upload copy `<slug>-1080p.mp4` with a 2-pass encode, after bringing `mix.wav` to −14 LUFS: `-c:v libx264 -preset slow -tune grain -b:v 14M -maxrate 16M -bufsize 28M -pix_fmt yuv420p`, AAC 192k, `-movflags +faststart`. That lands at about 14 Mbps, about 70 MB for 40 s.
