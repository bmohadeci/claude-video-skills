---
name: "video-profile"
description: "Creates, edits or picks a brand profile (a \"page\" or channel - an Instagram persona, a YouTube channel, a TikTok account) that the video skills use for name, handle, logo, colours, fonts, narrator voice per language, call to action, audience, tone and how visible the brand is. Use when the person wants to set up a new page, profile, persona or channel for videos, change a page's look or voice, list their pages, or when video-short or instagram-reels start a project and no profile is chosen yet or the chosen one is incomplete."
---

# Video profile (one per page)

**First use on this computer:** if `~/.claude/video-skills/setup.json` does not exist, run the `video-setup` skill first (it checks the tools and lets the person pick what to install).

Every video belongs to one page. A page's look, voice and rules live in its profile, never in the video skills, so one set of skills serves any number of pages.

Profiles live in `~/.claude/video-profiles/<id>/` (on Windows `%USERPROFILE%\.claude\video-profiles\<id>\`):

```
<id>/
  profile.md      who the page is for and how it talks (read by Claude)
  brand.json      what the engines read: name, handle, colours, fonts, logo files, voices, CTA
  assets/logos/   logo-light.png (for dark or busy backgrounds), logo-dark.png (for light backgrounds); optional
  assets/fonts/   the page's own fonts, if any; otherwise the skills' default fonts are used
```

`template/` next to this file holds a blank `profile.md` and `brand.json`. Credentials never go in a profile: ElevenLabs keys and Instagram tokens stay where `instagram-reels` and the narration docs say.

## Pick a profile

1. List the folders in `~/.claude/video-profiles/` (ignore ones starting with `_`). Show them as `id: name (handle)`.
2. One page: confirm it in one line and go on. Several: ask which. None, or the person says "a new page": run the interview below.
3. Check the chosen profile is complete (see "Complete enough to make a video"). If something the current job needs is missing, ask only those questions, save the answers, and go on.

## The interview (new page)

Ask in rounds of a few questions, not one long form. Offer a sensible default with each question so the person can just say "yes". Wait for answers between rounds. If they share a link (an Instagram profile, a website, a brand guide), look at it first and propose answers instead of asking blind.

**Round 1: the page**
1. Name of the page and its handle (`@...`). The `id` is a short kebab-case version of the name (confirm it).
2. Where it posts: Instagram Reels, YouTube Shorts, YouTube long videos, TikTok (any mix).
3. What it is about (the niche) and who watches (audience, age, where they live). Default: a global audience.
4. The language(s): `en`, `ar`, `fa`, or another. The first one is the default.

**Round 2: the voice**
5. Tone: e.g. curious and witty, calm documentary, energetic, sarcastic, warm. Ask for one or two accounts or creators it should feel like.
6. Narrator voice per language: an ElevenLabs `voice_id` (from their ElevenLabs Voice Library or a cloned voice). If they don't have one yet, offer to audition two or three library voices with a short sample line (a question, a number and the page name) once ElevenLabs is connected, and let them pick. Note the voice name too.
7. Words the voice must say a certain way (the page name, a nickname, slang), as `Word=Alias` pairs.
8. Pace: Shorts voice is sped up 1.15x by default. Keep, slower, or faster?

**Round 3: the look**
9. Logo: do they have one? Ask for the file(s) (PNG with transparent background; a light version for dark footage and a dark version for light backgrounds). No logo is fine: the engines then use the handle as a text mark.
10. Colours: an accent (the "good / highlight / brand" colour), a dark version of it, an alert colour (cost, warning, surprise), a highlighter colour, and a dark panel colour for text backgrounds. If they have none, propose a palette that fits the tone (check the accent reads on dark footage and on white) and show it as swatches in chat before saving.
11. Fonts: their own font files, or the defaults (Clash Display for headlines, Epilogue for labels; Cairo for Arabic, Vazirmatn for Farsi; `video-setup` downloads Clash Display and Vazirmatn). Check the licence allows commercial use if they bring their own.
12. Visual style: the default is "Vox-style, real footage and photos first, code-drawn graphics only for numbers and maps". Keep it, or something else (illustrated, meme-edit, talking-head overlays, minimal text-on-video)? And AI or 3D shots (`video-ai-shots`): allowed as openers or not, (default: allowed, through Sume, priced and asked before each spend; the overall budget lives in the `video-ai-shots` spend ledger).

**Round 4: the rules**
13. Brand presence: `full` (corner logo on every frame, branded end card), `subtle` (small corner mark, spoken sign-off only) or `none`.
14. Call to action: the closing line, spoken and on the end card (e.g. "Follow @handle for more"). Never "like and subscribe" by default.
15. Things the page never does (topics, words, competitor names, imagery), and anything it always does (a catchphrase, a recurring segment).
16. Review: who approves a video before it goes out (default: the person, in chat), and the posting rhythm (default: at most one Short a day).

## Save

1. Copy `template/` to `~/.claude/video-profiles/<id>/` and fill both files from the answers. Copy the logo and font files they gave into `assets/logos/` and `assets/fonts/`; rename logos to `logo-light.png` and `logo-dark.png` (if only one logo exists, use it for both and say so).
2. `brand.json` paths are relative to the profile folder (`assets/logos/logo-light.png`). Leave a value empty (`""`) when unknown; never invent a voice id.
3. Read back a short summary: name, handle, platforms, languages, voices, colours (as swatches), presence, CTA. Ask for a yes before calling it done.
4. If a logo is present, check it renders: transparent background, not tiny (at least 600 px wide), readable when 220 px wide on a busy photo.

## Complete enough to make a video

Before a video skill continues, the profile must have: `name`, `handle` or a logo, the job's language listed with a `voice_id` for it, `colors.accent`, `presence`, and a `cta`. Everything else falls back to defaults. A long film also needs `series` (the series title, e.g. "<Name> Explains") if the page uses one; ask once and save it.

## Editing

"Change the colours of <page>", "new voice for <page>", "add Farsi to <page>": edit the profile's files, show what changed, and remind them that projects already scaffolded keep their own copy of `brand.json` (offer to update a named project's copy too).
