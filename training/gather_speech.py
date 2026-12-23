"""Collects the transcripts of the training clips into data/speech_heard.jsonl. Blind clips are refused."""
import glob, json, sys
from pathlib import Path
from common import HERE

rows = []
for f in sorted(glob.glob(sys.argv[1] + "/train*.heard.json")):
    for s in json.load(open(f, encoding="utf8")):
        en, hi = (" ".join(x["alts"][0] for x in s[ear]).strip() for ear in ("en", "hi"))
        if en or hi:
            rows.append(dict(text=s["text"], intent=s["intent"], lang=s["lang"], en=en, hi=hi, noise=s["noise"]))
Path(HERE / "data/speech_heard.jsonl").write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf8")
print(len(rows), "sentences heard")
