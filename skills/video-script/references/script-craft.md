# Script craft

What reviewers rewarded and what lost them, turned into rules (from the review rounds of earlier films, see `../video-production/references/lessons.md`, and the `explainer-video` skill). The rules come from English films; for Arabic and Farsi the language sub-skills (`video-locale-ar`, `video-locale-fa`) add the language rules and win where they conflict.

## The opening (first 45 seconds)

- Open with motion and a question, not a statement. "Why does Oktoberfest start in September?" beat "Oktoberfest starts in September."
- Stack three or four curiosity hooks before the title, each a different kind: a puzzle (the date), a scale question (a field becomes a city), a person-and-number story (Mayor Wimmer needed 17 swings in 1950; the record is two), a surprise that breaks a stereotype (alcohol-free beer sales more than doubled), a "wait, really?" (copied from Canada to China).
- Attach records to names and dates. "Sometimes it takes 17" is weak; "In 1950, Mayor Thomas Wimmer needed seventeen swings" is a story, and the record holders' faces can appear.
- Tease the best later facts briefly in the hook so the viewer waits for them.
- Show a table of contents as a list card right after the title: the three questions the film answers. Reviewers liked having it laid out at the start.
- Never mention the length. "In the next ten minutes" made it feel long.
- Keep the page's brand out of the opening. The title line carries no brand: "This is Oktoberfest, explained." The series name lives in the corner logo, the chapter cards and the ending, and the page is first named in speech where it helps the viewer. An early callout reads as product placement.

## Narration voice

- Short declarative lines, one idea each, 6 to 22 words. Second person where natural.
- Every connective must be true. "But" needs a contrast; "So" needs a cause. A reviewer caught "But the hotel prices? They double" after two unrelated facts. Link by idea instead: "Something else doubles, too: the price of a hotel room."
- Don't say what the screen already said. If a chapter card reads "It's the bed", the narrator doesn't also say "It's the bed", and the next shot doesn't reuse the bridge's image.
- Use the precise verb. "We compared Munich hotel prices" beats "We searched Munich hotels" when the point is the comparison.
- Bridges between chapters are questions that sound like insider advice: "So how do you skip the premium?" beat "So, do you have to pay it?"
- Plant a question early and pay it off later; end on a line that echoes the opening.

## Data storytelling

The data chapter was the weakest part of v3 ("numbers after numbers after numbers", "my attention drifted"). Rules:

- One comparison per beat, and at most two numbers per line. Find the one number that matters (ordinary weekend €164 vs festival weekend €320) and cut the rest (medians of subsets, counts under a threshold, sample sizes) or move them to the description or a blog post.
- Turn numbers into things: "more than two and a half Olympic pools", "a table of ten: six locals, two from abroad". Reviewers singled out the pool comparison.
- Alternate: number, story, image, number. Never three statistics in a row.
- Show the method once, small, on screen ("Hotel search, 2 adults, 2 nights, searched 1 Oct 2026"), not in the narration.
- Attach the year to every figure, and say "visits" not "visitors" when the source counts entries.
- Hedge only where the source hedges ("estimated", "by the city's count").

## Audience and the page

- The page's audience from its profile; global by default. The page's own home market is not the video's frame unless the video is made for it: framing a beer festival around one country's travellers reads as strange when most visitors come from elsewhere. Use who actually goes (official data).
- The page appears where it helps the viewer: its real product, data or expertise (a real price, a real test, a real tip), "front and center, not in-your-face". Its data is used only for what it really measures. See `../video-production/references/brand.md` for how that looks on screen, and respect the profile's never list.
- The call to action must be something a viewer can actually do (the profile's `cta`). "Search 'Oktoberfest' on <site>" makes no sense if that search doesn't exist.
- The film is a video, so nothing is clickable. Never say "on this page" or "click".
- End with a comment prompt: one easy, specific question viewers can answer in a few words ("Which event should we explain next? Tell us in the comments."). Keep it short and specific.

## Writing for the narrator

- `say` spells numbers out the way they should be spoken ("three hundred and twenty euros", "seven point four million"). `text` keeps numerals for captions. Kokoro once stumbled on "174"; spelling out removes the risk with any voice.
- Avoid abbreviations it might spell out (write "United States" unless the letters are the point).
- Questions must end with "?" (Arabic "؟") so the voice can rise. Short questions inflect better than long ones.
- Brand and foreign words go through the pronunciation rules (the profile's `pronunciation`, plus `script.json` `pronunciation` for the film's topic words; `../video-production/references/narration.md`). Note any word that needs a rule in `storyboard.md` under "Pronunciation".
- Read every line in your head at speaking pace. Rewrite anything that trips.

## Length

Let the story decide: a well-received film ran 7:21. Pacing matters more than duration: no segment lasted more than ten seconds and the presentation style kept changing "like a music video".
