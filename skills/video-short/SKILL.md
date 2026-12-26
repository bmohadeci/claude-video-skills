---
name: "video-short"
description: "Makes a vertical Short, Reel or TikTok (9:16, under 60 s) for one of the person's pages, in a fast Vox-like style with real photos and footage, narration, word-timed captions and the page's branding. Thumbnails and the publish package are made later, only on request. Use when the person wants a Short, a Reel, a TikTok or a vertical video. Not for long videos."
---

# Short / Reel

**First use on this computer:** if `~/.claude/video-skills/setup.json` does not exist, run the `video-setup` skill first (it checks the tools and lets the person pick what to install). A tool missing later: send the person to `video-setup` for just that tool.

Default style: real footage and photos, fast cuts, word-timed captions. AI or 3D shots (usually the 2-6 s opener) come from `video-ai-shots`. The page's profile overrides any default in this skill or its `references/` files.

Commands run from the project folder. Python always runs through `node build/py.mjs` (right environment, UTF-8). If a command fails for a missing tool, use the `video-setup` skill for that tool; never install anything without the person picking it.

## Talking to the person

Keep messages minimal. Say something only when it's needed to know or a decision waits on them. No summaries of the video, the voice, credits or the process.
- Voice ready: send `voice.wav` (`SendUserFile`), then the script below it. Nothing else.
- Video ready: send the mp4 (`SendUserFile`) plus a link to the local file. Nothing else.

## Start

1. **Page.** `video-profile` picks the page. Read its `profile.md` and `brand.json`. Projects folder is in `profile.md`.
2. **Language.** The page's default unless told otherwise; load only that `video-locale-*` sub-skill.
3. **Facts.** If the topic has a research folder (`research/<nn-slug>/`: facts, script, storyboard), use it. Otherwise research it yourself (`references/research.md`): every claim in `facts.md` with a source and year.

## Steps (two stops: after the voice, after the video)

| # | Step | Who, rules | What |
|---|---|---|---|
| 1 | Scaffold | here | `node "<this skill>/engine/new_short.mjs" "<project folder>" <slug> --profile <page id>`. Fill `handoff.md`'s page settings from the profile. |
| 2 | Script + voice | here, `references/script.md`, `references/voice.md` | Write `shorts/<slug>/script.txt` (one beat per line, the topic question as line one, under 110 words). Check every claim against `facts.md` yourself. Then record straight away: `node build/py.mjs build/tts_short.py <slug> --approve`, `--mcp-plan`, the MCP take(s), `tts_short.py <slug> <budget>`. Send the voice and the script. **Stop.** A changed line is re-recorded alone (`voice.md` "Fixing one beat"); a new full take only on the person's yes. |
| 3 | Build the video | one fresh agent on Sonnet (Agent tool `model: "sonnet"`; also for feedback rounds), `references/pictures.md`, `references/page.md`, `references/render.md` (Sound) | Pictures (AI/3D via `video-ai-shots`), `page.html`, one contact-sheet check (`render_short.mjs <slug> stills ...`, then `stills/sheet-N.jpg`) for its own use, `render_short.mjs <slug> layout` (fix every line), `render_short.mjs <slug> video` (1080p), `mix_short.py <slug> <music>`. Log every file in `rights-log.md`. Send the video. **Stop.** |

The agent in step 3 is briefed with the project folder, slug, its rules files and `handoff.md` (never this conversation), works from `shorts/<slug>/`, and reports in a few lines: the video path and anything it couldn't do. Pictures it looks at stay out of this conversation. If it needs the person (security check, missing connector, AI spend over the cap), it stops and says so. Feedback on the video goes to the same agent (`SendMessage`) or a fresh one briefed with `handoff.md` and the note. Update `handoff.md` at every sign-off.

**Later, only when asked:** thumbnails (`references/render.md` "Thumbnails", `render_short.mjs <slug> video --thumbs`), the publish package and posting (`references/packaging.md`; Instagram via `instagram-reels`). Nothing is posted without the person's yes.

## Fixed rules

- 9:16, 1080×1920, 30 fps, under 60 s including the end card; aim for 20-40 s. Length is controlled in the script. `--draft` renders 720p only if a quick look is needed.
- Pace: `tts_short.py` speeds the voice up by the page's `shorts_pace` (`--pace` per Short). 2.5 words/s or faster after pause tightening.
- The first spoken line is the topic question, on screen from frame 0. No scene-setting before it, no quiz-shaped lines (`script.md`).
- A hard cut every 2-5 s on a spoken word, a small punch-in on every cut, one motion per scene, nothing still over 2 s. Moving footage in every scene that isn't a number graphic.
- Captions on every spoken word, 2-4 at a time, spoken word in the accent colour.
- AI or 3D shots next to real footage: `page.md` "Joining AI shots and real footage".
- Brand as `presence` says (`references/brand.md`); spoken CTA from the profile's `cta.spoken`.
- Fonts and colours from `brand.json` (`accent` spoken word and good values, `alert` surprise, `highlight` only as a highlighter). Text outline at most 4 px.
- Pictures in the source order of `pictures.md`. Music only free-for-commercial or licensed. CC material credited on screen and in `rights-log.md`.

## Files

```
<project>/
  brand.json  build/ (engine copy)  assets/ (photos broll frames music sfx fonts logos)  out/vo/credit-log.json
  shorts/<slug>/  handoff.md facts.md script.txt mcp/ voice-1x.wav voice.wav words.json page.html img/ stills/ <slug>.mp4 rights-log.md
```

When a Short is published, add one line to the profile's "Notes from past videos" only if it taught something new.
