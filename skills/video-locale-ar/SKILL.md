---
name: "video-locale-ar"
description: "Arabic language rules for a video made with video-script, video-production or video-short - Modern Standard Arabic writing, numbers with gender and case for the narrator, Western digits on screen, currency and dates, partial diacritics, foreign names, punctuation, right-to-left layout, Cairo font, review page. Load only when the video's language is Arabic (\"lang\": \"ar\" in script.json or \"# lang: ar\" in script.txt); not needed for other languages."
---

# Locale: Arabic (ar)

Structure, hooks, pacing and data storytelling follow `video-script/references/script-craft.md` (or `video-short/references/script.md` for a Short); this file wins on language.

## Writing the script

- Set `"lang": "ar"` in `script.json` (`# lang: ar` in a Short's `script.txt`).
- Polished Modern Standard Arabic that reads naturally everywhere, unless the page's profile asks for a dialect. No dialect words otherwise (هلق، ببلاش، الفلوس، مش، كتير، عايز، يلا).
- Write natively, never line by line from an English script. Decide what the sentence means, then say it the way an Arabic writer would, and rewrite any sentence that keeps English logic. ❌ «المهرجان لديه تاريخ يعود إلى عام 1810» ✅ «يعود تاريخ المهرجان إلى عام 1810».
- Tone of a knowledgeable narrator: clear, direct, not a salesperson. Plain over decorative: no «اكتشف عالمًا من الخيارات» or «انطلق في رحلتك».
- Address the viewer in the generic masculine singular: قارن، احجز، تابع. Active voice: «احجز», not «قم بالحجز».
- Before handing over, check every line for subject-verb and adjective agreement, plurals and duals, hamza forms (أ إ ء ئ ؤ), ة versus ه, prepositions copied from English, and number grammar.

## The page name and the title line

- Agree once per page how its name is written on screen and how the voice must say it, and save both in the profile (`brand.json` `pronunciation.ar`). On screen use the established Arabic spelling; in `say` add the harakat and letters the voice needs (for example گ for a hard G, a kasra for a long "ee"). Listen-check the name in every new video: one-word spellings can come out wrong (a name ending in ـگو was heard as "Lego").
- The page name's gender: decide it once (usually masculine for a brand) and keep verbs and adjectives agreeing with it.
- A long film's title line, the Arabic of "This is <Topic>, explained.", is «هذا/هذه <الموضوع>، نشرحه/نشرحها لك.» Both words follow the topic's gender: «هذا مهرجان أكتوبر، نشرحه لك.» «هذه أزهار الكرز في اليابان، نشرحها لك.» Same text on screen and in `say`.

## Numbers

- On screen: Western digits only (812، 58، 1,200، 3.9 مليون), never ٨١٢. Percent sign after the number: 80%. Ranges with «إلى»: «من 2 إلى 4 أبريل».
- In `say`: every number spelled out in words, with gender and case taken from the whole Arabic sentence, never from the number alone.
- Gender: 3 to 10 take the opposite gender of the counted noun: «ثلاثَ سنواتٍ» (سنة is feminine), «ثلاثةَ أسابيعَ» (أسبوع is masculine).
- Case follows the number's job in the sentence: «مرّت ثلاثُ سنواتٍ» (nominative), «استغرق المشروع ثلاثَ سنواتٍ» (accusative), «خلال ثلاثِ سنواتٍ» (genitive). Same for percentages («شارك ثمانون في المئة من الزوّار», «وصلت النسبة إلى ثمانين في المئة») and twelve («وصل اثنا عشر مسافرًا», «استقبلنا اثني عشر مسافرًا»).

| On screen | `say` |
|---|---|
| ترصد الهيئة الكرز في 58 محطة. | ترصد الهيئة الكرز في ثمانٍ وخمسين محطةً. |
| تأخّر التفتّح 11 يومًا. | تأخّر التفتّح أحدَ عشرَ يومًا. |
| تكرّر الحدث نحو 15 مرة. | تكرّر الحدث نحوَ خمسَ عشرةَ مرةً. |
| تُرصد في موقعها منذ 1966. | تُرصد في موقعها منذ عامِ ألفٍ وتسعِمئةٍ وستةٍ وستين. |
| في 2021 سُجّل أبكر موعد. | في عامِ ألفين وواحدٍ وعشرين سُجّل أبكر موعد. |
| استقبلت اليابان نحو 3.9 مليون زائر. | استقبلت اليابان نحوَ ثلاثةِ ملايينَ وتسعِمئةِ ألفِ زائرٍ. |

## Currency and dates

- Currency of the place in the story. On screen: the number, then the currency name in Arabic: «399 دولارًا», «62,000 ين». Never «دولار أمريكي» or "USD". In `say`: spelled out, case from the sentence: «كان السعر نحوَ ثلاثِمئةٍ وتسعةٍ وتسعين دولارًا».
- Dates on screen: «24 مارس», «الأربعاء 23 سبتمبر 2026», «منتصف أبريل». Months: يناير، فبراير، مارس، أبريل، مايو، يونيو، يوليو، أغسطس، سبتمبر، أكتوبر، نوفمبر، ديسمبر (use the Levantine/Iraqi names only if the page's audience expects them). In `say`: «في الرابعِ والعشرين من مارس», «في الأوّلِ من مايو».

## Diacritics (تشكيل) in `say`

Partial: mark only what the voice could misread, leave easy words bare.
- Mark: passive verbs (يُعلَن، تُستبدَل، يُعتقَد); words with more than one reading (قَصُرت، العِلم / العَلَم، قدّم / قَدِم); numbers and the word they count; a shadda that changes sound or meaning (العدّ، الأمّ).
- Leave bare: common words with one obvious reading (في، من، الشجرة، اليابان، الرحلة).
- On screen: no diacritics. Choose wording that stays clear without them.

## Foreign names

- The voice says every name as it is said in its own language.
- On screen: the established Arabic spelling where one exists (كيوتو، هوكايدو، أوكيناوا). Otherwise write the hard G with ج (جوجل), or with غ when ج would make a different Arabic word (Higan is «هيغان», because «هيجان» is an Arabic word).
- In `say`: always گ for the hard G (هيگان), so the voice never reads it as j.

## Punctuation and typography

- ، ؛ ؟ and quotation marks «». No em or en dashes: use a comma, a colon or parentheses.
- Tanween goes on the letter before the alif: كثيرًا، دولارًا، عامًا.
- Latin tokens stay as they are inside Arabic text: website names, airport codes, product names.

## Narration

- Narrator: the page's Arabic voice (`brand.json` `voices.ar`). If none is set, ask the person (or offer to audition voices) before spending credits.
- Pronunciation: on the MCP route the scripts write the profile's aliases into the text they send; on the API route a pronunciation dictionary does it. Either way it is a safety net: write the voiced spelling directly in `say`.
- Audio tags (`say_el`, or the `[tag]` in a Short's beat) work in Arabic: write them in English in square brackets.
- If ElevenLabs rejects a request, stop and tell the person; never switch voice or model.
- Review: list in the delivery note the lines most at risk (numbers, dates, diacritised words, foreign names) for a native reader to check. Only changed lines are re-narrated.

## Review page

`"lang": "ar"` makes `review_page.py` build a right-to-left page set in Cairo. Its diff ignores diacritics and punctuation, so only real wording changes (voiced spellings, spelled-out numbers) are highlighted. Page labels stay in English; storyboard column names stay in English (the page reads them), shot notes can be in Arabic or English. In shot notes write directions as start and end, not left and right (start is the right side in Arabic); production mirrors the layout.

## Layout and type (video)

- Right-to-left: long-film scenes are written in the normal left-to-right layout and the engine draws the whole frame mirrored (`video-production/references/engine.md`, "Right-to-left films"): headlines right-aligned, lists, timelines, calendars and arrows running right to left, sources bottom-right, credits bottom-left, the corner logo top left. Numbers, photos, footage, maps, globes and logos are never mirrored. In a Short, `RTL` turns on from `words.json` and captions read right to left; lay scenes out mirrored by hand.
- Font: the profile's `fonts.rtl` (default Cairo, SIL Open Font License, `video-short/assets/fonts/Cairo-Variable.ttf` with `Cairo-OFL.txt`; keep the licence file next to the font wherever it is copied).
- The engine switches any string that contains Arabic script to this font, shapes it right to left and drops letter tracking (tracking breaks the joins). `reveal()` reveals Arabic word by word. Keep runs of Latin words out of revealed Arabic headlines; draw those with `text()`.
- Line height: at least 1.45x the font size between lines.

## Imagery

For audiences in the Gulf and wider MENA (ask if unsure): no alcohol imagery, no revealing outfits, no romantic displays, no religious symbols used decoratively. A topic like a beer festival needs a different visual plan, not a re-skin.

## Captions, music and sound

- Captions: Arabic SRT from `text`; `srt.py` also splits at ، ؛ ؟. Check line breaks in a right-to-left player.
- Music and sound: same licences; review for cultural fit.
