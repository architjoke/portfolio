"use strict";
// Arc: Archit's portfolio assistant.
// Understanding: a MiniLM sentence-embedding model running in the browser (Transformers.js
// + ONNX Runtime WebAssembly) compares the meaning of each question with ~640 example
// phrasings across all topics (assets/data/arc-index.json). Guard rules handle privacy,
// prompt injection, greetings and follow-ups. Answers come only from knowledge.js.
const chatBox = $("#assistant");
const query = $("#query"), activity = $(".arc-activity"), log = $(".arc-log"), chips = $(".arc-chips");
const mic = $("#listen"), voice = $("#voice"), locale = $("#language");
const statusEl = $(".arc-status"), statusText = $(".arc-status-text"), bar = $(".arc-progress span");
const tts = window.speechSynthesis, Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const isHindi = (s) => /[\u0900-\u097f]/.test(s);
const projectFor = (id) => projects.find((a) => a.parentElement.id === id);
const SITE = (p) => new URL(p, document.baseURI).href;
const MODEL = "Xenova/all-MiniLM-L6-v2";
const STARTERS = [
  ["Is he available to join?", "availability"],
  ["What has he built?", "projects"],
  ["Why should we hire him?", "hire"],
  ["How does he use AI to code?", "workflow"],
];
let previous = "", generation = 0, speaking, recognition, brain, modelPromise, modelState = "idle", indexSize = 640;

/* ---------------------------------------------------------------- model */
function setStatus(state, text, pct) {
  modelState = state;
  statusEl.dataset.state = state;
  statusText.textContent = text;
  chatBox.dataset.engine = text;
  bar.style.transform = `scaleX(${pct ?? (state === "ready" ? 1 : 0)})`;
  bar.parentElement.classList.toggle("on", state === "loading");
}
function loadModel() {
  if (modelPromise) return modelPromise;
  setStatus("loading", "Loading language model…", 0.02);
  const files = {};
  modelPromise = (async () => {
    const T = await import(SITE("assets/vendor/transformers/transformers.min.js"));
    T.env.allowRemoteModels = false;
    T.env.allowLocalModels = true;
    T.env.localModelPath = SITE("assets/models/");
    T.env.backends.onnx.wasm.wasmPaths = SITE("assets/vendor/transformers/");
    T.env.backends.onnx.wasm.numThreads = 1;
    const fe = await T.pipeline("feature-extraction", MODEL, {
      dtype: "q8", device: "wasm",
      progress_callback: (p) => {
        if (p.status === "progress" && p.total) {
          files[p.file] = [p.loaded, p.total];
          const [l, t] = Object.values(files).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]);
          setStatus("loading", `Loading language model · ${Math.round((l / t) * 100)}%`, Math.max(0.02, l / t));
        }
      },
    });
    await fe("warm up", { pooling: "mean", normalize: true });
    setStatus("ready", "On-device AI · semantic search");
    return fe;
  })().catch((e) => {
    console.warn("Arc model unavailable, using rules:", e);
    setStatus("rules", "Quick mode · rule-based matching");
    throw Object.assign(new Error("model"), { permanent: true });
  });
  return modelPromise;
}
async function embed(text) {
  const p = loadModel();
  if (modelState !== "ready") {
    // Don't make a visitor wait for a slow first download: answer with rules meanwhile.
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), 6000));
    const fe = await Promise.race([p, timeout]);
    return (await fe(text, { pooling: "mean", normalize: true })).data;
  }
  return (await (await p)(text, { pooling: "mean", normalize: true })).data;
}
async function getBrain() {
  if (brain) return brain;
  const index = await fetch(SITE("assets/data/arc-index.json?v=6")).then((r) => r.json()).catch(() => null);
  if (index) indexSize = index.count;
  brain = ArcBrain.createBrain({ topics: profileTopics, index, embed, legacy: trainRouter(profileTopics) });
  return brain;
}
function warm() {
  if (navigator.connection?.saveData) return;
  getBrain(); loadModel().catch(() => {});
}

/* ---------------------------------------------------------------- rendering */
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
const scrollChat = () => log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
function setChips(ids, label = "Suggested") {
  chips.replaceChildren(...ids.filter((id) => profileTopics[id]).slice(0, 4).map((id) => {
    const b = el("button", "arc-chip", profileTopics[id][0]);
    b.onclick = () => { if (pending && brain) brain.learn(pending, id); pending = null; ask(profileTopics[id][0], id); };
    return b;
  }));
  chips.setAttribute("aria-label", label);
}
function userBubble(text) {
  const m = el("div", "arc-msg arc-user");
  m.append(el("p", null, text));
  log.append(m);
}
function thinking() {
  const m = el("div", "arc-msg arc-bot arc-thinking");
  m.innerHTML = `<span class="arc-dot"></span><span class="arc-dot"></span><span class="arc-dot"></span><em>${modelState === "ready" ? `Understanding your question · comparing with ${indexSize} examples` : "Thinking…"}</em>`;
  log.append(m); scrollChat();
  return m;
}
async function typeInto(node, text, turn) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { node.textContent = text; return; }
  const words = text.split(/(\s+)/);
  node.textContent = "";
  for (let i = 0; i < words.length; i++) {
    if (turn !== generation) { node.textContent = text; return; }
    node.textContent += words[i];
    if (i % 3 === 0) await new Promise((r) => setTimeout(r, 14));
  }
}
function linkFor(source, topic) {
  const project = projectFor(source);
  const a = el("a", "arc-src");
  if (project) {
    a.textContent = "Open case study"; a.href = project.href;
    a.onclick = (e) => { e.preventDefault(); chatBox.close(); study(project); };
  } else if (source === "resume.pdf") { // opens the role picker (resumes.js)
    a.textContent = "Choose a résumé"; a.href = source;
  } else if (source.includes(".") || source.startsWith("http")) {
    a.textContent = source.endsWith(".pdf") ? "Open " + (topic?.[0] || "résumé") : (topic?.[0] || "Open link");
    a.href = source; a.target = "_blank"; a.rel = "noopener";
  } else {
    a.textContent = ({ about: "About", experience: "Experience", contact: "Contact", work: "Projects", skills: "Stack" })[source] || "See section";
    a.href = "#" + source; a.onclick = () => chatBox.close();
  }
  a.insertAdjacentHTML("beforeend", ' <svg viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9"/></svg>');
  return a;
}
function explainPanel(r, id) {
  if (!r.trace || !$("#arc-explain").checked) return null;
  const d = el("details", "arc-why");
  d.append(el("summary", null, "How Arc understood this"));
  const list = el("div", "arc-bars");
  const rows = r.trace.top.map((t) => [profileTopics[t.id][0], t.s, t.id === id]);
  rows.push(["Not about Archit", r.trace.off, r.kind === "offtopic"]);
  for (const [name, s, hit] of rows) {
    const row = el("div", "arc-bar" + (hit ? " hit" : ""));
    row.innerHTML = `<span>${name}</span><i><b style="width:${Math.max(4, Math.round(Math.max(0, s) * 100))}%"></b></i><em>${Math.max(0, s).toFixed(2)}</em>`;
    list.append(row);
  }
  d.append(list, el("p", "arc-why-note", `Your question was turned into a 384-dimension meaning vector by ${MODEL.split("/")[1]} on this device, then compared with ${indexSize} example questions by cosine similarity. Answers are written by Archit, never generated.`));
  return d;
}
async function botMessage(text, { source = "about", topic, r = {}, id, turn, options, kicker } = {}) {
  const m = el("div", "arc-msg arc-bot");
  if (r.note) m.append(el("span", "arc-note", r.note));
  if (kicker) m.append(el("strong", "arc-kicker", kicker));
  const p = el("p");
  p.lang = isHindi(text) ? "hi" : "en";
  m.append(p);
  log.append(m);
  await typeInto(p, text, turn);
  if (options) {
    const opts = el("div", "arc-options");
    for (const o of options) {
      const b = el("button", null, profileTopics[o][0]);
      b.onclick = () => { if (pending && brain) brain.learn(pending, o); pending = null; ask(profileTopics[o][0], o); };
      opts.append(b);
    }
    m.append(opts);
  }
  const tools = el("div", "arc-tools");
  if (source && !options) tools.append(linkFor(source, topic));
  if (r.confidence != null && id) {
    const c = el("span", "arc-conf", `${profileTopics[id][0]} · ${r.via === "semantic" ? r.confidence + "% match" : r.via === "context" ? "follow-up" : "rule match"}`);
    c.title = r.via === "semantic" ? "Semantic similarity between your question and this topic" : "Matched by Arc's guard rules";
    tools.append(c);
  }
  if (tts) {
    const read = el("button", "arc-icon sm");
    read.setAttribute("aria-label", "Read reply aloud");
    read.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 9v6h4l5 4V5L9 9H5zM17 9a4 4 0 0 1 0 6"/></svg>';
    read.onclick = () => speak(text, read);
    tools.append(read);
  }
  const copy = el("button", "arc-icon sm");
  copy.setAttribute("aria-label", "Copy answer");
  copy.innerHTML = '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg>';
  copy.onclick = async () => { activity.textContent = await copyText(text); };
  tools.append(copy);
  m.append(tools);
  const why = explainPanel(r, id);
  if (why) m.append(why);
  if (r.alternatives?.length && id) {
    const alt = el("div", "arc-alt");
    alt.append(el("span", null, "Related:"));
    for (const o of r.alternatives.filter((x) => profileTopics[x] && x !== id)) {
      const b = el("button", null, profileTopics[o][0]);
      b.onclick = () => ask(profileTopics[o][0], o);
      alt.append(b);
    }
    m.append(alt);
  }
  scrollChat();
  if (tts && $("#auto-read").checked) speak(text, tools.querySelector("button"));
}
const META_TEXT = () => `I’m Arc, Archit’s portfolio assistant, and I run entirely in your browser. A small language model (MiniLM, about 23 MB) turns your question into a meaning vector, and I compare it with ${indexSize} example questions across ${Object.keys(profileTopics).length} topics to find what you’re really asking. My answers are written by Archit and come only from details he has made public. ${window.arcInbox?.on ? "Questions I can’t answer are sent anonymously to Archit so he can teach me (you can turn that off in settings). Everything else stays on this device." : "Nothing you type leaves this device."} Archit built me to show how he puts AI inside real products.`;

/* ---------------------------------------------------------------- personality */
const sassTurn = {}, kickTurn = {};
function sass(r) {
  const list = (window.ARC_SASS || {})[r.sass] || ["That’s outside my world. I only know about Archit, but I know him really well. Ask me about his work?"];
  const i = (sassTurn[r.sass] = ((sassTurn[r.sass] ?? Math.floor(Math.random() * list.length)) + 1) % list.length);
  const x = r.subject && r.sass === "celebrity" ? r.subject : "That";
  return list[i].replace(/\{x\}/g, x).replace("{contributions}", $("[data-stat=contributions]")?.textContent || "190+");
}

/* ---------------------------------------------------------------- ask */
let pending = null; // last question Arc wasn’t sure about; a follow-up pick teaches it
async function ask(question, direct) {
  const input = question.trim();
  if (!input) return;
  endMic(); speakStop();
  const turn = ++generation;
  query.value = ""; autosize();
  $("#settings").hidden = true;
  activity.textContent = "";
  chatBox.classList.add("has-chat");
  userBubble(input);
  const wait = thinking();
  const b = await getBrain();
  let r;
  // A message that names a résumé/CV always gets the résumé answer (with role matching below).
  const wantsCv = !direct && /\b(resume|résumé|cv|curriculum vitae)\b|रिज़्यूमे|रिज्यूमे|सीवी/i.test(input) && !/\b(fake|fraud|real|lie|lies|lying|legit|genuine|exaggerat\w*|true|honest)\b/i.test(input);
  try { r = direct ? { id: direct, confidence: 100, via: "context" } : wantsCv ? { id: "resume", confidence: 97, via: "keyword" } : await b.route(input, previous); }
  catch (e) { console.warn(e); r = { kind: "unsure", text: "Something went wrong on my side. Try asking again?", suggest: ["intro", "projects"] }; }
  if (turn !== generation) return;
  wait.remove();
  if (!direct && window.arcInbox) {
    const lang = r.lang === "hinglish" ? "hinglish" : /[\u0900-\u097f]/.test(input) ? "hi" : "en";
    const why = r.kind === "unsure" ? "unsure" : r.kind === "clarify" ? "clarify"
      : r.kind === "offtopic" && r.sass === "general" && r.via === "semantic" ? "offtopic"
      : r.id && r.via === "semantic" && r.confidence < 60 ? "low" : null;
    if (why) arcInbox.send(input, { kind: why, guess: r.id || (r.options || r.suggest || [])[0] || "", conf: r.confidence || 0, lang });
  }
  if (r.kind === "meta") {
    await botMessage(META_TEXT(), { source: "about", r: { ...r, confidence: null }, turn });
    return setChips(["intro", "projects", "workflow"]);
  }
  pending = r.kind === "clarify" || r.kind === "unsure" ? input : null;
  if (r.kind === "clarify") {
    await botMessage("I want to get this right. Which of these did you mean?", { r, turn, options: r.options, source: null });
    return setChips(r.options);
  }
  if (r.kind === "offtopic") {
    await botMessage(sass(r), { source: null, r, turn });
    return setChips(r.suggest);
  }
  const topic = profileTopics[r.id];
  if (!topic) {
    await botMessage(r.text || "I’m not sure I understood. Try rephrasing, or pick one of these:", { source: r.link || null, r, turn });
    return setChips(r.suggest || ["intro", "projects", "availability"]);
  }
  previous = r.id;
  const project = projectFor(r.id);
  const hinglish = !direct && r.lang === "hinglish";
  const hindi = hinglish || isHindi(input) || (direct && locale.value === "hi-IN");
  let text = topic[hindi ? 4 : 3]
    .replace("{contributions}", $("[data-stat=contributions]")?.textContent || "190+")
    .replace("{leetcode}", $("[data-stat=leetcode]")?.textContent || "270+");
  if (hinglish) text = toRoman(text);
  if (r.stack && project) text = `${topic[0]} was built with ${project.nextElementSibling.content.querySelector(".tools").textContent.trim()}.`;
  if (r.repo && project) text = `The source code for ${topic[0]} is public on GitHub.`;
  const kicks = !hindi && !r.repo && !r.stack && (window.ARC_KICKERS || {})[r.id];
  const kicker = kicks ? kicks[(kickTurn[r.id] = ((kickTurn[r.id] ?? -1) + 1) % kicks.length)] : null;
  // Résumé: if the visitor named a role, hand over that résumé directly.
  const cv = r.id === "resume" && !hindi && window.resumeFor ? window.resumeFor(input) : null;
  if (cv) text = `For a ${cv.name} role, this is the one to read: his ${cv.name} résumé, one page and written for exactly that. The other three are a tap away if you need them.`;
  await botMessage(text, { source: cv ? cv.href : r.repo && project ? project.href : topic[1], topic: cv ? [cv.name + " résumé"] : r.repo ? ["View on GitHub"] : topic, r, id: r.id, turn, kicker });
  setChips(topic[5].split(" "), "Follow-up topics");
}

/* Devanagari → Roman Hindi, so Hinglish questions get Hinglish answers. Includes a common schwa-deletion rule. */
const DV_C = { "क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h" };
const DV_N = { "क":"q","ख":"kh","ग":"g","ज":"z","ड":"r","ढ":"rh","फ":"f" };
const DV_V = { "ऑ":"o","अ":"a","आ":"aa","इ":"i","ई":"i","उ":"u","ऊ":"oo","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऋ":"ri" };
const DV_M = { "ॉ":"o","ॅ":"e","ा":"a","ि":"i","ी":"i","ु":"u","ू":"u","े":"e","ै":"ai","ो":"o","ौ":"au","ृ":"ri" };
function romanWord(w) {
  const ak = []; // [consonant text, vowel text or null for inherent a, isConsonant]
  for (let i = 0; i < w.length; i++) {
    let ch = w[i];
    if (DV_C[ch]) {
      let c = DV_C[ch];
      if (w[i + 1] === "\u093c") { c = DV_N[ch] || c; i++; }
      if (w[i + 1] === "\u094d") { i++; if (ak.length && ak[ak.length - 1].open) ak[ak.length - 1].c += c; else ak.push({ c, v: "", open: true }); continue; }
      const prev = ak[ak.length - 1];
      if (prev && prev.open) { prev.c += c; prev.open = false; prev.v = null; } else ak.push({ c, v: null });
      const m = w[i + 1];
      if (DV_M[m]) { ak[ak.length - 1].v = DV_M[m]; i++; }
    } else if (DV_V[ch]) ak.push({ c: "", v: DV_V[ch] });
    else if (ch === "\u0902" || ch === "\u0901") { if (ak.length) ak[ak.length - 1].n = true; }
    else if (ch === "\u0903") { if (ak.length) ak[ak.length - 1].h = true; }
    else ak.push({ raw: ch });
  }
  const isA = (a) => a && !a.raw && a.v === null && !a.open;
  const del = [];
  // Schwa deletion, right to left: drop a final "a", and a medial "a" between a vowel and a sounded syllable.
  for (let i = ak.length - 1; i > 0; i--) {
    const a = ak[i], nx = ak[i + 1], pv = ak[i - 1];
    if (!isA(a) || a.n || pv.raw) continue;
    if (i === ak.length - 1) { del[i] = true; continue; }
    if (nx && !nx.raw && (nx.v || (isA(nx) && !del[i + 1]))) del[i] = true;
  }
  return ak.map((a, i) => a.raw || a.c + (a.v === null ? (del[i] ? "" : "a") : a.v) + (a.n ? "n" : "") + (a.h ? "h" : "")).join("");
}
const DV_WORDS = { "एआई":"AI","बीटेक":"B.Tech","सीजीपीए":"CGPA","ईमेल":"email","में":"mein","हैं":"hain","है":"hai","नहीं":"nahi","यह":"yeh","वह":"woh","कंप्यूटर":"computer","इंजीनियर":"engineer","इंजीनियरिंग":"engineering","प्रोजेक्ट":"project","बैकएंड":"backend","प्लेटफ़ॉर्म":"platform","टेक":"tech","प्रोडक्ट":"product","इंटर्न":"intern" };
const toRoman = (s) => s.replace(/[\u0900-\u097f]+/g, (w) => DV_WORDS[w] || romanWord(w)).replace(/।/g, ".")
  .replace(/\b(archit|gupta|rohtak|jaypi)\b/g, (w) => w[0].toUpperCase() + w.slice(1)).replace(/(^|[.?!:]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase());
const _unused = (s) => s.replace(/[\u0900-\u097f]+/g, romanWord).replace(/।/g, ".");

/* ---------------------------------------------------------------- voice (from v4, unchanged behaviour) */
function speakStop() {
  if (!speaking) return;
  const cur = speaking; speaking = null; tts.cancel();
  cur.button.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 9v6h4l5 4V5L9 9H5zM17 9a4 4 0 0 1 0 6"/></svg>';
  chatBox.classList.remove("active"); activity.textContent = "";
}
function endMic() {
  if (!recognition) return;
  const s = recognition; recognition = null; s.abort();
  mic.setAttribute("aria-pressed", "false"); mic.setAttribute("aria-label", "Start voice input");
  chatBox.classList.remove("active"); activity.textContent = "";
}
function speak(text, button) {
  endMic();
  const same = speaking?.button === button;
  speakStop();
  if (same || !tts) return;
  const audio = new SpeechSynthesisUtterance(text);
  audio.lang = isHindi(text) ? "hi-IN" : locale.value === "en-US" ? "en-US" : "en-IN";
  audio.rate = Number($("#speed").value);
  const v = tts.getVoices().find((x) => x.voiceURI === voice.value);
  if (v) { audio.voice = v; audio.lang = v.lang; }
  speaking = { button, audio };
  audio.onend = () => { if (speaking?.audio === audio) speakStop(); };
  audio.onerror = () => { if (speaking?.audio !== audio) return; speakStop(); activity.textContent = "Couldn’t play this voice. Try another one in settings."; };
  button.textContent = "■";
  chatBox.classList.add("active");
  activity.textContent = "Reading aloud · tap ■ to stop";
  tts.speak(audio);
}
if (tts) {
  const listVoices = () => {
    const saved = voice.value;
    voice.replaceChildren(new Option("Automatic", ""));
    // Only voices that can read Arc's answers: English and Hindi.
    for (const v of tts.getVoices().filter((x) => /^(en|hi)[-_]/i.test(x.lang))) voice.add(new Option(v.name + " · " + v.lang, v.voiceURI));
    if ([...voice.options].some((o) => o.value === saved)) voice.value = saved;
  };
  listVoices(); tts.addEventListener("voiceschanged", listVoices);
} else for (const c of [voice, $("#speed"), $("#auto-read")]) c.parentElement.hidden = true;
if (!Recognition) { mic.disabled = true; mic.title = "Voice input isn’t available in this browser."; }
mic.onclick = () => {
  if (recognition) { endMic(); query.focus(); return; }
  speakStop();
  const s = new Recognition();
  recognition = s; s.lang = locale.value; s.interimResults = true; s.continuous = false;
  mic.setAttribute("aria-pressed", "true"); mic.setAttribute("aria-label", "Stop voice input");
  chatBox.classList.add("active"); activity.textContent = "Listening… tap the mic to stop.";
  let transcript = "", failure = "";
  s.onresult = (e) => { if (s !== recognition) return; transcript = Array.from(e.results, (x) => x[0].transcript).join("").trim(); query.value = transcript.slice(0, query.maxLength); autosize(); };
  s.onerror = (e) => { failure = ({ "not-allowed": "Microphone permission denied.", "service-not-allowed": "Voice input is blocked here.", network: "Speech service unavailable.", "no-speech": "No speech detected.", "audio-capture": "No microphone found." })[e.error] || "Couldn’t hear that."; };
  s.onend = () => {
    if (recognition !== s) return;
    endMic();
    if (failure || !transcript) activity.textContent = (failure || "No speech detected.") + " Try again or type your question.";
    else if ($("#converse").checked) ask(query.value);
    else { activity.textContent = "Review your question and press Enter."; query.focus(); }
  };
  try { s.start(); } catch { endMic(); activity.textContent = "Voice input unavailable. Please type your question."; }
};
$("#converse").parentElement.hidden = !Recognition;
$("#converse").onchange = () => { if ($("#converse").checked && tts) $("#auto-read").checked = true; };
$("#auto-read").onchange = () => { if (!$("#auto-read").checked) speakStop(); };

/* ---------------------------------------------------------------- shell */
function autosize() { query.style.height = "auto"; query.style.height = Math.min(query.scrollHeight, 120) + "px"; }
function resetAssistant() {
  generation++; endMic(); speakStop(); previous = ""; query.value = ""; autosize();
  chatBox.classList.remove("has-chat");
  const w = el("div", "arc-welcome");
  w.innerHTML = `<div class="arc-hero-orb" aria-hidden="true"><i></i><i></i><i></i></div>
    <h2>Ask me anything<br><span>about Archit.</span></h2>
    <p>I understand meaning, not just keywords, so ask the way you’d ask a person. English or Hindi.</p>`;
  const grid = el("div", "arc-starters");
  for (const [q, id] of STARTERS) {
    const b = el("button", null, q);
    b.onclick = () => ask(q);
    b.dataset.topic = id;
    grid.append(b);
  }
  w.append(grid, el("p", "arc-private mono", window.arcInbox?.on ? "🔒 Runs on your device · only questions I can’t answer are shared, anonymously" : "🔒 Runs on your device · nothing you type is sent anywhere"));
  log.replaceChildren(w);
  chips.replaceChildren();
  activity.textContent = "";
  $("#settings").hidden = true;
}
function openAssistant(initial) {
  if (!chatBox.open) chatBox.showModal();
  warm();
  if (initial) ask(initial);
  if (innerWidth > 700) query.focus();
}
window.openAssistant = openAssistant;
$(".launch").onclick = () => openAssistant();
$(".launch").addEventListener("pointerenter", warm, { once: true });
$("#reset").onclick = resetAssistant;
$("#assistant .close").onclick = () => chatBox.close();
$("#arc-settings-btn").onclick = (e) => {
  const s = $("#settings"); s.hidden = !s.hidden;
  e.currentTarget.setAttribute("aria-expanded", String(!s.hidden));
};
$("#question").onsubmit = (e) => { e.preventDefault(); ask(query.value); };
query.addEventListener("input", autosize);
query.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(query.value); } });
chatBox.addEventListener("click", (e) => { if (e.target === chatBox) chatBox.close(); });
chatBox.onclose = () => { generation++; endMic(); speakStop(); activity.textContent = ""; };
document.addEventListener("visibilitychange", () => { if (document.hidden) { endMic(); speakStop(); } });
setStatus("idle", "On-device AI · semantic search", 0);
resetAssistant();

/* Inbox opt-out toggle: only shown when the inbox is configured. */
(() => {
  const box = $("#arc-share"), row = box && box.closest("label"), note = $("#settings p");
  if (!box || !window.arcInbox?.available) { if (row) row.hidden = true; return; }
  row.hidden = false;
  box.checked = arcInbox.on;
  const say = () => { if (note) note.textContent = arcInbox.on
    ? "Arc runs a small language model inside your browser and answers only from details Archit has made public. If it can’t answer a question, that question (with emails and numbers removed) is sent anonymously to Archit so he can improve Arc. Nothing else leaves your device. Voice input uses your browser’s speech service."
    : "Arc runs a small language model inside your browser and answers only from details Archit has made public. Nothing you type is sent to a server. Voice input uses your browser’s speech service."; };
  box.onchange = () => { arcInbox.on = box.checked; say(); };
  say();
})();
