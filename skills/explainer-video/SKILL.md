---
name: "explainer-video"
description: "Makes a finished, high-production 10-minute Vox-style explainer video in English (narrated 2.5D motion graphics over maps, archive photos, documents and 3D objects, with music and sound design) about a topic or recent event in one of the person's pages' niche, end to end on this computer (Windows first; macOS works), with a free local voice. Starts with a short intro and works out the angle with the person as a thought partner, then researches, fact-checks, scripts, narrates, animates, runs independent critic reviews and renders on its own. Use it whenever someone wants to make an explainer video, a YouTube explainer, a Vox-style or motion-graphics video, a long-form video about a topic or a current event, or says things like \"let's make a video about X\", \"explain X in a video\", \"run the explainer skill\", \"I want to do a YouTube video on this\", even if they never say \"explainer\". Not for Shorts, vlogs, listicles, news bulletins or Arabic/Farsi video (use video-script and video-production for those)."
---

# Explainer video

This skill produces one finished explainer: roughly ten minutes, narrated, animated in a cinematic Vox-like style, with music, sound design and captions. The bar is that it looks like a well-funded studio made it. Anything that reads as a slideshow, an infographic or a template has failed, however accurate it is.

The work splits into two phases. In the first you are a thought partner and the person decides. In the second you run the whole production yourself and only stop for a genuine blocker.

Throughout, `<skill>` means this skill's directory (shown when the skill loads). Never fabricate a figure, quote or source; no em-dashes in anything a person sees; AI stages and the person publishes, so never upload anywhere yourself.

This is the original single-skill version. For day-to-day work, `video-script` + `video-production` (ElevenLabs voices, Arabic and Farsi) and `video-short` replaced it; it stays useful for a fully local, hands-off explainer and for its music library and reference frames.

## Start: introduce the skill

Before anything else, show this introduction (keep it this short; light edits are fine):

> **Explainer Video** turns an idea into a finished ten-minute explainer in the style of Vox: narrated and animated with maps, archive photos, documents and 3D objects, plus music and sound design.
>
> - **Good for:** topics and recent events in your page's niche where there is a real "why" to explain. For example: why an airspace closed, what a disaster means for travel to a country, why airfares behave the way they do.
> - **Not for:** listicles ("10 best beaches"), vlogs, Shorts, news bulletins, or Arabic/Farsi (use the video-script skill for those).
> - **How it works:** first we agree the angle together. Then I research, fact-check, write, narrate, animate, review and render on my own. That takes about three to four hours, mostly rendering, so keep the computer plugged in and awake. You don't need to watch.
> - **You get:** the video (1080p plus a phone-size preview), captions, the script with sources, and an honest note on any weak spots.
>
> What do you want to explain? Give me a topic, a rough direction, or say "surprise me" and I'll find what's worth explaining right now.

While they think, run `node "<skill>/scripts/setup.mjs" --check`. If it reports anything missing, tell them in one line; missing tools are listed with their `winget install ...` command for them to approve. Then run `node "<skill>/scripts/setup.mjs"` (a few minutes the first time; it installs to `~/.explainer-video`). Don't bury them in the output.

Also pick the page with `video-profile` (its niche, audience, tone and brand apply); the scaffold copies its `brand.json` and logos into the project.

If what they ask for is outside the brief (a listicle, a Short, an Arabic or Farsi video, a pure news recap), say so plainly and suggest the nearest explainer angle that would work, for example turning "best beaches in Bali" into "why Bali is taxing tourists".

## Phase 1: find the story together

This is the only conversation in the whole job, so make it count. Be an equal: offer opinions, push back on weak angles, and say when something won't make a good video and why.

- **They have a topic or direction.** Find the question inside it. A good explainer answers one question the viewer didn't know they wanted answered, with a mechanism, a history or data behind it. "The Nepal earthquake" is a topic; "why Nepal's tourism recovers faster than its roads" is a question.
- **They have nothing.** Scout. Read `references/story.md` (Scouting) and come back with three pitched angles, each with the news hook, the question, why it will hold ten minutes, the travel connection, and evidence of demand or timeliness.
- **Test every candidate** against: Is there a real "why"? Is there a surprising turn? Can it carry ten minutes without padding? Is it visual (places, objects, numbers, archive)? Does it fit the page's niche and audience? Is it safe to explain accurately with sources available now?

End the phase by agreeing a one-screen **treatment** and getting an explicit go-ahead:

```
Title (working):
The question:
Hook (first 20 seconds):
Spine (4 to 6 acts, one line each):
Tone: light | neutral | sombre
Visual thesis (the one recurring image only this story has):
Must-have visuals (2 to 4):
Length target: about 10 minutes
```

The visual thesis matters most for keeping videos from looking alike (see `references/art-direction.md`). For airfare it was a top-down cabin whose seats fill with colours by price. Every story needs its own.

After the go-ahead, tell them you're starting and roughly when it will be done, then work without check-ins. Stop only for a real blocker (a failed install you can't fix, missing access), and say exactly what you need.

## Phase 2: production

Create the project, then work through the steps. Each step's detail is in the reference named beside it; read it when you reach that step rather than all up front.

```bash
node ~/.explainer-video/engine/new_project.mjs <slug> --profile <page id>   # creates ~/Explainer Videos/<slug>/ with the page's brand
```

All commands below run from the project folder. Keep everything heavy (renders, clips, audio) there on the local disk, never in a synced cloud folder.

| # | Step | Who | Output | Detail |
|---|---|---|---|---|
| 1 | Research | research subagent | `research/fact-sheet.md`: every fact with source URL, date and confidence | `references/story.md` |
| 2 | Script | you | `script.json`: 1,500 to 1,750 words of narration in lines, 5 to 8 chapters | `references/story.md` |
| 3 | Fact-check | fresh subagent | `research/fact-check.md`; fix the script until nothing is unverified | `references/qa.md` |
| 4 | Narration | script | `node engine/tts.mjs .` writes `vo/` and `timing.json` | `references/production.md` |
| 5 | Assets | asset subagent | images, clips, music plan in `project.json`, `assets/manifest.json` | `references/production.md` |
| 6 | Look lock | you | the cold open built for real; a critic passes it against the reference frames | `references/art-direction.md`, `references/qa.md` |
| 7 | Build | you, plus up to 3 builder subagents | `chapters/ch*.html`, each checked in stills | `references/engine.md` |
| 8 | Render and mix | scripts | `node engine/render_all.mjs .` then `node engine/mix.mjs .` | `references/production.md` |
| 9 | Critic loops | fresh subagent each round | at least two rounds on the rendered video; fix, re-render, re-mix | `references/qa.md` |
| 10 | Deliver | you | files, sources, honest weak spots, offer to archive a copy | below |

Some reasons behind the order, because they are easy to skip:
- **Narration comes before animation.** Every scene is timed to the voice, so the voice has to exist first. If the script changes later, re-run `tts.mjs` and the timings follow automatically.
- **The look is locked before anyone else builds.** The first chapter is the style frame. Builders who start without a locked look produce seven different videos. You own the art direction; subagents execute it.
- **The critic is never the builder.** The builder always thinks it looks fine. Each critic round is a new subagent with no stake in the work, the checklist, the reference frames and the QA material. It is the difference between "rudimentary" and "studio".
- **Two critic rounds is the floor.** The first round catches broken things; the second catches the merely ordinary. Keep going while the critic still finds issues that matter.

## What decides quality

Most of what separates a studio explainer from a slideshow comes down to a few habits. `references/art-direction.md` has the full grammar.

1. **The story carries it.** A curious question, a hook in the first twenty seconds, open loops, a turn in the final act. Beautiful animation cannot rescue a flat script.
2. **One visual thesis**, returned to across the video so the audience learns to read it.
3. **Every shot is a 3D set with a moving camera** (map, desk, object, dark stage). Nothing sits still for more than a couple of seconds.
4. **One idea per shot.** Big type, few elements, generous space. Three text elements on screen is already a lot.
5. **Cut on the narration.** A new shot every one to three lines, varied transitions, visuals landing just after the words.
6. **Real material.** Maps, archive photos, documents, sourced data and the page's own real data where relevant beat decoration. Anything invented for a diagram is labelled "Illustrative".
7. **Tone fits the subject.** A disaster explainer gets the sombre tone: no playful pops, stamps or hits, cooler grade, slower moves.

## Making each video its own

The skill leans towards the Vox style but it should never produce the same video twice. Decide these per story, and make them different from the last video you remember making:
- the structure (mystery, history, how it works, myth-busting, before and after, countdown to a decision)
- the visual thesis and which sets dominate
- the palette accent and the music plan per act
- the cold-open device (a single object, a map dive, a number, a document, archive footage)
- the pacing, following the story's rhythm rather than a fixed chapter length


## Deliver

When the final critic round passes:
1. Send the phone-size preview and point to the 1080p file and captions in `output/`.
2. Summarise in a few lines: runtime, what the video argues, the visual thesis, sources used, and the weak spots you know about (be honest; the critic's last notes are a good start).
3. Offer, once, to copy the 1080p video, script and fact sheet to where the person archives finished work (`<archive>/YYYY-MM-DD-<slug>/`; ask once and note it in the page's profile). Masters, renders and clips stay local.

## Reference files

- `references/story.md`: scouting current events, choosing the question, research brief, script craft, tone.
- `references/art-direction.md`: the visual grammar, visual thesis, shot design, what made the first version fail.
- `references/engine.md`: engine API, chapter skeleton, gotchas.
- `references/production.md`: commands, file layout, narration, assets, music, rendering, troubleshooting.
- `references/qa.md`: fact-check protocol, critic protocol and checklist, pass criteria.
- `assets/reference-frames/`: empty in this package. Add frames from explainers you admire; critics compare against them.
