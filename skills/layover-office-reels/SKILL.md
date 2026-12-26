---
name: "layover-office-reels"
description: "Make vertical Instagram reels in the Layover Office line-art style - scripts, hooks, drawn scenes, captions, cover frame, sound and the final mp4. Use for a reel in the Layover Office style, or detailed line-art reels about places, travel, objects and how things work."
---

# Layover Office reels

Vertical reels (1080x1920, 30 fps) drawn in code as detailed line art: warm grey outlines, soft two-tone fills, golden or dusk skies, small well-drawn people, one sun-yellow object that means "you", torn yellow fact tags and big word-by-word captions. Look at `samples/barcelona-shots.jpg` before anything else: that is the target.

No AI image or video generation. Every picture is an SVG scene written in TypeScript and captured frame by frame.

## Your page, not ours

The style comes from the Layover Office page (@layover.office). For your own page: set `HANDLE` at the top of the project's `page.html`, replace `assets/brand/handle-tag.png` (corner tag) and `assets/brand/end-logo.png` (end card), and read `references/scripts.md` as an example of a page voice, not as yours.

## Read before each step

- `references/scripts.md`: who the account is, hooks, script format, facts, captions. Before writing.
- `references/look.md`: colours, fonts, layout, drawing detail, staging, frame review. Before drawing or reviewing.
- `references/parts.md`: the ready-made people, hands and seats in `kit/parts/`.
- `references/motion.md`: how walks, swings and springs should move.
- `references/setup-windows.md`: first-time setup and fixes. When a tool is missing or a command fails.

## What needs a computer

Scripts, hooks, captions and shot plans work anywhere, including the Claude chat apps. Drawing and rendering need Claude Code on a computer with Node 22.18 or newer, ffmpeg and Chrome or Edge. The person never types commands: run them and report in plain words. Ask before installing anything.

## Steps

Stop for the person's yes after 2, 3 and 5. `<skill>` is this folder. Quote every path, since Windows paths often hold spaces.

1. **Set up.** `node "<skill>/engine/check.mjs"`, then `node "<skill>/engine/new.mjs" "<project folder>" <slug>`. It copies the kit, engine, fonts and brand files into the project on the first run and never overwrites. Run every later command from the project folder.
2. **Script.** Offer three hooks, then write `shorts/<slug>/script.txt`. Check every fact against its source and log it in `facts.md`. Show it and wait.
3. **Voice.** `node engine/voice.mjs <slug>` shows the character count for free. After approval, `--go` spends ElevenLabs credits on one take. For a text-only reel use `--silent`. Have the person listen, above all to numbers and names.
4. **Shot plan.** Write `shorts/<slug>/shots.json` from the word times in `words.json` (format below).
5. **Look test.** Draw only the cover scene, then `node engine/shot.mjs <slug> s01 --peek`. Look at it, fix it, then show the person and wait.
6. **Draw** the other scenes, one file each in `kit/reels/<slug>/scenes/`. Peek at each and score it with the review in `look.md`; redraw anything under 7 out of 10. If subagents are available, give each about 3 scenes plus `look.md` and `parts.md`, and use a fresh one to review.
7. **Capture and check.** `node engine/shot.mjs <slug> all`, `node engine/render.mjs <slug> layout`, `node engine/render.mjs <slug> stills`. Look at the contact sheets and show the person.
8. **Finish.** `node engine/render.mjs <slug> video`, then `node engine/mix.mjs <slug> <music file or none>`. Hand over `<slug>-ig.mp4` and `caption.txt`. Never post it without being asked.

## shots.json

`samples/example-shots.json` is a full 22-shot plan. Top level: `reel` (folder in `kit/reels/`), `prefix` (frame folder prefix, unique per reel), `hook`, `voice_end` (end of the last word), `end_at` (when the end card starts), `duration` (about 2 s after `end_at`), `shots`, `fx`.

- **Shot:** `id`, `scene` (file name), `start`, `end`, `line`, `tone` (`light`, or `dark` for a dark picture so captions turn white). `tag_t` is when the fact tag pops, in seconds from the shot's start. The shots run from 0 to `duration` with no gaps, each starting on the first word of its line.
- **Hook:** `until` (seconds), `y`, and up to three `lines`: `text`, `size`, `gap`, `color` (`white`, `ink`, `sun`), optional `font: "serif"`, `bg` (`sun`, `paper`), `rot`.
- **Sound cues** (`fx`): `t`, `n` (`whoosh`, `swish`, `train`, `pop`, `click`, `thud`, `stamp`, `ding`, `cash`), `g` in dB, usually -9 to -20. Your own `assets/sfx/<name>.wav` wins.

## A scene

`scenes/<name>.ts` exports `build(svg, ink)` and returns `{ draw(t, dt) }`. Canvas 540x960 units. It must be deterministic: no clock, no `Math.random()`, only seeded values. Import from `../common.ts` (camera, tag, easing), `../../../parts/` and `../../../lib/`. Set `DUR`-long slow camera moves with `camera()` and add `priceTag()` last.

`kit/reels/example-barcelona/` is a full reel. Read it to learn how things are built (`_bcn.ts` for sky, people and fireworks, `_d_kit.ts` for props). Never copy a scene or its city into a new reel: each reel is designed fresh from its own topic.

To see the whole chain work once: `node "<skill>/engine/new.mjs" "<project folder>" example --example`, then `node engine/shot.mjs example s01,s03 --peek`.
