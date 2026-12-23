"""Fit the linear head on quantized features, then calibrate against validation only."""
from common import STAGE, TARGET, WORK, read, write, js, examples, convert
import base64
import os
from itertools import product
import numpy as np
from scipy.optimize import minimize
from scipy.special import log_softmax
from sklearn.linear_model import LogisticRegression

index = read(STAGE / "data/arc-index.json")
labels, dim = index["topics"], index["dim"]
train, valid = examples()
features = np.fromfile(WORK / "features.bin", "<f4").reshape(-1, dim)
x, val = features[:len(train)], features[len(train):]
y, truth = [np.array([labels.index(r["intent"]) for r in part]) for part in (train, valid)]
# What a recogniser wrote is less certain than what a person typed.
trust = np.array([float(os.environ.get("ARC_HEARD", ".4")) if "at" in r else 1. for r in train])
lr = LogisticRegression(C=12, max_iter=500, tol=1e-6).fit(x, y, sample_weight=trust)
logits = lr.decision_function(val)
vec = np.frombuffer(base64.b64decode(index["vectors"]), np.int8).reshape(-1, dim) / 127.
sims = val @ vec.T
nearest = np.stack([sims[:, y == i].max(1) for i in range(len(labels))], axis=1)
spelling, words, unique, anchors = np.array(js("""
const {lexicalIndex,wordIndex} = require('./assets/js/arc-brain.js');
const index = require('./training/.work/assets/data/arc-index.json');
const texts = JSON.parse(require('fs').readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify([texts.map(lexicalIndex(index)), ...[0,1,2].map(i => texts.map(wordIndex(index)).map(x=>x[i]))]));
""", convert([r["text"] for r in valid])))


def probabilities(w):
    return log_softmax(logits*w[0] + nearest*w[1] + spelling*w[2] + words*w[3] + unique*w[4] + anchors*w[5], axis=1)


weight = np.array([float(os.environ.get("ARC_CAL", ".3")) if "at" in r else 1. for r in valid])


def objective(w):
    return -(probabilities(w)[np.arange(len(truth)), truth] * weight).sum() / weight.sum()


w = minimize(objective, [1, 3, 3, 5, 2, 2], bounds=[(.1, 5), (.1, 30), (0, 30), (0, 20), (1.5, 20), (.6, 10)]).x
p = np.exp(probabilities(w))
order = p.argsort(axis=1)[:, ::-1]
off = np.array([label.startswith("off::") for label in labels])
off_mass = p[:, off].sum(1)
topic = np.array([not label.startswith("off::") and label not in ("meta","greet","thanks") for label in labels])
choices = np.argsort(-p*topic, axis=1)[:, :3]
a, b = np.take_along_axis(p, choices, axis=1)[:, :2].T
can_clarify = (choices == truth[:, None]).any(axis=1)
correct = choices[:, 0] == truth
best = -np.inf
for answer, gap, unsure, cutoff in product([.06,.08,.10,.12], [.005,.01,.015], [.04,.06,.08], [.45,.5,.55,.6]):
    reject = ((off_mass >= cutoff) & (off_mass > a)) | off[order[:, 0]]
    uncertain = (a < answer) | (a-b < gap)
    utility = np.where(reject, np.where(off[truth], 1, -.5),
                np.where(a < unsure, 0, np.where(uncertain, can_clarify*.35,
                         np.where(correct, 1, np.where(off[truth], -4, 0)))))
    score = utility[topic[truth] | off[truth]].mean()
    if score > best:
        best = score
        thresholds = dict(answer=answer, clarifyGap=gap, unsure=unsure, offtopic=cutoff)
size = sum(f.stat().st_size for f in TARGET.rglob("*") if f.is_file())
head = dict(model=index["model"], dim=dim, count=len(train), labels=labels, bytes=size,
            W=base64.b64encode(lr.coef_.astype("<f4").tobytes()).decode(), b=lr.intercept_.tolist(),
            temperature=1/w[0], nearest=w[1], lexical=w[2], word=w[3], unique=w[4], anchor=w[5], thresholds=thresholds)
write(STAGE / "data/arc-head.json", head)
print("Validation top-1 (before guards)", (order[:,0] == truth).mean(), "weights", w, thresholds)
