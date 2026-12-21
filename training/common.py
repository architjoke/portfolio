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


def examples():
    rows = [json.loads(x) for x in (DATA / "arc_intents.jsonl").read_text("utf8").splitlines()]
    valid = set(read(DATA / "validation.json"))
    return [x for x in rows if x["text"] not in valid], [x for x in rows if x["text"] in valid]
