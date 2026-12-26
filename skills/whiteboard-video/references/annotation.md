# Annotation, timing and finishing

`scene.png` and `scene.annotation.json` sit side by side with the same name. Coordinates are integer pixels of `scene.png` (origin top-left); `canvas` must equal its size.

```json
{
  "sceneId": "j3-pop",
  "canvas": { "width": 1080, "height": 1920 },
  "storyBasis": "Water in the kernel turns to steam; pressure bursts it.",
  "sceneDurationMs": 9500,
  "elements": [
    {
      "id": "kernel", "label": "kernel with water", "sequence": 1,
      "narrativeRole": "setup",
      "subtitle": "Every kernel hides a tiny drop of water.",
      "type": "object",
      "region": { "x": 404, "y": 325, "width": 267, "height": 242 },
      "reveal": { "direction": "top_to_bottom", "startMs": 300, "durationMs": 2500,
                  "maskPaddingPx": 16, "protectedRegions": [] },
      "handPath": { "start": [538, 338], "end": [538, 555], "easing": "easeInOut" }
    }
  ]
}
```

A worked 3-region example (popcorn, 1080x1920) was tested on 2026-12-13; the numbers above are from it.

## Rules

- `sequence` 1, 2, 3... in story order; `subtitle` = the words spoken while it draws.
- `startMs` / `durationMs` from the voice timings (`words.json` start of the beat's first word; the beat's length). Regions run one after another, not overlapping (one pen); leave 100-300 ms between them.
- `sceneDurationMs` = the clip's length in the edit; keep at least 0.5 s after the last region ends (the finished picture holds).
- Boxes cover only that beat's visible drawing, with edges in the empty paper between vignettes. Never cut through a face, hand or key prop.
- What a region may draw = its box minus every later region's box minus its `protectedRegions`. Use `protectedRegions` (same pixel format) only for a small overlap where a later object sits inside an earlier box.
- `direction` and `handPath` only drive the browser preview; the real strokes are traced automatically. Fill them simply (top to bottom through the box centre).
- One region covering the whole picture is fine for a single-beat scene.

## Commands

| Command | What |
|---|---|
| `wb.mjs check a.json` | Blocking errors (bounds, canvas, missing timing) and warnings (order gaps, overlapping windows, short hold). Must print `ANNOTATION_OK`. |
| `wb.mjs regions img a.json --report r.json` | Overlapping boxes, too-narrow gaps, one connected drawing split across regions. |
| `wb.mjs boxes img a.json boxes.png` | Numbered boxes drawn on the picture, to eyeball order. |
| `wb.mjs render img a.json out.mp4 [hand.png] ...` | Options: `--ink-path skeleton|grid`, `--color-fill contour-wipe|brush`, `--hand-follow 0.25-0.55` (0.35 default here), `--hand-height N`, `--bare-tip`, `--fps 30`, `--cap-long-edge 1920` (final), `--total-ms N`. |
| `wb.mjs merge --inputs a.mp4 b.mp4 --output all.mp4` | Silent join of scene clips. |
| `wb.mjs sheet --video v.mp4 --checks c.json --output s.jpg` | Frames at chosen times (`{"checks":[{"label":"r2 start","timeMs":3100}]}`), for boundary checks. |
| `wb.mjs canvas in.png out.png --size 1080x1920 [--box x,y,w,h]` | Picture onto a full frame of matching paper. |

Browser editor (optional): open `assets/preview.html` in Chrome/Edge, "打开文件夹" (open folder) → the scene folder; drag boxes, set start/end ms, reorder, "保存" (save) writes the JSON back.

## Finishing a whole whiteboard video

`manifest.json` (paths relative to it):

```json
{ "width": 1920, "height": 1080, "fps": 30,
  "narration": "voice.wav", "ass": "captions.ass",
  "scenes": [ { "video": "s01.mp4", "image": "s01.png", "durationMs": 7400 } ] }
```

`wb.mjs finish --manifest manifest.json --ffmpeg "<full path to ffmpeg.exe>" --output final.mp4 [--source-overlay always]`.
Scene durations must add up to the narration. `ass` is optional; for a page's Short or film, prefer cutting the clips into the normal pipeline so captions, music and branding match the page.
