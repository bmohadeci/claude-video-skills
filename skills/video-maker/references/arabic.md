# Arabic Shorts

Rules cut to what a model gets wrong without them. Everything else follows the English steps.

## Setup

- `script.txt` starts with `# lang: ar`: the voice becomes `voice.voice_id.ar` from `brand.json` (or, for a free voice, Piper's Arabic voice in `voice.local.piper.model.ar`; Kokoro has no Arabic). If the voice mispronounces the brand or a name, add a spoken spelling under `voice.say` in `brand.json` or a `# say:` line in the script (on screen the normal spelling stays).
- In `page.html` set `RTL = true`: captions use Cairo and read right to left. Lay scenes out mirrored by hand (headlines right-aligned, lists and arrows running right to left). Numbers, photos, footage, maps and logos are never mirrored.
- Publish to the account's Arabic channel if it has one.

## Writing

- Polished Modern Standard Arabic that reads naturally everywhere. No dialect words (هلق، ببلاش، الفلوس، مش، كتير، عايز، يلا).
- Write natively, never line by line from English. ❌ «المهرجان لديه تاريخ يعود إلى عام 1810» ✅ «يعود تاريخ المهرجان إلى عام 1810».
- A knowledgeable narrator, clear and direct, not a salesperson: no «اكتشف عالمًا من الخيارات» or «انطلق في رحلتك».
- Address the viewer in the generic masculine singular (قارن، احجز، تابع), active voice («احجز», not «قم بالحجز»).
- Before review, check every line for subject-verb and adjective agreement, plurals and duals, hamza forms, ة versus ه, prepositions copied from English, and number grammar.
- Fix the brand name's gender once and keep it in every line. On screen, spell the brand exactly as the account does. Listen to how the voice says the brand in every take.

## Numbers, currency and dates

- On screen: Western digits only (812، 3.9 مليون، 80%), ranges with «إلى».
- In `script.txt` (what the voice says): every number spelled out, its gender and case taken from the sentence. 3 to 10 take the opposite gender of the counted noun («ثلاثَ سنواتٍ»، «ثلاثةَ أسابيعَ»); case follows the number's job («مرّت ثلاثُ سنواتٍ»، «خلال ثلاثِ سنواتٍ»).
- Examples: 58 محطة → «ثمانٍ وخمسين محطةً»; 11 يومًا → «أحدَ عشرَ يومًا»; 2021 → «عامِ ألفين وواحدٍ وعشرين».
- Currency of the place in the story. On screen «399 دولارًا», never «دولار أمريكي» or USD; in the script spelled out.
- Dates on screen «24 مارس»; in the script «في الرابعِ والعشرين من مارس». Months: يناير، فبراير، مارس، أبريل، مايو، يونيو، يوليو، أغسطس، سبتمبر، أكتوبر، نوفمبر، ديسمبر.

## Diacritics, names, punctuation

- In the script, mark only what the voice could misread: passive verbs (يُعلَن), words with two readings (العِلم / العَلَم), numbers and the word they count, a meaningful shadda. On screen, no diacritics.
- Foreign names: the established Arabic spelling where one exists (كيوتو). Otherwise the hard G is ج on screen (جوجل), or غ when ج makes another Arabic word; in the script always گ.
- ، ؛ ؟ and «». No dashes. Tanween on the letter before the alif (كثيرًا). Latin tokens (web addresses, airport codes) stay as they are.

## Pictures and review

- For audiences in the Middle East: no alcohol, no revealing outfits, no romantic displays, no religious symbols. A topic like a beer festival needs a different visual plan.
- A native Arabic editor checks the script before the voice is made. List the lines most at risk (numbers, dates, diacritised words, foreign names) for them.
