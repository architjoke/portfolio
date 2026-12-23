"""Trains assets/data/arc-ears.json: which language was spoken, and is it a how many, when, where, how long or any question.

The input is what Chrome's English and Hindi recognition wrote for the same sentence, so its mistakes are part of the
training. Languages and kinds are labelled from the sentence that was really said, never from the transcript.
"""
import base64, json, random, re, sys, unicodedata
from collections import Counter
import numpy as np
from joblib import Parallel, delayed
from scipy.sparse import csr_matrix
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold
from common import ROOT, HERE, js

sys.stdout.reconfigure(encoding="utf-8")
DATA = HERE / "data"
LANG, KIND = ["en", "hinglish", "hi"], ["other", "count", "when", "where", "long", "any"]
read = lambda f: [json.loads(l) for l in (DATA / f).read_text(encoding="utf8").splitlines()]
clean = lambda s: re.findall(r"[a-z0-9]+|[\u0900-\u0963\u0966-\u097f]+", unicodedata.normalize("NFC", s).lower())


# "projects", "tested" and "testing" are as English as "project" and "test".
is_english = lambda w: w in ENGLISH or (len(w) > 5 and re.sub(r"(?:s|es|ed|ing|ly|er)$", "", w) in ENGLISH)


def features(en, hi):  # the same as features() in arc-ears.js
    out = set()
    said = clean(en or "")
    if said:  # how much of it is English
        n = sum(map(is_english, said))
        out.update((f"#{min(n, 4)}", f"%{int(4 * n / len(said) + .5)}"))
    for ear, text in (("e", en), ("h", hi)):
        words = clean(text or "")
        if not words:
            out.add(ear + "0"); continue
        for i, w in enumerate(words):
            out.add(f"{ear}={w}"); out.add(f"{ear}+{words[i-1] if i else '^'} {w}")
            s = f"^{w}$"
            out.update(ear + s[k:k+n] for n in (2, 3, 4) for k in range(len(s) - n + 1))
        out.add(f"{ear}+{words[-1]} $")
    return out


COUNT = re.compile(r"\bhow (?:many|much)\b|\b(?:total|count|number) (?:of|kitn)|\bnumber of\b|\bkitn[aei]\b|कितन[ाेी]")
LONG = re.compile(r"\bhow long\b|\bhow (?:much|many) (?:time|years|months|days)\b|\bkitn[ae] (?:time|din|saal|mahine|samay|der)\b|कितन[ाेी] (?:time|टाइम|दिन|साल|महीने|समय|देर|वक़्त)|\bkab se\b.*\btak\b")
WHEN = re.compile(r"\bwhen\b|\bhow soon\b|\bsince when\b|\bwhat (?:year|date|month)\b|\bkab\b|कब")
WHERE = re.compile(r"\bwhere\b|\bwhich (?:city|state|country|college|university|company)\b|\bkahan?\b|\bkidhar\b|कहाँ|कहां|किधर|किस (?:शहर|राज्य|company|city)")
ANY = re.compile(r"\b(?:any|ever)\b|\bkoi\b|\bkabhi\b|कोई|कभी")


def kind(text):
    t = text.lower()
    return next((k for k, r in (("long", LONG), ("count", COUNT), ("when", WHEN), ("where", WHERE), ("any", ANY)) if r.search(t)), "other")


roman = {l.split(" ")[0] for l in (ROOT / "tools/voice/hinglish.txt").read_text(encoding="utf8").split("\n") if l.strip()}
typed, heard = read("arc_intents.jsonl"), read("speech_heard.jsonl")
valid = set(json.loads((DATA / "validation.json").read_text(encoding="utf8")))
typed = [r for r in typed if r["text"] not in valid]
seen = Counter(w for r in typed if r["lang"] == "en" for w in set(clean(r["text"])))
english = {w for w, n in seen.items() if n > 1 and len(w) > 2}
english |= {w for w in js("process.stdout.write(JSON.stringify(require('./assets/js/arc-converse.js').english))") if len(w) > 2}
# Everyday English that Indians use while speaking Hindi.
english |= set("""actually basically exactly daily weekly monthly manage management react reaction strong point points short long detail details handle nature current currently future past free busy ready
strict serious sure confirm confirmed complete completed clear basic advance advanced normal special perfect proper properly maximum minimum total average level rank score marks percentage passing degree branch semester
subject topic question answer reply message call phone mobile number address location city state country office home shift timing schedule meeting appointment date month year week weekend time late early fast slow quick quickly
immediately direct directly option choice choose select reject accept offer package salary budget expect expectation expected demand range negotiable hike bonus benefit benefits policy company companies startup corporate
client customer user boss manager senior junior fresher intern internship trainee team member group leader lead head partner friend family background introduction profile portfolio website link page photo video image document
file folder download upload share send forward mail email account login password system software hardware application app apps tool tools technology technologies technical technically coding coder code program programming
programmer developer development design designer engineer engineering computer laptop internet online offline network server cloud database backend frontend full stack framework library language languages version update
upgrade test testing tester bug error issue issues problem problems solution solve solved fix fixed support service process method approach strategy plan planning idea ideas goal target focus interest interested interesting
hobby hobbies passion passionate skill skills talent knowledge experience experienced expert expertise strength strengths weakness weaknesses quality confidence confident attitude behaviour personality character habit
professional personal private public social media single married relationship age height example reason result results success successful fail failed failure mistake pressure stress tension deadline task project projects
product launch live real fake original copy best better good bad great nice cool awesome super simple easy difficult hard tough challenge challenging competition compete competitive winner win prize award awards
certificate certificates certification course courses training class classes college university school study studies student teacher professor exam result graduate graduation masters science maths model models data
machine learning artificial intelligence robot automation chatbot assistant voice speech audio music song movie film series match cricket football game player weather news politics government election minister prime
president stock market share crypto bitcoin money price cost cheap expensive food recipe pizza burger order restaurant hotel travel trip flight ticket train bus car bike traffic doctor hospital medicine health gym
fitness cv ai ml hr id cgpa gpa dsa api ctc leetcode github linkedin remote hybrid relocate relocation onsite notice period joining join joined available availability interview interviews candidate candidates select selection recruiter hiring hire hired resign""".split())
# Written the same in both languages, or a name.
SHARED = set("are the main use han hai per kam bat bata din raat ham tum log man sab son sun fir jab tab par pal hal dam mil mat bas the hun kit ram pure sang hue gaya dost bhai".split())
hindi = {w for w in roman if seen[w] < 4} - {"age"} | SHARED  # Chrome writes आगे as "aage", so "age" is English
NAMES = set("archit arc gupta msg infosys springboard rohtak haryana jaypee anoopshahr impactsense carbonx ppap cma technologies hindi hinglish hello please thank thanks".split())


def spoken_lang(r):
    if r["lang"] == "en":
        return "en"
    # An English word among the Hindi makes it Hinglish. Names belong to every language.
    said = [w for w in clean(r["text"]) if w[0] < "\u0900"]
    words = said if any("\u0900" <= c for c in r["text"]) and said else clean(r["en"])
    return "hinglish" if any(map(is_english, words)) else "hi"


ENGLISH = {w for w in english if w not in hindi and w not in NAMES}
X, lang, kinds, weight, group, both = [], [], [], [], [], []
def add(en, hi, l, k, w, g, b=False):
    X.append(features(en, hi)); lang.append(LANG.index(l) if l else -1); kinds.append(KIND.index(k)); weight.append(w); group.append(g); both.append(b)


for i, r in enumerate(heard):
    l, k = spoken_lang(r), kind(r["text"])
    if r["en"] and r["hi"]:
        add(r["en"], r["hi"], l, k, 3, i, True)
    # Phones and other browsers have one ear only.
    if r["en"]: add(r["en"], "", l, k, 1, i)
    if r["hi"]: add("", r["hi"], l, k, 1, i)
# Sometimes the English ear hears English in a Hindi sentence. True English never sounds like proper Hindi to the other ear.
mix = random.Random(3); wrong = [r["en"] for r in heard if r["lang"] == "en" and r["en"]]
for i, r in enumerate(heard):
    if r["lang"] != "en" and r["hi"]:
        words = mix.choice(wrong).split(); mix.shuffle(words)
        add(" ".join(words[:max(2, len(r["hi"].split()))]) if mix.random() < .5 else mix.choice(wrong), r["hi"], "hi", kind(r["text"]), .7, i)
for i, r in enumerate(typed, len(heard)):
    deva = any("\u0900" <= c for c in r["text"])
    add("" if deva else r["text"], r["text"] if deva else "", None if deva else spoken_lang({**r, "en": r["text"]}), kind(r["text"]), .4, i)
# The same few question words with many subjects, so the kind doesn't hang on the subject.
THINGS = """internships|इंटर्नशिप|internships;projects|प्रोजेक्ट्स|projects;companies|कंपनी|companies;hackathons|हैकथॉन|hackathons;languages|लैंग्वेज|languages;programming languages|प्रोग्रामिंग लैंग्वेज|programming languages;certificates|सर्टिफिकेट|certificates;people|लोग|log;jobs|जॉब|jobs;awards|अवॉर्ड|awards;skills|स्किल्स|skills;problems|प्रॉब्लम|problems;apps|ऐप|apps;teams|टीम|teams;clients|क्लाइंट|clients;modules|मॉड्यूल|modules;tests|टेस्ट|tests;courses|कोर्स|courses""".split(";")
FORMS = {"count": (["how many {} has he done", "how many {} does he have", "how many {} did he do", "so how many {} are there", "what is the total number of {}"], ["उसने कितने {} किए हैं", "उसकी कितनी {} हैं", "कुल कितने {} हैं", "कितनी {} की है"], ["usne kitne {} kiye hain", "uski kitni {} hain", "total kitne {} hain", "kitni {} ki hai", "{} kitne hain"]),
         "any": (["has he done any {}", "does he have any {}"], ["क्या उसने कोई {} किया है", "कोई {} है क्या"], ["kya usne koi {} kiya hai", "koi {} hai kya"]),
         "other": (["what {} has he done", "tell me about his {}", "which {} does he know", "is he good with {}"], ["उसके {} बताओ", "{} के बारे में बताओ", "उसकी {} क्या हैं"], ["uske {} batao", "{} ke baare mein batao", "uski {} kya hain"]),
         "when": (["when did he do his {}", "when were the {}"], ["{} कब किया था", "{} कब हुई थी"], ["{} kab kiya tha", "{} kab hui thi"]),
         "where": (["where did he do his {}", "where are the {}"], ["{} कहाँ की थी", "{} कहाँ हैं"], ["{} kahan ki thi", "{} kahan hain"]),
         "long": (["how long were the {}", "how long did the {} take"], ["{} कितने समय की थी", "{} में कितने दिन लगे"], ["{} kitne time ki thi", "{} mein kitne din lage"])}
for j, thing in enumerate(THINGS):
    for k, groups in FORMS.items():
        for col, (name, lines) in enumerate(zip(thing.split("|"), groups)):
            for line in lines:
                t = line.format(name)
                add("" if col == 1 else t, t if col == 1 else "", None, k, .3, len(heard) + len(typed) + j)
lang, kinds, weight, group, both = map(np.array, (lang, kinds, weight, group, both))
print(len(heard), "spoken:", Counter(LANG[l] for l in lang[both]), Counter(KIND[k] for k in kinds[both]))


def matrix(rows, at):
    ind, ptr, val = [], [0], []
    for f in rows:
        hit = [at[x] for x in f if x in at]; ind += hit; val += [1 / np.sqrt(len(hit) or 1)] * len(hit); ptr.append(len(ind))
    return csr_matrix((val, ind, ptr), shape=(len(rows), len(at)))


def fit(mask, size=9000, C=30):
    seen = Counter(f for i in np.where(mask)[0] for f in X[i])
    at = {f: i for i, f in enumerate(sorted(f for f, n in seen.items() if n >= 3))}
    for last in (False, True):
        M = matrix(X, at); parts = []
        for y, names in ((lang, LANG), (kinds, KIND)):
            m = mask & (y >= 0); balance = 1 / np.sqrt(np.bincount(y[m], weight[m], len(names)))
            parts.append(LogisticRegression(C=C, max_iter=400).fit(M[m], y[m], weight[m] * balance[y[m]] * np.sqrt(weight[m].sum() / len(names))))
        if last: return at, parts
        W = np.abs(np.concatenate([p.coef_ for p in parts])).max(0); keep = set(np.argsort(-W)[:size])
        at = {f: i for i, f in enumerate(f for f, i in at.items() if i in keep)}


if __name__ == "__main__":
    # Cross-validation: every sentence is judged by a model that never heard it.
    guess, asked = np.zeros(len(X), int), np.zeros(len(X), int)
    def fold(a, b):
        m = np.zeros(len(X), bool); m[a] = True; at, (p, q) = fit(m); M = matrix([X[i] for i in b], at)
        return b, p.predict(M), q.predict(M)
    for b, l, k in Parallel(4, "threading")(delayed(fold)(a, b) for a, b in GroupKFold(4).split(X, groups=group)): guess[b], asked[b] = l, k
    for name, m in (("both ears", both), ("one ear", weight == 1), ("ears clash", weight == .7), ("typed", weight < .5)):
        n = m & (lang >= 0)
        print(f"{name:10} language {np.mean(guess[n] == lang[n]):.1%}  English or Hindi {np.mean((guess[n] == 0) == (lang[n] == 0)):.1%}  kind {np.mean(asked[m] == kinds[m]):.1%}")
    if "-v" in sys.argv:
        for i in np.where(both & ((guess != lang) | (asked != kinds)))[0][:60]:
            r = heard[group[i]]; print(LANG[lang[i]], LANG[guess[i]], KIND[kinds[i]], KIND[asked[i]], "|", r["text"], "|", r["en"], "|", r["hi"])
    at, (p, q) = fit(np.ones(len(X), bool))
    W = np.concatenate([p.coef_, q.coef_]).T; scale = np.abs(W).max() / 127
    out = dict(lang=LANG, kind=KIND, english=" ".join(sorted(ENGLISH)), features=list(at), scale=round(scale, 6), bias=[round(x, 4) for x in [*p.intercept_, *q.intercept_]],
               weights=base64.b64encode(np.round(W / scale).astype(np.int8).tobytes()).decode())
    path = ROOT / "assets/data/arc-ears.json"
    path.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf8", newline="\n")
    print(len(at), "features,", round(path.stat().st_size / 1000), "KB")
