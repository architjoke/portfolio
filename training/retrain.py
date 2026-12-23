"""Rebuild in staging and only replace web assets after acceptance checks."""
from common import ROOT, HERE, DATA, STAGE, MODEL, TARGET
import argparse
import os
import shutil
import subprocess
import sys

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--reuse-encoder", action="store_true",
                    help="Keep the shipped encoder and rebuild the examples, index and classifier.")
args = parser.parse_args()
os.environ["ARC_ASSETS"] = str(STAGE)
(DATA / "speech_lost.json").unlink(missing_ok=True)  # clean_speech.py judges every transcript afresh
encoder = [[sys.executable, HERE / "train.py"], [sys.executable, HERE / "export_onnx.py"]]
if args.reuse_encoder:
    shutil.copytree(ROOT / "assets/models" / MODEL, TARGET, dirs_exist_ok=True)
    encoder = []
for command in [[sys.executable, HERE / "build_dataset.py"], [sys.executable, HERE / "train_ears.py"], *encoder,
                ["node", "tools/build-arc-index.mjs"], [sys.executable, HERE / "clean_speech.py"], ["node", "tools/build-arc-index.mjs"],
                [sys.executable, HERE / "calibrate.py"], ["node", "tests/assistant.test.cjs"],
                ["node", "tests/arc-privacy.test.cjs"], ["node", "tests/arc-semantic.test.mjs"],
                [sys.executable, HERE / "evaluate.py"]]:
    subprocess.run(command, cwd=ROOT, check=True)
if not args.reuse_encoder:
    shutil.copytree(TARGET, ROOT / "assets/models" / MODEL, dirs_exist_ok=True)
for name in ["arc-index.json", "arc-head.json", "arc-phrases.json"]:
    shutil.copyfile(STAGE / "data" / name, ROOT / "assets/data" / name)
print("Updated local web assets. Bump the asset cache version before deploying.")
