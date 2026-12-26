# Inserts: ready-made animated shots

Four small templates that turn a JSON spec into a 1080x1920, 30 fps clip in seconds (2D) or about 1.5 min (3D). Use them as one scene inside a Short, the same way as a B-roll clip. Each folder's `README.md` has the full spec and its taste rules.

| Insert | Shot | Good for |
|---|---|---|
| `graph` | A smooth line draws itself while one big number counts up. `dark: true` for dark pages. | Growth, "40 times bigger", any one-number curve |
| `breakdown` | 3D phone on a dark backdrop comes apart into 6 labelled layers. `accent` colours the labels. Other flat layered objects: copy `template.html` (its README, "Another object"). | "What's inside", how a device works (Live Photo, Shazam, GPS) |
| `map-route` | White 3D city, a route draws itself, pin drop, ETA counts down. Places are decoration, not real geography. | Distance, travel, "how far" |
| `kurzgesagt` | Flat-vector space scene (one worked example: every planet between Earth and the Moon). New topics need a copied, rewritten template. | Space and scale topics |

Source: `artemnovitckii/claude-animation-skills` (MIT, see `LICENSE-claude-animation-skills.txt`), reviewed and Windows-adapted 2026-11-19. Fonts: Inter, Inter Tight, JetBrains Mono, Poppins (OFL, in `kit/fonts`).

## Run

Setup once (three.js + GSAP into `kit/`; HyperFrames 0.8.34 comes through npx on the first render): `node "<video-short skill>/inserts/kit/setup.mjs"`.

From the project folder:
1. Write the spec as `shorts/<slug>/inserts/<name>.<insert>.json`. Set `"out"` to `"../../../assets/broll/ins-<name>.mp4"` and `"hold"` so the clip covers its beat.
2. Check one frame first: `node build/py.mjs "<video-short skill>/inserts/<insert>/build.py" <spec.json> --snap 3.5` (PNGs in `<out>.snaps/`).
3. Render: the same command without `--snap`. It writes the mp4 and `<out>.sheet.jpg` (red frame = Instagram's safe area).
4. Cut it like any clip: `node build/py.mjs build/frames_short.py ins-<name> ins-<name>.mp4 0 <dur>` and place it in `page.html`.

## Rules for a Short

- **Numbers only from `facts.md`.** Never invent the points of a curve; if only start and end are known, say the curve is illustrative or don't use `graph`.
- **Brand:** `accent` (and `dark`) from `brand.json`. The page's captions and corner mark still run on top; keep the insert's own text short so the two don't fight (hide the insert's title or captions if the page captions say the same).
- **One insert per Short at most,** and only where real footage can't show the idea (source order in `references/pictures.md`, item 5). It is a code-drawn scene: still needs a cut on a word and the punch-in like any other.
- `breakdown`: label 06 lands at about y 1500, inside the page's bottom 520 px. Hide it (`["", ""]`) or keep its note empty when captions sit at y 1300. Tested 2026-11-19: renders in ~1 m 45 s.
- Log it in `rights-log.md` as "own render (inserts/<insert>, MIT template)".
- A broken render: `INSERTS_HYPERFRAMES=hyperframes@<version>` overrides the pinned HyperFrames.

**Hand-drawn whiteboard scenes** are a separate skill, `whiteboard-video`: it renders a 1080x1920 clip that is cut in the same way as step 4 above.
