---
name: "whiteboard-video"
description: "Makes hand-drawn whiteboard animation: a picture is drawn stroke by stroke by a hand with a marker, part by part in the order the narration tells the story, outlines first and then colour, on warm paper. Fully local and free (OpenCV renderer, no account or paid service). Use for whiteboard, doodle, sketch or hand-drawn explainer scenes, 'draw it while I talk', 'like a whiteboard video', as scenes inside a Short (video-short) or long film (video-production), or a whole whiteboard video. Not for moving characters or motion graphics (stick-figure, HyperFrames)."
---

# Whiteboard video

A drawing hand reveals a finished picture region by region. Each region is one story beat and is drawn while its words are spoken: ink lines first (2/3 of its time), then colour (1/3); finished regions stay on the paper. The picture itself is made first (Codex image or Gemini), then annotated and rendered here.

Setup once: `node "<skill>/setup.mjs"` (makes `~/.venv/whiteboard` with OpenCV, PyAV, NumPy, Pillow; needs ffmpeg). Every script runs through `node "<skill>/wb.mjs" <command> ...` (isolated UTF-8 Python; the engine prints Chinese, that's normal).

## Where it fits

- **Inside a Short or long film (default).** The page's own pipeline keeps narration (ElevenLabs), word-timed captions, music and branding; this skill only makes silent whiteboard clips that are cut in like B-roll (video-short `inserts/README.md` step 4). Profile colours: tint the picture's accent colours to `brand.json` in the image prompt.
- **A whole whiteboard video.** Same scenes, then `wb.mjs finish` joins them with the narration file and optional ASS captions (`references/annotation.md`, "Finishing").
- The picture is AI-made: follow the page's AI-label rule and log it in `rights-log.md` as "own render (whiteboard-video, MIT engine); picture: Codex/Gemini (AI)".

## Steps

1. **Beats and timing from the voice.** Work from the recorded voice and its word timings (`words.json`) or an SRT (`wb.mjs srt file.srt --target-sec 8 --min-sec 4 --max-sec 12` suggests scenes). One picture per idea: 4-10 s in a Short, up to ~30 s in a long film. Each picture has 1-3 regions (Short) or up to 4 (16:9); each region = one beat, and its `startMs`/`durationMs` come from the real audio, not an even split.
2. **Make the picture** with the prompt template in `references/style.md`. Short: square `1024x1024`, one big subject or 2-3 small vignettes. Long film: `1536x1024`. Codex: `codex_image` (`model: "gpt-6.2-sol"`, `reasoning_effort: "low"`, `out_dir` = `<project>/ai/wb-<scene>/`). Look at it before going on: no text, clean dark outlines, flat colour, plain paper, clear empty gaps between vignettes. Words, numbers and names are never drawn by the image model; they go on as the page's text layer.
3. **Full frame.** `wb.mjs canvas pic.png scene.png --size 1080x1920` (Short: picture fitted into the safe band y 300-1280, captions sit at 1300) or `--size 1920x1080`. Annotate `scene.png`, not the raw picture.
4. **Annotate.** Write `scene.annotation.json` next to `scene.png` (format and rules: `references/annotation.md`). Order by the story (setting → subject → change → result), not left-to-right. Then `wb.mjs check scene.annotation.json` (must print `ANNOTATION_OK`) and, for 2+ regions, `wb.mjs regions scene.png scene.annotation.json --report regions.json` (fails when one connected drawing is split across regions: split the picture into two scenes or move the box edges into the empty gaps).
5. **Render.** Draft: `wb.mjs render scene.png scene.annotation.json scene.mp4 --ink-path skeleton --hand-follow 0.35 --fps 30` (720 px wide, ~1.5 s per second of video). Final: add `--cap-long-edge 1920` (Short: `--hand-height 560`; 16:9: `--hand-height 300`), about 3-10 s per second of video (tested: 9.5 s scene in 34 s). Output size = the canvas.
6. **Check frames before using it.** Contact sheet (`ffmpeg -i scene.mp4 -vf "fps=1,scale=270:-1,tile=6x2" -frames:v 1 sheet.png`) and the last frame next to `scene.png`: no region appears before its time, the hand points where the line grows, the last 0.5 s is the complete picture, no white specks left in colour. Specks: try `--color-fill brush`; otherwise `finish --source-overlay always` fades the approved picture in over the last 0.9 s.
7. **Use it.** In a Short: copy to `assets/broll/wb-<scene>.mp4` and cut it like an insert; it already holds its own end frame. The page's punch-in on cuts is fine; don't add Ken Burns on top of a drawing in progress.

## Taste rules

- Line speed comes from region time and picture complexity. A region that draws too fast needs more time or a simpler picture (fewer small details, no hatching), never a slower hand (`--hand-follow` only smooths the hand).
- One idea per picture. If a picture needs 5+ regions or tiny figures, make two pictures.
- `--ink-path skeleton` for clean outline art (default); `grid` only for solid shapes or lettering where skeleton breaks up.
- No hand (`--bare-tip`) only when asked. The built-in hand is the upstream cartoon hand with its printed name removed; another hand: any PNG with transparency whose pen tip is the top-left-most pixel, passed as the 4th argument.
- Light paper only: the renderer treats dark pixels as ink, so chalkboard/dark-page looks don't work. On a dark page, put the finished clip in a paper card.

## Files

`engine/` renderer from geeklee/srt-whiteboard-animation (MIT), snapshot as hardened in hi-nikola/hand-drawn-explainer-video-nikola (schema check, hand size/follow). `tools/` region check, finisher and contact sheet from hi-nikola (Apache-2.0); `tools/canvas.py` own. `assets/preview.html` is the upstream browser editor for regions and timing (Chinese UI, Chrome/Edge, optional). Provenance and licences: `README.md`.
