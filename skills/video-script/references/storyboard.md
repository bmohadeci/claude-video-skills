# script.json and the storyboard

## script.json

```json
{
  "title": "<series>: Oktoberfest",
  "lang": "en",
  "pronunciation": [["Wiesn", "Veezn"], ["Theresienwiese", "Teh-ray-zee-en-vee-zeh"]],
  "chapters": [
    { "id": "hook", "name": "Cold open", "music": "meanwhile_in_bavaria",
      "lines": [
        { "id": "h_sept", "text": "Why does Oktoberfest start in September?", "say": "Why does Oktoberfest start in September?", "pause": 0.35 },
        { "id": "h_field", "text": "How does Munich turn an empty field into a city for 7.4 million visits?", "say": "How does Munich turn an empty field into a city for seven point four million visits?" }
      ] },
    { "id": "c1", "name": "Why it isn't in October", "card": "Why it isn't in October", "lines": [] }
  ]
}
```

Rules: `lang` is `en`, `ar` or `fa` (Arabic and Farsi get a right-to-left review page and film); the narrator is the page's voice for that language from `brand.json` (add `voice` only to override it for one film, see `../video-production/references/narration.md`); `pronunciation` lists this film's topic words as `[word, alias]` pairs; a line may carry `say_el`, the `say` text plus sparing ElevenLabs audio tags such as `[excited]`; line ids are unique across the film and stable between rounds (production anchors animation to them, so renaming forces rework); `pause` is extra silence after the line in seconds (0.25 to 0.8); `card` is the chapter-card title (it can deliver a punchline the narration then doesn't repeat); `music` names a track from the production skill's music list, per chapter.

## Beat sheet (storyboard.md)

One row per line. Production builds directly from this table, so be concrete. Keep the column names exactly as below: `tools/review_page.py` reads them to render the Storyboard view. A complete as-built example is `../video-production/engine/examples/oktoberfest/storyboard.md` (made for an earlier brand; copy the technique, not the branding).

| line | text (short) | style | shot and motion | real asset | on-screen text | in | sfx |
|---|---|---|---|---|---|---|---|
| h_sept | Why does Oktoberfest start in September? | UI motion | pill morphs into a calendar card, OCTOBER? rolls to SEPTEMBER, 16 day chips pop | none | OCTOBER? → SEPTEMBER, 12 days in Sept / 4 in Oct | hard open | pop, click, roll |
| h_field | ... | map dive + photo | dotted globe dives to Munich, card wipes field → city | build_04, aerial_03 (Commons) | THE THERESIENWIESE · 12 WEEKS LATER | morph | whoosh, ping |

For right-to-left languages (Arabic, Farsi) describe direction as start and end, not left and right: production draws the layout mirrored, so "start" is the right side in Arabic. Columns: `style` is one of the presentation styles below; `real asset` names the photo or clip (or "to source: <what>"); `in` is the transition into the shot; keep `on-screen text` to three elements at most.

Also include, below the table:
- **Pronunciation:** every brand, place or foreign word with how it should sound.
- **Page moments:** where the page's logo, data or product appears and how large (as its `presence` allows).
- **Sources on screen:** which shots carry a SOURCE line, and where a beat leans on a study or official finding, whether to show that primary page as a screenshot (only when it fits; nothing on the page's never list).
- **Open risks:** anything unverified, any asset still to find.

## Presentation styles (rotate them)

- AI or 3D hero shot (`ai` / `3d`), full-bleed, 2-6 s: a transformation nobody filmed (a kernel bursting into popcorn), made with `video-ai-shots`; best as the cold open, then hand over to real material. Write what we see, the one continuous motion, and how it hands over. Never for numbers, real people or real events.
- B-roll footage, full-bleed, with a kinetic headline
- Real photo composite: postcards, cut-out prints, a photo with callouts
- 2D motion graphics on paper: morphing cards, odometers, cursor clicks, list cards
- Isometric or 3D set (the build of a city, a keg, an object that is the visual thesis)
- Real map (OpenStreetMap tiles or a dotted globe) with pins, routes and labels
- Product UI demo (the page's product, a search or a date picker), always fast and prefilled
- Dark stage: one big number, neon chart, quote
- Real recording with its own sound (a song, a crowd), short

## Variety and pacing rules

- No segment longer than about 10 seconds without a new shot or a big change inside the shot.
- Never the same style twice in a row; every chapter uses at least three styles.
- Every number gets a visual idea, not just a counter.
- A product UI demo is prefilled and fast: the cursor travels across the page with purpose (no slow approach, no typing a city letter by letter), the thing that matters is the hero, the brand is clearly visible. A slow search box was called "the weakest part of the video".
- Mark the intended pace per beat (fast, medium, breathe). Breathe after big reveals; speed through setup.
- At every pace change, plan the transition explicitly (match cut, morph, zoom-through, whip). Abrupt cuts showed up exactly where v2 was shortened.
- Chapter cards: one every 60 to 100 seconds; the card can carry the punchline.
- End on a sequence as strong as the opening (recap in three quick cards, the page's lockup, a real next step). A static end card was "not on par with the rest of the video".
