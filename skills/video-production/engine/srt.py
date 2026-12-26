# Writes out/<name>.srt from the measured narration lines (captions use correct spelling).
import json, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(os.path.join(ROOT, "..", "out", "vo", "current", "lines.json")))
name = sys.argv[1] if len(sys.argv) > 1 else "oktoberfest-film"
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)) % 1000:03d}"
def split(txt, maxc=84):
    if len(txt) <= maxc: return [txt]
    cands = [i for i, ch in enumerate(txt[:maxc]) if ch in ".,:;?،؛؟"]
    cut = cands[-1] if cands and cands[-1] > 20 else txt.rfind(" ", 0, maxc)
    return [txt[:cut + 1].strip()] + split(txt[cut + 1:].strip(), maxc)
out, k = [], 1
for i, l in enumerate(L):
    parts = split(l["text"]); d = (l["end"] - l["start"]) / sum(len(p) for p in parts); t = l["start"]
    nxt = L[i + 1]["start"] if i + 1 < len(L) else l["end"] + 2
    for j, p in enumerate(parts):
        e = t + d * len(p); end = min(e + 0.25, nxt - 0.05) if j == len(parts) - 1 else e
        out.append(f"{k}\n{ts(t)} --> {ts(end)}\n{p}\n"); k += 1; t = e
TLD = json.load(open(os.path.join(ROOT, "timeline.json")))
cues = [(ln.split("\n")[1], ln) for ln in out]
for c in TLD.get("clips", []):
    cues.append((f"{ts(c['t'])} --> {ts(c['t'] + c['dur'])}", f"0\n{ts(c['t'])} --> {ts(c['t'] + c['dur'])}\n[Band and crowd sing \u201cEin Prosit der Gem\u00fctlichkeit\u201d]\n"))
cues.sort(key=lambda c: c[0])
out = [f"{i + 1}\n" + c[1].split("\n", 1)[1] for i, c in enumerate(cues)]
open(os.path.join(ROOT, "..", "out", name + ".srt"), "w").write("\n".join(out))
print(len(out), "cues")
