# Pictures for whiteboard scenes

The renderer reveals an existing picture, so the picture decides the look. It must be drawable: dark even outlines it can trace, flat colour it can fill, plain paper it can leave alone.

## Prompt template (Codex `codex_image` or Gemini)

```
Hand-drawn whiteboard explainer illustration for a stroke-by-stroke drawing animation.
Scene: <one idea, e.g. "a corn kernel in cutaway with three water droplets inside">.
[Layout, only for 2-3 beats: <N> separate vignettes <side by side | stacked top to bottom>,
with generous empty paper between them and no lines connecting them: <vignette 1>; <vignette 2>; ...]
Style: minimal sketch, clean confident dark charcoal-grey outlines of even weight, limited flat colour
fills (<2-3 colours, e.g. warm yellow, orange-red, soft blue — or the page's accent <hex>>), lots of
white space, restrained doodle aesthetic, consistent character and line style across the series.
Background: plain warm off-white paper #F5EBD7, perfectly flat, no texture, no shadows, no gradients.
Absolutely no text, letters, numbers, labels or logos. No cross-hatching, no halftone, no crayon grain,
no photographic detail, no 3D render look, no dense background.
```

Sizes: Short `1024x1024` (fills the safe band best; `1024x1536` works but draws smaller), long film `1536x1024`.
Series: pass the first approved picture as `reference_images` for the next ones so people, line weight and palette match.

## Check before annotating

- No stray text or pseudo-letters (regenerate; never draw over them).
- Outlines closed and dark; colour areas flat. Hatching, grain and texture get drawn as hundreds of tiny strokes and look like noise.
- Vignettes separated by clear paper (about 4-8% of the width). A shared ground line or background joining them makes the region check fail.
- People: same face, hair, clothes in every picture of a series; skin in natural tones.
- Subjects big enough: in a Short a figure smaller than ~250 px tall on the final frame reads as a speck.

## Variants that work

- **Pure line** (black ink only): drawing reads faster; colour phase is short. Good for abstract ideas.
- **Brand accent:** one accent colour from `brand.json` for the key object, the rest grey line.
- **Real-subject hint:** a sketch traced from a real object (product, building) is fine; logos and trademarks are not drawn.

Does not work: dark/chalkboard paper, photos, watercolour washes, gradients, very thin hairlines.
