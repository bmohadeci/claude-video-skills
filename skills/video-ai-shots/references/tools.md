# Other free tools, and when they beat the built-in engines

Checked 2026-11 on a mid-range Windows laptop (8-core CPU, 32 GB RAM, 6 GB GPU). The built-in engines (canvas in headless Chrome + ffmpeg) stay the default: they already know the page's brand, captions, narration timing and RTL. Reach for these only when a shot needs what they do better. Install nothing without the person's yes.

| Tool | Free for | Best at | Use it for | Install |
|---|---|---|---|---|
| **HyperFrames** (HeyGen) (its own skills: `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`; use them if installed) | Apache 2.0, anyone, commercial OK | HTML + CSS + GSAP compositions rendered to MP4; made for AI agents; ships its own Claude Code skills | slick kinetic typography, UI mock-ups, title sequences, lower thirds, when CSS/GSAP is easier than canvas code | `npx skills add heygen-com/hyperframes -g -a claude-code` (the person runs it; restart Claude after) |
| **Remotion** (`remotion-*` skills, if installed) | free for individuals and companies of up to 3 people (bigger companies need a paid licence: check before using it for a company) | React components rendered to video; big ecosystem (captions, Lottie, three.js, audio visualisers) | data-heavy templates reused across many videos, React-based layouts, @remotion/three for 3D | `npx skills add remotion-dev/skills -g -a claude-code`; new project: `npx create-video@latest` |
| **Blender** | GPL, free for anything | real 3D: modelling, physics (fluids, cloth, particles), cut-aways, product-style macro shots, scripted with Python | exact, repeatable 3D shots (wheelset on a curve, cabin window panes, raindrop on soil); EEVEE renders fast even on a modest GPU | `winget install BlenderFoundation.Blender`; render headless `blender -b -P shot.py` |
| **Manim** (Community) | MIT | mathematical animation: equations, graphs, vectors, waves | wave interference (noise-cancelling), light refraction diagrams, great-circle routes | `uv pip install manim` in the video-skills env (needs MiKTeX only for LaTeX) |
| **Motion Canvas** | MIT | TypeScript 2D animation with a timeline editor | voice-synced diagrams when you want to scrub and tweak by hand | `npm init @motion-canvas@latest` |
| **Lottie** (via lottie-web, or LottieFiles free assets) | MIT player; check each asset's licence | lightweight vector animations (icons, arrows, check marks) | animated icons inside canvas scenes (draw frames with lottie-web in the same headless Chrome) | no install; load from the engine |
| **DaVinci Resolve** (free version) | free | professional editing, colour grading, Fusion compositing | a manual polish pass or colour-matching AI clips to footage by hand | download from blackmagicdesign.com (the person installs it) |
| **ComfyUI + open models** (Wan 2.x 1.3B, LTX-Video) | open weights (check each model's licence) | AI video locally with no per-clip cost | only for many cheap drafts; on a 6 GB GPU a 5 s 480p clip takes many minutes and quality is below the paid models | about 20 GB of downloads; worth it only if Sume's budget runs out and many drafts are needed |

## Not a good fit

- **Unity / Unreal**: free game engines, excellent real-time 3D, but built for interactive games. For pre-rendered short shots they add a heavy editor, project setup and recording plugins with no gain over Blender. Use only if the person already knows them or wants a real-time 3D scene they will reuse a lot (Unreal is better than Unity for cinematic renders).
- **After Effects / Cinema 4D**: paid.

Note: HyperFrames' `media-use` skill can generate media through HeyGen; for these pages paid generation goes through Sume only, on the person's yes.

## Combining them with the built-in engines

Everything ends up as a clip: render the shot to MP4 (any tool), put it in `<project>/assets/broll/`, then cut it into frames with `frames_short.py` (Short) or the `CLIPS` table in `frames.py` (long film) and place it like any footage. Log it in `rights-log.md` with the tool and licence. Keep the page's colours and fonts: pass the hex values from `brand.json` to whatever tool renders the shot.
