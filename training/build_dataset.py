"""Build reproducible, balanced training families. Never augment evaluation items."""
import csv
import json
import random
import re
import unicodedata
from collections import defaultdict
from rapidfuzz import fuzz, process
from sklearn.feature_extraction.text import HashingVectorizer
from common import DATA, js, read, write, convert

rng = random.Random(2718)
split = random.Random(42)
voices = {}
for line in (DATA / "voices.txt").read_text("utf8").splitlines():
    label, *groups = line.split("|")
    voices[label] = dict(zip(("en", "hinglish", "hi"), (g.split(";") for g in groups), strict=True))

catalog = js("""
const {profileTopics} = require('./assets/js/knowledge.js');
const {ARC_EXTRA, ARC_OFFTOPIC, ARC_SASS} = require('./assets/js/arc-extra.js');
const out = Object.fromEntries(Object.entries(profileTopics).map(([id,t]) =>
  [id,[...t[2].split('|'), ...(ARC_EXTRA[id] || [])]]));
for (const id of Object.keys(ARC_SASS)) out['off::'+id] = ARC_OFFTOPIC[id] || [];
process.stdout.write(JSON.stringify({...out,meta:[],greet:[],thanks:[]}));
""")
assert voices.keys() == catalog.keys(), voices.keys() ^ catalog.keys()


def key(text):
    return " ".join("".join(c if unicodedata.category(c)[0] in "LMN" else " "
                            for c in unicodedata.normalize("NFKC", text.lower())).split())


def language(x):
    if re.search("[\u0900-\u097f]", x):
        return "hi"
    if re.search(r"\b(kya|hai|hain|kaun|bhai|kaise|uski|uske|uska|kahan|karo|naam|batao|kyu|mein|bata|kaam|kitna|kab|kar|kiya|kitne)\b", x.lower()):
        return "hinglish"
    return "en"


hold = [key(q) for group in read(DATA / "eval_holdout.json").values() for q in group]
inbox = DATA / "inbox_labeled.csv"
manual = defaultdict(list)
if inbox.exists():
    with inbox.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            text, label = row["text"].strip(), row["intent"].strip()
            if label not in voices or not text or re.search(r"@|(?:\d[\s.-]*){7}|https?://", text):
                raise ValueError("Check inbox labels and remove private details before training.")
            manual[label, language(text)].append(text)


def augment(text, lang):
    if lang == "hi":
        prefix = ["अच्छा ", "ये बताओ ", "जरा बताना ", "एक सवाल है ", "वैसे ", "आर्क ", "सुनो "]
        alt = text.replace("उसक", "इसक").replace("करता है", "करते हैं").replace("वह ", "अर्चित ")
    elif lang == "hinglish":
        prefix = ["achha ", "bhai ", "zara bata ", "waise ", "yaar ", "ek baat bata ", "arc "]
        alt = re.sub(r"\b(hai|kya|mein|uska|uski|woh|iska)\b", lambda m: rng.choice({
            "hai": ["h", "he"], "kya": ["kia", "kya"], "mein": ["me", "main"],
            "uska": ["iska", "archit ka"], "uski": ["iski", "archit ki"],
            "woh": ["ye banda", "archit"], "iska": ["uska", "archit ka"]}[m[0]]), text)
    else:
        prefix = ["hey ", "quick question ", "pls ", "arc ", "just curious ", "one more thing ", "so "]
        chat = dict(you="u", your="ur", what="wat", please="pls", about="abt", are="r")
        alt = " ".join(chat.get(w, w) for w in text.lower().split())
        if rng.random() < .5:
            alt = re.sub(r"\bhe\b", "Archit", re.sub(r"\bhis\b", "Archit's", alt))
        else:
            alt = re.sub(r"\barchit\b", "he", alt)
        if alt == text.lower() or rng.random() < .35:
            choices = [i for i in range(1, len(alt)-1) if alt[i-1:i+2].isalpha()]
            if choices:
                i = rng.choice(choices)
                alt = alt[:i] + alt[i+1:] if rng.random() < .5 else alt[:i]+alt[i+1]+alt[i]+alt[i+2:]
    return (rng.choice(prefix) if alt == text or rng.random() < .45 else "") + alt


seen, validation, rows = set(), [], []
# Character n-gram cosine detects wording duplicates without collapsing translations.
vectorizer = HashingVectorizer(analyzer="char", ngram_range=(2, 4), alternate_sign=False, n_features=2**18)
# Resolve obsolete aliases against the dedicated answers now in the catalogue.
dedicated = {"failure":"failure", "strengths":"strengths", "weakness":"weakness",
             "challenge he faced":"challenge", "challenge":"challenge", "testing":"testing",
             "quality":"testing", "tests":"testing", "teamwork":"teamwork", "remote":"workmode",
             "relocate":"workmode", "who are you":"meta", "best project":"projects",
             "what did he learn":"learning", "video platform":"video", "code review":"workflow"}
dedicated.update(dict.fromkeys(["adaptability", "quick learner", "adaptable", "new technology", "new stack"], "adaptability"))
for line in (DATA / "short.txt").read_text("utf8").splitlines():
    label, *groups = line.split("|")
    for lang, phrases in zip(voices[label], groups, strict=True):
        voices[label][lang].extend(phrases.split(";"))
for label, phrases in catalog.items():
    for x in phrases:
        voices[dedicated.get(x.lower(), label)][language(x)].append(x)
for line in (DATA / "contrasts.txt").read_text("utf8").splitlines():
    label, *groups = line.split("|")
    for lang, phrases in zip(voices[label], groups, strict=True):
        voices[label][lang].extend(phrases.split(";"))
roman = iter(convert([x for v in voices.values() for x in v["hi"]], "toRoman"))
for label, by_lang in voices.items():
    translit = [next(roman).lower() for x in by_lang["hi"]]
    for lang, seeds in by_lang.items():
        target = {"en": 19, "hi": 14, "hinglish": 17}[lang]
        valid_n = {"en": 2, "hi": 1, "hinglish": 2}[lang]
        kept, sources, reserved = [], [], []
        originals = manual[label, lang] + list(dict.fromkeys(seeds))
        if lang == "hinglish":
            originals += translit

        def accept(text):
            k = key(text)
            if not k or any(k.startswith(p + " " + p + " ") for p in ("bhai","yaar","arc","hey")):
                return False
            if not k or k in seen or process.extractOne(k, hold + reserved, scorer=fuzz.ratio, score_cutoff=86):
                return False
            row = vectorizer.transform([k])
            v = dict(zip(row.indices, row.data))
            if any(sum(w * old.get(i, 0) for i, w in v.items()) > .95 for old in kept):
                return False
            seen.add(k)
            kept.append(v)
            rows.append(dict(text=text, intent=label, lang=lang))
            return True

        for text in originals:
            if len(kept) >= {"en": 27, "hi": 15, "hinglish": 18}[lang]:
                break
            if accept(text):
                sources.append(text)
        # Validation uses unaugmented questions, with their entire seed family held out.
        eligible = [s for s in sources if s not in manual[label, lang] and len(s.split()) > 1]
        if len(eligible) <= valid_n:
            eligible = [s for s in sources if s not in manual[label, lang]]
        for text in split.sample(eligible, min(valid_n, len(eligible)-1)):
            sources.remove(text)
            validation.append(text)
            reserved.append(key(text))
        for i in range(500):
            if len(kept) >= target:
                break
            accept(augment(sources[i % len(sources)], lang))
        assert len(kept) >= target, (label, lang, len(kept))

# Additional natural speech and typo examples. Keep the original validation split
# fixed and subject these examples to both raw and normalized overlap checks.
# talk.txt is how people talk rather than type. Nothing in it may resemble the blind speech test.
blind = [key(line.split("|")[-1]) for f in ("speech_blind.txt", "speech_final.txt") for line in (DATA / f).read_text("utf8").splitlines() if line and line[0] != "#"]
roman = js("""const lines = JSON.parse(require('fs').readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify(lines.map(require('./assets/js/arc-brain.js').toRoman)));""", blind)
blind += list(map(key, roman))
hold += blind
for line in [x for f in ("conversation.txt", "talk.txt") for x in (DATA / f).read_text("utf8").splitlines()]:
    label, *groups = line.split("|")
    assert label in voices
    for lang, phrases in zip(("en", "hinglish", "hi"), groups, strict=True):
        for text in phrases.split(";"):
            k = key(text)
            if k and k not in seen and not process.extractOne(k, hold + list(map(key, validation)), scorer=fuzz.ratio, score_cutoff=86):
                rows.append(dict(text=text, intent=label, lang=lang))
                seen.add(k)

# Normalization can collapse distinct source strings ("Archit" and "he").
# Check the exact input the encoder will see, including validation rows.
blocked = convert([q for group in read(DATA / "eval_holdout.json").values() for q in group])
canonical = set()
spares = {
    "intro": ["who am I reading about on this site"],
    "journey": ["what first sparked his curiosity about software"],
    "home": ["which time zone should we schedule interviews in"],
    "leadership": ["has he ever been in charge of delivering a demo"],
    "speech": ["could we hold a conversation in two languages"],
    "compare": ["grade his engineering ability against other applicants",
                "how would he stack up against senior developers"],
}
clean = []
for r, encoded in zip(rows, convert([r["text"] for r in rows])):
    if encoded in canonical or process.extractOne(encoded, blocked, scorer=fuzz.ratio, score_cutoff=86):
        if r["text"] in validation:
            validation.remove(r["text"])
            continue
        alternatives = spares.get(r["intent"], [])
        if not alternatives or r["lang"] != "en":
            continue
        r["text"] = encoded = alternatives.pop(0)
        if encoded in canonical or process.extractOne(encoded, blocked, scorer=fuzz.ratio, score_cutoff=86):
            continue
    canonical.add(encoded)
    clean.append(r)
rows = clean
(DATA / "arc_intents.jsonl").write_text("".join(json.dumps(r, ensure_ascii=False)+"\n" for r in rows), "utf8")
write(DATA / "validation.json", validation)
print(len(voices), "intents,", len(rows), "questions including", len(validation), "validation")
