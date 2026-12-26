# Cut a B-roll clip into 30 fps JPEG frames the page can play: assets/frames/<name>/0001.jpg ... and updates assets/frames/manifest.json
# usage: node build/py.mjs build/frames_short.py <name> <source file in assets/broll> <start s> <duration s> [speed]
import json, os, subprocess, sys
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
name, src, ss, dur = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); sp = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
d = os.path.join(A, "frames", name); os.makedirs(d, exist_ok=True)
vf = f"setpts=PTS/{sp},fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", os.path.join(A, "broll", src), "-vf", vf, "-q:v", "3", os.path.join(d, "%04d.jpg")], check=True)
mp = os.path.join(A, "frames", "manifest.json"); man = json.load(open(mp)) if os.path.exists(mp) else {}
man[name] = len([f for f in os.listdir(d) if f.endswith(".jpg")]); json.dump(man, open(mp, "w"), indent=1)
print(name, man[name], "frames (vertical crop; for a 16:9 crop change scale/crop in this file)")
