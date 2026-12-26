# QA: contact sheet (one frame every N s) + black/frozen frame scan for a rendered film
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.abspath(__file__))
vid = sys.argv[1]; step = float(sys.argv[2]) if len(sys.argv) > 2 else 5
out = os.path.join(ROOT, "..", "out", "qa"); os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"fps=1/{step},scale=384:216", os.path.join(out, "%04d.jpg")], check=True)
fs = sorted(os.listdir(out)); cols = 8; W, H = 384, 216
for part in range(0, len(fs), 64):
    chunk = fs[part:part + 64]; rows = (len(chunk) + cols - 1) // cols
    sh = Image.new("RGB", (cols * W, rows * H)); d = ImageDraw.Draw(sh)
    for k, f in enumerate(chunk):
        im = Image.open(os.path.join(out, f)); x, y = (k % cols) * W, (k // cols) * H; sh.paste(im, (x, y))
        t = (part + k) * step; d.text((x + 5, y + 5), f"{int(t // 60)}:{t % 60:04.1f}", fill="yellow")
    sh.save(os.path.join(ROOT, "..", "out", f"qa_sheet_{part // 64}.jpg"), quality=85)
# scan for black frames and long freezes at 2 fps
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", "fps=2,scale=96:54,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 54, 96).astype(np.float32)
black = [i / 2 for i in range(len(fr)) if fr[i].mean() < 6]
diff = np.abs(np.diff(fr, axis=0)).mean((1, 2)); still = 0; freezes = []
for i, dv in enumerate(diff):
    still = still + 1 if dv < 0.25 else 0
    if still == 12: freezes.append((i - 11) / 2)
print("black frames (s):", black[:40]); print("freezes >6s start (s):", freezes)
