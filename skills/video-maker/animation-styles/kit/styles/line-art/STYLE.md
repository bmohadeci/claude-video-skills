# Line art

Fine ink lines on paper, flat fills, one or two accent colours, hand-drawn wobble. The style with the longest track record in this package.

**Suits:** any place story: coves, old towns, mountains, markets, people doing enviable things. Night scenes work with the kit's day/night palettes.

## Files

- `kit/reels/_template/`: the blank line-art reel (theme slots, `camera`, `priceTag`, `smoothPath`, `tone`). Start a reel by copying it to `kit/reels/<slug>/`.
- `example-scenes/`: every scene of an earlier line-art Short about Krabi and Phuket, for technique. Its imports point at `kit/lib/`, so it runs from here: `http://127.0.0.1:<port>/styles/line-art/example-scenes/index.html?scene=<name>&dur=4&debug`.
- `example-timeline.json`: a full worked page timeline (shots, tags, tones, caption line) from the repo's line-art example Short.
- `sample/`: two shots from the example scenes (the cove and the night market) as mp4 and three stills each.
- The kit's own rules for figures and motion: `kit/skills/line-art-animation/SKILL.md` and `kit/references/`.

## Palette slots

`theme.ts`: `paper`, `ink`, `accent`, `accent2`, `water`, `tagBg`, `tagText`, `tagFont`, `tagWeight`, then `SET = true`. The template refuses to render until they're set.

## Signature techniques

- Ink filter: a slight displacement on every stroke, so lines look drawn by hand (`kit/lib/ink.ts`, `inkDefs`).
- Figures: each limb is two open strokes (`limb()`, `joint()`). Walking uses `gait()`. Anything that hangs or bobs uses `spring()` or `pendulum()` (`kit/lib/gait.ts`, `kit/lib/motion.ts`).
- Camera: one eased viewBox move over the whole shot (`camera()` in the template's `common.ts`).

## Render cost and pitfalls

- Capture takes about 20 to 60 s per 4 s shot.
- Never capture from `npm run dev` while files are being edited: a live reload restarts the clock and leaves a jump (a jump like this has shipped before). `tools/capture_shot.sh` runs its own server with reload off.
- Check the first frame's pose. A climber once read as "flexing" until both hands were on holds.
- Night shots need `tone: "dark"` in the page timeline, or the captions vanish.
