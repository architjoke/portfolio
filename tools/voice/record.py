"""Records Arc's voice: everything Arc can say, one MP3 per answer, for voice mode.

  python record.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin> [--only en] [--redo word] [--print]

Needs: pip install kokoro-onnx lameenc  and Node. Only new or changed answers are recorded;
--redo records the ones containing a word again, for example after changing how it is said.
Model: https://github.com/thewh1teagle/kokoro-onnx (Kokoro-82M, Apache 2.0). Runs offline.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "assets", "audio", "arc")
# A voice, or a blend of two: 30% Michael and 70% Omega.
VOICE = {"en": ("am_michael", "hm_omega", 0.3), "hi": "hm_omega", "hinglish": "hm_omega"}
SPEED = {"en": 1.0, "hi": 1.0, "hinglish": 1.0}
ROMAN = dict(l.split(" ", 1) for l in open(os.path.join(HERE, "hinglish.txt"), encoding="utf-8").read().split("\n") if l.strip())
# Respelled for the English reader, which would otherwise guess wrong.
SAY = [
    (r"\barchitgupta147@gmail\.com", "Archit Gupta 1 4 7, at g mail dot com"), (r"\bP-P-A-P\b", "P P A P"), (r"\bM-S-G\b", "M S G"), (r"\bC-M-A\b", "CMA"), (r"\bA-P-I(s?)\b", r"API\1"), (r"\bD-C-GAN\b", "D C gan"), (r"\bOpen C-V\b", "Open C V"),
    (r"\bRIDEhack\b", "Ride hack"), (r"\bJIIT\b", "J I I T"), (r"\bERC-1155\b", "E R C eleven fifty-five"), (r"\bUTC\s*\+\s*5:30", "U T C plus five thirty"), (r"\bJWTs?\b", "J W T"), (r"\bUX\b", "U X"), (r"\bOAuth\b", "Oh auth"), (r"\bSSIM\b", "S S I M"),
]


def key(text):
    """Same as clipKey() in arc-voice.js."""
    h = 0x811C9DC5
    for b in re.sub(r"\s+", " ", text).strip().encode("utf-8"):
        h = (h ^ b) * 0x01000193 & 0xFFFFFFFF
    return f"{h:08x}"


# Sounds the English reader gets wrong, mostly Indian names.
SOUND = {
    "ɹɹ": "ɹ", "ˌɑɹʧɪ": "ˈʌɹʧɪ", "ˈɑɹʧɪ": "ˈʌɹʧɪ", "ɹˈOTæk": "ɹˈOhtək", "hˌɑɹɹɪˈɑnə": "həɹjˈɑnə", "ˈænupʃˌɑɹ": "ənˈupʃɛhəɹ", "kˈiəɹəz": "kˈɛɹəs", "pˈi pˈi ə pˈi": "pˌi pˌi ˌA pˈi",
}


def phonemes(tok, text, lang):
    for a, b in SAY:
        text = re.sub(a, b, text)
    if lang == "hinglish" and re.search(r"[A-Za-z]", text):
        text = re.sub(r"\buse (?!kar|kiy|ki |hu|ho)", "उसे ", text)  # "use" is English only before karna
        words = re.findall(r"[A-Za-z]+", text.lower())
        if sum(w in ROMAN for w in words if w not in ("archit", "gupta", "is", "the", "do", "hi", "us")) or len(words) < 1:
            text = re.sub(r"[A-Za-z]+(?:’[a-z]+)?", lambda m: ROMAN.get(m[0].lower(), m[0]), text)
    if lang == "en":
        return english(tok, text)
    out = []
    # Hindi and English words each get their own reader.
    for run in re.findall(r"[\u0900-\u097f][\u0900-\u097f\s,।?!.…]*|[^\u0900-\u097f]+", text):
        hindi = re.match(r"[\u0900-\u097f]", run)
        s = tok.phonemize(run.replace("।", "."), "hi").replace("r.", "ɽ") if hindi else english(tok, run) if re.search(r"\w", run) else run.strip()
        gap = "" if not out or re.match(r"[,.?!]", s) else " "
        out.append(gap + s)
    return re.sub(r"\s+", " ", "".join(out)).strip()


# Kokoro learned English from this shorthand rather than from espeak's own symbols.
SHORT = [("dʒ", "ʤ"), ("tʃ", "ʧ"), ("eɪ", "A"), ("aɪ", "I"), ("aʊ", "W"), ("oʊ", "O"), ("ɔɪ", "Y"), ("ɜːɹ", "ɜɹ"), ("ɜː", "ɜɹ"), ("ɚ", "əɹ"), ("ɐ", "ə"), ("ɾ", "T"), ("ʔ", "t"), ("r", "ɹ"), ("x", "k"), ("əl", "ᵊl"), ("ː", "")]


# Indian English: full vowels, dental th, one sound for v and w, and t and d with the tongue further back.
INDIAN = [("hw", "w"), ("θ", "tʰ"), ("ð", "d̪"), ("w", "ʋ"), ("v", "ʋ"), ("t", "ʈ"), ("ʈʰ", "tʰ"), ("T", "ʈ"), ("d̪", "\0"), ("d", "ɖ"), ("\0", "d"), ("O", "oː"), ("A", "eː"), ("ᵻ", "ɪ"), ("ᵊl", "əl")]


def english(tok, text):
    s = tok.phonemize(text, "en-us")
    for a, b in SHORT:
        s = s.replace(a, b)
    for a, b in SOUND.items():
        s = s.replace(a, b)
    for a, b in INDIAN:
        s = s.replace(a, b)
    return s


def setup(folder):
    global kokoro
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    o = ort.SessionOptions()
    o.intra_op_num_threads, o.inter_op_num_threads = 4, 1
    if os.name == "nt":  # Windows slows down programs without a window
        import ctypes
        state = (ctypes.c_ulong * 3)(1, 1, 0)
        ctypes.windll.kernel32.SetProcessInformation(ctypes.c_void_p(-1), 4, state, 12)
    kokoro = Kokoro.from_session(ort.InferenceSession(os.path.join(folder, "kokoro-v1.0.onnx"), o, providers=["CPUExecutionProvider"]), os.path.join(folder, "voices-v1.0.bin"))


def sound(text, lang, voice=None, speed=None):
    import numpy as np
    voice = VOICE[lang] if voice is None else voice
    if isinstance(voice, tuple):
        voice = (kokoro.get_voice_style(voice[0]) * voice[2] + kokoro.get_voice_style(voice[1]) * (1 - voice[2])).astype(np.float32)
    a, rate = kokoro.create(phonemes(kokoro.tokenizer, text, lang), voice=voice, speed=speed or SPEED[lang], is_phonemes=True)
    a = a / max(1e-6, np.abs(a).max())
    # Even loudness across sentences, without clipping.
    loud = np.sqrt(np.mean(a[np.abs(a) > 0.03] ** 2))
    a = np.clip(a * min(0.17 / loud, 0.97), -1, 1)
    n = int(rate * 0.012)
    a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    return a, rate


def record(job):
    import lameenc, numpy as np
    text, lang, path = job
    a, rate = sound(text, lang)
    e = lameenc.Encoder()
    e.set_bit_rate(32); e.set_in_sample_rate(rate); e.set_channels(1); e.set_quality(2); e.silence()
    data = e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush()
    with open(path + ".tmp", "wb") as f:
        f.write(data)
    os.replace(path + ".tmp", path)
    return len(a) / rate


def main():
    folder = os.path.abspath(sys.argv[1])
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
    redo = sys.argv[sys.argv.index("--redo") + 1] if "--redo" in sys.argv else None
    lines = json.loads(subprocess.run(["node", os.path.join(HERE, "lines.cjs")], capture_output=True, check=True, encoding="utf-8").stdout)
    same = lines.pop("same")  # Hindi wording that shares a Hinglish recording
    if "--print" in sys.argv:
        setup(folder)
        for lang, l in lines.items():
            if only in (None, lang):
                for shown, read in l:
                    print(lang, "|", read, "|", phonemes(kokoro.tokenizer, read, lang))
        return
    jobs, index = [], {}
    for lang, l in lines.items():
        os.makedirs(os.path.join(OUT, lang), exist_ok=True)
        keys = [key(shown) for shown, _ in l]
        assert len(set(keys)) == len(keys), "two texts share a file name"
        index[lang] = keys
        for k, (_, read) in zip(keys, l):
            path = os.path.join(OUT, lang, k + ".mp3")
            if (not os.path.exists(path) or (redo and re.search(rf"\b{redo}\b", read, re.I))) and only in (None, lang):
                jobs.append((read, lang, path))
    print(len(jobs), "recordings to make", flush=True)
    jobs.sort(key=lambda j: -len(j[0]))
    total = 0
    if jobs:
        with ProcessPoolExecutor(3, initializer=setup, initargs=(folder,)) as pool:
            for i, seconds in enumerate(pool.map(record, jobs), 1):
                total += seconds
                if i % 100 == 0:
                    print(i, round(total / 60, 1), "minutes", flush=True)
    kept = {lang: [k for k in keys if os.path.exists(os.path.join(OUT, lang, k + ".mp3"))] for lang, keys in index.items()}
    kept_same = {k: v for k, v in same.items() if v in kept["hinglish"]}
    with open(os.path.join(OUT, "index.json"), "w", newline="\n") as f:
        json.dump({**kept, "same": kept_same}, f, separators=(",", ":"))
    size = sum(os.path.getsize(os.path.join(OUT, lang, k + ".mp3")) for lang in kept for k in kept[lang])
    stale = [f for lang in kept for f in os.listdir(os.path.join(OUT, lang)) if f[:-4] not in kept[lang]]
    print(round(total / 60, 1), "minutes recorded,", {k: len(v) for k, v in kept.items()}, round(size / 1e6, 1), "MB,", len(stale), "files no longer used:", stale[:5])


if __name__ == "__main__":
    main()
