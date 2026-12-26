---
name: "video-locale-fa"
description: "Farsi (Persian) language rules for a video made with video-script, video-production or video-short - natural spoken-written Persian, numbers spelled out for the narrator, digits on screen, ZWNJ (half-space), Persian letters (ی ک) not Arabic ones, ezafe and diacritics in the narration text, foreign names, punctuation, right-to-left layout, Vazirmatn font, review page. Load only when the video's language is Farsi (\"lang\": \"fa\" in script.json or \"# lang: fa\" in script.txt); not needed for other languages."
---

# Locale: Farsi / Persian (fa)

Structure, hooks, pacing and data storytelling follow `video-script/references/script-craft.md` (or `video-short/references/script.md` for a Short); this file wins on language. The right-to-left mechanics are the same as Arabic (the engines treat any Arabic-script text alike), but the language rules below are Persian, not Arabic.

## Register

- Ask once per page (and save it in the profile's `profile.md`): **formal-written** (کتابی, documentary narration: «می‌خواهیم», «است») or **colloquial** (محاوره, most Instagram and YouTube Shorts narration: «می‌خوایم», «ـه», «اینجوری»). Default for Shorts: colloquial; for long explainers: a light formal register that still sounds spoken (no heavy literary words).
- Never mix registers inside one line. In colloquial mode, keep spelling readable: «می‌خوام», «نمی‌دونستی», «چیه؟», not phonetic chaos.
- Write natively, never line by line from an English script. Persian puts the verb last; rebuild the sentence instead of translating word order. ❌ «این جشنواره دارد یک تاریخ از ۱۸۱۰» ✅ «تاریخ این جشنواره به سال ۱۸۱۰ برمی‌گردد».
- Address the viewer as «تو» in colloquial Shorts and «شما» in formal films (pick one per page and keep it).
- Avoid needless Arabic-origin formal words when a common Persian one exists (بنابراین → پس, in colloquial mode), and avoid English loanwords the audience wouldn't say.

## Letters and spacing (always)

- Persian letters only: «ی» (U+06CC) and «ک» (U+06A9), never Arabic «ي» or «ك». Check and replace before saving any file.
- Half-space (ZWNJ, U+200C) where Persian requires it: «می‌روم», «نمی‌دانم», «کتاب‌ها», «خانه‌ای», «بزرگ‌ترین», «آن‌ها». Never a full space and never joined letters there.
- Use «ه‌ی» or «ۀ» for ezafe after silent h consistently (pick «خانه‌ی من» or «خانهٔ من» per page).

## Numbers

- On screen: Persian digits by default (۱۲۳، ۱٬۲۰۰، ۳٫۹ میلیون, percent «۸۰٪»). If the page's audience reads Western digits more easily (diaspora pages), the profile can switch to Western digits; never mix the two in one video.
- Thousands separator «٬» and decimal «٫» with Persian digits.
- In `say`: every number spelled out in words: «۳۲۰ یورو» → «سیصد و بیست یورو», «۱۹۶۶» as a year → «هزار و نهصد و شصت و شش», «۳٫۹ میلیون» → «سه و نه دهم میلیون» or «نزدیک چهار میلیون» if the source allows rounding.
- Counted nouns stay singular after a number: «سه سال», not «سه سال‌ها».
- Ordinals: «اول، دوم، سوم» / «یکم» for dates.

## Currency and dates

- Currency of the place in the story, with its Persian name: «۳۹۹ دلار», «۶۲ هزار ین», «یورو», «درهم», «لیر». For Iran: «تومان» on screen (the everyday unit) unless the source is in rials; say which in `facts.md`.
- Dates: the Gregorian calendar for foreign topics, with Persian month names for Gregorian months: ژانویه، فوریه، مارس، آوریل، مه، ژوئن، ژوئیه، اوت، سپتامبر، اکتبر، نوامبر، دسامبر. For Iranian topics use the Solar Hijri calendar (فروردین ... اسفند) and, when it helps, the Gregorian year in brackets. Never mix calendars without saying so.
- In `say`: «بیست و چهارم مارس», «اول مه».

## Diacritics and ezafe in `say`

Persian text is normally unvowelled, and voices misread the ezafe and ambiguous words. In `say` only (never on screen):
- Mark the ezafe where the voice could miss it: «شهرِ تهران», «قیمتِ بلیت».
- Mark words with more than one reading: «کُشتی / کِشتی», «مَرد / مُرد», «گُل / گِل», «سِیر / سیر».
- Leave common, unambiguous words bare.

## The page name and foreign names

- Agree once per page how its name is written on screen and how the voice must say it, and save both in the profile (`brand.json` `pronunciation.fa`).
- Foreign names: the established Persian spelling where one exists (توکیو، کیوتو، مونیخ، پاریس). Otherwise transcribe as said in its own language; use «گ» for a hard G and «ژ» for the "zh" sound. If the voice still mispronounces a name, add a `# say: Name=Alias` line (Short) or a `RULES` entry (long film) with a respelling.

## Punctuation and typography

- Persian punctuation: «،» «؛» «؟» and guillemets «» for quotes. No em or en dashes on screen: use «،», «:» or parentheses.
- Latin tokens (website names, product names, airport codes) stay as they are inside Persian text; keep them short, because bidirectional runs can reorder in captions. Check every caption that mixes Latin and Persian in the stills.
- Questions end with «؟» so the voice rises.

## Narration (ElevenLabs)

- Narrator: the page's Farsi voice (`brand.json` `voices.fa`). If none is set, ask the person (or offer to audition library voices that list Persian) before spending credits.
- Model: Persian needs a model that supports it (eleven_v3 or newer multilingual models support Persian; older `eleven_multilingual_v2` does not). If the page's `tts.model` rejects Persian or sounds Arabic-accented, stop and tell the person; don't switch models on your own. Audition with one line that includes a number, the page name, a question and a foreign name.
- Audio tags work: write them in English in square brackets before the Persian text.
- Read every `say` line for rhythm: Persian voices pause at «،» exactly as English ones pause at commas, so don't put a comma before a tag-on phrase.
- Delivery note: list the risky words (numbers, names, ezafe-heavy phrases, loanwords) for the person to listen to.

## Review page and captions

- `"lang": "fa"` makes `review_page.py` build a right-to-left page (it uses the Persian font when the page has one, otherwise Cairo, which covers Persian letters). The diff ignores diacritics and ZWNJ, so only real wording changes are highlighted.
- Captions: SRT from `text`; `srt.py` splits at «،» «؛» «؟». Shorts captions come from `words.json`; check that ZWNJ words are not split into two caption words.

## Layout and type (video)

- Right-to-left, exactly as Arabic: long-film scenes are written left to right and mirrored by the engine; in a Short, `RTL` turns on from `words.json` and scenes are laid out mirrored by hand. Numbers, photos, footage, maps and logos are never mirrored.
- Font: the profile's `fonts.fa` (default **Vazirmatn**, SIL Open Font License). If `assets/fonts/Vazirmatn-Variable.ttf` is missing in the project, ask the person once to allow downloading it from the official repository (github.com/rastikerdar/vazirmatn, release asset `Vazirmatn-Variable.ttf`, about 0.5 MB) and keep its `OFL.txt` next to it. Until then Cairo (which covers Persian letters) is the fallback.
- Line height: at least 1.5x the font size between lines (Persian has tall ascenders and deep descenders).
- No letter tracking on Persian text (it breaks the joins); the engines drop it automatically for Arabic-script text.

## Imagery

Ask who the audience is. For audiences inside Iran, avoid imagery that platforms or viewers there would treat as sensitive (alcohol, revealing outfits, romantic displays); diaspora pages can follow the general rules. Never use flags or political symbols decoratively.
