"use strict";
// Arc: Archit's portfolio assistant.
// Arc uses a local multilingual encoder and approved, prewritten answers.
const chatBox = $("#assistant");
const query = $("#query"), activity = $(".arc-activity"), log = $(".arc-log"), chips = $(".arc-chips");
const mic = $("#listen"), voice = $("#voice"), locale = $("#language");
const statusEl = $(".arc-status"), statusText = $(".arc-status-text"), bar = $(".arc-progress span");
const tts = window.speechSynthesis, Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const isHindi = (s) => /[\u0900-\u097f]/.test(s);
const projectFor = (id) => projects.find((a) => a.parentElement.id === id);
const SITE = (p) => new URL(p, document.baseURI).href;
const MODEL = "arc-multilingual";
const STARTERS = [
  ["Is he available to join?", "availability"],
  ["What has he built?", "projects"],
  ["Why should we hire him?", "hire"],
  ["How does he use AI to code?", "workflow"],
];
let previous = "", generation = 0, speaking, recognition, brain, modelPromise, modelState = "idle", indexSize = 0, modelMB, brainPromise, replyLang = "en";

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
  if (slowNet() && modelState !== "ready") { const e = new Error("light mode"); e.permanent = true; throw e; }
  const p = loadModel();
  if (modelState !== "ready") {
    // Don't make a visitor wait for a slow first download: answer with rules meanwhile.
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), 6000));
    const fe = await Promise.race([p, timeout]);
    return (await fe(text, { pooling: "mean", normalize: true })).data;
  }
  return (await (await p)(text, { pooling: "mean", normalize: true })).data;
}
function getBrain() {
  if (brainPromise) return brainPromise;
  brainPromise = (async () => {
    let index, head;
    if (!slowNet()) {
      try {
        [index, head] = await Promise.all(["arc-index", "arc-head"].map(async name => {
          const res = await fetch(SITE("assets/data/" + name + ".json?v=11"));
          if (!res.ok) throw Error(name);
          return res.json();
        }));
        indexSize = index.count;
        modelMB = (head.bytes / 1e6).toFixed(1);
      } catch { setStatus("rules", "Light mode · keyword matching"); }
    }
    brain = ArcBrain.createBrain({ topics: profileTopics, index, head, embed, legacy: trainRouter(profileTopics) });
    if (!brain.ready) setStatus("rules", "Light mode · keyword matching");
    return brain;
  })();
  return brainPromise;
}
const slowNet = () => { const c = navigator.connection; return !!c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "")); };
function warm() {
  if (slowNet()) { getBrain(); activity.textContent = "Light mode: you seem to be on a slow or data-saver connection, so I’m using quick keyword matching to save data."; return; }
  getBrain().then(b => { if (b.ready) loadModel().catch(() => {}); });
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
  d.append(list, el("p", "arc-why-note", `Arc compares your question with ${indexSize} examples using a fine-tuned multilingual MiniLM model. A classifier combines meaning and spelling matches. The bars show estimated probabilities. Archit wrote the answers.`));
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
    const c = el("span", "arc-conf", `${profileTopics[id][0]} · ${r.via === "semantic" ? (r.confidence >= 45 ? "strong match" : r.confidence >= 25 ? "good match" : "best guess") : r.via === "context" ? "follow-up" : "exact match"}`);
    c.title = r.via === "semantic" ? `Model confidence ${r.confidence}% across ${Object.keys(profileTopics).length} topics` : "Matched by Arc's guard rules";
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
  if (offerShare) {
    const { input: q, meta } = offerShare; offerShare = null;
    const box = el("div", "arc-share");
    box.append(el("span", null, meta.lang === "en" ? "I couldn’t answer that well. Send this question to Archit anonymously so he can teach me?" : "Main iska achha jawab nahi de paaya. Kya yeh sawaal Archit ko bina naam ke bhej doon, taaki woh mujhe sikha sake?"));
    const yes = el("button", null, "Send"), no = el("button", null, "No thanks");
    yes.onclick = () => { box.replaceChildren(el("span", null, shareQuestion(q, { ...meta, consent: true }) ? "Sent, thank you. Only the question went, with emails and numbers removed." : "Couldn’t send it right now.")); };
    no.onclick = () => box.remove();
    box.append(yes, no);
    m.append(box);
  }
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
const META_TEXT = lang => {
  const model = "MiniLM L12 · " + (modelMB || "") + " MB";
  if (lang === "hinglish") return "Main Arc hoon, Archit ka portfolio assistant. " + (brain?.ready ?
    `Main aapke browser mein ek fine-tuned multilingual ${model} model chalata hoon. Aapka sawaal ${indexSize} examples se match karke Archit ke likhe ${Object.keys(profileTopics).length} answers mein se sahi wala chunta hoon.` :
    "Abhi Light mode mein hoon, aapke device pe keywords match kar raha hoon.") + " Jo sawaal main answer na kar paun, use share karna aapki marzi hai.";
  return ArcBrain.localize(lang,
    "I’m Arc, Archit’s portfolio assistant. " + (brain?.ready ?
      `I run a fine-tuned multilingual ${model} model in your browser. I compare your question with ${indexSize} examples and pick from ${Object.keys(profileTopics).length} answers written by Archit.` :
      "I’m using Light mode and matching keywords on your device.") + " Sharing unanswered questions is optional.",
    "मैं आर्क हूँ, अर्चित का सहायक। " + (brain?.ready ?
      `आपके ब्राउज़र में मेरा बहुभाषी ${model} मॉडल सवाल को ${indexSize} उदाहरणों से मिलाकर अर्चित का लिखा जवाब चुनता है।` :
      "लाइट मोड में मैं आपके डिवाइस पर शब्द मिलाता हूँ।") + " सवाल साझा करना आपकी मर्जी है।");
};

/* ---------------------------------------------------------------- personality */
const sassTurn = {}, kickTurn = {};
function sass(r) {
  const list = (window.ARC_SASS || {})[r.sass] || ["That’s outside my world. I only know about Archit, but I know him really well. Ask me about his work?"];
  const i = (sassTurn[r.sass] = ((sassTurn[r.sass] ?? Math.floor(Math.random() * list.length)) + 1) % list.length);
  const x = r.subject && r.sass === "celebrity" ? r.subject : "That";
  const en = list[i].replace(/\{x\}/g, () => x).replace("{contributions}", $("[data-stat=contributions]")?.textContent || "190+");
  if (r.lang === "hinglish" && window.ARC_SASS_HL) return (ARC_SASS_HL[r.sass] || ARC_SASS_HL.general) + ARC_HL_UI.sassTail;
  return ArcBrain.localize(r.lang, en + (en.endsWith("?") ? "" : " What did you mean to ask about Archit?"),
    (ARC_SASS_HI[r.sass] || ARC_SASS_HI.general) + " अर्चित के बारे में क्या पूछना चाहते थे?");
}

/* ---------------------------------------------------------------- ask */
// Also strip short numbers, bare URLs and Unicode digits before either consent path.
function shareQuestion(text, meta) {
  const clean = text.replace(/\S+@\S+/gu, "[email]")
    .replace(/(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}(?:\/\S*)?/giu, "[link]")
    .replace(/[\p{N}]+(?:[\s().+-]*\p{N}+)*/gu, "[number]");
  return arcInbox.send(clean, meta);
}
let offerShare = null; // an unanswered question the visitor may choose to share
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
  const lang = direct ? replyLang : ArcBrain.language(input);
  try { r = direct ? { id: direct, confidence: 100, via: "context", lang } : await b.route(input, previous); }
  catch { r = { kind: "unsure", text: ArcBrain.localize(lang, "Please try rephrasing.", "सवाल दूसरे तरीके से पूछिए।"), suggest: ["intro","projects"], lang }; }
  if (turn !== generation) return;
  replyLang = lang;
  wait.remove();
  if (!direct && window.arcInbox) {

    const why = r.kind === "unsure" ? "unsure" : r.kind === "clarify" ? "clarify"
      : r.kind === "offtopic" && r.sass === "general" && r.via === "semantic" ? "offtopic"
      : r.id && r.via === "semantic" && r.confidence < 15 ? "low" : null;
    const meta = { kind: why, guess: r.id || (r.options || r.suggest || [])[0] || "", conf: r.confidence || 0, lang };
    if (why && arcInbox.available) { if (arcInbox.on) shareQuestion(input, meta); else if (why !== "low") offerShare = { input, meta }; }
  }
  pending = null;
  if (r.kind === "meta") {
    await botMessage(META_TEXT(lang), { source: "about", r: { ...r, confidence: null }, turn });
    return setChips(["intro", "projects", "workflow"]);
  }
  pending = r.kind === "clarify" || r.kind === "unsure" ? input : null;
  if (r.kind === "clarify") {
    await botMessage(ArcBrain.localize(lang, "Which of these did you mean?", "आप इनमें से किसके बारे में पूछ रहे थे?"), { r, turn, options: r.options, source: null });
    return setChips(r.options);
  }
  if (r.kind === "offtopic") {
    const response = /\b(msg|recruiter|recruiting|hiring|client)\b|एमएसजी|भर्ती/i.test(input) ? ArcBrain.localize(lang, "What would you like to know about Archit’s work or availability?", "अर्चित के काम या उपलब्धता के बारे में क्या पूछना चाहते हैं?") : sass(r);
    await botMessage(response, { source: null, r, turn });
    return setChips(r.suggest);
  }
  const topic = profileTopics[r.id];
  if (!topic) {
    await botMessage(r.text || "I’m not sure I understood. Try rephrasing, or pick one of these:", { source: r.link || null, r, turn });
    return setChips(r.suggest || ["intro", "projects", "availability"]);
  }
  previous = r.id;
  const project = projectFor(r.id);
  const hinglish = lang === "hinglish";
  const hindi = lang !== "en";
  const hl = hinglish && (window.ARC_HINGLISH || {})[r.id];
  let text = (hl || topic[hindi ? 4 : 3])
    .replace("{contributions}", $("[data-stat=contributions]")?.textContent || "190+")
    .replace("{leetcode}", $("[data-stat=leetcode]")?.textContent || "270+");
  if (r.stack && project) {
    const tools = project.nextElementSibling.content.querySelector(".tools").textContent.trim();
    text = ArcBrain.localize(lang, `${topic[0]} was built with ${tools}.`, `${topic[0]} में ${tools} का इस्तेमाल हुआ।`);
  }
  if (r.repo && project) text = ArcBrain.localize(lang, `The source code for ${topic[0]} is public on GitHub.`, `${topic[0]} का कोड GitHub पर है।`);
  if (hinglish && r.stack && project) text = ARC_HL_UI.stack(topic[0], project.nextElementSibling.content.querySelector(".tools").textContent.trim());
  else if (hinglish && r.repo && project) text = ARC_HL_UI.repo(topic[0]);
  else if (hinglish && !hl) text = ArcBrain.toRoman(text);
  const kicks = !hindi && !r.repo && !r.stack && !["salary","hire","compare","proof"].includes(r.id) && (window.ARC_KICKERS || {})[r.id];
  const kicker = kicks ? kicks[(kickTurn[r.id] = ((kickTurn[r.id] ?? -1) + 1) % kicks.length)] : null;
  // Résumé: if the visitor named a role, hand over that résumé directly.
  const cv = r.id === "resume" && !hindi && window.resumeFor ? window.resumeFor(input) : null;
  if (cv) text = `For a ${cv.name} role, this is the one to read: his ${cv.name} résumé, one page and written for exactly that. The other three are a tap away if you need them.`;
  await botMessage(text, { source: cv ? cv.href : r.repo && project ? project.href : topic[1], topic: cv ? [cv.name + " résumé"] : r.repo ? ["View on GitHub"] : topic, r, id: r.id, turn, kicker });
  setChips(topic[5].split(" "), "Follow-up topics");
}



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
  replyLang = "en"; offerShare = pending = null;
  generation++; endMic(); speakStop(); previous = ""; query.value = ""; autosize();
  chatBox.classList.remove("has-chat");
  const w = el("div", "arc-welcome");
  w.innerHTML = `<div class="arc-hero-orb" aria-hidden="true"><i></i><i></i><i></i></div>
    <h2>Ask me anything<br><span>about Archit.</span></h2>
    <p>I understand meaning, not just keywords, so ask the way you’d ask a person. English, Hindi or Hinglish.</p>`;
  const grid = el("div", "arc-starters");
  for (const [q, id] of STARTERS) {
    const b = el("button", null, q);
    b.onclick = () => ask(q);
    b.dataset.topic = id;
    grid.append(b);
  }
  w.append(grid, el("p", "arc-private mono", window.arcInbox?.on ? "🔒 Runs on your device · you chose to share questions I can’t answer" : window.arcInbox?.available ? "🔒 Runs on your device · nothing is shared unless you tap Send" : "🔒 Runs on your device · nothing you type is sent anywhere"));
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

/* Inbox opt-in toggle: only shown when the inbox is configured. */
(() => {
  const box = $("#arc-share"), row = box && box.closest("label"), note = $("#settings p");
  if (!box || !window.arcInbox?.available) { if (row) row.hidden = true; return; }
  // Opt-in only: off by default.
  row.hidden = false;
  box.checked = arcInbox.on;
  const say = () => { if (note) note.textContent = arcInbox.on
    ? "On: questions Arc can’t answer are sent to Archit automatically, with emails and numbers removed. Nothing else leaves your device. Voice input uses your browser’s speech service."
    : "Off: Arc asks before sending any question to Archit, and sends nothing unless you tap Send. Voice input uses your browser’s speech service."; };
  box.onchange = () => { arcInbox.on = box.checked; say(); };
  say();
})();
