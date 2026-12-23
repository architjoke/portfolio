"""Finds transcripts in which the question was lost ("what is his go-to language" heard as "bus").

A model that hasn't seen a sentence reads its transcript. If it finds almost no trace of the right
topic, the transcript goes into data/speech_lost.json and stays out of training. Run it after
build-arc-index.mjs, then build the index again.
"""
from common import DATA, STAGE, WORK, read, write, examples
import numpy as np
from sklearn.linear_model import LogisticRegression

labels, dim = read(STAGE / "data/arc-index.json")["topics"], 384
train, _ = examples(everything=True)
x = np.fromfile(WORK / "features.bin", "<f4").reshape(-1, dim)[:len(train)]
y = np.array([labels.index(r["intent"]) for r in train])
fold = np.array([r["at"] % 4 if "at" in r else -1 for r in train])  # both ears of a sentence stay together
lost = []
for k in range(4):
    model = LogisticRegression(C=12, max_iter=200).fit(x[fold != k], y[fold != k])
    p = model.predict_proba(x[fold == k])
    for r, row, i in zip([r for r, f in zip(train, fold) if f == k], p, y[fold == k]):
        if row[i] < .015:
            lost.append(r["text"])
write(DATA / "speech_lost.json", sorted(lost))
print(len(lost), "of", int((fold >= 0).sum()), "transcripts lost the question")
