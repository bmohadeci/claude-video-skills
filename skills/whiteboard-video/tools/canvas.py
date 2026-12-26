"""Place a picture on a full-frame paper canvas so the whiteboard render comes out at the video's size.

usage: canvas.py <in.png> <out.png> [--size 1080x1920] [--box x,y,w,h] [--paper auto|#F5EBD7]
Default box for 1080x1920 is the Short's safe band (x 40..1040, y 300..1280): the page's captions
sit at y 1300 and the top 300 / bottom 520 px stay clear. For 1920x1080 the default is the whole frame
with a 60 px margin. The paper colour is sampled from the picture's corners (auto) so the join is invisible.
Annotate the OUTPUT image: its pixel coordinates are the video's.
"""
import argparse
import cv2
import numpy as np

p = argparse.ArgumentParser()
p.add_argument("src"); p.add_argument("dst")
p.add_argument("--size", default="1080x1920")
p.add_argument("--box", default=None)
p.add_argument("--paper", default="auto")
a = p.parse_args()
W, H = map(int, a.size.lower().split("x"))
img = cv2.imdecode(np.fromfile(a.src, np.uint8), cv2.IMREAD_COLOR)
h, w = img.shape[:2]
if a.paper == "auto":
    k = max(8, min(h, w) // 40)
    corners = [img[4:4 + k, 4:4 + k], img[4:4 + k, -4 - k:-4], img[-4 - k:-4, 4:4 + k], img[-4 - k:-4, -4 - k:-4]]
    paper = np.median(np.concatenate([c.reshape(-1, 3) for c in corners]), axis=0).astype(np.uint8)
else:
    hx = a.paper.lstrip("#"); paper = np.array([int(hx[4:6], 16), int(hx[2:4], 16), int(hx[0:2], 16)], np.uint8)
if a.box:
    bx, by, bw, bh = map(int, a.box.split(","))
elif (W, H) == (1080, 1920):
    bx, by, bw, bh = 40, 300, 1000, 980
else:
    bx, by, bw, bh = 60, 60, W - 120, H - 120
s = min(bw / w, bh / h)
nw, nh = int(round(w * s)), int(round(h * s))
fit = cv2.resize(img, (nw, nh), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
out = np.empty((H, W, 3), np.uint8); out[:] = paper
x0, y0 = bx + (bw - nw) // 2, by + (bh - nh) // 2
out[y0:y0 + nh, x0:x0 + nw] = fit
ok, buf = cv2.imencode(".png", out); buf.tofile(a.dst)
print(f"CANVAS {W}x{H} picture at x={x0} y={y0} w={nw} h={nh} paper=#{paper[2]:02X}{paper[1]:02X}{paper[0]:02X}")
