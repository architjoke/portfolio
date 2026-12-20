// Archit Gupta — portfolio. No build step: ES module + vendored GSAP / Lenis / Three.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const small = () => innerWidth <= 860;
const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
const hasGsap = !!(gsap && ScrollTrigger);
if (reduced) root.classList.add("reduced");
if (!hasGsap) root.classList.add("no-js");
else gsap.registerPlugin(ScrollTrigger);

const EMAIL = "architgupta147@gmail.com";
const CHAPTERS = [
  { id: "top", label: "Intro", shape: 0, a: "#2dd4bf", b: "#a78bfa" },
  { id: "about", label: "About", shape: 1, a: "#2dd4bf", b: "#f472b6" },
  { id: "experience", label: "Experience", shape: 2, a: "#38bdf8", b: "#2dd4bf" },
  { id: "work", label: "Work", shape: 3, a: "#2dd4bf", b: "#a78bfa" },
  { id: "skills", label: "Skills", shape: 4, a: "#a78bfa", b: "#2dd4bf" },
  { id: "contact", label: "Contact", shape: 5, a: "#fb923c", b: "#2dd4bf" },
];

/* ---------------------------------------------------------------- 3D scene */
let scene = null;
async function initScene() {
  if (reduced) { root.classList.add("no-webgl"); return; }
  try {
    const { createScene } = await import("./scene.js");
    scene = createScene($(".stage"), { mobile: innerWidth < 700 });
  } catch (e) { console.warn("WebGL disabled:", e.message); }
  if (!scene) root.classList.add("no-webgl");
}
function goChapter(i) {
  const c = CHAPTERS[i];
  if (!c) return;
  const hud = $("[data-chapter]");
  if (hud) hud.textContent = `${String(i + 1).padStart(2, "0")} / ${c.label.toLowerCase()}`;
  $$(".rail a").forEach((a, k) => a.classList.toggle("is-active", k === i));
  $$(".nav__links a").forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + c.id));
  if (!scene) return;
  scene.setColors(c.a, c.b);
  const off = small() ? 0 : [0.9, 2.2, -2.4, 0, -2.6, 0][i] || 0;
  if (hasGsap) gsap.to(scene.state, { morph: c.shape, offsetX: off, duration: 1.8, ease: "power3.inOut", overwrite: "auto" });
  else Object.assign(scene.state, { morph: c.shape, offsetX: off });
}

/* ---------------------------------------------------------------- text splitting */
function splitChars(el) {
  const text = el.textContent;
  el.setAttribute("aria-label", text);
  el.innerHTML = [...text].map((c) => c === " " ? " " : `<span class="ch" aria-hidden="true">${c}</span>`).join("");
  return $$(".ch", el);
}
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
  return $$(".w", el);
}
function splitLines(el) {               // wraps each "line" (by <em> and text) into a mask
  el.innerHTML = `<span class="lw"><span class="ln">${el.innerHTML}</span></span>`;
  return $$(".ln", el);
}

/* ---------------------------------------------------------------- boot loader */
const BOOT = [
  ["> init webgl.context", "ok"], ["> load modules [three, gsap, lenis]", "ok"],
  ["> fetch github.stats", "ok"], ["> find(root) → archit", "ok"], ["> union(ai, systems)", "linked"],
];
function boot() {
  return new Promise((resolve) => {
    const log = $("[data-boot]"), num = $("[data-count]"), bar = $(".loader__bar span");
    if (reduced || !hasGsap) { $(".loader").remove(); return resolve(); }
    let line = 0;
    const tick = setInterval(() => {
      if (line >= BOOT.length) return clearInterval(tick);
      const [t, s] = BOOT[line++];
      log.insertAdjacentHTML("beforeend", `${t} <span class="ok">[${s}]</span>\n`);
    }, 230);
    const o = { v: 0 };
    gsap.to(o, {
      v: 100, duration: 1.6, ease: "power2.inOut",
      onUpdate() { num.textContent = String(Math.round(o.v)).padStart(3, "0"); bar.style.transform = `scaleX(${o.v / 100})`; },
      onComplete() {
        clearInterval(tick);
        gsap.to(".loader", { yPercent: -100, duration: 1, ease: "expo.inOut", delay: 0.2, onComplete() { $(".loader").remove(); } });
        setTimeout(resolve, 450);
      },
    });
  });
}

/* ---------------------------------------------------------------- smooth scroll */
let lenis = null;
function initScroll() {
  if (reduced || !hasGsap || !window.Lenis) return;
  lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
function scrollTo(target) {
  const el = typeof target === "string" ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
  else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href");
  if (id.length < 2 || !$(id)) return;
  e.preventDefault();
  closeMenu();
  scrollTo(id);
});

/* ---------------------------------------------------------------- intro + reveals */
function intro() {
  const chars = $$(".hero__title .split").flatMap(splitChars);
  if (!hasGsap || reduced) return;
  gsap.from(chars, { yPercent: 115, rotate: 8, duration: 1.3, ease: "expo.out", stagger: 0.035 });
  gsap.from([".hero__meta", ".hero__lede", ".hero__roles", ".scrollcue", ".nav", ".hud"], { opacity: 0, y: 20, duration: 1, delay: 0.5, stagger: 0.08, ease: "power3.out" });
}
function reveals() {
  if (!hasGsap || reduced) { $$(".manifesto").forEach(splitWords); return; }
  $$(".reveal").forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
  $$(".split-lines").forEach((el) => {
    const l = splitLines(el);
    gsap.from(l, { yPercent: 110, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
  });
  $$(".manifesto").forEach((el) => {
    const w = splitWords(el);
    gsap.to(w, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 45%", scrub: true } });
  });
  $$(".contact__title .split").forEach((el) => {
    const c = splitChars(el);
    gsap.from(c, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.025, scrollTrigger: { trigger: el, start: "top 85%" } });
  });
  $$(".job").forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 80%", onEnter: () => el.classList.add("is-in") }));
  gsap.from(".stat", { opacity: 0, y: 30, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".numbers__grid", start: "top 85%" } });
  // stacking workflow cards shrink as the next one slides over them
  $$(".flow__card").forEach((card, i, all) => {
    if (i === all.length - 1) return;
    gsap.to(card, { scale: 0.92 + i * 0.012, filter: "brightness(.6)", ease: "none",
      scrollTrigger: { trigger: all[i + 1], start: "top bottom", end: "top 20%", scrub: true } });
  });
  // marquee speeds up with scroll velocity
  const track = $(".marquee__track");
  if (track) ScrollTrigger.create({ onUpdate: (s) => { track.style.animationDuration = Math.max(8, 32 - Math.abs(s.getVelocity()) / 120) + "s"; } });
}

/* ---------------------------------------------------------------- chapters → scene */
function chapters() {
  const rail = $(".rail");
  rail.innerHTML = CHAPTERS.map((c, i) => `<a href="#${c.id}" aria-label="${c.label}"><b>${String(i + 1).padStart(2, "0")} ${c.label}</b><i></i></a>`).join("");
  if (!hasGsap) return goChapter(0);
  CHAPTERS.forEach((c, i) => {
    const el = document.getElementById(c.id);
    if (!el) return;
    ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && goChapter(i) });
  });
  goChapter(0);
}

/* ---------------------------------------------------------------- horizontal work gallery */
function gallery() {
  if (!hasGsap) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 861px)", () => {
    const track = $(".work__track"), bar = $(".work__progress span");
    const dist = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: ".work__pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (s) => {
          bar.style.transform = `scaleX(${s.progress})`;
          if (scene) scene.state.spin = Math.min(0.6, Math.abs(s.getVelocity()) / 4000);
          const cards = $$(".card[data-accent]");
          const idx = Math.min(cards.length - 1, Math.floor(s.progress * cards.length));
          if (scene && cards[idx]) scene.setColors(cards[idx].dataset.accent, "#a78bfa");
        },
        onLeave: () => scene && (scene.state.spin = 0), onLeaveBack: () => scene && (scene.state.spin = 0),
      },
    });
    $$(".card").forEach((card) => gsap.from(card.firstElementChild, { rotateY: -25, opacity: 0.3, ease: "none",
      scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 100%", end: "left 55%", scrub: true } }));
    return () => {};
  });
}

/* ---------------------------------------------------------------- card tilt + spotlight */
function tilt() {
  if (!fine || reduced) return;
  $$(".card").forEach((card) => {
    const inner = card.firstElementChild;
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inner.style.setProperty("--mx", x * 100 + "%");
      inner.style.setProperty("--my", y * 100 + "%");
      inner.style.transform = `rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 12}deg)`;
    });
    card.addEventListener("pointerleave", () => { inner.style.transform = ""; });
  });
}

/* ---------------------------------------------------------------- 3D tag sphere */
const TAGS = ["Python", "TypeScript", "FastAPI", "Node.js", "PostgreSQL", "PostGIS", "Prisma", "React", "PyTorch", "TensorFlow", "YOLO", "OpenCV", "XGBoost", "LightGBM", "scikit-learn", "Gemini", "Whisper", "Docker", "Git", "Express", "Flask", "WebSockets", "Supabase", "Solidity", "C++", "SQL", "Zod", "Leaflet", "Cursor", "Claude", "Pandas", "GSAP", "Three.js", "REST", "JWT", "RBAC"];
const KEY = new Set(["Python", "TypeScript", "FastAPI", "PostgreSQL", "YOLO", "PyTorch", "Node.js"]);
function tagSphere() {
  const host = $("[data-sphere]");
  if (!host) return;
  const n = TAGS.length;
  const pts = TAGS.map((t, i) => {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i;
    const el = document.createElement("span");
    el.textContent = t;
    if (KEY.has(t)) el.className = "k";
    host.appendChild(el);
    return { el, x: Math.cos(th) * r, y, z: Math.sin(th) * r };
  });
  let ax = 0.002, ay = 0.004, drag = null, visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  host.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; host.setPointerCapture(e.pointerId); });
  host.addEventListener("pointermove", (e) => {
    if (!drag) return;
    ay = (e.clientX - drag.x) * 0.0009; ax = -(e.clientY - drag.y) * 0.0009;
    drag = { x: e.clientX, y: e.clientY };
  });
  host.addEventListener("pointerup", () => { drag = null; });
  function rot() {
    requestAnimationFrame(rot);
    if (!visible) return;
    const R = host.clientWidth * 0.4, cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    for (const p of pts) {
      let y = p.y * cx - p.z * sx, z = p.y * sx + p.z * cx; p.y = y; p.z = z;
      let x = p.x * cy + p.z * sy; z = -p.x * sy + p.z * cy; p.x = x; p.z = z;
      const s = (p.z + 2) / 3;
      p.el.style.transform = `translate(-50%,-50%) translate3d(${p.x * R}px,${p.y * R}px,0) scale(${s})`;
      p.el.style.opacity = 0.25 + ((p.z + 1) / 2) * 0.75;
      p.el.style.zIndex = Math.round((p.z + 1) * 50);
    }
    if (!drag && !reduced) { ax += (0.0015 - ax) * 0.02; ay += (0.003 - ay) * 0.02; }
    if (reduced && !drag) { ax = 0; ay = 0; }
  }
  rot();
}

/* ---------------------------------------------------------------- numbers (live from the profile bot) */
function counters(live) {
  $$(".stat b[data-to]").forEach((el) => {
    const key = el.dataset.stat;
    if (key && live && live[key] != null) el.dataset.to = live[key];
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || "";
    const fmt = (v) => v.toFixed(dec) + suf;
    if (!hasGsap || reduced) { el.textContent = fmt(to); return; }
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 2, ease: "power3.out", onUpdate: () => (el.textContent = fmt(o.v)),
      scrollTrigger: { trigger: el, start: "top 90%" } });
  });
  if (live && live.leetcode_split) $("[data-stat-text=leetcode_split]").textContent = live.leetcode_split;
}
async function liveStats() {
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 3500);
    const r = await fetch("https://raw.githubusercontent.com/architjoke/architjoke/main/data/cache.json", { signal: ctl.signal, cache: "no-store" });
    if (!r.ok) throw 0;
    const d = await r.json();
    const v = d.values || d, out = {};
    if (Number.isFinite(v.contributions)) out.contributions = v.contributions;
    if (Number.isFinite(v.leetcode)) out.leetcode = v.leetcode;
    const sp = v.leetcode_split;
    if (Array.isArray(sp) && sp.length === 3) out.leetcode_split = `${sp[0]} easy · ${sp[1]} medium · ${sp[2]} hard`;
    return out;
  } catch { return null; }
}

/* ---------------------------------------------------------------- little live bits */
function clock() {
  const el = $("[data-clock]");
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const t = () => (el.textContent = f.format(new Date()));
  t(); setInterval(t, 1000);
}
function roles() {
  const el = $("[data-roles]");
  const list = ["AI Engineer", "Backend Developer", "Computer Vision builder", "FastAPI · Node · Postgres", "AI-native shipper"];
  if (reduced) return;
  let i = 0, j = list[0].length, del = true;
  setInterval(() => {
    const w = list[i];
    if (del) { j--; if (j <= 0) { del = false; i = (i + 1) % list.length; } }
    else { j++; if (j >= list[i].length + 14) del = true; }
    el.textContent = list[i].slice(0, Math.max(0, Math.min(j, list[i].length)));
  }, 70);
}
const GLYPHS = "!<>-_\\/[]{}—=+*^?#01";
function scramble(el) {
  const final = el.dataset.text || (el.dataset.text = el.textContent);
  let f = 0;
  clearInterval(el._sc);
  el._sc = setInterval(() => {
    el.textContent = [...final].map((c, i) => (i < f / 2 ? c : c === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
    if (++f > final.length * 2) { clearInterval(el._sc); el.textContent = final; }
  }, 28);
}
function scrambles() {
  if (reduced) return;
  $$(".nav__links a, .socials a, .menu a").forEach((a) => a.addEventListener("pointerenter", () => scramble(a)));
  if (hasGsap) $$(".eyebrow").forEach((e) => {
    const t = e.childNodes[e.childNodes.length - 1];
    if (!t || t.nodeType !== 3) return;
    const span = document.createElement("span");
    span.style.color = "inherit"; span.textContent = t.textContent; e.replaceChild(span, t);
    ScrollTrigger.create({ trigger: e, start: "top 90%", once: true, onEnter: () => scramble(span) });
  });
}

/* ---------------------------------------------------------------- cursor + magnetic */
function cursor() {
  if (!fine || reduced) return;
  root.classList.add("has-cursor");
  const c = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring"), label = $(".cursor__label");
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  (function loop() {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    dot.style.transform = `translate(${x}px,${y}px)`;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("a, button, [data-hover], .sphere, .uf__svg g.n");
    c.classList.toggle("is-hover", !!t);
    const l = t && t.dataset.hover;
    c.classList.toggle("is-label", !!l);
    label.textContent = l || "";
  });
}
function magnetic() {
  if (!fine || reduced) return;
  $$(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)"; el.style.transform = ""; setTimeout(() => (el.style.transition = ""), 600); });
  });
}

/* ---------------------------------------------------------------- nav, menu, HUD */
function closeMenu() { root.classList.remove("menu-open"); $(".nav__burger").setAttribute("aria-expanded", "false"); $(".menu").setAttribute("aria-hidden", "true"); }
function nav() {
  const navEl = $(".nav"), burger = $(".nav__burger");
  burger.addEventListener("click", () => {
    const open = root.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open); $(".menu").setAttribute("aria-hidden", !open);
  });
  let last = 0;
  const fps = $("[data-fps]"), sc = $("[data-scroll]"), mx = $("[data-mx]"), my = $("[data-my]");
  addEventListener("scroll", () => {
    const y = scrollY;
    navEl.classList.toggle("is-scrolled", y > 40);
    navEl.classList.toggle("is-hidden", y > last && y > 400 && !root.classList.contains("menu-open"));
    last = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    sc.textContent = String(Math.round((y / Math.max(1, max)) * 100)).padStart(3, "0");
  }, { passive: true });
  addEventListener("pointermove", (e) => { mx.textContent = String(Math.round(e.clientX)).padStart(4, "0"); my.textContent = String(Math.round(e.clientY)).padStart(4, "0"); }, { passive: true });
  let frames = 0, t0 = performance.now();
  (function f() { frames++; const t = performance.now(); if (t - t0 > 500) { fps.textContent = Math.round((frames * 1000) / (t - t0)); frames = 0; t0 = t; } requestAnimationFrame(f); })();
}

/* ---------------------------------------------------------------- contact */
function toast(msg) {
  const t = $(".toast"); t.textContent = msg; t.classList.add("is-on");
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("is-on"), 2200);
}
async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); toast("Email copied ✓"); }
  catch { toast(EMAIL); }
}
function contact() {
  $$("[data-copy]").forEach((b) => b.addEventListener("click", copyEmail));
  // Resume: only link the PDF if it's actually in the repo, otherwise send people to LinkedIn
  const a = $("[data-resume]");
  fetch(a.getAttribute("href"), { method: "HEAD" }).then((r) => { if (!r.ok) throw 0; }).catch(() => {
    a.href = "https://www.linkedin.com/in/archit-gupta-41379b293"; a.textContent = "Resume (LinkedIn) ↗"; a.dataset.text = a.textContent;
  });
}

/* ---------------------------------------------------------------- union-find playground */
function unionFind() {
  const svg = $(".uf__svg"), log = $("[data-uf-log]");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const nodes = [
    { k: "ai", x: 60, y: 60 }, { k: "ml", x: 40, y: 165 }, { k: "cv", x: 130, y: 200 }, { k: "llm", x: 145, y: 95 },
    { k: "api", x: 255, y: 60 }, { k: "db", x: 350, y: 90 }, { k: "auth", x: 270, y: 180 }, { k: "ops", x: 360, y: 195 },
  ];
  const palette = ["#2dd4bf", "#a78bfa", "#38bdf8", "#fb923c", "#f472b6", "#4ade80", "#facc15", "#e2e8f0"];
  let parent, size, sel = null, unions = 0;
  const edges = svg.appendChild(document.createElementNS(NS, "g"));
  const gs = nodes.map((n, i) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "n"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", "node " + n.k);
    g.innerHTML = `<circle cx="${n.x}" cy="${n.y}" r="19"/><text x="${n.x}" y="${n.y}">${n.k}</text>`;
    g.addEventListener("click", () => pick(i));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } });
    svg.appendChild(g);
    return g;
  });
  const find = (i, path = []) => { path.push(nodes[i].k); if (parent[i] === i) return i; const r = find(parent[i], path); parent[i] = r; return r; };
  function paint() {
    gs.forEach((g, i) => {
      const r = find(i);
      g.style.setProperty("--c", palette[r]);
      g.classList.toggle("root", r === i && size[i] > 1);
      g.classList.toggle("sel", sel === i);
    });
  }
  function reset() {
    parent = nodes.map((_, i) => i); size = nodes.map(() => 1); sel = null; unions = 0; edges.innerHTML = "";
    log.innerHTML = '&gt; click two nodes to <span class="c-acc">union()</span> them';
    paint();
  }
  function pick(i) {
    if (sel === null) { sel = i; const p = []; find(i, p); log.innerHTML = `&gt; find(${nodes[i].k}) → <span class="c-acc">${p[p.length - 1]}</span>   <span class="c-dim">path: ${p.join(" → ")}</span>`; paint(); return; }
    if (sel === i) { sel = null; paint(); return; }
    let a = find(sel), b = find(i);
    const A = nodes[sel], B = nodes[i];
    if (a === b) { log.innerHTML = `&gt; ${A.k} and ${B.k} already share root <span class="c-acc">${nodes[a].k}</span>, no cycle added`; sel = null; paint(); return; }
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a; size[a] += size[b]; unions++;
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x1", A.x); l.setAttribute("y1", A.y); l.setAttribute("x2", B.x); l.setAttribute("y2", B.y);
    l.style.setProperty("--len", Math.hypot(A.x - B.x, A.y - B.y));
    edges.appendChild(l);
    const sets = new Set(nodes.map((_, k) => find(k))).size;
    log.innerHTML = sets === 1
      ? `&gt; union(${A.k}, ${B.k}) · <span class="c-acc">one root: everything connected.</span> That's the idea.`
      : `&gt; union(${A.k}, ${B.k}) → root <span class="c-acc">${nodes[a].k}</span> · ${sets} sets left`;
    sel = null; paint();
  }
  $("[data-uf-reset]").addEventListener("click", reset);
  reset();
}

/* ---------------------------------------------------------------- terminal */
const LINKS = {
  github: "https://github.com/architjoke", linkedin: "https://www.linkedin.com/in/archit-gupta-41379b293", leetcode: "https://leetcode.com/u/architgupta147/",
};
const PROJECTS = [
  ["university-living", "AI lead-intent layer · ~60k lines · 412 tests", "University-Living-MVP"],
  ["road-inspection", "YOLO + PostGIS civic platform · 221 tests", "Road-Inspection"],
  ["cma-engine", "Full-stack exam platform · 70 endpoints", "Quiz-Module"],
  ["carbonx", "ERC-1155 carbon credits + AI oracle · 24h", "carbonx-tokenized-carbon-credits"],
  ["impactsense", "Earthquake impact ML · SHAP · Streamlit", "earthquake-impact-app"],
  ["dcgan", "GAN from scratch · Fashion-MNIST", "DCGAN"],
];
function terminal() {
  const box = $(".term"), out = $("[data-term-out]"), form = $("[data-term-form]"), input = $("#term-input");
  const hist = []; let hi = 0, lastFocus = null;
  const print = (html) => { out.insertAdjacentHTML("beforeend", html + "\n"); out.scrollTop = out.scrollHeight; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const open = () => {
    lastFocus = document.activeElement; box.hidden = false; lenis && lenis.stop();
    if (!out.innerHTML) print('<span class="c-acc">archit.sys</span> v2.0 — type <span class="c-acc">help</span> to see what I can do.\n');
    setTimeout(() => input.focus(), 30);
  };
  const close = () => { box.hidden = true; lenis && lenis.start(); lastFocus && lastFocus.focus && lastFocus.focus(); };
  const go = (id) => { close(); setTimeout(() => scrollTo(id), 80); };
  const CMDS = {
    help: () => `available commands:
  <span class="c-acc">whoami</span>        who is this
  <span class="c-acc">projects</span>      list what I've built
  <span class="c-acc">open</span> &lt;name&gt;   open a project repo
  <span class="c-acc">stack</span>         tools I use
  <span class="c-acc">experience</span>    jump to experience
  <span class="c-acc">contact</span>       how to reach me
  <span class="c-acc">copy email</span>    copy my email
  <span class="c-acc">github</span> | <span class="c-acc">linkedin</span> | <span class="c-acc">leetcode</span>
  <span class="c-acc">goto</span> &lt;section&gt; about · work · skills · contact
  <span class="c-acc">clear</span> · <span class="c-acc">exit</span>`,
    whoami: () => `Archit Gupta — AI Engineer Intern @ MSG Technologies
B.Tech CSE '27, Jaypee University · CGPA 8.8 · Rohtak, India
I build backends with AI inside, and I ship them end to end.
status: <span class="c-acc">open to SDE / AI Engineer roles · can join in 7–14 days</span>`,
    projects: () => PROJECTS.map(([k, d]) => `  <span class="c-acc">${k.padEnd(18)}</span>${d}`).join("\n") + `\n\ntry: <span class="c-acc">open road-inspection</span>`,
    open: (a) => {
      const p = PROJECTS.find(([k]) => k.startsWith((a || "").toLowerCase()) && a);
      if (!p) return `usage: open &lt;name&gt; — one of: ${PROJECTS.map((x) => x[0]).join(", ")}`;
      window.open("https://github.com/architjoke/" + p[2], "_blank", "noopener");
      return `opening github.com/architjoke/${p[2]} …`;
    },
    stack: () => `lang     python · typescript · javascript · c++ · sql
backend  fastapi · node/express · flask · prisma · websockets
data     postgresql · postgis · supabase · mysql
ai/ml    pytorch · tensorflow · sklearn · xgboost · lightgbm · yolo · opencv · gemini
tools    git · docker · github actions · cursor · claude`,
    experience: () => (go("#experience"), "→ experience"),
    contact: () => `email     <a href="mailto:${EMAIL}">${EMAIL}</a>
linkedin  <a href="${LINKS.linkedin}" target="_blank" rel="noopener">archit-gupta-41379b293</a>
github    <a href="${LINKS.github}" target="_blank" rel="noopener">architjoke</a>`,
    copy: (a) => (a === "email" ? (copyEmail(), "copied ✓") : "usage: copy email"),
    goto: (a) => { const ids = { about: "#about", work: "#work", projects: "#work", skills: "#skills", contact: "#contact", experience: "#experience", top: "#top" }; if (!ids[a]) return "usage: goto about|experience|work|skills|contact"; go(ids[a]); return "→ " + a; },
    clear: () => { out.innerHTML = ""; return null; },
    exit: () => { close(); return null; },
    sudo: (a) => a && a.startsWith("hire") ? `<span class="c-acc">[sudo] permission granted.</span> Great call. Drafting an email…` + (setTimeout(() => (location.href = `mailto:${EMAIL}?subject=Let's%20talk%20about%20a%20role`), 900), "") : `<span class="c-warn">nice try.</span> (hint: sudo hire archit)`,
    ls: () => "about/  experience/  work/  skills/  contact/  resume.pdf",
    date: () => new Date().toString(),
    echo: (a) => esc(a || ""),
  };
  CMDS.github = () => (window.open(LINKS.github, "_blank", "noopener"), "opening github…");
  CMDS.linkedin = () => (window.open(LINKS.linkedin, "_blank", "noopener"), "opening linkedin…");
  CMDS.leetcode = () => (window.open(LINKS.leetcode, "_blank", "noopener"), "opening leetcode…");
  CMDS.cd = CMDS.goto;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value.trim(); input.value = "";
    print(`<span class="c-acc">archit@portfolio</span>:<span class="c-dim">~</span>$ ${esc(raw)}`);
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    const [cmd, ...rest] = raw.split(/\s+/), arg = rest.join(" ").toLowerCase();
    const fn = CMDS[cmd.toLowerCase()];
    const res = fn ? fn(arg) : `command not found: ${esc(cmd)} — type <span class="c-acc">help</span>`;
    if (res) print(res);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hi > 0) { input.value = hist[--hi]; e.preventDefault(); }
    if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
    if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(CMDS).filter((k) => k.startsWith(input.value)); if (m.length === 1) input.value = m[0] + " "; }
  });
  $$("[data-term-open]").forEach((b) => b.addEventListener("click", open));
  $("[data-term-close]").addEventListener("click", close);
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === "Escape" && !box.hidden) close();
    else if ((e.key === "`" || e.key === "~") && !typing) { e.preventDefault(); box.hidden ? open() : close(); }
    else if (e.key === "Escape") closeMenu();
  });
}

/* ---------------------------------------------------------------- go */
(async function start() {
  const scenePromise = initScene();
  const statsPromise = liveStats();
  clock(); nav(); cursor(); magnetic(); tilt(); tagSphere(); unionFind(); terminal(); contact(); scrambles();
  await scenePromise;
  initScroll();
  await boot();
  document.body.classList.remove("is-loading");
  gallery(); intro(); reveals(); chapters(); roles();
  counters(await statsPromise);
  if (hasGsap) { ScrollTrigger.refresh(); addEventListener("load", () => ScrollTrigger.refresh()); }
  console.log("%c archit.sys %c press ` for a terminal · github.com/architjoke", "background:#2dd4bf;color:#05080f;padding:2px 6px;border-radius:3px", "color:#8b98ad");
})();
