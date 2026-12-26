---
name: "video-styles"
description: "Menu of every visual style in this package (37 looks: ligne claire, line art, real footage, Blender 3D, isometric, whiteboard, oil paint, claymation, photo paper cut, drawn paper cut-out, watercolour, collage, stick figure, low-poly, voxel, map, graph and more) with the skill that makes each. Use when the person asks what styles there are, wants to compare or choose a look, or asks for a video without saying which style fits. When they already named a style, go straight to its skill."
---

# Which style?

1. If the person asked what there is, show the names by group with one short line each. If they have a topic, recommend the two or three that fit it best and say why in a few words.
2. To show a look, open its file from the plugin's `examples/` folder (`<this skill>/../../examples/`; most also have a smooth `.mp4`).
3. When they pick, read that skill's `SKILL.md` and follow it. For the `code-animation` and `video-maker` groups, pass the style's name on: each skill holds several.
4. If a tool is missing, use `video-setup`.

How to choose: a mechanism or object, use isometric cut-away, Blender or detailed line art; a real place or event, real footage; a story with people, ligne claire or stick figure; numbers, line graph, professional or motion design; a mood or loop, a `code-animation` style.

## Editorial and explainer looks

| Style | Skill | Look | Example |
|---|---|---|---|
| Ligne claire | `ligne-claire-animation` | Premium European editorial drawing: fine outlines, flat muted colour, calm characters | `examples/ligne-claire-animation.webp` |
| Detailed line art | `layover-office-reels` | Layover Office style: dense line art, bright skies, a white headline with a yellow tag | `examples/layover-office-reels.webp` |
| Paper cut | `paper-cut` | People cut out of real photos and old ads, in lit 3D rooms with one moving camera | `examples/paper-cut.webp` |
| Real footage + overlays | `video-short` | Fast vertical explainer with real clips, labels that track the picture and word-timed captions | `examples/video-short.webp` |
| Photoreal 3D shots | `blender-video-shots` | Cinematic Blender shots with overlays | `examples/blender-video-shots.webp` |
| Isometric cut-away | `anatomy` | Very detailed technical drawings of a real object, still or moving | `examples/anatomy.jpg` |
| Whiteboard | `whiteboard-video` | A hand draws the picture stroke by stroke as the voice tells the story | `examples/whiteboard-video.webp` |
| Long explainer film | `video-script, then video-production` | 10 to 25 minute films: script, storyboard, voice, motion graphics, music | `examples/video-production.webp` |

## Made entirely in code (code-animation)

| Style | Skill | Look | Example |
|---|---|---|---|
| Living Oil Paint | `code-animation` | Thick brush strokes that keep moving | `examples/code-animation-oil-paint.webp` |
| Folk Art | `code-animation` | Embroidered flowers and birds that grow in symmetry | `examples/code-animation-folk-art.webp` |
| Living Woodblock | `code-animation` | Japanese print with ink lines and paper grain | `examples/code-animation-woodblock.webp` |
| Light Painting | `code-animation` | Long-exposure light trails in the dark | `examples/code-animation-light-painting.webp` |
| Clockwork Macro | `code-animation` | Watch parts under a macro lens | `examples/code-animation-clockwork-macro.jpg` |
| Claymation | `code-animation` | Clay characters moved on twos | `examples/code-animation-claymation.jpg` |
| Tiny World | `code-animation` | A miniature block of land | `examples/code-animation-tiny-world.jpg` |
| Pop-Up Book | `code-animation` | Paper scenes that unfold | `examples/code-animation-pop-up-book.jpg` |
| Blown Glass | `code-animation` | Coloured glass with real refraction | `examples/code-animation-blown-glass.jpg` |
| Knitted World | `code-animation` | Everything made of wool | `examples/code-animation-knitted-world.jpg` |

## Drawn, professional and motion-design looks (video-maker)

| Style | Skill | Look | Example |
|---|---|---|---|
| Line art | `video-maker` | Ink lines with one or two flat colours | `examples/video-maker-line-art.webp` |
| Paper landscape | `video-maker` | Layered paper with soft shadows | `examples/video-maker-paper-cut.webp` |
| Travel poster | `video-maker` | Vintage poster shapes and a big sun | `examples/video-maker-travel-poster.webp` |
| Risograph | `video-maker` | Halftone dots and off-register ink | `examples/video-maker-risograph.webp` |
| Watercolour | `video-maker` | Washes on rough paper | `examples/video-maker-watercolour.webp` |
| 3D diorama | `video-maker` | A small 3D island on a stand | `examples/video-maker-diorama-3d.webp` |
| Photo collage | `video-maker` | Framed photos, cut-outs and tape on a wall (Blender) | `examples/video-maker-collage.webp` |
| Professional | `video-maker` | Clean titles, stat cards and charts | `examples/video-maker-professional.webp` |
| Motion design | `video-maker` | Kinetic type, rolling numbers, colour wipes | `examples/video-maker-motion-design.webp` |

## Ready-made reel styles

| Style | Skill | Look | Example |
|---|---|---|---|
| Stick figure | `stick-figure` | Stick people act out the explanation | `examples/stick-figure.webp` |
| 3D cartoon "what if" | `zach-d-films (also zach-3d-films)` | Cartoon people and objects in 3D, one surprising fact | `examples/zach-d-films.webp` |
| Flat space | `kurzgesagt` | Glowing planets and flat vector shapes | `examples/kurzgesagt.webp` |
| Low-poly | `low-poly` | PS1-era 3D with pixel textures | `examples/low-poly.webp` |
| Blocky voxels | `minecraft` | A world built block by block | `examples/minecraft.webp` |
| Map route | `map-route` | A route runs through a clean 3D city | `examples/map-route.webp` |
| Line graph | `graph` | One smooth line and a rolling number | `examples/graph.webp` |
| Exploded view | `breakdown` | A phone comes apart into its layers | `examples/breakdown.webp` |
| Black and white growth | `dan-koe` | Thin white line art with one idea per clip | `examples/dan-koe.webp` |
| Minimal line graphics | `minimalistic-graphics` | A dot climbs bars, orbits and grids | `examples/minimalistic-graphics.webp` |

## Tools, not looks

| Need | Skill |
|---|---|
| Check the computer and install what's missing | `video-setup` |
| Your page: name, colours, fonts, voice, handle | `video-profile` |
| One AI-generated or 3D shot | `video-ai-shots` |
| Long films with more research and review rounds | `explainer-video` |
| English, Arabic or Farsi rules | `video-locale-en`, `video-locale-ar`, `video-locale-fa` |
| Post a Reel and read its numbers | `instagram-reels` |
| HTML-to-video: launch films, charts, captions, slides, copying an existing video | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `slideshow`, `reverse-any-video`, `remotion-to-hyperframes`, `figma`, `media-use` |
| Series templates (needs a paid HyperFrames plan) | `style-sampling` |
| Blender rules: materials, light, rendering, physics, weather and more | 14 `blender-*` skills |
| Remotion videos | not bundled; `video-setup` can fetch Remotion's own skills |
