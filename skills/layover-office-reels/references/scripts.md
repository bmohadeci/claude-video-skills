# Voice, hooks and scripts

## Who is talking

A remote worker who flies a lot and never wastes a trip. The insider on airports, flights, hotels, places and what things really cost. Dry, funny, grown-up: a friend telling you a trick over coffee. Never smug, never "quit your job".

- Faceless: no name, nationality or family details. Never mention age.
- For English speakers aged 20 to 45 who fly a few times a year. Many read English as a second language.
- Topics: airports, layovers, real costs, working from anywhere, flying rules, food, events, life in the UAE.
- No politics, no property or investment advice, nothing that mocks local customs.

## The shape that works

One place, one myth, three concrete proofs, one catch, one dry last line. Pick topics that start from somewhere beautiful.

## Hooks

- The claim comes first, under 1.5 s spoken, 8 words or fewer. Never the setup.
- About the viewer: a mistake they make, a myth they believe, a number that feels wrong.
- No airport codes or flight numbers.
- **Never reuse a hook shape.** Read the last ten hooks first. "You think X costs a fortune" is worn out.

Good: "Midnight is too late for Barcelona's New Year show." "12 leave days. 37 days off."

## Script rules

- Short everyday words, about 8 a line, one idea a line, no jargon.
- Open a question in the first 3 s and close it at the end.
- At most two numbers that matter. Write numbers as digits, since captions copy the script.
- Voiceover 25 to 60 s (about 90 to 190 words). Text-only humour 8 to 15 s.
- Cut any line that only explains. Qualifiers go in the post caption.
- End on something to send: "Send this to whoever's planning to climb that hill. Follow for more." A debate ends on its question instead, with both sides treated fairly.

## Script file

One beat per line: `id | [tag] text`. Calm tags only: `[warm]`, `[conversational]`, `[matter-of-fact]`, `[curious]`, `[dry]`. No capitals for stress.

```text
# voice: YOUR_ELEVENLABS_VOICE_ID
# say: 5:30 pm=five thirty p m
h1 | [conversational] Midnight is too late for Barcelona's New Year show.
h2 | [matter-of-fact] In winter, the top is fenced off from 5:30 pm.
```

`# say` fixes how something is spoken while the caption keeps the digits. The voice keeps its natural pauses and is sped up 1.05 times.

## Facts

- Every claim, time, rule and price goes in `facts.md` with its source link and the date checked. Use the official page; if there isn't one, leave the claim out.
- A price tied to a date comes from the seller's own ticket page with that exact date picked. If anything hints it differs that day, drop the number.
- Check event prices again on the day of posting.
- UAE reels use AED, others USD. Say "from" with the month.

## Post caption

- First line: a reason to send it ("Send this to whoever books your flights").
- The key facts with dates and sources, then the music credit.
- At most 5 hashtags.

## Music

Energetic, instrumental, fitting the place (Arabic-themed for the UAE), no vocals. Free licences only, with the credit line in the caption. Leave it out of a text-only reel if you will add a trending sound in the app.
