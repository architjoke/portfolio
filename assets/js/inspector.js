"use strict";
// The inspector is another explicit Arc entry point. Never warm the model on tab selection.
(() => {
  const root = document.querySelector("#lab-arc");
  if (!root) return;
  const find = s => root.querySelector(s);
  const form = find("form"), field = find("textarea"), button = find("[type=submit]");
  const samples = ["What has Archit built?", "अर्चित ने क्या बनाया है?", "Archit ne kya banaya hai?"];
  const presets = [...root.querySelectorAll(".sample-questions button")];
  const mark = () => presets.forEach((b,i) => b.setAttribute("aria-pressed", field.value === samples[i]));
  presets.forEach((b,i) => b.onclick = () => { field.value = samples[i]; mark(); });
  field.oninput = mark;
  const names = { en:"English", hi:"Hindi", hinglish:"Hinglish" };
  const label = id => profileTopics[id]?.[0] || ({ meta:"About Arc", greet:"Greeting", thanks:"Thanks" })[id] ||
    (id?.startsWith("off::") ? "Off topic" : "Unknown");
  const outcome = r => r.id ? label(r.id) : ({
    guard:"Protected question", privacy:"Private information", offtopic:"Off topic",
    meta:"About Arc", small:"Small talk", clarify:"Ask for clarification", unsure:"No clear match"
  })[r.kind] || "Direct response";

  function ranking(trace) {
    const rows = find("[data-ranking]");
    rows.replaceChildren();
    if (!trace) return;
    for (const {id, s} of trace.ranked) {
      const line = el("div","match-row");
      const track = el("span","match-track"), fill = el("i");
      fill.style.width = (s * 100) + "%";
      track.append(fill);
      line.append(el("span", null, label(id)),track,el("b","mono",(s * 100).toFixed(1) + "%"));
      rows.append(line);
    }
    rows.append(el("p","match-note","Top three estimated match probabilities. Remaining topics account for the rest."));
  }
  function vectorMap(vector) {
    const canvas = find("canvas");
    canvas.hidden = !vector;
    if (!vector) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const peak = Math.max(...vector.map(Math.abs)) || 1;
    vector.forEach((v,i) => {
      ctx.globalAlpha = .1 + .9 * Math.abs(v)/peak;
      ctx.fillStyle = v >= 0 ? "#68f4db" : "#b69cff";
      ctx.fillRect((i%64)*10,Math.floor(i/64)*10,8,8);
    });
  }
  const light = () => find("#inspect-light").checked || slowNet();
  function modeLabel() {
    button.textContent = light() ? "Inspect in Light mode" : modelState === "ready" ? "Inspect question ↗" : "Open Arc & inspect ↗";
  }
  find("#inspect-light").onchange = modeLabel;
  modeLabel();
  form.onsubmit = async event => {
    event.preventDefault();
    const input = field.value.trim();
    if (!input || button.disabled) { field.focus(); return; }
    const rulesOnly = light();
    find("[data-inspected]").textContent = "“" + input + "”";
    button.disabled = true;
    root.classList.add("running");
    find("[data-engine]").textContent = "Opening Arc";
    find("[data-decision]").textContent = "Reading your question…";
    find("[data-route]").textContent = "First use can take a moment. Route time excludes model loading.";
    for (const s of ["lang","latency","size"]) find("[data-"+s+"]").textContent = "—";
    ranking(); vectorMap();
    try {
      const router = rulesOnly ? ArcBrain.createBrain({topics: profileTopics, legacy: trainRouter(profileTopics)}) : await getBrain();
      if (router.ready) {
        find("[data-engine]").textContent = "Loading";
        try { await loadModel(); } catch { router.ready = false; }
      }
      const start = performance.now();
      let vector;
      const result = await router.route(input, "", values => { vector = values; });
      const elapsed = performance.now() - start;
      const trace = result.trace;
      find("[data-engine]").textContent = trace ? "MiniLM" : result.via === "rules" ? "Light mode" :
        result.via === "learned" ? "Local match" : "Guard";
      find("[data-lang]").textContent = names[result.lang] || result.lang;
      find("[data-latency]").textContent = elapsed < .1 ? "<0.1 ms" : elapsed.toFixed(1) + " ms";
      find("[data-size]").textContent = vector && modelMB ? modelMB + " MB" : "Unused";
      find("[data-decision]").textContent = outcome(result);
      find("[data-route]").textContent = trace ?
        "MiniLM encoded this question into " + trace.dimensions + " values. Mint is positive, violet is negative. Arc combines meaning and spelling to rank topics." :
        result.via === "rules" ? "Arc used keyword matching. No neural probabilities were computed." :
        result.via === "learned" ? "Arc recognized a topic previously clarified on this device." :
        "A guard handled this question before inference. There are no model scores to display.";
      vectorMap(vector);
      ranking(trace);
      if (!root.hidden && field.value.trim() === input && matchMedia("(max-width:900px)").matches) find(".inspector").scrollIntoView({block:"nearest", behavior: reduced ? "instant" : "smooth"});
    } catch {
      find("[data-engine]").textContent = "Unavailable";
      find("[data-decision]").textContent = "Couldn’t inspect this question";
      find("[data-route]").textContent = "Try Light mode or rephrase the question.";
    } finally {
      root.classList.remove("running");
      button.disabled = false;
      modeLabel();
    }
  };
})();
