# Optional: capturing real site or app screens (phone view)

Use this only when the person wants a real screen in the Short: their own product's search or result, a timetable, an official page. It is never a required step. Start a separate sub-agent on a fast, low-cost model with this file, so its browser screenshots stay out of the main conversation.

Use the Claude desktop app's built-in browser (`mcp__Claude_Browser__*`) in phone view, or Claude in Chrome if that's what the person uses.

**The one rule: use the site like a person.** Fill in its search form and press its own buttons (including any edit button to change dates). Never open a results address directly, a "continue your search" tile or a saved search, and never script clicks that skip the page's own buttons: shortcuts like these are what bring up bot checks. Never fake a phone view with a narrowed desktop window: only real phone emulation gets a site's mobile page.

## Set up

1. Open the site's search page (`preview_start` with the URL, or `navigate`), on the market and currency the story needs.
2. `resize_window` width 430, height 932, then reload once (many sites pick the layout when the page loads).
3. Check with `javascript_tool`: `navigator.userAgent` contains `Mobile`, `innerWidth` is 430, `devicePixelRatio` is 2. The page should show its mobile layout.
4. The app may clear the phone size when a turn ends; set it again (and reload) in a later turn.

## Searching

- Type into the form, pick the right suggestion (if it doesn't appear, shorten the text), choose dates in the date picker, set travellers or guests, then press the search button and wait for real results (often 10 to 20 s).
- To change the search, use the page's own edit button and search again.
- Scroll by hand so everything the voice talks about (the name, the dates, the price) is in view together.

## Capture and save

- Take a `screenshot` (scale 1), then `zoom` (scale 1) on the region you need, in that screenshot's coordinates. The zoom saves a native-pixel PNG whose path the result prints; the screenshot's own file is too soft to use. Copy it to `shorts/<slug>/img/` with a clear name (`hotel-1n-phone-2026-11-03.png`).
- Full phone width comes out about 800 px; check with `sips -g pixelWidth <file>` (780 px or more is fine). For a tall area, zoom in two parts and join them with ffmpeg `vstack`; never stretch.
- Never an AI upscaler (it can change a digit) and never `screencapture` (it records whatever is on screen).

## Before keeping a screenshot

- Real results, not a loading screen or a security page; the right place, dates and travellers in the header.
- Like for like across compared searches: same room or fare type, same conditions (result order changes between searches).
- No pointer, hover state or open menu; logged out, so no personal name or account shows.

## Logging

A dated line in `facts.md`: what was searched, the result, the price exactly as shown, time and site, file names, and "form-only, phone view". Log the file in `rights-log.md` with its owner. Prices move within hours, so capture on the day you render; never retype or edit a number.

## When something goes wrong

- **A security check appears.** Assume a shortcut caused it and go back to the search page and the form. If it appears even through the form, stop and ask the person in one line to clear it themselves in the browser pane, then reload and carry on. Never tick the box, solve the challenge or get around it.
- **Desktop layout:** the phone size was set after the page loaded. Reload.
- **The page tries to open its app:** ignore it and carry on.
- **A price differs from an earlier run:** normal. Log the new price with its time; never reuse an old figure on screen.
