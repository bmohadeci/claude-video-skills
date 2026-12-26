# Short craft: thumbnails, sound and QA

## Thumbnails

Three options per Short; a weak thumbnail keeps a channel out of browse and search even when most views come from the feed.

- Build each option from a different strong moment of the reviewed stills and script: a real face mid-reaction (the best click driver), a screenshot with its key line ringed, the evidence pages, the one picture that is the topic.
- The template's three layouts: A Reaction (a real photo filling the frame, a two-line white headline with the claim or question, a one-word sticker bordered in the alert colour, the key phrase on the highlight colour, up to three proof tiles in the accent colour), B Proof (a screenshot card with a ring, question above, key phrase below), C Evidence (the emotion on top, one or two source pages with labels, a stamp). Keep the layouts; change the pictures in `SRC` and the words in `COPY`.
- Three to six words in total, a question or a claim the Short pays off. Never the answer, never a promise the Short doesn't keep, never a number that isn't in `facts.md`. Brand fonts and colours from `brand.json`, real pictures, no competitors. The picture fills the whole frame and the words sit on it, with no colour panel or tint behind them.
- `thumbs/shelf.jpg` shows the options at shelf size (200 px wide); if a headline doesn't read there, cut words.
- **Review.** One round by a fresh sub-agent on a fast, low-cost model started by the conductor, with the rendered options, `shelf.jpg` and these rules: it ranks the options for click-through at shelf size, names what to change in each, and checks none gives the answer away. Apply and re-render. A second round only if it says an option fails at shelf size.

## Sound

- Music: an upbeat licensed bed with a pulse, matched to the topic, from `assets/music/` or a GO source in `sources.md` (or no music: `mix_short.py <slug> none`), logged with its credit line in `assets/music/music_log.json`. Don't reuse a film's main track. The bed sits 20 dB under the voice and rises after the last word; a silent Short can carry the bed alone or no audio at all.
- Few cues, only on the moments that matter: a stamp or thud on the two or three big landings, a cash or ding on a price reveal, a real recording under its footage. Whooshes only on the two or three biggest scene turns (about −9 dB), never on every cut, and no swish when a card slides in or out. About 10 to 15 cues in a 30 s Short, at most one in the first 5 s besides the hook landing. Real recordings win: drop them in `assets/sfx/<name>.wav` and call them by name.

## QA

- `render_short.mjs <slug> layout` prints no lines.
- Watch the 720p draft at phone size: hook on screen in the first frame, every cut on a word, captions readable, the brand's corner mark on every frame (if it has one), every number matches `facts.md`.
- Check the thumbnails against the draft and fix any that promise something it doesn't show.
