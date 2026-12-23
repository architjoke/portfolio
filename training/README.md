# Retraining Arc

Use Python 3.11 and Node 22 or 24. From the portfolio root in PowerShell, run

```powershell
python -m venv training/.venv
.\training\.venv\Scripts\python.exe -m pip install -r training/requirements.txt
npm.cmd install --no-save --no-package-lock @huggingface/transformers@3.8.1
.\training\.venv\Scripts\Activate.ps1
python training/retrain.py
```

The first run downloads [multilingual MiniLM L12](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) at the revision pinned in train.py. For offline use set ARC_BASE to a local snapshot with the tokenizer, configs and safetensors file. TRANSFORMERS_PATH can point to a file URL for transformers.node.mjs.

For conversation updates, run `python training/retrain.py --reuse-encoder`. This uses the existing fine-tuned encoder, regenerates the question index, fits the classifier and runs the acceptance checks. The full command above also trains a new encoder and can produce different scores.

## Using the question inbox

Manually review the private spreadsheet. Discard identifiers, private facts, links and anything unsuitable for a public repo. Rewrite questions as generic public examples. Training text and indexed questions become public. Never copy the whole sheet. Create the ignored UTF-8 file `training/data/inbox_labeled.csv` with this format.

```csv
text,intent
can he walk us through his data model,backend
mujhe chai ki recipe de do,off::food
```

Use the exact labels in voices.txt. Check that the current approved answer really covers each example. For a new topic, provide both answers in knowledge.js and a voice row in the format `id|English examples|Hinglish examples|Hindi examples`, with semicolons between questions within a language. Keep consent data and inbox metadata private. Rerun the single command above. Review the resulting public data before deployment.

## Pipeline

* build_dataset.py combines the catalogue, extra phrasings, off-topic examples and three sets of original questions. It corrects stale labels, filters near matches to the appendix by normalized edit similarity, deduplicates within each intent/language by character n-gram cosine and bounds class counts. It reserves 455 unaugmented examples before adding typos, casual spellings, name variants and Roman Hindi. It then adds natural language variants from conversation.txt and talk.txt after screening against validation and holdout prompts. validation.json lists the reserved rows, which are excluded from training, pruning and the index.
* train.py prunes the vocabulary to training tokens, special tokens, common Latin and Devanagari subwords and characters. It caches eight frozen blocks and fine-tunes four blocks with supervised contrastive loss on positive pairs and in-batch negatives using sentence-transformers cosine similarity. export_onnx.py quantizes the encoder to int8 and stops if the model folder exceeds 30,000,000 bytes.
* tools/build-arc-index.mjs runs the quantized encoder with Transformers.js. Index fields include model, dim, count, topics, ids, texts and vectors. The last field is base64 row-major signed int8 at scale 127. Off-topic labels start with off::. Texts support local character and word matching. Never ship a new index without its matching head.
* calibrate.py fits multinomial logistic regression to the training vectors. Validation log loss fits temperature and weights for example similarity, character overlap, word frequency and distinctive terms. A validation grid selects decision thresholds. The browser applies a softmax to the combined logits. Confidence estimates are approximate.
* evaluate.py runs the actual JavaScript router without the inbox and reports scores and mistakes. Clarification with a correct option earns half a point. Latency is a warm desktop proxy, excluding model startup. Raw results are in the ignored .work/report.json. The retraining command stages assets and copies them only after all suites and acceptance checks pass. Update the asset cache versions when publishing.

## Learning from speech

Speech arrives differently from typing: Chrome mishears words, drops the start of a sentence and writes English in Devanagari. Arc therefore also learns from real transcripts.

* data/talk.txt has everyday phrasings per topic, one line as `id|English|Hinglish|Hindi`. data/speech_train.txt has extra spoken questions.
* The training questions were spoken by synthetic voices at different speeds, with phone, fan, street and room noise, and played to Chrome's English and Hindi recognisers. gather_speech.py collects those transcripts in data/speech_heard.jsonl. No real person was recorded.
* clean_speech.py removes transcripts in which nothing of the question is left. A model that hasn't seen the sentence decides.
* train_ears.py trains assets/data/arc-ears.json, a small classifier that reads both transcripts and tells the language (English, Hinglish, Hindi) and the kind of question (how many, when, where, how long, any).
* data/speech_blind.txt and data/speech_final.txt are blind tests with other voices. build_dataset.py keeps near matches out of the training data. Never copy their questions into training.

Heard by real Chrome, before and after this training:

| Test | Right answer | Jumped to a wrong topic | Before the model has loaded |
|---|---:|---:|---:|
| speech_final.txt, scored once at the end | 63% → 68% | 25 → 19 of 98 | 55% → 64% |
| speech_blind.txt, used to find weak spots | 71% → 79% | 35 → 22 of 154 | 67% → 73% |

The first row is the fair estimate for noisy speech. About half of the remaining misses are sentences the recogniser lost altogether. The final set has been read since, so a new estimate needs new questions.

## Browser and conversation tests

Start a local server with `python -m http.server 8051 --bind 127.0.0.1` from the portfolio root. In a fresh browser profile open `http://127.0.0.1:8051/tests/portfolio.html` and select Run local checks. The full model path needs a regular connection without data saver. This page exercises the actual UI under its own origin, including the simulated workflows, project links and interview conversations. The privacy suite mocks all sends. No test needs microphone access.

The interview questions in the semantic tests cover recruiter, technical and behavioural prompts in addition to the original checks. Tests check the public facts against approved answers. A real interviewer must still confirm dates, compensation, references and other non-public details directly with Archit.

## Local benchmark

| Language | Baseline from brief | Updated router |
|---|---:|---:|
| English | 43/54 | 54/54 |
| Hindi | 14/44 | 44/44 |
| Hinglish | 44/53 | 52.5/53 |

The supplied appendix was used as a development benchmark over multiple iterations. These are end-to-end scores including guards and clarification credit. The unguarded classifier scored 66.81% top-1 on the broader 455-question calibration split. For an independent estimate, collect a fresh unseen test set. The ten off-topic appendix cases produced zero portfolio answers. This small sample cannot establish a population error rate.
