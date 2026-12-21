# Archit Gupta · AI Engineer & Product Builder

**Live:** [architjoke.github.io/portfolio](https://architjoke.github.io/portfolio/)

An interactive portfolio that introduces my work by letting you use it: a 3D world that reshapes as you scroll, an on-device AI assistant that understands what you mean, five live ML demos, and stats that update themselves from GitHub. It is a static site: no server, no API keys, no build step to view it.

## What’s inside

| Feature | What it does | Built with |
|---|---|---|
| **3D world** | ~6,500 particles in WebGL that take a new shape per chapter: an embedding sphere, two sets joined by a union, a timeline helix, a terrain, a neural network, a knot of skills and a portal. Follows the cursor; falls back to a 2D canvas without WebGL. | Three.js, custom GLSL shaders |
| **Arc, the AI assistant** | Understands paraphrases semantically, not by keywords. Shows its reasoning (“How Arc understood this”), its confidence, and asks when a question is ambiguous. Off-topic questions get a sarcastic answer in my voice, then a way back to my work. Hindi supported. | Transformers.js, all-MiniLM-L6-v2 (quantized ONNX) running in the browser via WebAssembly |
| **The Lab** | Five interactive demos: road-damage detection with repair cost, lead scoring with feature contributions, an earthquake impact model, a GAN training visualiser and a union-find playground. Each is labelled as a simulation and links to the real project. | Canvas, SVG |
| **Live stats** | Contributions (including private), LeetCode, the 26-week activity chart and per-project “N commits · updated X ago” tags come from my profile repo’s stats bot, refreshed every 6 hours by GitHub Actions. | [architjoke/architjoke](https://github.com/architjoke/architjoke) `data/cache.json` |
| **Résumé picker** | Four one-page, ATS-friendly résumés (AI Engineer, Software Engineer, AI Product, ML Engineer). Arc hands over the right one when you name the role. | Generated with Playwright |
| **Extras** | 3D processor hero, flip ID card, project reel, case studies, a terminal (press <kbd>`</kbd>), keyboard shortcuts, a pause control and full reduced-motion support. | Vanilla JS |

## Run it locally

```bash
python -m http.server 8051
```

Then open `http://localhost:8051/`. Paths are relative, so it works unchanged under the GitHub Pages `/portfolio/` prefix.

## How Arc understands questions

1. **Guards first:** privacy requests (such as a phone number), prompt injection, greetings, thanks, questions about Arc itself and follow-ups like “what stack?” or “repo link”.
2. **Semantic match:** the question is embedded on-device with MiniLM and compared, using cosine similarity, against ~700 precomputed example phrasings (`assets/data/arc-index.json`, int8-quantized). Names are replaced with “he” on both sides, so a name can’t outweigh what the question means.
3. **Decision:** a confident match answers, a near-tie asks you to choose, and off-topic anchors (celebrities, weather, trivia, coding help and more) trigger a comeback.
4. **Fallback:** if the model can’t load, a rule-based router keeps Arc working.

The model (23 MB) and WebAssembly runtime are served from this repo and load only when you open Arc. Nothing you type leaves your browser.

**Change Arc’s answers:** edit `assets/js/knowledge.js` (topics), `assets/js/arc-extra.js` (extra phrasings, off-topic comebacks, openers), then rebuild the index and run the tests:

```bash
npm i @huggingface/transformers
node tools/build-arc-index.mjs
node tests/arc-semantic.test.mjs
node tests/assistant.test.cjs
```

## Update the résumés

Edit the facts in `tools/build-resumes.cjs`, then:

```bash
node tools/build-resumes.cjs
```

It writes the four PDFs to `assets/resume/` and shrinks the type until each fits one A4 page. Copy the AI Engineer PDF over `resume.pdf` if it changed. Keep the phone number out: these files are public.

## Files

- `index.html`: content, case studies, the Lab, dialogs
- `assets/css/`: `style.css` (site), `arc.css` (assistant), `lab.css` (Lab, live stats, résumé picker, 3D layer)
- `assets/js/`
  - `main.js`: navigation, terminal, live stats
  - `scene.js`: processor hero
  - `motion.js`: chapters, HUD, 2D fallback field
  - `world.js`: WebGL world
  - `covers.js`: project reel
  - `lab.js`: demos
  - `resumes.js`: résumé picker
  - `knowledge.js`, `arc-extra.js`, `arc-brain.js`, `arc.js`: the assistant
- `assets/models/`, `assets/vendor/transformers/`: on-device model and runtime
- `assets/resume/`: role résumés; `resume.pdf` is the general copy
- `tools/`, `tests/`: index and résumé builders, assistant tests
