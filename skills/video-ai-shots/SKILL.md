---
name: "video-ai-shots"
description: "Makes the few shots a video can't get from real footage, YouTube clips, photos or code-drawn graphics - an AI clip through the Sume connector (sume.com, paid, with a tracked budget), a 3D render (Blender), or an AI clip the person makes in Gemini from a brief Claude writes - usually a 3-6 s opener hook like \"a corn kernel bursting into popcorn\", then hands it to video-short as an ordinary clip. Use when a storyboard or the person asks for an AI shot, AI animation, generated clip, 3D shot, macro or slow-motion transformation, or \"start with an AI video of X\". Also lists other free tools (Remotion, HyperFrames, Blender, Manim, DaVinci Resolve) and when they beat the built-in engines."
---

# AI and 3D shots

**First use on this computer:** if `~/.claude/video-skills/setup.json` does not exist, run the `video-setup` skill first (it checks the tools and lets the person pick what to install). A tool missing later: send the person to `video-setup` for just that tool.

For shots nobody filmed (a kernel popping in slow motion, a microscopic view, a hero opener). `<this skill>` is this folder, `<project>` the Short's or film's project. Use only after the source order in `video-short/references/pictures.md` (search free slow-motion footage first); an AI opener is fine when it clearly works better.

## Which route

- **Sume (paid, only if the person has connected it).** Photoreal heroes, liquids, food, faces, and exact loops (its models take `first_frame` and `last_frame`).
- **Blender** via `blender-video-shots`: mechanisms, metal, products, cut-aways, diagrams, anything exact or repeated. Organic food from procedural Blender reads fake.
- **Gemini / Gemini Omni** (the person's own Gemini plan): only when the person wants it or a shot is far beyond Sume. Omni can swap faces in licensed stock (never a real person's face), change backgrounds, build a scene from a reference without copying it, make multi-clip zooms, and work from real reference photos. Routes and the proven P1/P2/P3 recipe: `references/gemini.md`.

## Routes on your own plans

- **Codex images** (a Codex connector with `codex_image`, on your ChatGPT plan): photoreal first frames, thumbnails, transparent cut-outs. Keep the AI label on.
- **Seedance (BytePlus ModelArk)** via `node "<this skill>/seedance.mjs"`: uses the free starter quota of your own ModelArk account (check the current quota in the console) and refuses to go past it unless you OK paying (`--allow-paid`). Commands: `status`, and `gen "<prompt>" <out.mp4> --first <img> [--last <img>] --ratio 9:16 --res 720p --dur 5`. First + last frame makes exact loops.
- **Best hook recipe:** a still of the BEFORE state, then Seedance `--first` animating the change.

## Money (Sume)

- **Budget:** a total the person sets once (`aishot.mjs spend budget <usd>`; ask them the first time, the ledger default is $5). Log every spend with `node "<this skill>/aishot.mjs" spend add <usd> "<what>"`; `aishot.mjs spend` shows what's left.
- **Approval:** quote model, length, resolution and price in one line and wait for a yes before every paid generation, unless the page's profile gives a standing approval with a per-video cap. Ask before going over that cap or the budget.
- **Model:** cheapest good enough. `seedance-2-mini` 480p (~$0.15 / 4 s) for mechanical or background shots. `kling-4` 720p (~$0.63 / 4 s) straight away for photoreal heroes (liquids, food, faces): the minis failed there. Check prices each time.
- A failed call is reported, not silently repeated. Paid AI goes through Sume only, never ElevenLabs.

## Using Sume

Tools via ToolSearch "sume" (`balance`, `models_explore`, `generate_video`, `generate_image`, `jobs_wait`, `media_upload`, `media_confirm`).
1. Always set `payload.model` (Sume Auto can pick an expensive model and adds sound).
2. Price with `dry_run: true` and a fresh `idempotency_key` (`usage.usd`).
3. Spend: same call, same key, no `dry_run`, `max_spend_usd` set to the price.
4. Get the result: `jobs_wait` with `include_results: true` until done.
5. Start or end frames: `media_upload` the still, `curl.exe --upload-file` to the PUT URL, `media_confirm`, then pass the https URL in `payload.frame_images` as `first_frame` / `last_frame`.

## Workflow

1. **Prompt:** `[shot and lens] + [subject] + [one continuous action] + [setting and light] + [style] + [negatives]`.
   - One action per clip.
   - Describe the physics concretely.
   - Name the camera ("extreme macro, locked-off").
   - Use the page's mood ("warm amber light, dark charcoal background").
   - Spell out natural colours.
   - A transformation starts from the BEFORE state.
   - Negatives: "no text, no logos, no hands, no extra objects".
   - No real likeness, brands or characters.
2. **Generate** on the cheapest good-enough model, then log the spend.
3. **Fetch:** `node "<this skill>/aishot.mjs" fetch "<url or local file>" "<project>/assets/broll/ai-<name>.mp4" --model "<model>" --via Sume --prompt "<prompt>"`. This also logs it in `rights-log.md`.
4. **Check:** `aishot.mjs contact "<clip>" "<project>/out/ai-<name>-sheet.jpg"`, then look for melting shapes, extra objects, flicker and wrong physics.
5. **Hand to the engine:**
   - Short: `node build/py.mjs build/frames_short.py ai-<name> ai-<name>.mp4 <start> <dur> [speed]`, then `clip('ai-<name>', t, ...)`. Join it to real footage with `video-short/references/page.md` "Joining AI shots and real footage".
   - Film: add it to `CLIPS` in `build/frames.py`.
6. **Disclose:**
   - Realistic AI: YouTube "altered or synthetic: Yes", Instagram "AI info" on.
   - On screen: "AI-generated image, for illustration" under every realistic AI shot.
   - In the description, e.g. "Kernel shots made with AI."

Exact text, labels and diagrams stay code-drawn on top of AI frames.

**Handover:** freeze the last frame (`aishot.mjs frame "<clip>" last "<project>/img/ai-<name>-last.jpg"`) and let the first engine scene push in from it. Or give the model that still as `last_frame`.

## 3D (Blender)

Build every Blender shot with `blender-video-shots`. Organic photoreal heroes need a scanned or Hunyuan model there, or go to Sume. The old `blender/template.py` + `run.mjs` (EEVEE) only for flat diagram shots. More tools: `references/tools.md`.

## Hand-off note

Which shots are AI or 3D, model, cost, budget left, any flaw kept.
