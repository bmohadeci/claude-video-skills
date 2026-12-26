# Free local voices and transcription for tts_short.py. Runs inside the voices environment (~/.venv/video-maker-voices, Python 3.10 to 3.13), which setup.mjs --voices makes.
# usage: local_tts.py <kokoro|piper> <text file> <out.wav> '<json settings>'
#        local_tts.py whisper <audio> <out.json> '<json settings>'   word timings for a finished take (exit 3 when mlx-whisper isn't installed)
import json, os, re, sys

eng, src, out, cfg = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4])


def spell_numbers(t, lang):
    # local voices read digits unevenly, so numbers become words; unclear forms ("3-5", "v2", "1/2") stay as written
    try: from num2words import num2words
    except ImportError: return t
    if lang == "en": t = re.sub(r"(?<=\d)\s?%", " percent", t)
    def word(m):
        s = m.group(); n = s.replace(",", "")
        try:
            if "." in n: return num2words(float(n), lang=lang)
            v = int(n)
            return num2words(v, lang=lang, to="year") if lang == "en" and "," not in s and 1100 <= v <= 2099 else num2words(v, lang=lang)
        except (NotImplementedError, OverflowError, ValueError): return s
    return re.sub(r"(?<![\w./-])\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\w/-])|(?<![\w./,-])\d+(?:\.\d+)?(?![\w/,-]|\.\d)", word, t)


if eng == "whisper":
    try:   # Apple Silicon: mlx-whisper; elsewhere (Windows, Intel): faster-whisper on the CPU
        import mlx_whisper
        r = mlx_whisper.transcribe(src, path_or_hf_repo=cfg.get("model", "mlx-community/whisper-small-mlx"), word_timestamps=True, language=cfg.get("lang"))
        words = [{"text": w["word"].strip(), "start": w["start"], "end": w["end"]} for s in r.get("segments", []) for w in s.get("words", [])]
    except ImportError:
        try: from faster_whisper import WhisperModel
        except ImportError: sys.exit(3)
        name = cfg.get("model") or "small"
        if "/" in name and "mlx" in name: name = "small"
        segs, _ = WhisperModel(name, device="cpu", compute_type="int8").transcribe(src, word_timestamps=True, language=cfg.get("lang"))
        words = [{"text": w.word.strip(), "start": w.start, "end": w.end} for s in segs for w in (s.words or [])]
    json.dump({"words": words}, open(out, "w"), ensure_ascii=False)
    sys.exit(0)

import soundfile as sf
txt = spell_numbers(open(src, encoding="utf-8").read(), cfg.get("lang2", "en"))
if eng == "kokoro":
    from kokoro_onnx import Kokoro
    m = os.path.expanduser(cfg["models"])
    samples, sr = Kokoro(os.path.join(m, "kokoro-v1.0.onnx"), os.path.join(m, "voices-v1.0.bin")).create(txt, voice=cfg["voice"], speed=float(cfg.get("speed", 1.0)), lang=cfg["lang"])
    sf.write(out, samples, sr)
elif eng == "piper":
    import wave
    from piper import PiperVoice
    v = PiperVoice.load(os.path.expanduser(cfg["model"]))
    with wave.open(out, "wb") as w:
        (v.synthesize_wav if hasattr(v, "synthesize_wav") else v.synthesize)(txt, w)
else:
    sys.exit(f"unknown engine {eng}")
