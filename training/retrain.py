"""Rebuild in staging and only replace web assets after acceptance checks."""
from common import ROOT, HERE, STAGE, MODEL, TARGET
import os
import shutil
import subprocess
import sys

os.environ["ARC_ASSETS"] = str(STAGE)
for command in [[sys.executable, HERE / "build_dataset.py"], [sys.executable, HERE / "train.py"],
                [sys.executable, HERE / "export_onnx.py"], ["node", "tools/build-arc-index.mjs"],
                [sys.executable, HERE / "calibrate.py"], ["node", "tests/assistant.test.cjs"],
                ["node", "tests/arc-privacy.test.cjs"], ["node", "tests/arc-semantic.test.mjs"],
                [sys.executable, HERE / "evaluate.py"]]:
    subprocess.run(command, cwd=ROOT, check=True)
shutil.copytree(TARGET, ROOT / "assets/models" / MODEL, dirs_exist_ok=True)
for name in ["arc-index.json", "arc-head.json"]:
    shutil.copyfile(STAGE / "data" / name, ROOT / "assets/data" / name)
print("Updated local web assets. Bump the asset cache version before deploying.")
