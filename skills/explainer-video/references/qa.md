# QA: fact-check and critic reviews

The builder is never the judge. Every check here runs in a fresh subagent that did not write the script or build the chapters, gets only the material listed, and reports back. You fix, then a new subagent checks again.

## Contents
1. Fact-check (after the script, before narration)
2. Look-lock critic (after the cold open, before other chapters)
3. Film critic rounds (after rendering)
4. The checklist
5. Pass criteria

## 1. Fact-check

**Give the subagent:** `script.json`, `research/fact-sheet.md`, the treatment, and for a recent event the current date and time.

**Ask it to:** check every factual claim in the narration against a source it opens itself (not only the fact sheet); flag anything unsupported, overstated, out of date or contested; check that numbers are spoken correctly (a script line that says "six hundred" where the source says 634 is an error); and list the on-screen numbers the chapters will need with their source. Output `research/fact-check.md`: claim, verdict (verified, corrected, unverified, remove), source URL, note.

**Then:** fix the script until nothing is unverified. For fast-moving events, prefer the latest official figure with its timestamp, and phrase it that way ("by Tuesday, officials had confirmed..."). Re-run the fact-check on changed lines. Before delivery, have a subagent check the on-screen text in the rendered stills against the fact-check as well.

## 2. Look-lock critic

**Give the subagent:** the cold open's contact sheet and three to five close-up stills, any frames you put in `assets/reference-frames/`, the treatment (for tone and visual thesis), `references/art-direction.md`, and section 4 below.

**Ask:** "Would this pass as a still from a studio-made explainer that cost six figures? Score each checklist item 1 to 5, list every problem with its timestamp and a concrete fix, and give a verdict: pass or not yet." Frame it adversarially: its job is to find what would make a viewer think "template" or "cheap".

Fix and repeat with a new subagent until it passes. Then brief builders.

## 3. Film critic rounds

After `render_all.mjs` and `mix.mjs`, build the QA material:
```bash
node engine/qa.mjs . --round 1
```
It writes `qa/round-1/`: a contact sheet per chapter (one frame every 2 s), motion strips (8 consecutive frames around line starts, which is where cuts and entrances happen) and loudness figures, listed in `index.md`.

**Give each critic:** `qa/round-N/` (tell it to read `index.md` first and to look at every sheet and strip), both reference-frame folders, the treatment, `script.json` (so it knows what is being said when), `references/art-direction.md` and section 4.

**Ask for:** a list of problems, each with chapter, time, what is wrong, why it matters, and the specific fix, ranked by how much each would lower perceived production value; checklist scores; a verdict. Tell it to judge motion from the strips (jumps, ghosting, text lingering over a cut, things popping without easing, dead frames) and not only composition.

**Then:** fix everything ranked high and medium, re-render the affected chapters (`node engine/render_all.mjs . ch2 ch5`), re-mix, run `qa.mjs --round N+1`, and send it to a new critic. Minimum two rounds. Stop when a round passes and nothing ranked high remains.

## 4. The checklist

Score 1 (poor) to 5 (studio). Each item names what a 5 looks like.

1. **Hook:** the first 20 seconds pose a concrete, intriguing question with a striking image.
2. **Visual thesis:** one distinctive recurring image carries the idea and returns meaningfully.
3. **Composition:** one idea per shot, large legible type, generous space, nothing important cramped at edges or under the timeline.
4. **Depth and camera:** every shot is 3D with purposeful camera movement and depth of field; no flat slides.
5. **Motion quality:** eased, staggered entrances; smooth camera; clean transitions; no text lingering over cuts; no dead frames.
6. **Variety:** sets, transitions and entrances vary; nothing repeats three times in a row; the video doesn't look like a template.
7. **Evidence:** real maps, documents, archive and data; sources on screen for numbers; illustrative things labelled.
8. **Sync:** visuals land on the words they illustrate; cuts fall on line boundaries.
9. **Tone:** the grade, pace, sound and entrances fit the subject (especially sombre topics).
10. **Finish:** grade, grain, vignette, sound design and music changes make it feel produced; the end card is clean.
11. **Accuracy on screen:** every number and name matches the fact-check.

## 5. Pass criteria

A round passes when: no item scores below 4; the average is at least 4.3; there are no high-ranked problems; loudness is between -15 and -13 LUFS; and the runtime is at least 10 minutes (unless the treatment agreed otherwise). If two rounds in a row fail on the same item, the fix is structural (a different shot, set or transition) rather than a tweak.
