# Mix a Short: voice + music bed + the sound cues the page lists in timeline.json, to -14 LUFS, then mux with the picture.
# usage: node build/py.mjs build/mix_short.py <slug> <music|none> [music_offset_s] [--final]
#   <music> = file stem in assets/music/ (mp3 or wav), or none. A silent Short (tts_short.py --silent) has no voice: the bed carries it.
#   With no voice and no music the output is the picture alone, with no sound track. Cues: a file in assets/sfx/<name>.(wav|mp3) wins; otherwise a synthesized
#   whoosh, swish, train, pop, click, thud, stamp, ding or cash. Output shorts/<slug>/<slug>-720p.mp4 (or <slug>.mp4 with --final).
import glob, json, os, shutil, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, ".."))
SR = 48000
MUSIC_UNDER_VO, MUSIC_TAIL = -20.0, -9.0   # dB relative to the voice; the bed rises after the last word
rng = np.random.default_rng(7)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.clip(t / max(a, 1e-4), 0, 1) * np.exp(-np.maximum(t - a, 0) / d)


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def whoosh(dur, lo, hi):
    n = int(dur * SR); x = rng.standard_normal(n)
    a, b = band(x, lo, lo * 3), band(x, hi / 3, hi)
    k = np.sin(np.linspace(0, np.pi, n)) ** 2; mix = np.linspace(0, 1, n) ** 1.5
    return (a * (1 - mix) + b * mix) * k


def tone(freqs, dur, decay, attack=.002):
    n = int(dur * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) * w for f, w in freqs) * env(n, attack, decay)


def synth(name):
    if name == "whoosh": y = whoosh(.42, 250, 4000)
    elif name == "swish": y = whoosh(.26, 900, 7000)
    elif name == "train": y = whoosh(.9, 120, 2500)
    elif name == "pop":
        n = int(.09 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * (380 * t + 2600 * t * t)) * env(n, .002, .03)
    elif name == "click":
        n = int(.012 * SR); y = band(rng.standard_normal(n), 2500, 9000) * env(n, .0005, .003)
    elif name == "thud":
        n = int(.5 * SR); t = np.arange(n) / SR; f = 45 + 70 * np.exp(-t / .05)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .16) + .5 * band(rng.standard_normal(n), 80, 1200) * env(n, .001, .02)
    elif name == "stamp":
        n = int(.3 * SR); t = np.arange(n) / SR; f = 90 + 120 * np.exp(-t / .03)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .07) + .6 * band(rng.standard_normal(n), 300, 3000) * env(n, .001, .025)
    elif name == "ding": y = tone([(1568, 1), (2093, .6), (3136, .25)], 1.0, .28)
    elif name == "cash":
        y = np.zeros(int(.8 * SR)); c = band(rng.standard_normal(int(.03 * SR)), 2000, 8000) * env(int(.03 * SR), .001, .008)
        y[:len(c)] += c; d1 = tone([(2637, 1), (3951, .4)], .7, .18); d2 = tone([(3520, 1), (5274, .3)], .7, .22)
        o = int(.07 * SR); y[o:o + len(d1)] += d1[:len(y) - o]; o = int(.14 * SR); y[o:o + len(d2)] += d2[:len(y) - o]
    else:
        print(f"WARNING: no sound for cue '{name}' (add assets/sfx/{name}.wav or use whoosh, swish, train, pop, click, thud, stamp, ding, cash); skipped")
        return np.zeros(1)
    return y / (np.abs(y).max() + 1e-9) * 10 ** (-12 / 20)


def load(path, start=0.0, dur=None):
    if not path.endswith(".wav"):
        wav = os.path.join(ROOT, "out", "_cache", os.path.basename(path) + ".wav"); os.makedirs(os.path.dirname(wav), exist_ok=True)
        if not os.path.exists(wav): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ac", "1", "-ar", str(SR), wav], check=True)
        path = wav
    y, sr = sf.read(path, start=int(start * SR), frames=-1 if dur is None else int(dur * SR), always_2d=True)
    assert sr == SR, path
    return y.mean(1)


def lib(name):   # assets/sfx/<name>.wav, or any file ending in _<name>.<ext> (fs428334_pour.mp3 answers to "pour")
    hits = glob.glob(os.path.join(ROOT, "assets", "sfx", name + ".*")) or glob.glob(os.path.join(ROOT, "assets", "sfx", "*_" + name + ".*"))
    if not hits: return None
    y = load(hits[0], 0.0, 4.0)
    y *= 10 ** (-24 / 20) / (np.sqrt(np.mean(y ** 2)) + 1e-9)
    r = int(.05 * SR); y[:r] *= np.linspace(0, 1, r); r = min(len(y), int(.6 * SR)); y[-r:] *= np.linspace(1, 0, r)
    return y


def main(slug, music, off, final):
    d = os.path.join(ROOT, "shorts", slug)
    TL = json.load(open(os.path.join(d, "timeline.json"))); words = json.load(open(os.path.join(d, "words.json")))["words"]
    n = int(TL["duration"] * SR)
    vp = os.path.join(d, "voice.wav"); has_voice = os.path.exists(vp) and not json.load(open(os.path.join(d, "words.json"))).get("silent")
    pic = os.path.join(d, ".work", "picture-1080.mp4" if final else "picture-720.mp4")
    if not os.path.exists(pic): sys.exit(f"render the picture first: node build/render_short.mjs {slug} video{' --final' if final else ''}")
    out = os.path.join(d, f"{slug}{'' if final else '-720p'}.mp4")
    if not has_voice and music == "none":
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pic, "-map", "0:v", "-c:v", "copy", "-movflags", "+faststart", out], check=True)
        if final: shutil.rmtree(os.path.join(d, ".work"), ignore_errors=True)
        return print(f"{slug}: no voice, no music: wrote the picture alone to {out}")
    vo = np.zeros(n)
    if has_voice:
        voice = load(vp); v = np.abs(voice)
        voice *= 10 ** (-20.2 / 20) / float(np.sqrt(np.mean(voice[v > 0.01] ** 2)))
        vo[:len(voice)] = voice[:n]
    fx = np.zeros(n)
    for c in TL.get("fx", []):
        y = lib(c["n"]); y = synth(c["n"]) if y is None else y
        a = int(c["t"] * SR); y = y[:max(0, n - a)] * 10 ** (c.get("g", 0) / 20); fx[a:a + len(y)] += y
    mus = np.zeros(n)
    if music != "none":
        mp = glob.glob(os.path.join(ROOT, "assets", "music", music + ".*"))
        if not mp: sys.exit(f"no assets/music/{music}.mp3 (log it in assets/music/music_log.json with its credit line)")
        m = load(mp[0], off, TL["duration"]); mus[:len(m)] = m[:n]
        vend = words[-1]["e"] if has_voice else 0.0; t = np.arange(n) / SR
        gain = np.where(t < vend, MUSIC_UNDER_VO, MUSIC_UNDER_VO + (MUSIC_TAIL - MUSIC_UNDER_VO) * np.clip((t - vend) / .3, 0, 1))
        mus *= 10 ** ((-20.2 + gain) / 20) / (np.sqrt(np.mean(mus ** 2)) + 1e-9)
        r = int(.05 * SR); mus[:r] *= np.linspace(0, 1, r); r = int(.5 * SR); mus[-r:] *= np.linspace(1, 0, r)
    raw = os.path.join(d, "mix_raw.wav"); sf.write(raw, vo + fx + mus, SR)
    js = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    js = json.loads(js[js.rindex("{"): js.rindex("}") + 1])
    af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
    wav = os.path.join(d, "mix.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", af, "-ar", str(SR), "-ac", "2", wav], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pic, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
    if final: shutil.rmtree(os.path.join(d, ".work"), ignore_errors=True)
    print(f"{slug}: {len(TL.get('fx', []))} sound cues, {js['input_i']} LUFS -> -14, wrote {out}")


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    main(a[0], a[1], float(a[2]) if len(a) > 2 else 0.0, "--final" in sys.argv)
