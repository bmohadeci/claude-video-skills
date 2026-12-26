"""usage: node build/py.mjs build/build_review.py <slug>

Builds the review page in shorts/<slug>/review/: index.html (from build/review.html and shorts/<slug>/review.json,
in the page's colours from brand.json), the 720p video, a poster frame and JPEG thumbnails. Open index.html locally,
or publish the folder as a private Artifact to share a link (references/packaging.md "Review page").
"""
import base64, json, pathlib, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
slug = sys.argv[1]
sd = ROOT / "shorts" / slug
out = sd / "review"
out.mkdir(exist_ok=True)
R = json.loads((sd / "review.json").read_text(encoding="utf-8"))
R["slug"] = slug

video = sd / f"{slug}-720p.mp4"
shutil.copy(video, out / video.name)
R["video"] = video.name
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "0.4", "-i", str(video), "-frames:v", "1", "-q:v", "4", str(out / "poster.jpg")], check=True)
R["poster"] = "poster.jpg"
missing = [t["id"] for t in R["thumbs"] if not (sd / "thumbs" / f"thumb-{t['id']}.png").exists()]
if missing or not R["thumbs"]: sys.exit(f"thumbnails missing ({', '.join(missing) or 'none listed in review.json'}): they come with the draft; render them with node build/thumbs_short.mjs {slug}")
for t in R["thumbs"]:
    dst = out / f"thumb-{t['id']}.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(sd / "thumbs" / f"thumb-{t['id']}.png"), "-q:v", "3", str(dst)], check=True)
    t["file"] = dst.name

BR = json.loads((ROOT / "brand.json").read_text(encoding="utf-8")) if (ROOT / "brand.json").exists() else {}
head = ((BR.get("fonts") or {}).get("headline") or [["assets/fonts/ClashDisplay-700.woff2", 700]])[0][0]
fp = ROOT / head if (ROOT / head).exists() else ROOT / "assets" / "fonts" / "ClashDisplay-700.woff2"
font = base64.b64encode(fp.read_bytes()).decode() if fp.exists() else ""   # no headline font: the page falls back to Arial Black
page = (ROOT / "build" / "review.html").read_text(encoding="utf-8")
fmt = {".woff2": "woff2", ".woff": "woff", ".ttf": "truetype", ".otf": "opentype"}.get(fp.suffix.lower(), "woff2")
page = page.replace("data:font/woff2;base64,__CLASH__", f"data:font/{fp.suffix.lower()[1:]};base64,__CLASH__").replace('format("woff2")', f'format("{fmt}")', 1)
c = BR.get("colors") or {}
for old, key in [("#99CC00", "accent"), ("#4E8507", "accentDark"), ("#FFDD00", "highlight"), ("#FF4814", "alert"), ("#323E48", "panel")]:
    if c.get(key): page = page.replace(old, c[key]).replace(old.lower(), c[key])
data = json.dumps(R, ensure_ascii=False).replace("</", "<\\/")
page = page.replace("__CLASH__", font).replace("/*__REVIEW__*/null", data).replace("__TITLE__", R["pageTitle"])
(out / "index.html").write_text(page, encoding="utf-8")
print("wrote", out / "index.html", "with", ", ".join(sorted(f.name for f in out.iterdir())))
