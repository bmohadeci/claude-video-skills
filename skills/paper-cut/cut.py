"""Cut people and objects out of pictures (BiRefNet, runs locally).
python cut.py <pictures dir> <out dir> <jobs.json> [name ...]
jobs.json: {"hero": {"file": "ad.jpg", "crop": [0.1, 0.05, 0.7, 0.9], "fix": 0.7, "sat": 1.15}}
  crop = left, top, right, bottom as fractions (one subject per crop); fix 0-1 = colour-correct a yellowed scan; sat = saturation
Look at _check.jpg afterwards: every cut-out over a flat colour, so leftover background shows."""
import json, os, sys
from pathlib import Path
import cv2
import numpy as np
import onnxruntime as ort

SRC, OUT, JOBS = Path(sys.argv[1]), Path(sys.argv[2]), json.loads(Path(sys.argv[3]).read_text("utf-8"))
MODEL = os.environ.get("PAPER_CUT_MODEL") or str(Path.home() / ".claude/video-skills/models/birefnet_fp16.onnx")
MEAN, STD = np.array([.485, .456, .406], np.float32), np.array([.229, .224, .225], np.float32)
OUT.mkdir(parents=True, exist_ok=True)


def read(p, flag=cv2.IMREAD_COLOR):      # works with non-English folder names on Windows
    return cv2.imdecode(np.fromfile(str(p), np.uint8), flag) if Path(p).exists() else None


def write(p, im):
    cv2.imencode(Path(p).suffix, im)[1].tofile(str(p))


def fix(im, strength, sat):
    x = im.astype(np.float32)
    if strength:
        lo, hi = np.percentile(x, 1.2, axis=(0, 1)), np.percentile(x, 98.6, axis=(0, 1))
        x = x * (1 - strength) + ((x - lo) / np.maximum(hi - lo, 1) * 247 + 4).clip(0, 255) * strength
    h = cv2.cvtColor(x.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
    h[..., 1] = (h[..., 1] * sat).clip(0, 255)
    return cv2.cvtColor(h.astype(np.uint8), cv2.COLOR_HSV2BGR)


o = ort.SessionOptions(); o.log_severity_level = 4
net = ort.InferenceSession(MODEL, o, providers=["CPUExecutionProvider"])      # half-precision on some GPUs returns empty masks
tiles = []
for name in sys.argv[4:] or JOBS:
    j = JOBS[name]; im = read(SRC / j["file"])
    if im is None:
        print("missing", j["file"]); continue
    H, W = im.shape[:2]; a, b, c, d = j.get("crop", [0, 0, 1, 1])
    crop = fix(im, j.get("fix", 0), j.get("sat", 1))[int(b * H):int(d * H), int(a * W):int(c * W)]
    up = min(2.5, max(1.0, 1100 / max(crop.shape[:2])))
    if up > 1:
        crop = cv2.resize(crop, None, fx=up, fy=up, interpolation=cv2.INTER_LANCZOS4)
        crop = cv2.addWeighted(crop, 1.3, cv2.GaussianBlur(crop, (0, 0), 2), -.3, 0)
    t = cv2.cvtColor(cv2.resize(crop, (1024, 1024), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    al = net.run(None, {net.get_inputs()[0].name: ((t - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0].astype(np.float32)
    if al.min() < -.01 or al.max() > 1.01:
        al = 1 / (1 + np.exp(-al))
    al = cv2.resize(al, (crop.shape[1], crop.shape[0]), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8))
    if n > 1:                             # drop small leftover islands
        keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= .03 * st[1:, 4].max()]).astype(np.uint8)
        al *= cv2.dilate(keep, np.ones((5, 5), np.uint8))
    write(OUT / f"{name}.png", np.dstack([crop, (al * 255).astype(np.uint8)]))
    print("cut", name, crop.shape[:2], f"covers {float((al > .5).mean()):.0%}", flush=True)
    x = (crop * al[..., None] + np.array([150, 120, 20]) * (1 - al[..., None])).astype(np.uint8)
    s = min(356 / x.shape[1], 440 / x.shape[0]); x = cv2.resize(x, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    tile = np.full((470, 360, 3), 30, np.uint8); tile[26:26 + x.shape[0], :x.shape[1]] = x
    cv2.putText(tile, name, (4, 19), cv2.FONT_HERSHEY_SIMPLEX, .6, (255, 255, 255), 1); tiles.append(tile)
if tiles:
    while len(tiles) % 6: tiles.append(np.zeros_like(tiles[0]))
    write(OUT / "_check.jpg", np.vstack([np.hstack(tiles[i:i + 6]) for i in range(0, len(tiles), 6)]))
