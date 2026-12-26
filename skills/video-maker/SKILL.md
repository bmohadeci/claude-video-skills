---
name: "video-maker"
description: "Makes a finished video in a professional, motion-design or drawn look, horizontal 16:9, vertical 9:16 or square, from an idea, a script, data or a long video: clean titles, charts, stat cards and subtitles for presentations, slide-deck clips, updates, portfolio and project recaps; a 3D camera over a dashboard, kinetic type, rolling numbers and colour wipes; or pictures drawn in one of seven animation styles (line art, paper cut-out, travel poster, risograph, watercolour, 3D diorama, photo collage). Narration by ElevenLabs, a free local voice (Kokoro, Piper) or silent with on-screen text. Use for those looks, for a square video, for a silent or free-voice video, or when the person names video-maker. A plain Short or Reel for one of the person's pages stays with video-short (which may borrow this skill's animation styles); long YouTube explainers go to video-script and video-production; hand-drawn whiteboard scenes to whiteboard-video."
---
# Video maker

Real footage and photos by default, or one of the drawn looks in `animation-styles/`. AI pictures only where the page's profile allows them (`ai_shots` in `brand.json`), made through `video-ai-shots` and labelled as the profile says; otherwise none. No mascot. Everything that makes a video look like a particular page or project (logo, colours, fonts, handle, call to action, voice) lives in the project's `brand.json` (`references/brand.md`): for one of the person's pages, scaffold with `--profile <id>` (profiles in `~/.claude/video-profiles/`, made by `video-profile`). Arabic videos: `references/arabic.md`. Farsi or English page videos with the page's own caption rules: `video-locale-fa` / `video-locale-en` on top; for a Farsi Short prefer `video-short`, whose engine handles Farsi text.

Drawn looks: `animation-styles/GUIDE.md` offers seven picture styles drawn in code or rendered in Blender (line art, paper cut-out, travel poster, risograph, watercolour, 3D diorama, photo collage). An account that picks one records it in its project instructions; that style's guide then replaces `pictures.md` in step 4.

The person never runs a command: you do, and you report in plain words. First time, run `node <this skill>/engine/setup.mjs --check`; if something is missing, say what in one line and run `node <this skill>/engine/setup.mjs` after they say yes (`--voices` for the free local voices, about 1 GB). Python scripts always run through `node build/py.mjs` (the Python env `~/.venv/video-skills` is shared with video-short). Video projects live in a `Videos/Projects` folder in the home folder unless the person says otherwise.

## First: purpose, look and shape

Ask what the video is for and where it will be shown, unless the person said so, then settle three things and note them in `handoff.md`:

- **Look.** Professional (presentations, updates for a manager, project recaps, internal explainers, a clip for a slide): `references/professional.md`, which replaces the social rules; for movement that feels designed (a camera tour of a dashboard, kinetic type, rolling numbers, 3D cards) add `references/motion.md` on top of it. Social (a Short or Reel to post): the rules in this file and its references. Drawn (an illustrated story or explainer in one of the animation styles): `animation-styles/GUIDE.md` for the pictures, with either look's rules for the rest.
- **Shape.** Horizontal 1920x1080 for decks, meeting screens and YouTube; vertical 1080x1920 for phones, Shorts and Reels; square 1080x1080 for feeds. `new_short.mjs` sets it with `--wide`, `--tall` or `--square`.
- **Length.** Social: 20 to 40 s, never over 60. Professional: what the message needs, usually 30 s to 3 min.

## Two ways in

- **Standalone.** An idea or a script someone wrote; you research it (`references/script.md`).
- **From a long video.** Work inside that film's project folder: facts from its research notes, pictures and clips from its `assets/`, and the Short can end on the film's card (`END.mode 'film'`).

Either way a stranger follows the video with no other context, and the payoff lands before any ask.

## Voice or silent

- **Narrated, ElevenLabs:** by API (`ELEVENLABS_API_KEY` in the environment, or the keys file `~/.config/claude-secrets/.env`) or through an ElevenLabs connector if one is connected (`references/voice.md`). Voice, model, pace and spending cap are set in `brand.json`.
- **Narrated, free:** a local voice on this computer, no key or credits: Kokoro (natural English) or Piper (many languages, including Arabic); the Mac's own voice (`say`) only on a Mac. `node build/py.mjs build/tts_short.py <slug> --local <engine>` (`references/voice.md`).
- **Silent:** no key needed. `node build/py.mjs build/tts_short.py <slug> --silent` times the script as on-screen text at a reading pace, and captions carry every word. Use it when there's no key, when the person asks for text-only, or for a quick draft.

## How the work is split

This session is the conductor: it talks with the person, writes the script and titles, holds every sign-off and passes notes on. Every other step runs in a fresh sub-agent (the Agent tool, general-purpose) on the model tier the table names (strongest for judgment, fast and low-cost for routine work), so its searches, logs and pictures stay out of this conversation. If a low-cost step falls short, rerun it on the strongest model. Without sub-agents, do the step here.

- **Handoff.** `shorts/<slug>/handoff.md` is the current state only: the account's settings, what the person approved, the decisions in force, open notes. Overwrite sections; don't append. Dated history goes in `history.md`, which no agent reads.
- **Brief.** A phase agent gets the project folder, the slug, the step, its rules file, `handoff.md` and the task in a few lines, never this conversation.
- **Report.** It answers in a few lines: files made, what the person should check, anything it couldn't do.
- **Pictures stay out of this conversation.** Send stills, sheets and screenshots to the person; the agents look at them.
- **Reviews** (fact check, frame review, thumbnails, package) are fresh sub-agents you start here; send their notes to the phase agent with `SendMessage`.
- **When a phase needs the person** (a security check in the browser, a missing connector), it stops and says so; ask, then continue the same agent.
- **Feedback** goes to the phase that owns it: the same agent if it's still open, else a fresh one with `handoff.md` and the note. Never fix it here.

## Steps (stop for the person's sign-off after 2, 3 and 6)

| # | Step | Who, model tier, rules | Command or output |
|---|---|---|---|
| 1 | Scaffold | here, `brand.md` | `node <this skill>/engine/new_short.mjs "<project folder>" <slug> [--profile <id>] [--pro] [--wide\|--tall\|--square]` (`--pro` = the professional page, horizontal unless told otherwise). The first video in a project gets `brand.json`: fill it in with the person once (`brand.md`). |
| 2 | Script | here, `script.md` and `hooks.md` (social) or `professional.md`; fact check: strongest | `shorts/<slug>/script.txt`, one beat per line; social: hook first, under 110 words. Fact check, then post hooks and script in one message (`script.md`) and stop. Once approved: `node build/py.mjs build/tts_short.py <slug> --approve` (nothing that spends credits runs without it). |
| 3 | Voice or timing | low-cost, `voice.md` | Narrated (ElevenLabs or `--local`): one take, `voice.wav` and `words.json`; send `voice.wav` with the words to listen for and stop. Silent: `tts_short.py <slug> --silent`, no stop needed. |
| 4 | Pictures | low-cost, `pictures.md` (or the account's style in `animation-styles/GUIDE.md`) | First you write in `handoff.md` what each beat must show. Then crops in the video's shape in `shorts/<slug>/img/`, clips via `frames_short.py`, every file in `rights-log.md`. Optional, if the person wants real site or app screens: `screen-capture.md`. |
| 5 | Page | strongest, `page.md` (social) or `professional.md`; frame review: low-cost | Edit `shorts/<slug>/page.html`; `render_short.mjs <slug> layout`, then `stills` at every cut, and the frame review. Social: then you write the three titles (`packaging.md`) into `handoff.md`. Go straight on to step 6. |
| 6 | Finish | low-cost, `render.md` and `packaging.md` (social) or `professional.md`; thumbnail and package reviews: low-cost | Social: fill `thumbs.html`, then `node build/render_short.mjs <slug> video` (draft and thumbnails). Professional: `video --no-thumbs`. Then `node build/py.mjs build/mix_short.py <slug> <music or none> [offset]`; QA; social only: `package.md` with the titles and description. `--final` on both only after the person approves the cut. |

Deliver the draft (`SendUserFile` when available, unasked): social with its three thumbnails, `shelf.jpg`, the three titles and the description; professional with a line on where it fits. In text: length, words per second, voice characters used (if narrated), and the words a human should check (names, numbers, prices). Publishing is the person's call (`packaging.md`).

## Rules for every step

- The look, shape and length agreed in `handoff.md`. Social: under 60 s including the end card and the hook on screen from frame 0 (also the shelf tile).
- Topic first, then earlier work: every video gets a fresh design. Before opening `assets/` or any earlier video, decide from the topic alone what each beat must show and the look that suits it (setting, palette within the brand, framing, mood), and write both in `handoff.md`. Only then look at what exists: reuse a file only where it shows exactly what a beat says, and read earlier videos and a style's samples for technique, never as a template. The brand and the chosen style stay; the design and the content are new each time.
- The brand as `brand.json` sets it: its corner mark subtly on every frame (logo, handle or nothing) and its end card. Never a competitor's site, app or logo unless the person asks for it by name.
- Every fact on screen, in the voice or in the description is true and traced to a source in `facts.md`.
- Tools are checked by `setup.mjs`; ask before installing anything.

## Files

`shorts/<slug>/` holds `handoff.md`, `history.md`, `facts.md`, `script.txt`, `words.json`, `voice.wav` (narrated only), `page.html`, `img/`, `stills/`, `thumbs.html`, `thumbs/`, the drafts, `package.md` and `rights-log.md`; the engine sits in `build/`, shared pictures and sound in `assets/`, the brand profile in `brand.json` at the project root. Keep the project on your own machine unless the person says where it should go.

## Notes for Windows

- Scaffold with `--profile <id>` for a page; brand.json is made from the profile (`engine/brand_from_profile.mjs`). The placeholder brand uses Bricolage Grotesque.
- Drawn styles: run the kit's `tools/*.sh` with Git Bash (`bash tools/capture_shot.sh ...`); Chrome or Edge is found automatically and Python comes from `~/.venv/video-skills`. Blender styles need Blender 5.3+ on PATH.
- The kit's own plugin and MCP files are left out of this package: read the kit's files directly.
