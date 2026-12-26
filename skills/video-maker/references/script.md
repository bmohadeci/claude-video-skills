# Short craft: story and script

Watch time is the metric: everything below serves the hook and the pace.

## Picking the story

- One idea told fully beats three told thin. From a long film, take one beat that already works and tell it from start to payoff; never a trailer.
- Would a stranger stop scrolling for this, and can it be shown with real pictures (or in the account's drawn style)? If not, pick another story.
- Not every Short needs to be topical, but don't make several about an event that has passed.
- Trends decide Shorts, not keyword research: Google Trends, YouTube search suggestions, or a YouTube or trends connector if one is connected.
- Research: primary sources first (the operator, the regulator, the official site, the study), then well-known news outlets. Every claim goes in `facts.md` with a source link and its year; nothing unverified on screen, in the voice or in the description.

## Script (one beat per line, under 110 words, 20 to 40 s)

Format: `id | [tag] text`, ids like `h1 h2 b1 b2 p1 cta`. Optional header lines: `# lang: ar` (`arabic.md`), `# voice: <voice_id>`, `# say: Word=Pro-nun-ci-ation`.

- **Hook by line two, in the first two seconds,** about the viewer or a concrete surprise; no intro, no "in this video". "You land. Your bag doesn't." beats "Imagine…". A real event: tell it, then turn it on the viewer. Never bigger or scarier than the facts. Write three with `hooks.md`; the script opens with the one you recommend.
- **Turns need the right word.** "But" marks a reversal, "and" doesn't. Don't scold the viewer ("WRONG!"); answer the question the previous line raised. Bridge every jump in time or place ("Then came planes").
- **Keep grim detail proportionate** before an upbeat ending.
- **Numbers become things** (three Olympic pools, twice the price). At most two numbers per line; every number traces to `facts.md` with its year.
- **Payoff first, then the ask,** and never an ask in the middle. The ending stands alone.
- **The CTA** is one short, funny line ending in the brand's `spoken_cta` from `brand.json` (the end card shows `cta` too): "Room for more? Follow for more." For a film Short, first the question the film answers plus "the full story is linked below". Never "like and subscribe", giveaways or promo codes. Leave it out when the brand profile has no CTA.
- **Brand mention (only if `brand.json` sets `mention.in_script`):** one mention in a middle beat, never the hook or the CTA, tied to something the viewer wants anyway (a tip, a timetable fact, a real search result). No sales words.
- **For the voice:** short exclamatory lines, "..." before a reveal, one tag per line from `[excited] [surprised] [playfully] [mischievously] [dramatically] [talking quickly] [curious]`, questions end with "?", CAPS on the word to hit (ordinary words only: slang and short words in capitals get spelled out letter by letter). No comma before a tag-on phrase: the voice pauses at every comma, so write "three times in a row on the same day". Read it aloud at speed; cut anything that trips.
- **Pace:** 2.5 words per second or faster after pause tightening. Under 2.3 feels slow; fix the script, not the tempo.
- **Silent Shorts:** the words are read, not heard, so keep beats short (eight words or fewer), drop the tags, and let each beat carry one idea the picture shows.

## Fact check before review

Hand `script.txt` alone to a fresh sub-agent on the strongest model. It checks every claim against primary sources on its own, then reads the script the way the audience will and names any true number that tells the wrong story (who is really counted, what is compared with what: border-crossing totals may be mostly commuters going home, not tourists). Fix, update `facts.md`, then post the review message.

## The review message

Post hooks and script together in one message, so the person decides both in one reply. Nothing before or after it: no method, no research recap, no restating the brief.

- **Hooks:** the three, numbered, the recommended one first and marked ★. One line each: the spoken line, the on-screen headline, the first frame, and for ★ only, why in a few words. Sound and rehooks go in `handoff.md`.
- **Script:** `script.txt` as written, opening with hook 1, then one line with words and seconds.
- **Check:** only what still needs a human (an unsure claim, a name or price to listen for), one line each; leave it out if nothing.
- Last line: "Reply with a hook number and any script changes."

If they pick hook 2 or 3, swap its lines in, fact check only those lines and continue; post again only if the next beat had to change.
