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
const STARTERS = {
  Overview: [
    ["Introduce Archit", "intro"], ["Where is he based?", "home"],
    ["What has he shipped?", "shipped"], ["Why hire him?", "hire"]
  ],
  Hiring: [
    ["Which role comes first?", "goals"], ["Can he relocate?", "workmode"],
    ["How soon can he join?", "availability"], ["Arrange an interview", "interview"]
  ],
  Technical: [
    ["What did he own?", "ownership"], ["A hard problem he solved", "challenge"],
    ["Explain a design trade-off", "tradeoffs"], ["How does he test?", "testing"]
  ],
  Behavioural: [
    ["How does he handle conflict?", "teamwork"], ["A mistake he learned from", "failure"],
    ["How does he take feedback?", "feedback"], ["A deadline he missed", "deadlines"]
  ]
};
let hiringConversation = false, previous = "", generation = 0, speaking, brain, modelPromise, modelState = "idle", indexSize = 0, modelMB, spelling, brainPromise, replyLang = "en";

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
    // Let HTTP revalidate the local encoder when its tokenizer and weights change.
    T.env.useBrowserCache = false;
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
    setStatus("rules", "Light mode · keyword matching");
    throw Object.assign(new Error("model"), { permanent: true });
  });
  return modelPromise;
}
let waited = false; // one longer wait for the model is enough. After that, answer promptly
async function embed(text) {
  if (slowNet() && modelState !== "ready") { const e = new Error("light mode"); e.permanent = true; throw e; }
  const p = loadModel();
  if (modelState !== "ready") {
    // Don't make a visitor wait for a slow first download: answer with rules meanwhile.
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), waited ? 700 : 2500));
    const fe = await Promise.race([p, timeout]).catch((e) => { waited = true; throw e; });
    return (await fe(text, { pooling: "mean", normalize: true })).data;
  }
  return (await (await p)(text, { pooling: "mean", normalize: true })).data;
}
// What Arc says aloud in voice mode. Without it, the written answers are read.
let spokenLines = null, spokenPromise;
const getSpoken = () => spokenPromise ||= fetch(SITE("assets/data/arc-spoken.json?v=37")).then((r) => r.ok ? r.json() : null).then((x) => { spokenLines = x; }).catch(() => { spokenPromise = null; });
// Language and kind of question, learned from real speech transcripts.
let earsPromise;
const getEars = () => earsPromise ||= fetch(SITE("assets/data/arc-ears.json?v=37")).then((r) => r.json()).then(ArcEars.load).catch(() => { earsPromise = null; });
// The small word matcher answers from the first moment. The full model takes over once it is here.
let quickPromise, spare = null;
const getPhrases = () => quickPromise ||= fetch(SITE("assets/data/arc-phrases.json?v=37")).then((r) => { if (!r.ok) throw Error("phrases"); return r.json(); }).catch(() => { quickPromise = null; });
const knownWords = (texts) => ArcConverse.vocabulary([...Object.values(profileTopics).flatMap(t => [t[0], t[2], t[3]]), ...Object.values(window.ARC_EXTRA || {}).flat(), ...Object.values(window.ARC_OFFTOPIC || {}).flat()], texts);
async function brainNow() {
  const full = getBrain();
  if (brain) return brain;
  if (!spare) {
    if (await Promise.race([full, new Promise((r) => setTimeout(r, 1200))])) return full;
    const phrases = await getPhrases();
    spelling ||= knownWords(phrases?.texts);
    spare = ArcBrain.createBrain({ topics: profileTopics, phrases, embed, legacy: trainRouter(profileTopics) });
  }
  return brain || spare;
}
function getBrain() {
  if (brainPromise) return brainPromise;
  brainPromise = (async () => {
    let index, head;
    if (!slowNet()) {
      try {
        [index, head] = await Promise.all(["arc-index", "arc-head"].map(async name => {
          const res = await fetch(SITE("assets/data/" + name + ".json?v=37"));
          if (!res.ok) throw Error(name);
          return res.json();
        }));
        indexSize = index.count;
        modelMB = (head.bytes / 1e6).toFixed(1);
      } catch { setStatus("rules", "Light mode · keyword matching"); }
    }
    // Words Arc knows, for putting typing mistakes right.
    const phrases = index || await getPhrases();
    spelling = knownWords(phrases?.texts);
    brain = ArcBrain.createBrain({ topics: profileTopics, index, head, embed, phrases, legacy: trainRouter(profileTopics) });
    if (!brain.ready) setStatus("rules", "Light mode · keyword matching");
    return brain;
  })();
  return brainPromise;
}
const slowNet = () => { const c = navigator.connection; return !!c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "")); };
function warm() {
  getEars();
  if (slowNet()) { getBrain(); activity.textContent = "Light mode: you seem to be on a slow or data-saver connection, so I’m using quick keyword matching to save data."; return; }
  getPhrases(); getBrain().then(b => { if (b.ready) loadModel().catch(() => {}); });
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
  talk.think();
  const m = el("div", "arc-msg arc-bot arc-thinking");
  m.innerHTML = `<span class="arc-dot"></span><span class="arc-dot"></span><span class="arc-dot"></span><em>${modelState === "ready" ? `Understanding your question · comparing with ${indexSize} examples` : "Thinking…"}</em>`;
  log.append(m); scrollChat();
  return m;
}
async function typeInto(node, text, turn) {
  if (reduced || talk.on) { node.textContent = text; return; } // spoken replies start at once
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
  if (source === "interview") {
    a.href = $(".cta-mail").href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Email Archit in Gmail";
  } else if (project) {
    a.textContent = "Open case study"; a.href = project.href;
    a.onclick = (e) => { e.preventDefault(); chatBox.close(); study(project); };
  } else if (source === "resume.pdf") { // opens the role picker (resumes.js)
    a.textContent = "Choose a résumé"; a.href = source;
  } else if (source.includes(".") || source.startsWith("http")) {
    a.textContent = source.endsWith(".pdf") ? "Open " + (topic?.[0] || "résumé") : (topic?.[0] || "Open link");
    a.href = source; a.target = "_blank"; a.rel = "noopener";
  } else {
    a.textContent = ({ about: "About", experience: "Experience", contact: "Contact", "ppap-demo": "Explore PPAP", work: "Projects", skills: "Stack" })[source] || "See section";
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
    row.innerHTML = `<span>${name}</span><i><b style="width:${Math.round(Math.max(0, s) * 100)}%"></b></i><em>${Math.max(0, s).toFixed(2)}</em>`;
    list.append(row);
  }
  d.append(list, el("p", "arc-why-note", `Arc compares your question with ${indexSize} examples using a fine-tuned multilingual MiniLM model. A classifier combines meaning and spelling matches. The bars show estimated probabilities. Answers come from the public portfolio.`));
  return d;
}
async function botMessage(text, { source = "about", topic, r = {}, id, turn, options, parts } = {}) {
  const m = el("div", "arc-msg arc-bot");
  if (r.note) m.append(el("span", "arc-note", r.note));
  const p = el("p");
  p.lang = isHindi(text) ? "hi" : r.lang === "hinglish" ? "hi-Latn" : "en";
  m.append(p);
  log.append(m);
  await typeInto(p, text, turn);
  if (turn !== generation) return;
  if (options) {
    const opts = el("div", "arc-options");
    const clarification = pending;
    for (const o of options) {
      const b = el("button", null, profileTopics[o][0]);
      b.onclick = () => { if (clarification && brain) brain.learn(clarification, o); pending = null; ask(profileTopics[o][0], o); };
      opts.append(b);
    }
    m.append(opts);
  }
  const tools = el("div", "arc-tools");
  if (source && !options) tools.append(linkFor(source, topic));
  if (r.confidence != null && id) {
    const c = el("span", "arc-conf", `${profileTopics[id][0]} · ${r.via === "semantic" ? (r.confidence >= 45 ? "strong match" : r.confidence >= 25 ? "good match" : "best guess") : r.via === "context" ? "follow-up" : r.via === "rules" ? "keyword match" : r.via === "learned" ? "local match" : "direct match"}`);
    c.title = r.via === "semantic" ? `Model confidence ${r.confidence}% across ${Object.keys(profileTopics).length} topics` : "Selected by Arc on this device";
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
    box.append(el("span", null, meta.lang === "en" ? "I couldn’t answer that well. Send this question to Archit anonymously so he can teach me?" : meta.lang === "hi" ? "क्या यह सवाल बिना नाम के अर्चित को भेजें?" : "Main iska achha jawab nahi de paaya. Kya yeh sawaal Archit ko bina naam ke bhej doon, taaki woh mujhe sikha sake?"));
    const yes = el("button", null, "Send"), no = el("button", null, "No thanks");
    yes.onclick = () => {
      const status = el("span", null, "Sending…");
      box.replaceChildren(status);
      const onResult = ok => { status.textContent = ok ? "Submitted. Delivery can’t be verified." : "Couldn’t send it right now."; };
      if (!shareQuestion(q, { ...meta, consent: true, onResult })) onResult(false);
    };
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
  if (talk.on) talk.answer(text, options, id, parts);
  else if (tts && $("#auto-read").checked) speak(text, tools.querySelector("button"));
}
const META_TEXT = lang => {
  const model = "MiniLM L12 · " + (modelMB || "") + " MB";
  if (lang === "hinglish") return "Main Arc hoon, Archit ka portfolio assistant. " + (brain?.ready ?
    `Main aapke browser mein ek fine-tuned multilingual ${model} model chalata hoon. Aapka sawaal ${indexSize} examples se match karke profile ke ${Object.keys(profileTopics).length} answers mein se sahi wala chunta hoon.` :
    "Abhi Light mode mein hoon, aapke device pe keywords match kar raha hoon.") + " Jo sawaal main answer na kar paun, use share karna aapki marzi hai.";
  return ArcBrain.localize(lang,
    "I’m Arc, Archit’s portfolio assistant. " + (brain?.ready ?
      `I run a fine-tuned multilingual ${model} model in your browser. I compare your question with ${indexSize} examples and pick from ${Object.keys(profileTopics).length} public portfolio answers.` :
      "I’m using Light mode and matching keywords on your device.") + " Sharing unanswered questions is optional.",
    "मैं आर्क हूँ, अर्चित का सहायक। " + (brain?.ready ?
      `आपके ब्राउज़र में मेरा बहुभाषी ${model} मॉडल सवाल को ${indexSize} उदाहरणों से मिलाकर प्रोफ़ाइल का जवाब चुनता है।` :
      "लाइट मोड में मैं आपके डिवाइस पर शब्द मिलाता हूँ।") + " सवाल साझा करना आपकी मर्जी है।");
};

/* ---------------------------------------------------------------- personality */
const sassTurn = {};
// How the visitor is steered back. Never the same question twice in a row.
const STEER = [["What would you like to know about Archit?", "अर्चित के बारे में क्या जानना चाहेंगे?", "Archit ke baare mein kya jaanna chahenge?"],
  ["So, shall we talk about Archit’s projects?", "तो, अर्चित के प्रोजेक्ट की बात करें?", "Toh, Archit ke projects ki baat karein?"],
  ["Want to hear what Archit is working on instead?", "वैसे, अर्चित आजकल क्या बना रहे हैं, यह सुनेंगे?", "Waise, Archit aajkal kya bana rahe hain, yeh sunenge?"]];
let steered = 0;
function sass(r) {
  const i = r.lang === "hinglish" ? 2 : r.lang === "hi" ? 1 : 0, all = [window.ARC_SASS, window.ARC_SASS_HI, window.ARC_SASS_HL][i] || {}, list = all[r.sass] || all.general;
  const n = sassTurn[r.sass] = (sassTurn[r.sass] ?? -1) + 1;
  return list[n % list.length] + " " + STEER[steered++ % STEER.length][i];
}

/* ---------------------------------------------------------------- ask */
// The approved answer for a route, in the visitor's language.
function answerFor(r, lang) {
  const topic = profileTopics[r.id], project = projectFor(r.id), hinglish = lang === "hinglish";
  const hl = hinglish && (window.ARC_HINGLISH || {})[r.id];
  let text = (hl || topic[lang === "en" ? 3 : 4])
    .replace("{contributions}", $("[data-stat=contributions]")?.textContent || "190+")
    .replace("{leetcode}", $("[data-stat=leetcode]")?.textContent || "270+");
  if (project && (r.stack || r.repo)) {
    const tools = project.nextElementSibling.content.querySelector(".tools").textContent.trim();
    if (hinglish) return r.stack ? ARC_HL_UI.stack(topic[0], tools) : ARC_HL_UI.repo(topic[0]);
    return r.repo ? ArcBrain.localize(lang, `The source code for ${topic[0]} is public on GitHub.`, `${topic[0]} का कोड GitHub पर है।`)
      : ArcBrain.localize(lang, `${topic[0]} was built with ${tools}.`, `${topic[0]} में ${tools} का इस्तेमाल हुआ।`);
  }
  return hinglish && !hl ? ArcBrain.toRoman(text) : text;
}
// Also strip short numbers, bare URLs and Unicode digits before either consent path.
function shareQuestion(text, meta) {
  return arcInbox.send(text, meta);
}
let offerShare = null; // an unanswered question the visitor may choose to share
let pending = null; // last question Arc wasn’t sure about; a follow-up pick teaches it
// “Speak in Hindi” holds until the visitor asks again, or keeps talking in another language.
let asked = null, strays = 0, told = [];
let reworded = false, brief = false; // brief: the answer opens with the number, date or yes that was asked for
const times = new Map(); // how often each question was asked
function replyIn(spoke, text) {
  if (!asked || spoke === asked) { strays = 0; return spoke; }
  if (text.trim().split(/\s+/).length < 3) return asked;
  // Hindi and Hinglish speakers mix languages. One sentence isn’t a change of mind.
  if (asked === "hinglish" && spoke === "hi") return asked;
  if (asked !== "en" && ++strays < 2) return asked;
  asked = null; strays = 0;
  return spoke;
}
function hold(lang) {
  asked = replyLang = lang; strays = 0;
  locale.value = $("#talk-language").value = lang === "hi" ? "hi-IN" : lang === "en" && locale.value === "en-US" ? "en-US" : "en-IN";
}
// heardIn: the language a voice visitor spoke, when the words alone don’t show it.
// want: a language they asked for, from ArcConverse.wants().
// What kind of question it is, from the words and how each recogniser heard them.
const asksFor = (text, twin = "") => (ArcEars.judge(isHindi(text) ? { hi: text, en: isHindi(twin) ? "" : twin } : { en: text, hi: isHindi(twin) ? twin : "" }) || {}).kind;
async function ask(question, direct, heardIn, alt = "", want = direct ? null : ArcConverse.wants(question)) {
  const input = question.trim();
  if (!input) return;
  endMic(); speakStop();
  const turn = ++generation;
  offerShare = null;
  chips.replaceChildren();
  log.querySelectorAll(".arc-thinking").forEach(n => n.remove());
  log.querySelector(".arc-welcome")?.remove();
  if (["hire","availability","interview","salary","workmode","ownership","resume"].includes(direct) ||
      /\b(hr|talent|recruit\w*|interview\w*|hiring|hire|candidate|job|offer|ctc|salary|notice period|shortlist\w*|resume|cv|bharti|naukri)\b|भर्ती|नौकरी|इंटरव्यू|साक्षात्कार|वेतन/i.test(input)) hiringConversation = true;
  query.value = ""; autosize();
  $("#settings").hidden = true;
  $("#arc-settings-btn").setAttribute("aria-expanded","false");
  activity.textContent = "";
  chatBox.classList.add("has-chat");
  userBubble(input);
  const wait = thinking();
  if (!direct && !ArcEars.ready) await Promise.race([getEars(), new Promise((r) => setTimeout(r, 1500))]);
  if (turn !== generation) return;
  let r, heard = {};
  // Hinglish has no fixed spelling: "vah kab join karega" and "woh kab join karega" are the same.
  const typed = heardIn || direct || isHindi(input) ? null : ArcConverse.spoken({ en: input });
  if (typed && typed.lang === "hinglish" && typed.text !== input) alt = typed.text;
  const spoke = heardIn || (direct ? replyLang : typed?.lang === "hinglish" ? "hinglish" : ArcBrain.language(input));
  if (want) hold(want.lang);
  const lang = want ? want.lang : heardIn || direct ? spoke : replyIn(spoke, input);
  try { 
    if (direct) r = { id: direct, via: "context", lang };
    else if (want && !want.rest) {
      heard.lead = ArcConverse.line("turn", lang);
      if (want.retell && told.length) { r = { id: told[0], via: "context", lang }; heard.extras = told.slice(1).map((id) => ({ id })); }
      else r = { kind: "small", via: "guard", lang, text: ArcConverse.line("ask", lang), suggest: ["intro", "projects", "availability"] };
    }
    else {
      const b = await brainNow();
      const route = asked ? (q, before, look, _, twin) => b.route(q, before, look, lang, twin) : b.route;
      heard = await ArcConverse.either(want ? want.rest : input, want ? "" : alt, { route, previous, lang, words: spelling });
      if (want) heard.lead = ArcConverse.line("turn", lang);
      r = heard.fixed ? { ...heard.r, lang, note: `Read as “${heard.fixed}”` } : heard.r;
    }
  }
  catch { r = { kind: "unsure", text: ArcBrain.localize(lang, "Please try rephrasing.", "सवाल दूसरे तरीके से पूछिए।"), suggest: ["intro","projects"], lang }; }
  if (turn !== generation) return;
  replyLang = lang;
  if (heard.hiring) hiringConversation = true;
  if (heard.lead) heard.lead = ArcConverse.fresh(heard.lead);
  const polite = text => (heard.lead ? heard.lead + " " : "") + ArcConverse.fresh(text);
  wait.remove();
  if (["interview","hire","availability","workmode","salary","resume","goals","culture","ownership","teamwork","deadlines","feedback","failure"].includes(r.id)) hiringConversation = true;
  if (!direct && window.arcInbox) {

    const why = r.kind === "unsure" ? "unsure" : r.kind === "clarify" ? "clarify"
      : r.kind === "offtopic" && r.sass === "general" && r.via === "semantic" ? "offtopic"
      : r.id && r.via === "semantic" && r.confidence < 15 ? "low" : null;
    const meta = { kind: why, guess: r.id || (r.options || r.suggest || [])[0] || "", conf: r.confidence || 0, lang };
    if (why && arcInbox.available) { if (arcInbox.on) shareQuestion(input, meta); else if (why !== "low") offerShare = { input, meta }; }
  }
  pending = null;
  if (r.kind === "meta") {
    await botMessage(polite(talk.on ? ArcConverse.line("me", lang) : META_TEXT(lang)), { source: "about", r: { ...r, confidence: null }, turn });
    if (turn === generation) setChips(["intro", "projects", "workflow"]);
    return;
  }
  pending = r.kind === "clarify" || r.kind === "unsure" ? input : null;
  if (r.kind === "clarify") {
    await botMessage(polite(ArcBrain.localize(lang, "Which of these did you mean?", "आप इनमें से किसके बारे में पूछ रहे थे?")), { r, turn, options: r.options, source: null });
    if (turn === generation) setChips(r.options);
    return;
  }
  if (r.kind === "offtopic") {
    const response = /\b(msg|client)\b|एमएसजी/i.test(input) ? ArcBrain.localize(lang, "I’m not able to help with that one, though I know Archit’s work well. What would you like to know about his work or availability?", "इसमें मैं मदद नहीं कर पाऊँगा, पर अर्चित के काम को अच्छी तरह जानता हूँ। उनके काम या उपलब्धता के बारे में क्या पूछना चाहते हैं?") : sass(r);
    await botMessage(polite(response), { source: null, r, turn });
    if (turn === generation) setChips(hiringConversation ? ["ownership","availability","interview"] : r.suggest);
    return;
  }
  const topic = profileTopics[r.id];
  if (!topic) {
    await botMessage(polite(r.text || "I’m sorry, I didn’t quite catch that. Could you say it another way, or pick one of these?"), { source: r.link || null, r, turn });
    if (turn === generation) setChips(r.suggest || ["intro", "projects", "availability"]);
    return;
  }
  // Speech that came through badly points weakly at some topic. A person would check first, and so does Arc.
  if (talk.on && heardIn && r.via === "semantic" && r.confidence < 25 && !heard.extras?.length) {
    const guess = ArcConverse.invite(r.id, lang);
    await botMessage(polite(ArcConverse.line("faint", lang) + " " + (guess || ArcConverse.line("ask", lang))), { source: null, r, turn });
    if (turn === generation) { setChips(guess ? [r.id] : r.trace.top.map((x) => x.id)); if (guess) talk.offer(r.id); }
    return;
  }
  previous = r.id;
  const project = projectFor(r.id);
  // "How many", "when" and "is there any" get the number, the date or the yes before the story.
  const factFirst = (x, q, twin = "") => { const said = ArcDirect.lead(x.id, x.stack || x.repo ? "" : asksFor(q, twin), q + " " + twin, lang, talk.on); return said ? said + " " : ""; };
  const opening = direct ? "" : factFirst(r, r.q || input, r.q ? "" : alt);
  brief = !!opening;
  let text = opening + answerFor(r, lang);
  // Résumé: if the visitor named a role, hand over that résumé directly.
  const cv = r.id === "resume" && window.resumeFor ? window.resumeFor(input) : null;
  if (cv && lang === "en") text = `For a ${cv.name} role, this is the one to read: his ${cv.name} résumé, one page and written for exactly that. The other three are a tap away if you need them.`;
  // A question with several parts gets every answer, in the order asked.
  const more = cv ? [] : (heard.extras || []).filter((x) => x.kind === "lesson" || profileTopics[x.id]).map((x) => ({ id: x.id, text: x.kind === "lesson" ? x.text : (x.q ? factFirst(x, x.q) : "") + answerFor(x, lang) }));
  told = [r.id, ...more.map((x) => x.id).filter((id) => id && id !== r.id)];
  const also = more.map((x) => "\n\n" + x.text).join("");
  // Asked before: the same facts in different words. Chat has the written and the spoken wording.
  // A new question on the same topic isn't a repeat.
  const whole = !cv && !r.stack && !r.repo, before = times.get(lang + r.id), asks = new Set(input.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu));
  const same = before ? [...asks].filter((w) => before.asks.has(w)).length / Math.max(asks.size, before.asks.size) : 0, count = same >= .6 ? before.count : 0;
  if (whole) times.set(lang + r.id, { count: count + 1, asks });
  reworded = false;
  if (count && whole && !more.length && !want?.retell) {
    heard.lead = (heard.lead ? heard.lead + " " : "") + ArcConverse.fresh(ArcConverse.line("rephrase", lang));
    if (talk.on) reworded = count % 2 === 1;
    else if (count % 2) { await getSpoken(); const other = spokenLines?.[r.id]?.[["en", "hi", "hinglish"].indexOf(lang)]; if (other) text = opening + other; }
    if (turn !== generation) return;
  }
  const parts = more.length ? { lead: heard.lead, list: [{ id: r.id, text }, ...more] } : null;
  await botMessage(polite(text) + also, { source: r.id === "interview" ? "interview" : cv ? cv.href : r.repo && project ? project.dataset.repo : topic[1], topic: cv ? [cv.name + " résumé"] : r.repo ? ["View on GitHub"] : topic, r, id: r.id, turn, parts });
  if (turn === generation) setChips(topic[5].split(" "), "Follow-up topics");
}



/* ---------------------------------------------------------------- voice */
// The listening and speaking engines live in arc-voice.js.
const SPEAKER_ICON = '<svg viewBox="0 0 24 24"><path d="M5 9v6h4l5 4V5L9 9H5zM17 9a4 4 0 0 1 0 6"/></svg>';
const MIC_FAIL = {
  "not-allowed": "Microphone permission denied.", "service-not-allowed": "Voice input is blocked here.",
  network: "Speech service unavailable.", "no-speech": "No speech detected.", "audio-capture": "No microphone found.",
  "language-not-supported": "This browser can’t listen in that language."
};
const OfflineAudio = window.OfflineAudioContext || window.webkitOfflineAudioContext;
const player = window.Audio && ArcVoice.createPlayer({ base: SITE("assets/audio/arc/"), version: "?v=37", Player: Audio, load: (url) => fetch(url), Decoder: OfflineAudio });
const mouth = tts && ArcVoice.createMouth({ tts, Utterance: window.SpeechSynthesisUtterance, player });
// Phones allow one microphone user at a time, so the voice meter is for desktop Chrome and Edge.
const canMeter = !!(navigator.userAgentData && !navigator.userAgentData.mobile && navigator.mediaDevices?.getUserMedia && window.AudioContext);
const capture = canMeter ? ArcVoice.createCapture({
  media: navigator.mediaDevices, Context: window.AudioContext,
  onLevel: (level, voiced) => { ear?.voice(voiced); talk.level(level); }
}) : null;
// Desktop Chrome hears far more when it is asked for one phrase at a time.
const byPhrase = /Chrome\//.test(navigator.userAgent) && !/Android|Edg|OPR|Mobile/.test(navigator.userAgent);
const ear = Recognition ? ArcVoice.createEar({ Recognition, getTrack: () => capture?.track, phrases: byPhrase, capture }) : null;
if (/^hi\b/i.test(navigator.language || "")) locale.value = "hi-IN";
const patience = () => Number($("#pause").value);
let micTurn = 0;
// Resolves to a failure code, or "" when listening can start.
async function openMic() {
  if (!capture) return "";
  try { await capture.open(); return ""; }
  catch (e) { return e.name === "NotAllowedError" ? "not-allowed" : e.name === "NotFoundError" ? "audio-capture" : ""; }
}
function speakStop() {
  mouth?.stop();
  if (!speaking) return;
  speaking.innerHTML = SPEAKER_ICON; speaking = null;
  chatBox.classList.remove("active"); activity.textContent = "";
}
function endMic() {
  micTurn++;
  talk.hold();
  ear?.cancel();
  if (!talk.on) capture?.close();
  if (mic.getAttribute("aria-pressed") !== "true") return;
  mic.setAttribute("aria-pressed", "false"); mic.setAttribute("aria-label", "Start voice input");
  chatBox.classList.remove("active"); activity.textContent = "";
}
// Arc answers in the language of the question. Speech services write English words said by a
// Hindi speaker in Latin letters, and English sentences in Devanagari, so check for both.
const SPOKEN_ENGLISH = /(?:^|\s)(व्हाट|वॉट|हाउ|व्हेयर|वेयर|व्हेन|वेन|व्हाई|वाई|हू|इज|इज़|आर|डज|डज़|डू|डिड|हैज|हैज़|कैन|हिज|हिज़|ही|यू|टेल|मी|अबाउट|द|ऑफ|शुड|वी)(?=\s|$)/g;
function heardIn(said) {
  const lang = ArcBrain.language(said);
  if (locale.value !== "hi-IN") return lang;
  if (lang === "hi") {
    const words = said.split(/\s+/).length, english = (said.match(SPOKEN_ENGLISH) || []).length;
    return english >= 2 && english / words >= .4 ? "en" : "hi";
  }
  return lang === "en" && said.split(/\s+/).length <= 3 ? "hi" : lang;
}
function voiceFor(text) {
  const hindi = isHindi(text), hinglish = !hindi && replyLang === "hinglish";
  const all = tts.getVoices(), found = ArcVoice.pickVoice(all, { hindi, hinglish, locale: locale.value, chosen: voice.value });
  return {
    voice: found, rate: Number($("#speed").value), speech: hindi ? "hi" : replyLang,
    lang: hindi ? "hi-IN" : locale.value === "en-US" ? "en-US" : "en-IN",
    // Arc's recorded voice, unless the visitor picked another one or is saving data.
    own: !voice.value && !(navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || "")),
    mute: hindi && all.length > 0 && !found
  };
}
function speak(text, button) {
  if (talk.on) { talk.say(text); return; }
  const same = speaking === button;
  endMic(); speakStop();
  if (same || !mouth) return;
  const how = voiceFor(text);
  speaking = button;
  button.textContent = "■";
  chatBox.classList.add("active");
  activity.textContent = "Reading aloud · tap ■ to stop";
  mouth.say(text, { ...how, onEnd: speakStop, onError: (why) => { speakStop(); activity.textContent = why === "missing" ? "This device has no Hindi voice installed." : "Couldn’t play this voice. Try another one in settings."; } });
}
if (tts) {
  const listVoices = () => {
    const saved = voice.value;
    voice.replaceChildren(new Option("Arc’s voice", ""));
    // Only voices that can read Arc's answers: English and Hindi.
    for (const v of tts.getVoices().filter((x) => /^(en|hi)[-_]/i.test(x.lang))) voice.add(new Option(v.name + " · " + v.lang, v.voiceURI));
    if ([...voice.options].some((o) => o.value === saved)) voice.value = saved;
  };
  listVoices(); tts.addEventListener?.("voiceschanged", listVoices);
} else for (const c of [voice, $("#speed"), $("#auto-read")]) c.parentElement.hidden = true;

// Mic button: dictate into the text box. Pauses are fine, tapping again finishes.
if (!Recognition) { $("#mic-notice").hidden = true; mic.disabled = true; mic.title = "Voice input isn’t available in this browser."; }
mic.onclick = async () => {
  if (mic.getAttribute("aria-pressed") === "true") {
    if (ear.active) { activity.textContent = "Finishing…"; ear.finish(); } else endMic();
    return;
  }
  endMic(); speakStop();
  const mine = micTurn, send = $("#converse").checked, typed = query.value.trim();
  const put = (said) => { query.value = (typed ? typed + " " : "").concat(said).slice(0, query.maxLength); autosize(); };
  mic.setAttribute("aria-pressed", "true"); mic.setAttribute("aria-label", "Stop voice input");
  chatBox.classList.add("active"); activity.textContent = "Starting the microphone…";
  const failed = (why) => { endMic(); activity.textContent = (MIC_FAIL[why] || "Voice input unavailable.") + " Try again or type your question."; };
  const blocked = await openMic();
  if (mine !== micTurn) return;
  if (blocked) return failed(blocked);
  activity.textContent = "Listening… take your time. Tap the mic when you’re done.";
  ear.start({
    lang: locale.value, wait: 15000,
    patience: send ? patience() : Math.max(6000, patience() * 2),
    onText: put,
    onDone: (said) => {
      endMic();
      if (!said) return failed("no-speech");
      put(said);
      if (send) ask(query.value, undefined, typed ? undefined : heardIn(said));
      else { activity.textContent = "Review your question and press Enter."; query.focus(); }
    },
    onFail: (why, said) => { if (said) put(said); failed(why); }
  });
};
$("#converse").parentElement.hidden = $("#pause").parentElement.hidden = !Recognition;
$("#converse").onchange = () => { if ($("#converse").checked && tts) $("#auto-read").checked = true; };
$("#auto-read").onchange = () => { if (!$("#auto-read").checked) speakStop(); };

/* ---------------------------------------------------------------- voice mode */
// The whole window becomes the conversation: Arc listens, thinks, answers and listens again.
// Nothing has to be pressed. The microphone is off while Arc talks, so it never hears itself.
function createTalk() {
  const stage = $("#talk"), label = $("#talk-state"), caption = $("#talk-caption"), orbBtn = $("#talk-orb");
  const mute = $("#talk-mute"), picks = $("#talk-choices"), lang = $("#talk-language"), shell = $(".arc-shell");
  const ORDER = [["first", "1st", "one", "pehla", "pehli", "पहला", "पहली"], ["second", "2nd", "two", "doosra", "dusra", "दूसरा", "दूसरी"], ["third", "3rd", "three", "teesra", "तीसरा", "तीसरी"], ["fourth", "4th", "four", "chautha", "चौथा", "चौथी"]];
  const END = /^(?:arc )?(?:stop|end|exit|end (?:the )?(?:chat|call|conversation)|stop (?:the )?(?:chat|voice chat|listening)|that'?s (?:all|it)(?: for (?:now|today))?|bas|band karo|बस|बंद करो)(?: thanks?| thank you)?$/i;
  const AGAIN = /^(?:(?:sorry|pardon) ?)?(?:please |can you |could you )?(?:repeat(?: that| it)?|say (?:that|it) again|come again|pardon(?: me)?|(?:huh )?i (?:didn'?t|did not) (?:hear|get|catch|understand)(?: that| you| it)?|sorry what|huh|what did you say|phir se bolo|dobara bolo|फिर से बोलो|दोबारा बोलो|फिर से)(?: please)?$/i;
  const LABEL = { connecting: "Connecting…", listening: "Listening", thinking: "Thinking…", speaking: "Tap the orb to interrupt", paused: "Paused" };
  const ORB = { connecting: "Connecting", listening: "Arc is listening. Tap when you have finished", thinking: "Arc is thinking", speaking: "Interrupt Arc", paused: "Continue the conversation" };
  let on = false, state = "off", timer, last = "", choices = null, turn = 0, orb, moving = 0;
  let offer = null, opened = Math.floor(Math.random() * 5), answers = 0, quiet = 0, met = false;
  const covered = new Set();

  function words(text, kind = "") { caption.textContent = text; caption.className = kind; caption.scrollTop = 0; }
  function show(next, text, title, kind = "hint") {
    state = stage.dataset.state = next;
    label.textContent = title || LABEL[next];
    orbBtn.setAttribute("aria-label", ORB[next]);
    const off = next === "paused";
    mute.setAttribute("aria-pressed", off); mute.setAttribute("aria-label", off ? "Turn the microphone on" : "Mute microphone");
    if (text != null) words(text, kind);
    if (next !== "speaking") picks.replaceChildren();
    chatBox.classList.toggle("active", next === "listening" || next === "speaking");
    orb?.mood(next);
  }
  // Arc's words stand still and light up as they are spoken. The text moves on line by line.
  function follow(text) {
    const list = ArcVoice.pieces(text), groups = [];
    let at = -1, lit = 0, line = -1;
    caption.className = "arc-says"; caption.replaceChildren(); caption.scrollTop = 0;
    for (const piece of list) {
      groups.push(piece.split(" ").map((word) => { const s = el("span", null, word); caption.append(s, " "); return s; }));
    }
    const all = groups.flat(), before = groups.map((_, i) => groups.slice(0, i).flat().length);
    function light(n) {
      for (; lit < Math.min(n, all.length); lit++) all[lit].className = "said";
      const now = all[Math.max(0, lit - 1)], top = now.offsetTop;
      if (top === line) return;
      line = top;
      caption.scrollTo({ top: Math.max(0, top - now.offsetHeight * 1.2), behavior: reduced ? "auto" : "smooth" });
    }
    return {
      piece(p) { const i = list.indexOf(p, Math.max(0, at)); if (i >= 0) { at = i; light(before[i] + 1); } },
      progress(part) { if (at >= 0) light(before[at] + Math.max(1, Math.ceil(groups[at].length * part))); }
    };
  }
  const speech = () => locale.value === "hi-IN" && !byPhrase ? "hi" : replyLang;
  const hint = () => met ? ArcBrain.localize(speech() === "hi" ? "hi" : "en", "I’m listening…", "मैं सुन रहा हूँ…")
    : locale.value === "hi-IN" ? "आराम से बोलिए। आपकी बात पूरी होने पर ही मैं जवाब दूँगा।" : "Speak in English या हिंदी में, whichever is easier. I’ll answer once you’ve finished.";
  function hold() { clearTimeout(timer); turn++; }
  function use(value) { asked = null; locale.value = lang.value = value; replyLang = value === "hi-IN" ? "hi" : "en"; }
  function pause(title = "Microphone off", text = "Tap the orb whenever you’re ready to continue.") {
    if (!on) return;
    hold(); ear.cancel(); mouth.stop(); capture?.close();
    show("paused", text, title);
  }
  async function listen(wait = 25000) {
    if (!on) return;
    hold();
    const mine = turn;
    if (capture && !capture.on) show("connecting", "Please allow the microphone if your browser asks.");
    const blocked = await openMic();
    if (!on || mine !== turn) return;
    if (blocked) return lost(blocked);
    show("listening", hint());
    ear.start({
      lang: locale.value, also: locale.value === "hi-IN" ? "en-IN" : locale.value === "en-IN" ? "hi-IN" : "", patience: patience(), wait,
      onText: (said, other) => { words(other ? ArcConverse.spoken(locale.value === "hi-IN" ? { en: other, hi: said } : { en: said, hi: other }, { setting: locale.value, before: replyLang }).text : said, "mine"); caption.scrollTop = caption.scrollHeight; if (!capture?.on) { level(.35 + Math.random() * .5); setTimeout(() => level(0), 260); } },
      onWait: (part) => orb?.hold(part), // a ring closes around the orb. Speaking again opens it
      onDone: heard,
      onFail: (why, said) => said ? heard(said) : lost(why)
    });
  }
  function lost(why) {
    if (why !== "no-speech") return pause("Microphone problem", (MIC_FAIL[why] || "Voice input unavailable.") + " Check it and tap the orb to try again.");
    if (!quiet++) return say(ArcBrain.localize(speech() === "hi" ? "hi" : "en", "I’m still here. Take your time, and ask whenever you’re ready.", "मैं यहीं हूँ। आराम से सोचिए और जब चाहें पूछिए।"));
    pause("Still there?", "I’ve turned the microphone off for now. Tap the orb to continue.");
  }
  function chosen(said) {
    if (!choices) return null;
    const text = said.toLowerCase().replace(/[.,!?।]/g, "").trim();
    return choices.find((id) => profileTopics[id][0].toLowerCase() === text) ||
      choices.find((_, i) => ORDER[i]?.some((w) => new RegExp("^(?:the |number |option )?" + w + "(?: one| option| wala| wali| वाला| वाली)?$", "i").test(text))) || null;
  }
  async function heard(said, other = "") {
    if (!on) return;
    let sure = null; const heardAs = [said, other];
    if (other) { // heard in both languages: keep the one that was spoken
      const hindiEar = locale.value === "hi-IN";
      sure = ArcConverse.spoken(hindiEar ? { en: other, hi: said } : { en: said, hi: other }, { setting: locale.value, before: replyLang });
      said = sure.text;
    }
    const plain = said.replace(/[.,!?।]/g, "").trim();
    if (!plain) return listen();
    quiet = 0; met = true; orb?.hold(0);
    const promised = offer; offer = null;
    if (END.test(plain) || ArcConverse.greet(plain, speech()).only === "bye") return say(ArcConverse.line("bye", speech()), stop);
    if (AGAIN.test(plain) && last) return say(last);
    // Asking for a language works in any language. Speech services write “Hinglish” as “English”,
    // so asking for English while Arc already speaks it means Hinglish.
    const already = replyLang === "en" && !/\b(?:back|again)\b/i.test(plain);
    const wishes = [said, ...heardAs].map((x) => x && ArcConverse.wants(x)).filter(Boolean), plainest = wishes.find((x) => !x.rest) || wishes[0];
    const want = plainest && { ...plainest, lang: wishes.some((x) => x.lang === "hinglish") || (already && plainest.lang === "en") ? "hinglish" : plainest.lang };
    if (want) { choices = null; words(said, "mine"); return ask(said.slice(0, query.maxLength), undefined, want.lang, "", want); }
    // One or two words, often misheard, don't change the language of the conversation.
    const spoke = !sure ? heardIn(said) : plain.split(" ").length < 3 && (sure.lang === "en" || (previous && !ArcConverse.greet(plain, sure.lang).only)) ? replyLang : replyIn(sure.lang, plain);
    if (sure) replyLang = spoke;
    if (!sure && spoke === "en" && locale.value === "hi-IN") { // follow the visitor into English
      use("en-IN");
      // English written in Devanagari can’t be matched reliably, so hear it again in English.
      if (isHindi(said)) return say("I’ve switched to English for you. Could you please say that once more?");
    }
    const yes = promised && ArcConverse.agrees(plain);
    if (yes === false) return say(ArcConverse.fresh(ArcConverse.line("other", speech())));
    const pick = yes ? promised : chosen(said);
    const choiceLang = replyLang; // naming an option in English doesn’t change the conversation’s language
    choices = null;
    words(said, "mine");
    try {
      if (pick) { if (!yes && pending && brain) brain.learn(pending, pick); pending = null; await ask(yes ? said : profileTopics[pick][0], pick, choiceLang); }
      else await ask(said.slice(0, query.maxLength), undefined, spoke, sure?.alt);
    } catch (e) {
      console.warn("Voice turn failed:", e);
      if (on && state === "thinking") say(ArcBrain.localize(spoke, "I’m sorry, something went wrong. Could you please ask me again?", "क्षमा कीजिए, कुछ गड़बड़ हो गई। कृपया फिर से पूछिए।"));
    }
  }
  function say(text, after, thinks) {
    if (!on) return;
    hold(); ear.cancel(); mouth.stop();
    last = text;
    const mine = turn, how = voiceFor(text), next = after || (() => listen());
    const then = (ms) => { if (on && mine === turn) timer = setTimeout(next, ms); };
    show("speaking", "", null, "");
    const script = follow(text);
    mouth.say(text, {
      ...how, fill: thinks ? ArcConverse.line("think", isHindi(text) ? "hi" : replyLang) : "",
      onPiece: script.piece, onProgress: script.progress,
      onEnd: () => then(280), // let the room go quiet first
      onError: (why) => { show("speaking", text, why === "missing" ? "No Hindi voice on this device" : "Couldn’t play the voice", ""); then(Math.min(9000, 1500 + text.length * 45)); }
    });
  }
  // Written answers sound like reading, so voice mode tells each topic in its own words.
  const aloud = (id, text) => {
    const x = spokenLines?.[id], written = x && answerFor({ id }, replyLang), told = x?.[["en", "hi", "hinglish"].indexOf(replyLang)];
    if (brief && told && written.length < told.length) return text; // a short question gets the shorter telling
    return x && text.endsWith(written) ? text.slice(0, -written.length) + x[["en", "hi", "hinglish"].indexOf(replyLang)] : text;
  };
  // These stories only make sense when told to the end.
  const STORY = /^(challenge|failure|feedback|tradeoffs|deadlines|teamwork|redesign)$/;
  function answer(text, options, id, parts) {
    if (parts) {
      choices = offer = null;
      for (const p of parts.list) covered.add(p.id);
      // With three or more parts, keep each one to its main point, as a person would.
      const short = parts.list.map((p) => aloud(p.id, p.text) !== p.text ? aloud(p.id, p.text) : parts.list.length > 2 && !STORY.test(p.id) ? ArcVoice.pieces(p.text).slice(0, ArcVoice.pieces(ArcVoice.passages(p.text, replyLang)[0]).length).join(" ") : p.text);
      return say((parts.lead ? parts.lead + " " : "") + ArcConverse.inTurn(short, replyLang), null, true);
    }
    choices = options || null; offer = null;
    const told = id && !reworded ? aloud(id, text) : text, natural = reworded || told !== text;
    let spoken = options ? text + " " + options.map((x) => profileTopics[x][0].replace(/[^?!.]$/, "$&.")).join(" ") : told;
    if (id) {
      // Most answers open the way a person would, unless a greeting already does.
      const open = ArcConverse.openers(replyLang);
      if (!natural && !brief && answers % 3 !== 2 && !/^(?:Hello|Good |It’s |I’m |Namaste|Aapse|Main |Yeh |नमस्ते|आपसे|मैं |यह )/.test(text)) spoken = open[opened++ % open.length] + " " + spoken;
      covered.add(id);
      // Every other answer ends with a natural next step. “Yes” is enough to take it.
      const next = profileTopics[id][5].split(" ").find((x) => !covered.has(x) && ArcConverse.invite(x, replyLang));
      if (next && ++answers % 2 === 0) { offer = next; spoken += " " + ArcConverse.invite(next, replyLang); }
    }
    say(spoken, null, true);
    if (options) picks.replaceChildren(...options.map((x) => {
      const b = el("button", null, profileTopics[x][0]);
      b.type = "button"; b.onclick = () => { mouth.stop(); hold(); heard(profileTopics[x][0]); };
      return b;
    }));
  }
  function level(value) { if (on && state === "listening") { orb?.level(value); if (!orb) stage.style.setProperty("--level", value.toFixed(2)); } }

  // Arc's small orb leaves the header, grows into the middle and the chat dissolves around it.
  function transform(open) {
    if (reduced || !stage.animate) return null;
    const box = stage.getBoundingClientRect(), a = $(".arc-orb").getBoundingClientRect(), b = orbBtn.getBoundingClientRect();
    if (!b.width) return null;
    const x = a.left + a.width / 2 - box.left, y = a.top + a.height / 2 - box.top;
    const small = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / (b.width * .56)})`;
    const far = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y)) + 40;
    const run = (node, frames, options) => node.animate(open ? frames : [...frames].reverse(), { duration: open ? 950 : 560, easing: open ? "cubic-bezier(.2,.85,.2,1)" : "cubic-bezier(.5,0,.2,1)", fill: "both", ...options });
    const list = [
      run(stage, [{ clipPath: `circle(${a.width * .55}px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }]),
      run(orbBtn, [{ transform: small }, { transform: "none" }]),
      run(shell, [{ opacity: 1, transform: "none", filter: "blur(0px)" }, { opacity: 0, transform: "scale(.93)", filter: "blur(12px)" }], { duration: open ? 620 : 560 })
    ];
    for (const [i, node] of [stage.querySelector(".stage-top"), stage.querySelector(".stage-words"), stage.querySelector(".stage-controls")].entries())
      list.push(run(node, [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "none" }], open ? { duration: 620, delay: 380 + i * 90 } : { duration: 240 }));
    return list;
  }
  const settle = (list) => list?.forEach((a) => a.cancel());
  let running = null;
  function enter() {
    settle(running); running = null; moving++;
    stage.hidden = false; chatBox.classList.add("talking"); shell.inert = true;
    if (orb === undefined) { orb = window.arcOrb?.($("#talk-canvas"), () => mouth.level()) || null; stage.classList.toggle("plain", !orb); }
    orb?.start(reduced);
    const mine = moving, list = running = transform(true);
    if (list) Promise.all(list.map((a) => a.finished)).then(() => { if (mine === moving) { settle(list); running = null; } }, () => {});
  }
  function leave(now) {
    settle(running); running = null;
    const mine = ++moving, list = now ? null : running = transform(false);
    const done = () => { if (mine !== moving) return; settle(list); running = null; stage.hidden = true; orb?.stop(); };
    shell.inert = false; chatBox.classList.remove("talking", "active");
    if (list) { Promise.all(list.map((a) => a.finished)).then(done, () => {}); setTimeout(done, 900); } else done();
  }
  async function start() {
    if (on) return;
    endMic(); speakStop(); mouth.ready(["en", "hinglish"].map((l) => ArcConverse.line("think", l))); getSpoken(); getEars();
    generation++; log.querySelectorAll(".arc-thinking").forEach((n) => n.remove());
    on = true; last = ""; choices = offer = null; answers = quiet = 0; met = false; covered.clear();
    lang.value = locale.value; if (locale.value === "hi-IN") replyLang = "hi";
    $("#settings").hidden = true; $("#arc-settings-btn").setAttribute("aria-expanded", "false");
    activity.textContent = "";
    show("connecting", "Please allow the microphone if your browser asks.");
    log.setAttribute("aria-live", "off"); // Arc already reads its replies aloud
    enter();
    orbBtn.focus({ preventScroll: true });
    hold();
    brainNow().then((b) => b.route("what does he do at work")).catch(() => {}); // the first answer shouldn't wait for the model to warm up
    const mine = turn, blocked = await openMic();
    if (!on || mine !== turn) return;
    if (blocked) lost(blocked); else greet();
  }
  // A different welcome each visit. It introduces Arc, so later replies don't.
  let visit = Math.floor(Math.random() * 3);
  const greet = () => { ArcConverse.forget("arc", "ask"); say(ArcConverse.welcome(locale.value === "hi-IN" ? "hi" : "en", visit++)); };
  function stop(now) {
    if (!on) return;
    on = false; state = "off"; hold(); choices = offer = null;
    ear.cancel(); mouth.stop(); capture?.close();
    log.setAttribute("aria-live", "polite");
    leave(now === true);
    log.scrollTop = log.scrollHeight;
    if (chatBox.open && innerWidth > 700) query.focus({ preventScroll: true });
  }
  const resume = () => { mouth.stop(); listen(); };
  orbBtn.onclick = () => {
    if (state === "listening") { if (caption.className === "mine") ear.finish(); }
    else if (state === "speaking" || state === "paused") resume();
  };
  mute.onclick = () => {
    if (state === "paused") return resume();
    if (state === "thinking") { generation++; log.querySelectorAll(".arc-thinking").forEach((n) => n.remove()); }
    pause();
  };
  $("#talk-end").onclick = () => stop();
  lang.onchange = () => { use(lang.value); if (state === "listening") listen(); };
  return {
    get on() { return on; }, get state() { return state; },
    start, stop, pause, say, answer, level, hold,
    offer(id) { offer = id; }, // what a plain “yes” will mean
    think() { if (on) show("thinking"); }
  };
}
const talk = createTalk();
const canTalk = !!(Recognition && tts);
if (!canTalk) { $("#talk-start").disabled = true; $("#talk-start").title = "Voice chat isn’t available in this browser. Chrome, Edge and Safari support it."; }
$("#talk-start").onclick = talk.start;

/* ---------------------------------------------------------------- shell */
function autosize() { query.style.height = "auto"; query.style.height = Math.min(query.scrollHeight, 120) + "px"; }
function resetAssistant() {
  hiringConversation = false;
  replyLang = "en"; offerShare = pending = asked = null; told = []; times.clear(); ArcConverse.forget();
  $("#arc-settings-btn").setAttribute("aria-expanded", "false");
  generation++; talk.stop(); endMic(); speakStop(); previous = ""; query.value = ""; autosize();
  chatBox.classList.remove("has-chat");
  const w = el("div", "arc-welcome");
  w.innerHTML = `<h2>Meet <span>Archit.</span></h2>
    <p>Pick a question or ask your own in English, Hindi or Hinglish.</p>`;
  const grid = el("div", "arc-starters");
  const groups = el("div", "arc-groups");
  groups.setAttribute("role","group");
  groups.setAttribute("aria-label","Interview topics");
  function choose(name) {
    for (const option of groups.children) option.setAttribute("aria-pressed", option.textContent === name);
    grid.replaceChildren(...STARTERS[name].map(([q,id]) => {
      const b = el("button", null, q);
      b.dataset.topic = id;
      b.onclick = () => {
        if (name !== "Overview") hiringConversation = true;
        ask(q, id);
        query.focus({preventScroll:true});
      };
      return b;
    }));
  }
  for (const name of Object.keys(STARTERS)) {
    const button = el("button", null, name);
    button.onclick = () => choose(name);
    groups.append(button);
  }
  choose("Overview");
  if (canTalk) {
    const call = el("button", "arc-talk-cta");
    call.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/></svg><span><b>Talk with Arc</b><small>A real conversation. Just speak, Arc will listen</small></span>';
    call.onclick = talk.start;
    w.append(call);
  }
  w.append(groups);
  w.append(grid, el("p", "arc-private mono", window.arcInbox?.on ? "🔒 Runs on your device · you chose to share questions I can’t answer" : window.arcInbox?.available ? "🔒 Runs on your device · nothing is shared unless you tap Send" : "🔒 Runs on your device · nothing you type is sent anywhere"));
  log.replaceChildren(w);
  chips.replaceChildren();
  activity.textContent = "";
  $("#settings").hidden = true;
}
function openAssistant(initial) {
  if (!chatBox.open) chatBox.showModal();
  autosize();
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
function hush() { log.querySelectorAll(".arc-thinking").forEach(n => n.remove()); generation++; talk.stop(true); endMic(); speakStop(); activity.textContent = ""; }
chatBox.onclose = hush;
// Browsers can delay the close event, and the microphone must not wait for it.
const closeBox = chatBox.close.bind(chatBox);
chatBox.close = (value) => { hush(); closeBox(value); };
// Escape leaves voice mode first, then the chat.
chatBox.addEventListener("cancel", (e) => { if (talk.on) { e.preventDefault(); talk.stop(); } else hush(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) return; if (talk.on) talk.pause("Paused", "You left the page, so I stopped listening. Tap the orb to continue."); else { endMic(); speakStop(); } });
setStatus("idle", "On-device AI · semantic search", 0);
resetAssistant();

/* Inbox opt-in toggle: only shown when the inbox is configured. */
(() => {
  const box = $("#arc-share"), row = box && box.closest("label"), note = $("#settings .sharing-state");
  if (!box || !window.arcInbox?.available) { if (row) row.hidden = true; return; }
  // Opt-in only: off by default.
  row.hidden = false;
  box.checked = arcInbox.on;
  const say = () => {
    const notice = $(".arc-private");
    if (notice) notice.textContent = box.checked ? "On device · unanswered questions may be shared automatically" : "On device · sharing is optional";
    if (note) note.textContent = arcInbox.on
    ? "On: questions Arc can’t answer are sent to Archit automatically, with emails and numbers removed. Your browser handles voice input."
    : "Sharing is off. You can choose Send on individual unanswered questions."; };
  box.onchange = () => { arcInbox.on = box.checked; box.checked = arcInbox.on; say(); };
  say();
})();
