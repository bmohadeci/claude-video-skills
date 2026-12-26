---
name: "video-production"
description: "Stage 2 of a long-form YouTube explainer for one of the person's pages. Takes the script and storyboard from video-script and produces the finished film on this computer (Windows first; macOS works) - narration in the page's voice through ElevenLabs, licensed music and sound design, real photos, B-roll, maps and code-built motion graphics rendered frame by frame with headless Chrome and ffmpeg, in the page's colours, fonts and logo - then runs QA and delivers the video, captions, rights log and YouTube description. Use when the person wants to produce, render, animate, narrate, re-render or fix a long explainer video, or apply review feedback to an existing cut. Not for writing the script itself (use video-script first) or Shorts (video-short)."
metadata:
  stage: 2 of 2
  previous: video-script
---

# Video production

The bar: motion graphics, B-roll and composition at the level of the best explainer channels on YouTube. Anything that reads as a slideshow, a dashboard or a template has failed, however accurate. Keep that bar, and learn from what earlier films got wrong (`references/lessons.md`). Default style: Vox-like, real footage and photos first; the page's profile can change it.

## Before starting

Check the project folder has the stage-1 package: `script.json`, `storyboard.md`, `research/fact-sheet.md`, `research/fact-check.md`, `brand.json`. If any is missing or the fact-check has unverified claims, stop and send the person back to `video-script`. (No `brand.json`: pick the page with `video-profile`, then scaffold with `--profile`.)

Read, in this order: the page's `profile.md` (`~/.claude/video-profiles/<id>/`), `references/brand.md`, the language sub-skill for `script.json` `lang` (`video-locale-en`, `video-locale-ar` or `video-locale-fa`; load only that one), `references/art-direction.md`, `references/lessons.md`. Then the rest as each step needs it.

Check tools: `node "<skills>/video-short/engine/setup.mjs" --check` (Node 18+, ffmpeg, Chrome or Edge, the Python environment with numpy, scipy and soundfile) and access to ElevenLabs: the person's ElevenLabs MCP connector first, an API key only as the fallback, otherwise stop and tell the person (`references/narration.md`, "How to reach ElevenLabs"). Ask before any `winget` install or global npm install.

All Python runs as `node build/py.mjs build/<script>.py ...` (the right Python, in UTF-8 mode so Arabic and Farsi work on Windows).

## Steps

| # | Step | Output | Detail |
|---|---|---|---|
| 1 | Scaffold | `node "<this skill>/engine/new_project.mjs" "<project>" --profile <page id>`: `build/` from `engine/`, `assets/` (the page's fonts and logos), `out/` | `references/engine.md` |
| 2 | Narration | `out/vo/<voice>/lines.json` + wavs, credit log | `references/narration.md` |
| 3 | Assets | photos, clips, music, maps with licences | `references/assets-and-rights.md` |
| 4 | Pilot | the first 60 to 90 seconds rendered with sound, sent for feedback | below |
| 5 | Build | `build/scenes.js`, stills checked | `references/engine.md`, `references/art-direction.md` |
| 6 | Render and mix | 720p draft `out/<slug>-draft.mp4`, phone preview, SRT (1080p only on request, see below) | `references/engine.md`, `references/music-sound.md` |
| 7 | QA | contact sheets, freeze/black scan, checklist pass | `references/qa.md` |
| 8 | Deliver | files sent, rights log, YouTube description, weak spots | below |

Why this order:
- Narration first: every shot is timed to measured line times (`at(line, phrase)` anchors), so the voice must exist before animation. Re-narrating a changed line re-times only what follows.
- Pilot before the full build: the opening matters most, and rejecting a pilot costs minutes, not hours. Send it and wait for notes unless the person said to run straight through.
- Renders are slow (about 2 seconds of wall time per second of film on a fast machine; a 7.5-minute film took 14 minutes at 1080p). Batch fixes, say how long a re-render takes when asked, and ask the app to keep the computer awake for long renders.

## Render rules (drafts first, 1080p only when asked)

- **Every review round is a 720p draft.** `node build/render.mjs video <out.mp4>` renders 720p by default; it is about a quarter faster and is what a reviewer watches anyway.
- **Render 1080p only when the person says the cut is final and asks for it:** `node build/render.mjs video <out.mp4> --final`. Never render 1080p on your own initiative during feedback rounds.
- **Re-render only what changed.** Rebuild the timeline, compare it with the previous `build/timeline.json` to find the first shot whose start or end moved (or the shot containing a changed line), render from a frame boundary a few seconds before it to the end (`video <tail.mp4> <from>`), then join it to the unchanged start of the previous draft with an ffmpeg `concat` filter re-encode (frame-exact `trim=end_frame=<from × 30>`; a stream-copy splice stutters). Check the frame differences across the seam.
- Remix the audio (`mix.py`) on every timing change; it is fast.

## What decides quality

`references/art-direction.md` has the full grammar. The short version:
1. Change the presentation style at least every ten seconds (B-roll, photo composite, motion graphics, isometric, real map, product UI, dark stage, real recording).
2. Real material first, in this order: real footage, real photos, other real images (paintings, archive, maps), then high-quality illustration, then generated illustration. Up to 4 s of any YouTube video is allowed after free sources (credited, logged; `references/assets-and-rights.md`). A storyboard shot of type `ai` or `3d` is made with `video-ai-shots` (Gemini for photoreal heroes, Blender for diagrams and stylised objects, paid Sume last, priced first on the person's yes; never ElevenLabs for images or video unless asked) and placed like footage. Draw in code only what can't be filmed or photographed, and put real imagery inside it. When free libraries have nothing usable, tell the person what's missing and where it could be licensed (a stock site they subscribe to, if any; note it in the profile); they download and supply the files.
3. Numbers become things (pools, tables of ten, wallets), never a wall of counters.
4. The page is the presenter: its series title (if it has one), colours, and a logo big enough to read, as its `presence` says (`brand.md`).
5. Transitions are designed at every pace change (morph, match cut, zoom-through). No abrupt cuts.
6. Sound: topic-matched licensed music per chapter, a UI sound for every motion, ambience under footage.

## Deliver

1. Send the phone preview with `SendUserFile` (files over 30 MB only show in the desktop app, so say so) and point to the 720p draft (and the 1080p file once a final render was asked for).
2. Summarise in a few lines: runtime, what changed since the last round, sources, credits that must stay on screen, known weak spots.
3. Update `rights-log.md`, `youtube-description.md` (chapters from `timeline.json`, music and image credits), and `feedback-log.md`.
4. Rebuild the review page with real frames: grab one frame per line from the finished film into `review/frames/<line_id>.jpg` (480 px wide, just before each line ends, from `out/vo/current/lines.json`), then, from the project folder, run `node build/py.mjs "<skills>/video-script/tools/review_page.py" .` (`<skills>` is the folder that holds these skills, usually `~/.claude/skills`).
5. When the final 1080p render exists, archive the finished video where the person keeps finished work (ask once, save it in the profile), in `<archive>/YYYY-MM-DD-<slug>/`: the 1080p MP4, `review.html`, a readable `script.md`, `fact-sheet.md`, `youtube-description.md`, the SRT captions, and `timeline.json` (from `build/timeline.json`; the next feedback round maps notes to line ids with it). Ask once before writing there.
6. Thumbnails: three CTR-optimised 1280×720 options from the film's strongest real frames (a face mid-reaction, the proof, the one picture that is the topic), built the same way as the Shorts thumbnails (`../video-short/references/render.md` "Thumbnails": panel, white headline fitted to width, highlighted key phrase, alert-colour sticker, accent proof tiles, the page's fonts and colours only), checked at 320 px wide.
7. Never upload or post anywhere until the person approves. AI stages; the person publishes.
8. After the final render, offer to cut Shorts: run `video-short` in the same project folder (it reuses `build/`, `assets/`, `brand.json` and the fact sheet, and ends on this film's card). One story per Short, at most one a day unless the profile says otherwise.
9. Add the lessons that apply to the page in general to the profile's "Notes from past videos", and engine-level lessons to `references/lessons.md`.

## Applying review feedback

Map every note to line ids and shots via `build/timeline.json` (or the archived copy). If a note refers to a screenshot you can't see, stop and ask for it. Fix beat by beat, re-check transitions around anything shortened, re-run QA, log the round, and rebuild `review.html`.

## References

- `references/brand.md`: how a page's profile (colours, logo, fonts, presence, CTA, series) is applied. Shared with stage 1 and Shorts.
- Language sub-skills: `video-locale-en`, `video-locale-ar`, `video-locale-fa`. Add a new `video-locale-<code>` skill per new language.
- `references/art-direction.md`: house style, what works, what failed.
- `references/engine.md`: the canvas + Three.js engine, file layout, API, gotchas, render commands.
- `references/narration.md`: the page's narrator, pronunciation and timing.
- `references/assets-and-rights.md`: where to find free-for-commercial material and how to log it.
- `references/music-sound.md`: licensed music and mix levels.
- `references/qa.md`: checks, critic checklist, pass criteria.
- `references/lessons.md`: what earlier review rounds taught.
- `engine/`: the engine files a new project gets.
