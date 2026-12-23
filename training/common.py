from pathlib import Path
import json
import os
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DATA = HERE / "data"
WORK = HERE / ".work"
MODEL = "arc-multilingual"
STAGE = WORK / "assets"
TARGET = STAGE / "models" / MODEL
WORK.mkdir(exist_ok=True)
os.environ.setdefault("USE_TF", "0")
os.environ.setdefault("OMP_NUM_THREADS", "6")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "2")


def read(path):
    return json.loads(path.read_text("utf8"))


def write(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), "utf8")


def js(code, data=None):
    return json.loads(subprocess.check_output(
        ["node", "-e", code], cwd=ROOT, input=json.dumps(data).encode()))


def convert(texts, function="forEmbed"):
    return js(f"""
    const fn = require('./assets/js/arc-brain.js').{function};
    const lines = JSON.parse(require('fs').readFileSync(0,'utf8'));
    process.stdout.write(JSON.stringify(lines.map(x => fn(x))));
    """, texts)


def examples(everything=False):
    """Typed questions, then what Chrome wrote when they were spoken. Every fifth spoken sentence is kept for calibration."""
    rows = [json.loads(x) for x in (DATA / "arc_intents.jsonl").read_text("utf8").splitlines()]
    valid = set(read(DATA / "validation.json"))
    train, held = [x for x in rows if x["text"] not in valid], [x for x in rows if x["text"] in valid]
    heard = [json.loads(x) for x in (DATA / "speech_heard.jsonl").read_text("utf8").splitlines()]
    said = [(i, r, ear) for i, r in enumerate(heard) for ear in ("en", "hi") if r[ear]]
    # Written the way the page writes them, and never the same as a test question or another example.
    texts = js("""const c = require('./assets/js/arc-converse.js'), v = require('./assets/js/arc-voice.js');
    const lines = JSON.parse(require('fs').readFileSync(0,'utf8'));
    process.stdout.write(JSON.stringify(lines.map(([s, ear, en]) => en ? v.polish(s) : c.settle[ear](v.polish(s)))));
    """, [[r[ear], ear, r["lang"] == "en"] for _, r, ear in said])
    tests = js("process.stdout.write(JSON.stringify(require('./tests/interviews.js').flatMap(x => x[2].map(t => t[0]))))", [])
    tests += [q for group in read(DATA / "eval_holdout.json").values() for q in group]
    lost = set() if everything or not (DATA / "speech_lost.json").exists() else set(read(DATA / "speech_lost.json"))
    have = set(convert([x["text"] for x in rows] + tests))
    for (i, r, ear), text, key in zip(said, texts, convert(texts)):
        if key and key not in have and (text not in lost or i % 5 == 4):
            have.add(key)
            (held if i % 5 == 4 else train).append(dict(text=text, intent=r["intent"], lang=r["lang"], spoken=ear, at=i))
    return train, held


if __name__ == "__main__":  # for the index builder
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(examples(), ensure_ascii=False))
