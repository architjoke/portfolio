# Archit Gupta · AI Engineer & Product Builder

**Live:** [architjoke.github.io/portfolio](https://architjoke.github.io/portfolio/)

An interactive portfolio that introduces my work by letting you use it: a 3D world that reshapes as you scroll, an on-device AI assistant that understands what you mean, four simulations and a live Arc inspector, and stats that update themselves from GitHub. It is a static site: no server, no API keys, no build step to view it.

## What’s inside

| Feature | What it does | Built with |
|---|---|---|
| **3D world** | ~6,500 particles in WebGL that take a new shape per chapter: an embedding sphere, two sets joined by a union, a timeline helix, a terrain, a neural network, a knot of skills and a portal. Follows the cursor; falls back to a 2D canvas without WebGL. | Three.js, custom GLSL shaders |
| **Arc, the AI assistant** | Understands paraphrases semantically, not by keywords. Shows its reasoning (“How Arc understood this”), its confidence, and asks when a question is ambiguous. Off-topic questions get a courteous reply that leads back to my work. English, Hindi and Hinglish supported, by typing or in a hands-free voice chat. | Transformers.js, fine-tuned multilingual MiniLM-L12 (quantized ONNX) running in the browser via WebAssembly |
| **The Lab** | Four simulations cover road repairs, student enquiries, earthquake impact and GAN training. Inside Arc shows the actual local routing decision, embedding and topic probabilities when the model runs. | Canvas, SVG |
| **Live stats** | Contributions (including private), LeetCode, the 26-week activity chart and repository activity in each case study come from my profile repo’s stats bot, refreshed every 6 hours by GitHub Actions. | [architjoke/architjoke](https://github.com/architjoke/architjoke) `data/cache.json` |
| **Selected work** | Six 3D models, one per project, built from what each repository does: photo registration, lead scoring, single-submission grading, quake depth, credit verification and a 28 × 28 generator output. Cards load a still, come alive on hover and can be rotated in the case study. `tools/render-work.html` renders the stills. | Three.js |
| **Résumé picker** | Four one-page, ATS-friendly résumés (AI Engineer, Software Engineer, AI Product, ML Engineer). Arc hands over the right one when you name the role. | Generated with Playwright |
| **Extras** | 3D processor hero, flip ID card, project reel, case studies, a terminal (press <kbd>`</kbd>), keyboard shortcuts, a pause control and full reduced-motion support. | Vanilla JS |

## Run it locally

```bash
python -m http.server 8051
```

Then open `http://localhost:8051/`. Paths are relative, so it works unchanged under the GitHub Pages `/portfolio/` prefix.

## How Arc understands questions

Arc checks privacy, safety and follow-ups before routing questions. A fine-tuned multilingual MiniLM encoder runs in the browser. A classifier, nearest examples and spelling matches select an approved answer or ask for clarification. Replies follow the question’s language.

The chat offers introductory, hiring, technical and behavioural questions. The current version matches questions to 91 labels using 4,806 examples. It answers from the public profile and directs scheduling requests to Gmail. It cannot book meetings or see Archit’s calendar.

Opening chat or explicitly running the Inside Arc inspector loads the local model, classifier and index (31.5 MB combined), plus the WebAssembly runtime. Data saver, 2G and 3G connections use Light mode, which compares words and spelling with the example questions in `arc-phrases.json` (43 KB compressed). Everyone starts with it while the model downloads, and it takes over if loading fails.

Unanswered questions stay on the device unless a visitor taps Send or enables automatic sharing. Do Not Track disables sharing. Voice input uses the browser’s speech service.

### Voice

The microphone button dictates into the text box. **Talk with Arc** turns the whole Arc window into a conversation: it greets, listens, answers aloud in the language of the question, then listens again. There is nothing to press. Tap the orb to interrupt.

- `arc-voice.js` listens and speaks. A turn ends after a real silence: sooner after a complete question, later after an introduction or an unfinished sentence. A ring closes around the orb first, and speaking again reopens it.
- Speech services don't know the name Archit and write "touching", "our chitwa" or "architect" instead. `polish()` repairs these where a person's name belongs, using mistakes recorded from Chrome.
- `arc-converse.js` handles greetings and small talk, repairs typing mistakes and answers up to four questions asked in one breath, in order. The model decides whether an "and" joins two questions. Corrections are shown as "Read as …".
- `arc-ears.js` compares what the English and Hindi recognisers heard. A small trained model tells the language and whether the visitor asked how many, when, where or if there is any.
- `arc-direct.js` gives that number, date or yes first. The details follow.
- When speech came through badly, Arc checks what was meant instead of guessing.
- `arc-orb.js` draws the orb. Without WebGL a still orb is shown.
- The microphone is off while Arc speaks, and released when the chat closes, is muted or the tab is hidden.
- Arc recognises English, Hindi and Hinglish by itself and replies in the same language. In Chrome on a computer it listens in both languages at once. Other browsers use the language chosen in the menu.
- Asking in any wording (“Hindi mein bolo”, “tell me about his projects in Hinglish”, “say that in English”) switches the language, by voice or typing. The switch holds until the visitor asks again or keeps talking in another language.
- Voice mode doesn’t read the written answers. `tools/voice/spoken.txt` has each topic the way a person would say it, with the same facts. After a change, run `node tools/voice/spoken.cjs` and record again.
- Voice chat needs Chrome, Edge or Safari. Firefox has no speech recognition.
- Arc's voice is recorded. `assets/audio/arc/` holds one small MP3 per answer, named after its text, and only what is being said is downloaded. Text without a recording, a slow connection or another voice picked in Arc's settings use the browser's voice.

After editing an answer, record it again. This runs offline with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) and skips what already exists:

```
pip install kokoro-onnx lameenc
python tools/voice/record.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin>
node tests/arc-recordings.test.cjs
```

`tools/voice/lines.cjs` lists the sentences and `tools/voice/hinglish.txt` gives the Hindi spelling of Hinglish words, so they are pronounced properly.

Run `node tests/arc-voice.test.cjs`, `node tests/arc-converse.test.cjs` and `node tests/arc-recordings.test.cjs`, and open `tests/voice.html` over localhost for the full conversation with a simulated microphone.

Edit approved answers in `assets/js/knowledge.js`. See [training and evaluation](training/README.md) to teach Arc new phrasings.

## Update the résumés

Edit the facts in `tools/build-resumes.cjs`, then:

```bash
node tools/build-resumes.cjs
```

It writes the four PDFs to `assets/resume/` and shrinks the type until each fits one A4 page. Copy the AI Engineer PDF over `resume.pdf` if it changed. Keep the phone number out: these files are public.

## Files

- `index.html`: content, case studies, the Lab, dialogs
- `assets/css/`: `style.css` (site), `arc.css` (assistant), `lab.css` (Lab, live stats, résumé picker, 3D layer), `refinements.css` (responsive layout and inspector)
- `assets/js/`
  - `main.js`: navigation, terminal, live stats
  - `scene.js`: processor hero behaviour and 2D fallback
  - `hero-gl.js`: draws the hero on the graphics card
  - `motion.js`: chapters, HUD, 2D fallback field
  - `world.js`: WebGL world
  - `covers.js`: project reel
  - `lab.js`, `ppap.js` and `inspector.js` run the simulations and live Arc view
  - `resumes.js`: résumé picker
  - `knowledge.js`, `arc-extra.js`, `arc-brain.js`, `arc-converse.js`, `arc-ears.js`, `arc-direct.js`, `arc-voice.js`, `arc-orb.js`, `arc.js`: the assistant
- `assets/models/`, `assets/vendor/transformers/`: on-device model and runtime
- `assets/resume/`: role résumés; `resume.pdf` is the general copy
- `tools/`, `tests/`: index and résumé builders, assistant tests and the [local browser checklist](training/README.md#browser-and-conversation-tests)
