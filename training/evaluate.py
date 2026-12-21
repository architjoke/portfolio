"""Measure the actual Node router, including guards. No network or inbox."""
from common import ROOT, WORK, MODEL, read, write
import os
import subprocess
import json
from pathlib import Path

GROUPS = ["msg experience ppap", "skills backend ml stackpref workflow", "goals availability culture founder",
          "hackathons awards proud", "challenge failure weakness feedback", "hire compare proof strengths",
          "intro personality journey", "learning education", "meta off:botlife", "off:chitchat small off:compliment"]


def evaluate():
    assets = Path(os.getenv("ARC_ASSETS", ROOT / "assets"))
    result = json.loads(subprocess.check_output(["node", "training/benchmark.mjs"], cwd=ROOT))
    write(WORK / "report.json", result)
    rows = result["results"]
    scores = []
    for lang in ("english", "hindi", "hinglish"):
        group = [r for r in rows if r["language"] == lang]
        score = sum(r["score"] for r in group)
        scores.append(score / len(group))
        print(f"{lang}: {score}/{len(group)} ({scores[-1]:.2%})")
    off = [r for r in rows if r["expected"][0].startswith("off:")]
    false = sum(r["topic"] for r in off)
    print(f"Off-topic answered as topic: {false}/{len(off)}")
    for group in GROUPS:
        cases = [r for r in rows if set(group.split()) & set(r["expected"])]
        print(group, sum(r["score"] for r in cases), "/", len(cases))
    for r in rows:
        if r["score"] < 1:
            print(r["q"], "->", r["actual"], r.get("top"), "wanted", r["expected"])
    size = sum(f.stat().st_size for f in (assets / "models" / MODEL).rglob("*") if f.is_file())
    total = size + sum((assets / "data" / f"arc-{f}.json").stat().st_size for f in ["index", "head"])
    print(f"Model {size:,} bytes, model plus index and head {total:,} bytes")
    print(f"Node warm average {result['average']:.2f} ms/question, {result['embedding']:.2f} ms/embedding ({result['count']} calls)")
    return min(scores) >= .95 and false / len(off) < .02 and size <= 30_000_000 and result["average"] < 50


if __name__ == "__main__":
    raise SystemExit(0 if evaluate() else 1)
