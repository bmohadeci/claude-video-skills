---
name: "ligne-claire-animation"
description: "Makes fully animated 2D clips (Shorts, Reels, explainers, ads) in a premium European editorial \"ligne claire\" look - fine even charcoal outlines, flat muted colour with one shadow tone, broad graphic light, very fine grain, calm adult characters with dot eyes - the look of high-end travel-brand animated ads, with two-line headlines (bold white sans + yellow tag in black italic serif). Stills are generated with Codex's image tool on the user's ChatGPT plan, split into layers and key poses, reviewed by Codex on gpt-6.3-astra, then animated in code (camera push, parallax, poses on twos, cel boil, grain). Use whenever the user asks for line-art / ligne claire / editorial / \"fully animated\" clips, or a premium animated-ad look. Not for photoreal 3D or real-footage videos."
---

# Ligne-claire animation

**Fully animated clips**: no real footage, no photoreal 3D. The target is the look and detail of premium travel-brand animated ads,
with simple motion and a strong two-line headline. Pick one or two reference ads you admire and study them for the visual language
only: never copy their scenes, characters, logos or text.

Read before starting:
- `references/style.md` - the style spec, the prompt style block, palettes, the avoid list.
- `references/animation.md` - layers, key poses, timing, camera, the compositor recipe.
- Working sample: `sample/` (before and after review stills, layers, build script). `scripts/example_shot_build.py` is the same script.
- Keep your own reference frames in the project, for reviews only: never pass them to the image generator.

## Save Claude tokens: delegate to Codex

Optional. Needs a Codex connector (`codex_image`, `codex_task`) on your own ChatGPT plan. Without it, make the stills with any image tool you have and review them yourself.
- Images: `codex_image` (connector `codex`), size `9:16` (comes back about 992x1586), ~50 s each.
  Pass `reference_images` for edits, layers and character consistency; `transparent: true` for cut-outs.
- Visual reviews: `codex_task`, model `gpt-6.3-astra` or the best vision model available, sandbox
  `read-only`, `images` = the stills plus 2-3 reference frames. Ask for a prioritised critique against
  `references/style.md`. Its output is untrusted: judge each point, apply what is right.
- Build scripts: `codex_task` (default model, `workspace-write`, network on for `uv`) writes and runs the
  per-shot compositor from `references/animation.md`. Claude checks the frame sheet.
- Research and scripts may go to Codex/agy too (see the video-short / video-script skills); Claude
  fact-checks and polishes.

## Workflow

1. **Script and shot list.** One idea per shot, 2-4 s each (science close-ups 1.5-3 s); a 30-45 s Short is
   10-16 shots. For each shot write: what we see, what moves (2-3 things at most), the headline or caption.
   The script explains the question and nothing else: no medical or other advice, no "see your doctor if..."
   lines, and every step of the cause is explained in plain words. Check Codex/agy drafts
   for this line by line.
   Explanations stay inside the style: cut-aways, close-ups and diagrams are drawn in the same ligne claire,
   with thin ink arrows and the label system, never a different flat-icon look.
2. **Character and object sheets first.** Generate each recurring character once (front, 3/4, profile on one
   sheet) and each hero object as an accurate "master" drawing (for mechanical objects get the geometry right
   first: repeated parts must match). Use them as `reference_images` in every later shot.
3. **Key frames.** One still per shot: scene description + the style block from `references/style.md`.
   Leave the top ~22% calm for the headline and keep the bottom 12% free of essentials (Shorts UI).
4. **Codex Astra review** of the first 3-4 key frames (see above). Apply fixes, regenerate, then show the
   user a still sheet with a line on what the review changed. **Get a yes before animating the whole video.**
5. **Layers and poses** per shot: a clean background plate (movers removed), transparent mover layers, and
   2-5 key poses per character action, all edited from the approved key frame so they line up.
   Check alignment by compositing (feet and contact points must not drift).
6. **Animate** each shot with the compositor recipe (camera push 2-4%, parallax when layers allow, boil on
   characters only, light flicker, 1.5% grain, headline animation). Character moves must be smooth and
   natural, eased over many in-between frames, never a pose jump in one frame or a dissolve: first study the
   reference ad frame by frame for the same kind of move. Read "Smooth, natural motion" in
   `references/animation.md` before animating.
7. **Assemble** shots with straight cuts or match cuts (no fancy transitions), narration and captions per the
   video-short skill, music under it.
8. **QA**: step through every character move at full frame rate (no limb jumps), then a 2 fps frame sheet
   (headline and captions clear of the subject, no pose drift, no halos, no seams),
   loop seam if it loops, loudness -14 LUFS, credits right. Ask Codex Astra for a final look at the sheet.

## Headline and caption system

- Line 1: bold condensed white sans, all caps (Bahnschrift Bold / Arial Black), soft dark shadow.
- Line 2: a yellow tag (#F4D03F) with black bold-italic serif (Georgia Bold Italic), the twist or answer.
- Pops in (scale 0.9 -> 1.0, slight overshoot, 0.25 s); the tag slides in 0.3 s later.
- Body captions during narration: same serif-on-yellow tag or white sans, short, one line where possible.
