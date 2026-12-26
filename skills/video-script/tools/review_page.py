#!/usr/bin/env python3
"""Build review.html (script + storyboard) from a project's script.json and storyboard.md.

usage: python review_page.py <project_dir> [--out review.html] [--lines path/to/lines.json] [--frames dir] [--no-frames]

The page is generated: edit script.json / storyboard.md and run this again. Never edit the HTML.
Timings come from the measured narration (out/vo/current/lines.json) when it exists, otherwise they are estimated.
Frames are optional: <frames>/<line_id>.jpg, for example stills from a pilot or the finished film.
Arabic and Farsi (script.json "lang": "ar" / "fa") build a right-to-left page set in Cairo / Vazirmatn (Google Fonts).
The series name comes from script.json "title" ("<series>: <Topic>"), else the project's brand.json "series" or "name".
"""
import base64, datetime, difflib, html, json, os, re, sys

WPS, GAP, CARD, LEAD = 2.6, 0.4, 4.0, 0.3
TAG = re.compile(r"\[([^\]]+)\]")
RTL_LANGS = {"ar", "fa", "he", "ur"}
ARABIC = re.compile(r"[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]")
MARKS = re.compile(r"[‌ؐ-ًؚ-ٰٟۖ-ۭـ]")
EDGE = re.compile(r"^[\W_]+|[\W_]+$")


def esc(s):
    return html.escape(str(s or ""), quote=True)


def inline(s):
    s = esc(s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    return s


def tc(t):
    t = max(0, int(round(t)))
    return f"{t // 60}:{t % 60:02d}"


def parse_storyboard(path):
    rows, notes, cols = {}, [], None
    if not os.path.exists(path):
        return rows, notes
    lines = open(path, encoding="utf-8").read().splitlines()
    i = 0
    while i < len(lines):
        ln = lines[i].strip()
        if ln.startswith("|") and cols is None and "line" in ln.lower():
            cols = [c.strip().lower() for c in ln.strip("|").split("|")]
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                row = dict(zip(cols, cells))
                if row.get("line"):
                    rows[row["line"]] = row
                i += 1
            continue
        if cols is not None:
            notes.append(lines[i])
        i += 1
    return rows, notes


def notes_html(md):
    out, inlist, para = [], False, []

    def flush():
        nonlocal para
        if para:
            out.append('<p dir="auto">' + inline(" ".join(para)) + "</p>")
            para = []

    for raw in md:
        ln = raw.strip()
        if not ln:
            flush()
            if inlist: out.append("</ul>"); inlist = False
            continue
        if ln.startswith("#"):
            flush()
            if inlist: out.append("</ul>"); inlist = False
            out.append('<h3 dir="auto">' + inline(ln.lstrip("#").strip()) + "</h3>")
        elif ln.startswith(("- ", "* ")):
            flush()
            if not inlist: out.append("<ul>"); inlist = True
            out.append('<li dir="auto">' + inline(ln[2:]) + "</li>")
        else:
            if inlist: out.append("</ul>"); inlist = False
            para.append(ln)
    flush()
    if inlist: out.append("</ul>")
    return "\n".join(out)


def word_key(w):
    # diacritics, tatweel, edge punctuation and case alone don't make a word "different"
    if w.startswith("\x00"): return w
    k = EDGE.sub("", MARKS.sub("", w)).casefold()
    return k or w


def spoken_html(caption, say):
    # the spoken line with only the words that differ from the caption emphasised; tags become chips
    a, b = caption.split(), TAG.sub(lambda m: " \x00" + m.group(1) + "\x00 ", say).split()
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [word_key(w) for w in a], [word_key(w) for w in b], autojunk=False).get_opcodes():
        for w in b[j1:j2]:
            if w.startswith("\x00"):
                out.append(f'<span class="tag" dir="ltr">{esc(w.strip(chr(0)))}</span>')
            elif op == "equal":
                out.append(esc(w))
            else:
                out.append(f'<b>{esc(w)}</b>')
    return " ".join(out)


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    proj = os.path.abspath(args[0])
    opt = lambda k, d=None: args[args.index(k) + 1] if k in args else d
    out = os.path.join(proj, opt("--out", "review.html"))
    S = json.load(open(os.path.join(proj, "script.json"), encoding="utf-8"))
    board, notes = parse_storyboard(os.path.join(proj, "storyboard.md"))
    lines_path = opt("--lines", os.path.join(proj, "out", "vo", "current", "lines.json"))
    measured = {}
    if os.path.exists(lines_path):
        measured = {l["id"]: l for l in json.load(open(lines_path, encoding="utf-8"))}
    frames = None if "--no-frames" in args else opt("--frames", os.path.join(proj, "review", "frames"))

    # timings: measured when every line has one, else estimated
    flat = [(ch, ln) for ch in S["chapters"] for ln in ch["lines"]]
    use_measured = flat and all(ln["id"] in measured for _, ln in flat)
    t, starts, end = LEAD, {}, 0.0
    for k, (ch, ln) in enumerate(flat):
        if use_measured:
            starts[ln["id"]] = measured[ln["id"]]["start"]; end = measured[ln["id"]]["end"]
            continue
        if k:
            prev_ch, prev = flat[k - 1]
            t += (CARD if ch is not prev_ch else GAP) + float(prev.get("pause", 0))
        starts[ln["id"]] = t
        d = len(re.sub(r"\[[^\]]+\]", "", ln.get("say") or ln["text"]).split()) / WPS
        t += d; end = t
    runtime = f"{tc(end)} {'measured' if use_measured else 'estimated'}"

    v = S.get("voice") or {}
    narrator = v.get("name") or v.get("voice_id") or ""
    if v.get("provider"): narrator = f"{narrator} ({v['provider']}{', ' + v['model'] if v.get('model') else ''})"
    BR = json.load(open(os.path.join(proj, "brand.json"), encoding="utf-8")) if os.path.exists(os.path.join(proj, "brand.json")) else {}
    SERIES = BR.get("series") or BR.get("name") or "Video"
    title = S.get("title", SERIES)
    topic = title.split(":", 1)[1].strip() if ":" in title else title
    lang = (S.get("lang") or "").split("-")[0].lower()
    if not lang:
        sample = " ".join(ln["text"] for _, ln in flat)
        lang = "ar" if len(ARABIC.findall(sample)) > len(re.findall(r"[A-Za-z]", sample)) else "en"
    rtl = lang in RTL_LANGS
    n_lines = len(flat)
    n_board = sum(1 for _, ln in flat if ln["id"] in board)

    def img(lid):
        if not frames: return ""
        p = os.path.join(frames, f"{lid}.jpg")
        if not os.path.exists(p): return ""
        b = base64.b64encode(open(p, "rb").read()).decode()
        return f'<img src="data:image/jpeg;base64,{b}" alt="Frame for {esc(lid)}" loading="lazy">'

    chap_nav, script_html, board_html = [], [], []
    for ci, ch in enumerate(S["chapters"]):
        first = ch["lines"][0]["id"] if ch["lines"] else None
        st = starts.get(first, 0)
        anchor = "ch-" + re.sub(r"[^a-z0-9_-]", "", ch["id"].lower())
        chap_nav.append(f'<a href="#{anchor}" class="chip"><span class="tc">{tc(st)}</span><bdi>{esc(ch["name"])}</bdi></a>')
        card = f'<p class="card-title"><span class="lbl">Chapter card</span><bdi>{esc(ch["card"])}</bdi></p>' if ch.get("card") and ch.get("card") != ch.get("name") else ""
        music = f'<span class="meta-pill"><span class="lbl">Music</span><bdi>{esc(ch["music"])}</bdi></span>' if ch.get("music") else ""
        head = f'<header class="ch-head" id="{anchor}"><h2><span class="tc">{tc(st)}</span><bdi>{esc(ch["name"])}</bdi></h2>{music}</header>{card}'
        sl, bl = [], []
        for ln in ch["lines"]:
            lid, txt = ln["id"], ln["text"]
            say_el = ln.get("say_el")
            say = say_el or ln.get("say") or txt
            spoken = ""
            if say != txt:
                spoken = f'<p class="spoken"><span class="lbl">Spoken</span><span dir="auto">{spoken_html(txt, say)}</span></p>'
            pause = f'<span class="pause" dir="ltr">pause {float(ln["pause"]):g} s</span>' if ln.get("pause") else ""
            sl.append(f'<div class="ln"><span class="tc">{tc(starts[lid])}</span><div class="ln-body"><p class="cap" dir="auto">{esc(txt)}</p>{spoken}{pause}</div></div>')
            row = board.get(lid)
            if row:
                fields = [("Shot and motion", row.get("shot and motion")), ("On-screen text", row.get("on-screen text")),
                          ("Real asset", row.get("real asset")), ("Transition in", row.get("in")), ("Sound", row.get("sfx"))]
                dl = "".join(f'<div><dt>{esc(k)}</dt><dd dir="auto">{inline(val)}</dd></div>' for k, val in fields if val)
                style = f'<span class="style" dir="auto">{esc(row.get("style"))}</span>' if row.get("style") else ""
                body = f'{style}<dl>{dl}</dl>'
            else:
                body = '<p class="missing">No storyboard row for this line yet.</p>'
            fig = img(lid)
            fig_html = f'<figure>{fig}</figure>' if fig else ""
            bl.append(f'<article class="beat{" has-frame" if fig else ""}">{fig_html}<div class="beat-body">'
                      f'<div class="beat-head"><span class="tc">{tc(starts[lid])}</span><span class="lid">{esc(lid)}</span></div>'
                      f'<p class="cap" dir="auto">{esc(txt)}</p>{body}</div></article>')
        script_html.append(f'<section class="chapter">{head}<div class="lines">{"".join(sl)}</div></section>')
        board_html.append(f'<section class="chapter">{head.replace(chr(34) + anchor + chr(34), chr(34) + anchor + "-b" + chr(34))}<div class="beats">{"".join(bl)}</div></section>')

    notes_block = f'<section class="notes"><h2>Production notes</h2>{notes_html(notes)}</section>' if any(n.strip() for n in notes) else ""
    gen = datetime.date.today().isoformat()
    stats = [f'<div><dt>Narration</dt><dd dir="auto">{esc(runtime)}</dd></div>', f"<div><dt>Lines</dt><dd>{n_lines}</dd></div>",
             f'<div><dt>Storyboarded</dt><dd dir="auto">{n_board} of {n_lines}</dd></div>']
    if narrator: stats.append(f'<div><dt>Narrator</dt><dd dir="auto">{esc(narrator)}</dd></div>')
    page = TEMPLATE.format(lang=esc(lang), dir="rtl" if rtl else "ltr", arabic_font=("&family=Vazirmatn:wght@400;500;700;800" if lang == "fa" else "&family=Cairo:wght@400;500;700;800") if rtl else "",
                           title=esc(topic), series=esc(title.split(":")[0] if ":" in title else SERIES),
                           stats="".join(stats), chapters="".join(chap_nav), script="".join(script_html),
                           board="".join(board_html), notes=notes_block, gen=gen,
                           board_missing="" if board else '<p class="missing banner">No storyboard.md in this project yet. The storyboard view shows the lines only.</p>')
    open(out, "w", encoding="utf-8").write(page)
    print(f"wrote {out} ({os.path.getsize(out) // 1024} KB): {n_lines} lines, {n_board} storyboard rows, runtime {runtime}, {lang} {'rtl' if rtl else 'ltr'}")


TEMPLATE = """<!doctype html>
<html lang="{lang}" dir="{dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} Script and Storyboard</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Epilogue:wght@400;500;700;800&family=IBM+Plex+Mono:wght@400;500{arabic_font}&display=swap">
<style>
/* Production document: timecode gutter on the left, a 68ch reading column, storyboard beats with their frame beside the shot notes. */
:root {{
  --bg: #F5F6F1; --surface: #FFFFFF; --ink: #1E241D; --muted: #5C665A; --rule: #D9DFD2;
  --green: #4E8507; --lime: #99CC00; --tag-bg: #FFF1A8; --tag-ink: #4D4100; --pause-bg: #E7EEDD;
  --display: "Epilogue", "Helvetica Neue", Arial, sans-serif; --body: "Epilogue", "Helvetica Neue", Arial, sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, Menlo, monospace;
}}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{
  --bg: #121511; --surface: #1A1F19; --ink: #E7ECE3; --muted: #9DA898; --rule: #2E362B;
  --green: #9BD14A; --lime: #99CC00; --tag-bg: #3B3612; --tag-ink: #FFE680; --pause-bg: #26301F; color-scheme: dark; }} }}
:root[data-theme="dark"] {{ --bg: #121511; --surface: #1A1F19; --ink: #E7ECE3; --muted: #9DA898; --rule: #2E362B;
  --green: #9BD14A; --lime: #99CC00; --tag-bg: #3B3612; --tag-ink: #FFE680; --pause-bg: #26301F; color-scheme: dark; }}
* {{ box-sizing: border-box; }}
body {{ background: var(--bg); color: var(--ink); font-family: var(--body); font-size: 16px; line-height: 1.55; padding-inline: 16px; padding-block: 0 48px; }}
.wrap {{ max-width: 980px; margin: 0 auto; }}
.top {{ padding-block: 40px 20px; border-bottom: 1px solid var(--rule); display: grid; gap: 14px; }}
.eyebrow {{ font-size: 12px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--green); }}
h1 {{ font-family: var(--display); font-weight: 800; font-size: clamp(32px, 6vw, 52px); line-height: 1.02; margin: 0; letter-spacing: -.02em; text-wrap: balance; }}
.stats {{ display: flex; flex-wrap: wrap; gap: 10px 28px; margin: 0; }}
.stats dt {{ font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }}
.stats dd {{ margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }}
.howto {{ color: var(--muted); font-size: 14px; margin: 0; max-width: 68ch; }}
.bar {{ position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: var(--bg); padding-block: 12px; border-bottom: 1px solid var(--rule); display: grid; gap: 10px; }}
.tabs {{ display: inline-flex; gap: 4px; background: var(--surface); border: 1px solid var(--rule); border-radius: 999px; padding: 4px; width: max-content; }}
.tabs button {{ font: inherit; font-weight: 700; font-size: 14px; border: 0; background: transparent; color: var(--muted); padding: 6px 16px; border-radius: 999px; cursor: pointer; }}
.tabs button[aria-selected="true"] {{ background: var(--green); color: var(--surface); }}
.tabs button:focus-visible, .chip:focus-visible {{ outline: 2px solid var(--lime); outline-offset: 2px; }}
.chapters {{ display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; }}
.chip {{ flex: none; display: inline-flex; gap: 8px; align-items: baseline; text-decoration: none; color: var(--ink); background: var(--surface); border: 1px solid var(--rule); border-radius: 999px; padding: 4px 12px; font-size: 13px; font-weight: 600; }}
.tc {{ direction: ltr; unicode-bidi: isolate; font-family: var(--mono); font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; font-weight: 500; }}
.chapter {{ padding-block: 28px 8px; }}
.ch-head {{ display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 16px; scroll-margin-top: 120px; }}
h2 {{ font-family: var(--display); font-weight: 800; font-size: 24px; margin: 0; display: flex; gap: 14px; align-items: baseline; text-wrap: balance; }}
h2 .tc {{ font-size: 15px; }}
.meta-pill {{ font-size: 12px; color: var(--muted); }}
.card-title {{ margin: 4px 0 0; font-size: 14px; color: var(--green); font-weight: 700; }}
.lines {{ display: grid; gap: 14px; margin-top: 16px; }}
.ln {{ display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 12px; }}
.ln .tc {{ padding-top: 3px; }}
.ln-body {{ max-width: 68ch; min-width: 0; }}
.cap {{ margin: 0; font-size: 17px; }}
.spoken {{ margin: 4px 0 0; font-size: 14px; color: var(--muted); }}
.spoken b {{ color: var(--ink); font-weight: 600; background: var(--pause-bg); border-radius: 3px; padding: 0 2px; }}
.lbl {{ font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; margin-inline-end: 8px; }}
.tag {{ background: var(--tag-bg); color: var(--tag-ink); border-radius: 4px; padding: 0 5px; font-family: var(--mono); font-size: 12px; }}
.pause {{ display: inline-block; margin-top: 6px; background: var(--pause-bg); color: var(--green); border-radius: 4px; padding: 0 6px; font-family: var(--mono); font-size: 12px; }}
.beats {{ display: grid; gap: 14px; margin-top: 16px; }}
.beat {{ background: var(--surface); border: 1px solid var(--rule); border-radius: 10px; padding: 14px; display: grid; gap: 14px; }}
.beat.has-frame {{ grid-template-columns: minmax(0, 300px) minmax(0, 1fr); }}
.beat figure {{ margin: 0; }}
.beat img {{ display: block; width: 100%; max-width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 6px; background: var(--rule); }}
.beat-body {{ min-width: 0; display: grid; gap: 8px; align-content: start; }}
.beat-head {{ display: flex; gap: 12px; align-items: baseline; }}
.lid {{ direction: ltr; unicode-bidi: isolate; font-family: var(--mono); font-size: 12px; color: var(--muted); }}
.style {{ justify-self: start; font-size: 12px; font-weight: 700; color: var(--green); border: 1px solid var(--green); border-radius: 999px; padding: 0 10px; }}
dl {{ margin: 0; display: grid; gap: 6px; }}
dl div {{ display: grid; grid-template-columns: 130px minmax(0, 1fr); gap: 10px; }}
dt {{ font-size: 12px; color: var(--muted); font-weight: 600; padding-top: 2px; }}
dd {{ margin: 0; font-size: 14px; overflow-wrap: anywhere; }}
code {{ direction: ltr; unicode-bidi: isolate; font-family: var(--mono); font-size: .9em; }}
.missing {{ color: var(--muted); font-style: italic; margin: 0; font-size: 14px; }}
.banner {{ margin-top: 20px; }}
.notes {{ margin-top: 32px; padding-top: 20px; border-top: 1px solid var(--rule); max-width: 72ch; }}
.notes h3 {{ font-size: 16px; margin: 18px 0 6px; }}
.notes ul {{ margin: 0; padding-inline-start: 20px; display: grid; gap: 4px; }}
.notes p {{ margin: 8px 0; }}
footer {{ margin-top: 40px; color: var(--muted); font-size: 13px; }}
/* Right-to-left (Arabic): the layout mirrors through dir="rtl"; mixed-language text resolves its own direction (dir="auto") and stays right-aligned. */
html[lang="fa"] {{ --display: "Vazirmatn", "Cairo", Tahoma, sans-serif; --body: "Vazirmatn", "Cairo", Tahoma, sans-serif; }}
html[dir="rtl"]:not([lang="fa"]) {{ --display: "Cairo", "Epilogue", "Geeza Pro", Tahoma, sans-serif; --body: "Cairo", "Epilogue", "Geeza Pro", Tahoma, sans-serif; }}
html[dir="rtl"] body {{ line-height: 1.8; }}
html[dir="rtl"] [dir="auto"] {{ text-align: right; }}
html[dir="rtl"] :is(h1, h2, .eyebrow, .stats dt, .lbl) {{ letter-spacing: 0; }}
html[dir="rtl"] h1 {{ line-height: 1.3; }}
html[dir="rtl"] h2 {{ line-height: 1.4; }}
html[dir="rtl"] .cap {{ font-size: 19px; }}
html[dir="rtl"] .spoken {{ font-size: 16px; }}
@media (max-width: 640px) {{
  .beat.has-frame {{ grid-template-columns: minmax(0, 1fr); }}
  dl div {{ grid-template-columns: minmax(0, 1fr); gap: 0; }}
  .ln {{ grid-template-columns: 44px minmax(0, 1fr); }}
}}
@media (prefers-reduced-motion: no-preference) {{ html {{ scroll-behavior: smooth; }} }}
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <span class="eyebrow"><bdi>{series}</bdi> · Script and storyboard</span>
    <h1 dir="auto">{title}</h1>
    <dl class="stats">{stats}</dl>
    <p class="howto" dir="ltr">Generated on {gen} from <code>script.json</code> and <code>storyboard.md</code>. To change anything, edit those files (or ask Claude to) and rebuild this page. Under a caption, the Spoken line shows how the narrator says it, with the words that differ highlighted (diacritics and punctuation alone don't count); yellow chips are delivery tags.</p>
  </header>
  <div class="bar">
    <div class="tabs" role="tablist" aria-label="View">
      <button role="tab" id="tab-script" aria-controls="script" aria-selected="true">Script</button>
      <button role="tab" id="tab-storyboard" aria-controls="storyboard" aria-selected="false">Storyboard</button>
    </div>
    <nav class="chapters" aria-label="Chapters">{chapters}</nav>
  </div>
  <main>
    <section id="script" role="tabpanel" aria-labelledby="tab-script">{script}</section>
    <section id="storyboard" role="tabpanel" aria-labelledby="tab-storyboard" hidden>{board_missing}{board}{notes}</section>
  </main>
  <footer dir="auto">{series} · built with the video-script skill</footer>
</div>
<script>
(function () {{
  var tabs = {{ script: document.getElementById('tab-script'), storyboard: document.getElementById('tab-storyboard') }};
  function show(name, save) {{
    if (!tabs[name]) name = 'script';
    Object.keys(tabs).forEach(function (k) {{
      tabs[k].setAttribute('aria-selected', String(k === name));
      document.getElementById(k).hidden = k !== name;
    }});
    document.querySelectorAll('.chip').forEach(function (a) {{
      var base = a.getAttribute('href').replace(/-b$/, '');
      a.setAttribute('href', name === 'storyboard' ? base + '-b' : base);
    }});
    if (save) {{ try {{ localStorage.setItem('review-tab', name); }} catch (e) {{}} }}
  }}
  tabs.script.addEventListener('click', function () {{ show('script', true); }});
  tabs.storyboard.addEventListener('click', function () {{ show('storyboard', true); }});
  var start = (location.hash || '').slice(1);
  if (!tabs[start]) {{ try {{ start = localStorage.getItem('review-tab') || 'script'; }} catch (e) {{ start = 'script'; }} }}
  show(start, false);
  window.addEventListener('hashchange', function () {{ var h = location.hash.slice(1); if (tabs[h]) show(h, true); }});
}})();
</script>
</body>
</html>
"""

if __name__ == "__main__":
    main()
