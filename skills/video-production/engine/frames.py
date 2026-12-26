# Extract 30 fps JPEG frame sequences for every clip the film uses; writes assets/frames/manifest.json
import json, os, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
CLIPS = {  # name: (source, start s, duration s, speed)
    "crowd": ("px34156561_crowd2025", 1.5, 7.0, 1.0), "ferris": ("px34158991_ferris2025", 0.8, 11.0, 1.0),
    "bavaria": ("px34158561_bavaria2025", 0.5, 3.0, 1.0), "taps": ("px5847832_brasstaps", 1.0, 3.2, 0.75),
    "mugs": ("px5847862_emptymugs", 1.0, 4.2, 0.8), "pour": ("px10988052_pour", 3.0, 9.6, 3.0), "hotel": ("px29456462_hotel", 0, 3.84, 0.6),
    "toast": ("px5847791_toast", 1.0, 10.0, 1.0), "chickens": ("px19537505_chickens", 0.3, 8.0, 1.0), "sausages": ("px10329454_sausages", 1.0, 9.0, 1.0),
    "bed": ("px12188719_bed", 0, 7.9, 0.75), "suitcase": ("px7820807_suitcase", 1.0, 8.0, 1.0), "accordion": ("px8519911_accordion", 2.0, 8.0, 1.0),
    "ice_side": ("px37351246_ice_side", 0.5, 8.0, 1.0), "swingnight": ("px13002893_swing_night", 2.0, 12.0, 1.0), "ridenight": ("px29831554_ride_night", 2.0, 8.0, 1.0),
    "field": ("px31297847_field", 0.0, 8.0, 1.0),
    "water": ("px9755878_water", 0.5, 7.0, 0.85), "pool": ("px6011916_pool", 0.0, 9.0, 1.0),
    "taps2": ("px38683328_taps2", 0.0, 8.0, 1.0), "pour2": ("px5847828_pour2", 0.0, 8.0, 1.0),
    "prosit": ("commons_ein_prosit_bielsko2024.webm", 0.0, 9.96, 1.0),
}
man = {}
for name, (src, ss, dur, sp) in CLIPS.items():
    d = os.path.join(ROOT, "frames", name)
    if not os.path.isdir(d) or len(os.listdir(d)) < 5 or "--force" in sys.argv:
        os.makedirs(d, exist_ok=True)
        vf = f"setpts=PTS/{sp},fps=30,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080"
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(ss), "-t", str(dur), "-i", os.path.join(ROOT, "broll", src if "." in src else src + ".mp4"), "-vf", vf, "-q:v", "3", os.path.join(d, "%04d.jpg")], check=True)
    man[name] = len([f for f in os.listdir(d) if f.endswith(".jpg")])
    print(name, man[name])
json.dump(man, open(os.path.join(ROOT, "frames", "manifest.json"), "w"), indent=1)
