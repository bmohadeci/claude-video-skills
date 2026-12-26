# Applying the page's brand (shared by every video skill)

Nothing about a brand is fixed in the skills. Each video belongs to a page, and the page's profile (`~/.claude/video-profiles/<id>/`, made with the `video-profile` skill) decides the name, handle, logo, colours, fonts, voices, call to action and how visible the brand is. This file says how to use a profile on screen and in the script.

## Before any video

1. Pick the page with `video-profile` (it lists the profiles and runs the setup interview for a new page). Read its `profile.md` (tone, audience, rules, notes from past videos) and `brand.json`.
2. Scaffolding a project copies `brand.json` to `<project>/brand.json` and the profile's `assets/` (logos, fonts) into `<project>/assets/`. The engines read only the project copy, so a later profile change doesn't touch videos already in progress (offer to refresh the copy when the person changes the profile).
3. Load the language sub-skill for the video's language: `video-locale-en`, `video-locale-ar` or `video-locale-fa`. Load only that one.

## Default house style (a profile can override it)

Vox-style: real footage and real photos first, code-drawn graphics only for numbers and maps, with real imagery inside them. No stick figures, no generated art, no mascot unless the profile says otherwise. If the profile's "Visual style" says something different, that wins, and the art-direction rules adapt to it.

## Brand presence (`brand.json` `presence`)

| Value | On screen | In the script |
|---|---|---|
| `full` | Corner logo on every frame (Short: top-left, 220 px wide at 1080×1920; long film: top-right, about 150 px at 1080p, 85 to 90% opacity, white or dark to suit the shot), large on the title card and chapter cards, hero of the end card | Named where it helps the viewer; sign-off with the CTA |
| `subtle` | Small corner mark only; end card shows the handle | Spoken sign-off only |
| `none` | No logo, no end-card lockup | No brand mention; an ending that pays off the story |

With no logo file, the engines draw the handle (or name) as a text mark in the headline font.

## Logo rules (any page)

- Use the files as given: never recreate, recolour, stretch or add effects to someone's logo. On busy imagery use the light version.
- Big enough to read: at least 125 px wide at 1080p. Branding that is too small looks like it is hiding.
- Keep a clear zone of about half the logo's height free of other elements.

## Colours

`brand.json` `colors` holds roles, and every engine maps them the same way:

| Role | Used for |
|---|---|
| `accent` | the brand colour: highlights, the spoken word in captions, "good / cheaper / the fix" values, pills, rings |
| `accentDark` | chapter cards, darker brand moments, labels on accent |
| `alert` | cost, peaks, warnings, surprise |
| `highlight` | a highlighter only (behind a key phrase), never a UI colour |
| `panel` | dark panels behind text, thumbnail slates, dark stages |
| `ink`, `paper`, `cream` | text, paper backgrounds, light cards |

Topic colours (a city's flag, a festival's pattern) are allowed only as small accents inside the story, never as the video's UI colour. Avoid a UI colour that reads as another well-known brand.

## Type

The profile's `fonts.headline`, `fonts.label`, `fonts.rtl` (Arabic) and `fonts.fa` (Farsi). Defaults ship with `video-short/assets/fonts/`: Clash Display (headlines, numbers; free under the ITF Free Font License from Fontshare), Epilogue (labels, sources; SIL OFL), Cairo (Arabic, SIL OFL; keep `Cairo-OFL.txt` next to it). Farsi uses Vazirmatn (see `video-locale-fa`).

## Series framing (long films)

If the profile has a `series` (e.g. "<Name> Explains"), every long video is "<series>: <Topic>" in the YouTube title, the description and `script.json`. The opening carries no brand mention: the title line is "This is <Topic>, explained." The brand appears where it helps the viewer, in the corner mark, the chapter cards and the ending. Aim for "this page makes really good content", not an ad.

## Audience

Whatever the profile says; global by default. Use who actually goes or does the thing (official data), not who the page wishes watched.

## Calls to action

The profile's `cta`: `spoken` is the closing line the narrator says, `card` is the end-card text. Real and doable: nothing clickable is promised in a video ("on this page", "click"). No "like and subscribe" unless the profile asks for it. If the page sells something (a product, a service, a site), the CTA names a real, doable step.

## Photography

Don't oversaturate; don't crop faces or hero elements; avoid improper poses and religious symbols used decoratively. Add the audience-specific limits in the locale sub-skills (MENA, Iran).
