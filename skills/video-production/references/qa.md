# QA

The builder is never the only judge. Use a fresh reviewer for the critic pass: a new subagent if the person allows subagents, otherwise the person themselves with the material below. The `explainer-video` skill has the full critic protocol (`references/qa.md` there: two rounds minimum, look-lock before building); follow it when subagents are allowed.

## Automatic checks (every render)

- `node build/py.mjs build/qa.py out/<file>.mp4 5` writes contact sheets (one frame every 5 s) and reports black frames and freezes over six seconds. Chapter-card dips are expected; anything else is a bug.
- Stills at every line start of changed scenes (`node build/render.mjs stills t1,t2,...`), tiled into sheets. Look at every one.
- Loudness: -14 LUFS integrated, speech vs bed 15 to 16 dB.
- Repeated footage: list every `footage('v:...')` and `pc('v:...')` source with its shot; the same clip may appear only once unless it's a deliberate callback.
- Layout: `node build/render.mjs layout` samples a frame every 0.2 s and lists text that crosses the edge of the card under it, overlaps an icon or logo, or sits on a photo (writes `out/layout_report.json`). Run it before every render; fix every "crosses the edge" and "overlaps" line, and look at each "sits on a photo" line (a tag on a photo is fine, a sentence over a busy photo is not). It found every layout bug in the Ground Truth draft 2 review (a team mark on its label, a source label outside its card, a check icon under "Approved", words over a photo) plus one nobody had spotted. Marks drawn with raw `ctx` calls (a team logo, a custom icon) must call `lbox('icon', x, y, w, h)` or the check can't see them.
- Timeline: `node build/render.mjs timeline` must print no "no phrase" errors (an anchor phrase not found in a line's text) and no gaps between shots.

## Critic checklist (score 1 to 5)

1. Hook: the first 30 s raise questions with striking motion; the promise card arrives before 45 s.
2. Variety: no segment over ~10 s without a change; no style twice in a row.
3. Composition: one idea per shot, large legible type, nothing overflowing a card, nothing in the margins.
4. Motion: eased, staggered entrances; no text lingering over a cut; no dead frames; transitions designed at pace changes.
5. Evidence: real photos, clips, maps, data; sources on screen for numbers; credits under pictures.
6. Data: one comparison per beat, turned into a thing; no number dumps.
7. Narration: questions rise; names and brand pronounced right (list words for the human listen-check); connectives make sense; no redundancy with on-screen titles.
8. Brand: as the page's profile says (series framing if it has one, logo legible at ≥125 px unless presence is `none`, the page's palette and fonts only, CTA doable).
9. Audience: the profile's audience; global framing unless the video targets a market.
10. Sound: music fits the topic and chapter, sound for every motion, voice always on top.
11. Ending: as designed as the opening.
12. Accuracy on screen: every number and name matches the fact-check.

Pass: nothing below 4, average 4.3 or more, no high-ranked problem left.
