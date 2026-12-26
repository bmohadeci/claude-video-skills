---
name: "video-setup"
description: "Checks this computer for everything the video skills need (Node, ffmpeg, Chrome/Edge, Python packages, ElevenLabs voice) and the optional extras (fonts, animated inserts, style kit, whiteboard, Remotion, yt-dlp, Blender, Sume, Instagram), shows what is already installed, and lets the person pick what to install, each with a one-line reason. Use when the person says \"set up the video tools\", \"what do I need for the video skills\", \"install the video skills\", after installing the video-skills plugin, or when video-short, video-ai-shots, blender-video-shots, anatomy or instagram-reels find a missing tool or no setup record yet."
---

# Video tools setup

`<this skill>` is this folder. The script never installs anything on `check`; it installs only the ids passed to `install`, and only after the person picked them.

## 1. Check

1. `node --version`. If Node is missing or older than 18, nothing else can run: tell the person in one line that Node.js runs every video script, and ask (AskUserQuestion, "Install Node.js (Recommended)" / "Not now") whether to install it (`winget install -e --id OpenJS.NodeJS.LTS` on Windows, `brew install node` on macOS). After it installs, a restart of Claude may be needed; then continue.
2. `node "<this skill>/setup.mjs" check --json`. Read `features`. `ok: true` is installed, `ok: false` is missing, `ok: null` needs a look from Claude:
   - `voice` with `ok: null`: look for an ElevenLabs connector (ToolSearch "elevenlabs"). Loaded or listed: installed. Otherwise missing.
   - `sume`: look for a Sume connector (ToolSearch "sume"). Same rule.
   - The `git` row is a helper: offer it only when `remotion-skills` is picked and git is missing.
3. Show the result as two short lists, **Installed** and **Missing**, one line each: the name and its `why`. Core first, then optional. No paths, no versions unless something is too old.

## 2. Let the person choose

Ask with AskUserQuestion, `multiSelect: true`, only for missing items. Each option: label = the feature name (short), description = its `why` line (add "required" for core items, and the size for Blender). Put core items first and mark them "(Required)" in the label.
- At most 4 options per question and 4 questions per call: question 1 "Which of the required tools should I install?", then "Which extras do you want?" (split across questions if more than 4). If nothing is missing in a group, skip that question.
- Never install a core item the person didn't pick; say in one line that videos can't be made until it is there.
- Skip optional items the person said earlier they don't want (`state.declined` in the JSON), unless they ask for setup again by name.

## 3. Install what was picked

`node "<this skill>/setup.mjs" install <id> <id> ...` with the picked ids, in this order: core package installs, `python-env`, then the rest. Things to know:
- `install.kind: "pkg"` runs winget / brew. Windows may show a permission prompt: tell the person to accept it. If the person is not on Windows or macOS, show the command instead of running it.
- If a pkg item prints "a new terminal may be needed", later checks may still miss it: say so, finish the others, and ask the person to restart Claude before the next check.
- `python-env` needs Python first; install them in the same call (the script handles the order).
- `style-kit` runs the plugin's `kit/setup` script (npm packages, GSAP). The styles that use it also offer it themselves on first use. `whiteboard` makes a small Python 3.12 environment in `~/.venv/whiteboard`.
- `remotion-skills` fetches Remotion's own skills from github.com/remotion-dev/skills into `~/.claude/skills`; they aren't part of this plugin because they carry no licence to redistribute. Remotion needs a paid licence for some companies. Claude needs a restart to see them.
- `fonts` and `font-farsi` download free fonts (Fontshare, Google-hosted GitHub) into `~/.claude/video-skills/fonts`; new projects pick them up automatically.
- `install.kind: "manual"` items (`voice`, `hf-token`, `sume`, `instagram`): follow `guides.md` for that id with the person. Never ask for a key or token in chat, and never write one into a file yourself.

Then save what the person turned down: `node "<this skill>/setup.mjs" remember --declined <id,id,...>` (an empty list is fine). This also marks setup as done, so the video skills don't send people here again.

## 4. Confirm

Run `check` again and show only what changed: "Now installed: ...", and anything that failed with its one-line reason and next step. Then one line on how to start: "Say 'set up a new page' to make your first page profile, or 'make a Reel about ...'".

## Later

A video skill sends the person here when a tool is missing for the step at hand: run `check`, and ask only about that tool (one AskUserQuestion with "Install (Recommended)" / "Skip this time").
