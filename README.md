# Archit Gupta: Portfolio

**Live: [architjoke.github.io/portfolio](https://architjoke.github.io/portfolio/)**

An interactive 3D portfolio built around one idea: **union-find**. A Disjoint Set Union doesn't care whether a node comes from the AI side or the systems side; it finds the shortest path to the root. The whole site is that idea in motion: one particle structure that keeps re-forming as you scroll, and every project connecting back to the same root.

![Three.js](https://img.shields.io/badge/Three.js-0f172a?style=flat-square&logo=threedotjs&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL_shaders-0f172a?style=flat-square&logo=webgl&logoColor=990000)
![GSAP](https://img.shields.io/badge/GSAP_ScrollTrigger-0f172a?style=flat-square&logo=greensock&logoColor=88CE02)
![JavaScript](https://img.shields.io/badge/ES_modules-0f172a?style=flat-square&logo=javascript&logoColor=F7DF1E)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-0f172a?style=flat-square&logo=github&logoColor=white)

---

## ✨ The experience

- **A particle world that morphs with the story.** About 6,500 WebGL points (2,600 on phones) live in one custom GLSL shader and morph between six shapes, one per chapter: a node sphere, two clusters joined by a bridge, a DNA-style helix, a live wave terrain, a torus knot and a portal ring. Colours shift per section and per project, and the cloud pushes away from your cursor.
- **Boot sequence.** A terminal-style loader "boots" the site before the hero types itself in.
- **A real terminal.** Press <kbd>`</kbd> (or click `>_ terminal`) and try `help`, `whoami`, `projects`, `open road-inspection`, `goto contact`… or `sudo hire archit`.
- **Union-find playground.** Click two nodes to `union()` them and watch `find()` compress paths, until everything shares one root.
- **Pinned 3D project gallery.** Scroll turns into a horizontal ride through six case-study cards with cursor-tracked tilt and spotlight.
- **Live numbers.** Contributions (including private work) and LeetCode stats are fetched from the JSON my [profile README's](https://github.com/architjoke/architjoke) GitHub Action refreshes every 6 hours.
- **HUD overlay.** Live FPS, cursor coordinates, scroll percentage and the current chapter, game-style.
- **And:** a draggable 3D skill sphere, stacking "AI-native workflow" cards, a scroll-reactive marquee, text-scramble hovers, magnetic buttons, a custom cursor, a live IST clock and Lenis smooth scrolling.

## ♿ Still a website

- All the content is real HTML, so it reads fine without JavaScript and search engines can index it.
- `prefers-reduced-motion` turns off WebGL, smooth scroll and the animations.
- Keyboard-friendly: skip link, visible focus states, Esc closes overlays, and the playground nodes can be driven from the keyboard.
- Fully responsive. On phones the gallery becomes a vertical stack and the scene uses fewer particles.
- The render loop pauses when the tab is hidden.

## 📁 Structure

| Path | Purpose |
|---|---|
| `index.html` | The site: all content and markup |
| `assets/css/style.css` | Design system, layout, responsive rules |
| `assets/js/main.js` | Boot, scroll choreography, gallery, terminal, playground, live stats |
| `assets/js/scene.js` | Three.js particle scene and GLSL morph shaders |
| `assets/vendor/` | Three.js r170, GSAP 3.12 + ScrollTrigger, Lenis (vendored, no CDN) |
| `assets/fonts/` | Space Grotesk, Inter, JetBrains Mono (self-hosted variable fonts) |
| `portfolio.html` | Redirect so old links keep working |

## 🚀 Run locally

There's no build step, but ES modules need a local server:

```bash
git clone https://github.com/architjoke/portfolio.git
cd portfolio
python -m http.server 8000
```

Then open `http://localhost:8000`.

## 📬 Contact

[LinkedIn](https://www.linkedin.com/in/archit-gupta-41379b293) · [GitHub](https://github.com/architjoke) · [LeetCode](https://leetcode.com/u/architgupta147/) · architgupta147@gmail.com
