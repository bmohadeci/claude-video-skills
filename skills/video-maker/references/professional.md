# Professional look: presentations, updates and explainers

For continuous, designed movement on top of this look (a camera flying over a dashboard, kinetic type, rolling numbers, cards landing in 3D), see `references/motion.md`.

For videos people watch at work: a clip inside a slide deck, an update for a manager, a project recap, an internal explainer, a launch summary, a video for a meeting screen. Calm and clear beats fast and loud. The social rules in `page.md`, `hooks.md` and `packaging.md` (hook on frame 0, a cut every 2 to 5 s, punch-ins, thumbnails, titles) don't apply here; this file replaces them.

## Set-up

- `node <this skill>/engine/new_short.mjs "<project folder>" <slug> --pro` starts from `engine/pro.html`: horizontal 1920x1080 by default, `--tall` for vertical (a phone or a portrait screen), `--square` for 1080x1080. Ask where it will be shown if the person hasn't said: a slide deck or a meeting screen means horizontal.
- `LOOK = 'pro'` in the page switches the engine to crossfades between scenes, no punch-ins or shakes, and subtitles in sentence case on a soft band.
- Length follows the content, usually 30 s to 3 min. A clip for one slide: 10 to 30 s.

## Script

- Write it as the message the viewer must take away, in plain sentences: what happened, why it matters, what's next. One idea per scene.
- Narration (ElevenLabs or a free voice, `voice.md`) suits explainers and anything longer than a minute. Silent with subtitles suits clips inside a deck, where the presenter talks over it. Ask which.
- Facts and figures follow the same rule as every video: each one traced to a source in `facts.md`. Internal figures come from the person or their systems, never guessed. Sample or illustrative numbers carry a visible "Sample data" label.

## Scenes

- 4 to 8 s per scene, changing on a spoken word (`Wt()`) or, when silent, on a subtitle line. Crossfades are automatic.
- Building blocks in the engine: `title` and `kicker` (headline with a small label above it), `statCard` (a number counting up on a card), `bars` (a bar chart that grows in, one bar highlighted), `bullets` (a list revealed line by line), `lowerThird` (name and role), `scrim` (a dark gradient so text reads on a photo), `cover` with a slow zoom for photos.
- Layout: generous margins (7% of the width), text left-aligned on horizontal, one chart or one number per scene, the brand's paper colour or a real photo behind. Keep everything inside the safe area that `render_short.mjs <slug> layout` checks (5% from every edge on horizontal and square).
- Motion: one entrance per element (fade and a short rise), a slow camera drift on photos, numbers that count up and bars that grow. No bounces, stamps or shakes.
- Charts: label every bar with its value, highlight the one the narration is about, start the axis at zero, and put the source on screen with `credit()`.
- Pictures: real photos or footage from `sources.md`, logged in `rights-log.md`, or one of the drawn styles in `animation-styles/` when the person wants an illustrated explainer.

## Sound

- Narration, or a quiet music bed, or nothing. No whooshes or pops (`buildFx` returns no cues). Music sits low under the voice; for a clip that plays inside a live presentation, no audio is often best.

## Finish

- `node build/render_short.mjs <slug> video --no-thumbs` (thumbnails are for social posts), then `node build/py.mjs build/mix_short.py <slug> <music or none>`. `--final` on both after the person approves the draft.
- Deliver the MP4 with a one-line note on where it fits: Keynote, PowerPoint and Google Slides all take an MP4 inserted on a slide. No titles or description unless it's going online.
- QA: `layout` prints no lines; watch the draft at the size it will be shown; every number matches `facts.md`; sample data is labelled.
