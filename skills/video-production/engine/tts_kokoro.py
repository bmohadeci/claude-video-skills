# Kokoro narration from script.json (legacy local voice, not used for new videos). Same lines.json shape as tts_elevenlabs.py.
# usage: python tts_kokoro.py [voice] [speed] [only_ids,comma,separated]
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

M = os.path.expanduser(os.environ.get("KOKORO_MODELS", "~/kokoro-models"))
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
VOICE = sys.argv[1] if len(sys.argv) > 1 else "af_heart"
SPEED = float(sys.argv[2]) if len(sys.argv) > 2 else 0.92
GAP, CARD, LEAD = 0.40, 4.0, 0.30

# hand-made phonemes for words the default phonemizer gets wrong (longest keys first)
IPA = {
    "Ein Prosit der Gemütlichkeit": "aɪn pɹˈoʊzɪt dɛɹ ɡəmˈuːtlɪçkaɪt", "Theresienwiese": "təɹˈeɪziənvˌiːzə", "Oktoberfests": "ɑːktˈoʊbɚfɛsts",
    "Oktoberfest": "ɑːktˈoʊbɚfɛst", "Wiesn": "vˈiːzən", "Therese": "təɹˈeɪzə", "Ludwig": "lˈuːdvɪɡ", "Maß": "mˈɑːs",
    "Augsburg": "ˈaʊɡzbʊɹk", "Hofbräu": "hˈoʊfbɹɔɪ", "Löwenbräu": "lˈɜːvənbɹɔɪ", "Augustiner": "aʊɡʊstˈiːnɚ", "Hacker-Pschorr": "hˈækɚʃˈɔːɹ",
    "Paulaner": "paʊlˈɑːnɚ", "Spaten": "ʃpˈɑːtən", "Nuremberg": "njˈʊɹəmbɜːɡ", "Qingdao": "tʃˈɪŋdaʊ", "Blumenau": "blˈuːmənaʊ",
     "Ude": "ˈuːdə", "Reiter": "ɹˈaɪtɚ",
}
KEYS = sorted(IPA, key=len, reverse=True)
PAT = re.compile(r"(?<![\w-])(" + "|".join(re.escape(k) for k in KEYS) + r")(?![\w-])")


def pauses(a, sr, thr=0.0126, minlen=0.06):
    # silent stretches inside a line (RMS below about -38 dBFS for 60 ms or more)
    hop = int(sr * 0.01); n = len(a) // hop
    rms = np.sqrt(np.array([np.mean(a[i * hop:(i + 1) * hop] ** 2) for i in range(n)]) + 1e-12)
    out, i = [], 0
    while i < n:
        if rms[i] < thr:
            j = i
            while j < n and rms[j] < thr: j += 1
            if (j - i) * 0.01 >= minlen: out.append([round(i * 0.01, 3), round(j * 0.01, 3)])
            i = j
        else: i += 1
    return out


def phonemes(k, say):
    parts, s = PAT.split(say), ""
    for i, p in enumerate(parts):
        seg = IPA[p] if i % 2 else (k.tokenizer.phonemize(p, "en-us") if p.strip() else "")
        if not seg: continue
        if s and not s.endswith(" ") and not seg.startswith(" ") and (i % 2 or p[:1] == " "): s += " "
        s += seg
    return re.sub(r"\s+", " ", s).strip()


if __name__ == "__main__":
    only = set(sys.argv[3].split(",")) if len(sys.argv) > 3 else None
    S = json.load(open(os.path.join(ROOT, "script.json")))
    k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
    out = os.path.join(ROOT, "out", "vo", f"kokoro_{VOICE}")
    os.makedirs(out, exist_ok=True)
    meta, t, prev = [], LEAD, None
    for ci, ch in enumerate(S["chapters"]):
        for li, ln in enumerate(ch["lines"]):
            say = ln.get("say", ln["text"])
            p = os.path.join(out, ln["id"] + ".wav")
            stale = not os.path.exists(p) or json.load(open(p + ".json")).get("say") != say if os.path.exists(p + ".json") else True
            if (only is None and stale) or (only and ln["id"] in only):
                a, sr = k.create(phonemes(k, say), voice=VOICE, speed=SPEED, lang="en-us", is_phonemes=True)
                nz = np.where(np.abs(a) > 0.01)[0]
                a = a[max(0, nz[0] - 600): nz[-1] + 1800] if len(nz) else a
                sf.write(p, a, sr); json.dump({"say": say}, open(p + ".json", "w"))
            a, sr = sf.read(p)
            if prev is not None:
                t += (CARD if li == 0 else GAP) + prev.get("pause", 0)
            d = len(a) / sr
            meta.append({"id": ln["id"], "chapter": ch["id"], "start": round(t, 3), "end": round(t + d, 3), "dur": round(d, 3), "text": ln["text"], "say": say,
                         "file": os.path.relpath(p, ROOT), "align": [], "pauses": pauses(a, sr)})
            print(f"{t:7.2f}  {d:5.2f}  {ln['id']:11s} {ln['text'][:70]}")
            t += d; prev = ln
    json.dump(meta, open(os.path.join(out, "lines.json"), "w"), indent=1, ensure_ascii=False)
    cur = os.path.join(ROOT, "out", "vo", "current")
    if os.path.islink(cur): os.remove(cur)
    elif os.path.isdir(cur) and os.name == "nt": os.rmdir(cur)
    if not os.path.exists(cur):
        if os.name == "nt":
            try:
                import _winapi; _winapi.CreateJunction(os.path.abspath(out), os.path.abspath(cur))
            except Exception: subprocess.run(["cmd", "/c", "mklink", "/J", os.path.abspath(cur), os.path.abspath(out)], check=True, capture_output=True)
        else: os.symlink(os.path.basename(out), cur)
    print(f"total {t:.2f}s = {t/60:.2f} min")
