---
name: "blender-video-shots"
description: "Cinematic Blender shots for Shorts, Reels and explainers - a real-scale, Cycles-on-GPU, photographic shot kit (hero.py) with lighting rigs set by brightness at the subject, macro depth of field computed from what must stay sharp, physics settling so objects rest naturally, camera moves (push-in, orbit, crane, dolly zoom, rack focus, handheld drift), compositor bloom, and a stills-first review loop with a 10-point quality bar. Use whenever a video needs a 3D shot made in Blender (a mechanism, an object, a cut-away, a product-style hero, a diagram in 3D), when video-ai-shots routes a shot to Blender, or when a Blender render looks \"CG\", flat, plastic, floating or toy-like and must look like a photograph."
---

# Blender video shots

**First use on this computer:** if `~/.claude/video-skills/setup.json` does not exist, run the `video-setup` skill first (it checks the tools and lets the person pick what to install). A tool missing later: send the person to `video-setup` for just that tool.

Turns a shot idea into a clip that looks photographed, not "rendered". It builds on the `blender-*` skills from the EL4CTEO pack when they are installed (`video-setup` offers them; `blender-core` for bpy rules, `blender-pbr-materials`, `blender-lighting-lookdev`, `blender-rendering`, `blender-texturing`, `blender-geometry-nodes`, `blender-simulation`, `blender-hardsurface-modeling`, `blender-sculpting`, `blender-asset-qa`, `blender-time-of-day`, `blender-weather-fx`, `blender-stylized-npr`); read the matching one when a shot needs its depth. This skill adds what they don't: a video-shot kit, real-scale macro, and the review loop.

Needs Blender 5.2+ (`video-setup` checks it). Timings below were measured on a 6 GB NVIDIA laptop GPU (Cycles on CUDA/OptiX): a 1080x1920 frame at `review` quality takes 30-60 s; a 4 s clip at `final` takes 1-2 hours, so judge stills first. Check this machine's GPU (`nvidia-smi`) and scale expectations.

## Is Blender the right tool for this shot?

Decide before building. Measured on real Shorts (2026-11):

| Shot | Blender result | Use instead |
|---|---|---|
| Mechanisms, metal, machines, products, architecture (a wheelset on rails, a window's panes, a pump nozzle cut open) | 7/10 on the first pass, 8+ with a few passes | Blender |
| Exact, repeatable or explanatory 3D (cut-aways, exploded views, arrows in 3D, the same object in several shots) | Blender's strength; AI can't keep it consistent | Blender |
| Stylised / diagram 3D (toon, clay, brand colours) | very good (`blender-stylized-npr`) | Blender |
| Organic photoreal hero modelled from primitives (popcorn, food, plants, skin) | plateaus at 5-6/10 after ~10 passes: reads as "good CG", never as a photo | an **AI-generated mesh** (Hunyuan3D, below): popcorn reached ~7.5/10 |
| Liquids, smoke, fire close-up | slow to simulate on a laptop GPU, rarely worth it in a Short | real footage or Gemini |

**Organic heroes: generate the shape, keep our own look.** Shape is what hand-modelling gets wrong; surface, light and camera are what generators get wrong. So:
1. A clean source image of one object (a Gemini still, or a real photo with clear rights), cropped tight, no smoke or sparks.
2. `node "<this skill>/ai3d.mjs" src.png "<project>/ai/<name>/ai3d/hero" --shape-only [--seed N] [--octree 384]` sends it to Tencent's free Hunyuan3D-2 Hugging Face space and saves `shape.glb` (about 1 min). Make one or two more seeds for background copies, so no clone is visible. This uploads the image to Hugging Face/Tencent (fine for our own Gemini images; ask first for anything else).
3. In the shot: `H.import_mesh(path, size_m, faces=300000)` joins, cleans, drops debris, decimates, scales to real size and grounds it; then give it our own material (the generator's texture is soft and pre-lit, and the free texture step usually fails anyway).

Free routes, as tested 2026-11-09:

| Route | Login | Result |
|---|---|---|
| `ai3d.mjs --space hy2` (Hunyuan3D-2 HF space), shape only | none, or HF_TOKEN | works, about 1 min at `--octree 384`; the texture step (`generation_all`) fails with or without the token, so always `--shape-only` |
| `--space hy21` (Hunyuan3D-2.1 HF space) | none | GPU calls fail; users report it broken since mid-2026 |
| HY 3D Global, https://hy3d.tencent.ai (Hunyuan 3.x; reported 20 free a day, check the counter on the site) | the person's own free account, by hand | best shape: crisp petal edges, real hull cracks; popcorn with our material ~8/10 vs ~7.5. Slow (several minutes), so heroes only |
| TRELLIS.2 (Microsoft, MIT) | HF space | not wired; needs 16-24 GB GPU locally (check this machine's GPU) |

**HY 3D Global by hand** (for heroes that must beat ~7.5/10; the person runs it, like the Gemini route): Claude prepares the cropped source image and tells the person its path. On hy3d.tencent.ai: 3D Studio, Image to 3D, upload it, newest model, highest geometry quality, texture on if offered (we may replace it anyway), generate, download as **GLB** into `<project>/ai/<name>/ai3d/hy3/` (any file name). Claude then imports it with `import_mesh` and judges both the generated texture and our own material in review stills. Uses 1 free daily generation. Tested on popcorn (2026-11-09, `popcorn_hy3.py`, `compare_hy3.png`): its own texture came out beige and pre-lit (reads as clay or bread), so **keep our material**, use only the shape. Check the pose: lobes underneath can read as legs; rotate so a broad side faces the camera. Background copies stay on the free route (extra seeds).

Route choice: free Hunyuan3D-2 for background pieces and anything that's on screen under 2 s; HY 3D Global for the one hero the camera pushes into. Tencent also sells an API (200 free credits once, about 20 per model, so about 10 models); not set up, since it needs a Tencent Cloud key and the by-hand route covers our volume.

With `HF_TOKEN` in the environment (a free Hugging Face account; ai3d.mjs also reads it from `%USERPROFILE%\.config\claude-secrets\.env`; never in notes), it gets a bigger GPU quota, which may also let the texture step run.

## Workflow

1. **Shot sheet** (in chat, 4 lines): what the viewer must understand, subject + real size in metres, camera move + duration, the look (`macro` food/nature, `product` metal/objects, `diagram`). Find 2-3 real reference photos of the subject (web image search) and look at them: colour, surface, how it rests, how it's lit in real photography. Write down 3 traits the render must match.
2. **Script**: copy `templates/shot.py` to `<project>/ai/<name>/shot.py`. Build the subject at **real size** (a kernel is 0.007 m, a wheel 0.92 m: depth of field, light falloff, SSS and physics all depend on scale).
3. **Draft still** (10-20 s): `node "<this skill>/shoot.mjs" shot.py <dir> --stills 1 --quality draft`. Look at it (Read the PNG). Fix gross problems: exposure, framing, scale, floating, colour.
4. **Review stills** (full res): `--stills 1,60,120 --quality review`. Crop the subject at 100% (`ffmpeg -i still.png -vf crop=640:640:X:Y crop.png`) and check micro detail. Score against the quality bar below; fix the lowest item; repeat. Stop when every item scores 2, or after the third pass with no gain (then switch tools, per the table).
5. **Show the person the best still** before rendering motion.
6. **Final clip**: `node shoot.mjs shot.py "<project>/assets/broll/3d-<name>.mp4" --quality final --sec 4 --save shot.blend`. Check the first, middle and last frame. Hand off to video-short / video-production as usual (3D render: no AI disclosure needed; credit scanned assets per their licence).

## The quality bar (score each 0-2; ship at 16+ of 20)

| # | Item | 0 = reads as CG | 2 = reads as a photo |
|---|---|---|---|
| 1 | Scale | toy or giant feel | built at real size, the lens and DOF match it |
| 2 | Contact | floats, balanced on a point | rests where physics puts it (`settle`), contact shadow |
| 3 | Silhouette | symmetric, primitive-looking | irregular, matches the reference photos, no two copies alike |
| 4 | Colour | peach/washed (AgX on food) or neon | true to reference (PBR Neutral for food/products) |
| 5 | Surface detail at 100% | smooth plastic or regular pattern (hammered metal, cotton bubbles) | fine irregular relief, roughness varies, highlights break up |
| 6 | Light | flat or blown out, square highlights | soft key, rim separation, round softbox highlights, shadows with falloff |
| 7 | Depth | everything sharp (miniature) or all soft | subject crisp, background melts (`sharp=`) |
| 8 | Composition | subject centred in empty table | subject in the lower third, bokeh and headline room above, leading lines |
| 9 | Motion | static or robotic linear | eased camera move, motion blur, slight drift |
| 10 | Story | pretty but says nothing | the frame shows the one idea the narration needs |

## hero.py at a glance (`lib/hero.py`)

`import_mesh(path, size)` AI/downloaded model, cleaned, real size, grounded · `setup(look)` empty scene, Cycles GPU, denoise, motion blur, 9:16, colour view by look · `principled(...)`, `rough_breakup`, `micro_bump`, `node`, `wire`, `bsdf` · `settle(objs)` rigid-body drop to natural rest · `slate()`, `table()`, `sweep()` surfaces · `studio('food'|'product'|'drama', center, scale)` light rigs, brightness in W/m² at the subject · `area(...)`, `kelvin(k)` · `camera(lens, target, dist, height, side, sharp=, place=)` · `push_in`, `orbit`, `crane`, `dolly_zoom`, `rack_focus`, `handheld` · `grade()` bloom + dispersion · `render()`.

## Lessons that cost a render each (keep them)

- **Light units**: set brightness at the subject, never raw watts. A 14 W area light 10 cm from a kernel is a 450 W/m² sun: pure white frame. `area()` converts (W = E·π·d²): key 6-12, fill 1-3, rim 4-10 W/m².
- **Macro depth of field**: a real 100 mm lens at f/5.6 holding a 7 mm kernel has ~0.1 mm in focus, so a raw f-stop blurs the whole subject. Always give `camera(sharp=<subject depth>)`; it computes the aperture (and swaps to a smaller virtual lens and sensor, same framing, when the f-stop would pass f/64).
- **Bounds**: from real vertices after `view_layer.update()` (hero.bounds does both). A stale matrix aimed focus and lights 2 mm above the kernel; a rotated bound_box corner left settled objects hovering up to 1 cm.
- **Contact**: hand-placed rotations leave objects balanced on a tip. Use `settle()`. Bullet is loose under 1 cm and sinks a little; settle re-grounds after.
- **Colour view**: AgX turns saturated food yellow into peach. Food and products: Khronos PBR Neutral (the default for `macro`/`product`). Fire, skies, glare: AgX.
- **Coat ignores Normal**: wire bumps to `Coat Normal` too, or a glossy object stays glass-smooth.
- **Metaballs**: resolution can't go below 5 mm. Build at 100x, convert, scale the mesh by 0.01.
- **Too much pattern reads as fake**: Voronoi dimples look like hammered metal; many small sub-blobs look like cotton or cauliflower. Few, broad, irregular forms + fine noise.
- **Square highlights** from rectangle lights betray CG on glossy objects: rigs use disk/ellipse softboxes.
- Bottom half of a 9:16 frame full of empty table: use `place=(x, 0.62)` (lens shift) to put the subject in the lower third.

## Ideas taken from the two community packs (reviewed 2026-11-09)

- **EL4CTEO/blender-skills** (MIT, tested on 5.2): this plugin bundles the 14 video-relevant ones of 28. Its rules (data API over operators, node lookup by type, 5.x API changes, verify with numbers + look) apply here.
- **kevinbadi/blender-skills**: camera-move vocabulary (turntable, slow push-in with dolly zoom, crane, dolly-rotate, perfect loop) adopted as hero.py functions. Not installed: it needs the blender-mcp add-on, a paid Meshy API key for image-to-3D, and renders ProRes for desktop use.

## Files

- `lib/hero.py` the kit (incl. `import_mesh`) · `shoot.mjs` the runner (stills or clip) · `ai3d.mjs` image to 3D (Hunyuan) · `templates/shot.py` a starter shot
