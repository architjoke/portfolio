"use strict";
// PPAP demo: a miniature of the MVP workflow. Upload → Extract → Review (human gate,
// lock the balloon table) → Measure (human gate; AI never writes a measurement) → Report.
// Sample part and values are made up for illustration.
(() => {
  const root = document.getElementById("ppap-demo");
  if (!root) return;
  const motionOff = () => typeof reduced !== "undefined" && reduced;
  const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const sheet = $(".ppap-sheet"), panel = $(".ppap-panel"), steps = $$(".ppap-steps button");

  const expansion = $(".ppap-expand"), drawing = $("#drawing-view");
  $(".enlarge-sheet").onclick = () => {
    const clone = sheet.cloneNode(true);
    clone.querySelector("button").remove();
    clone.querySelector("pattern").id = "zoom-grid";
    clone.querySelector('[fill="url(#ppgrid)"]').setAttribute("fill","url(#zoom-grid)");
    $(".drawing-scroll",drawing).replaceChildren(clone);
    drawing.showModal();
    $(".drawing-scroll",drawing).scrollLeft = 0;
  };
  function openFromHash() {
    if (location.hash === "#ppap-demo") expansion.open = true;
  }
  window.addEventListener("hashchange",openFromHash);
  openFromHash();

  // n, characteristic, drawing text, how it was parsed, lower, upper, unit, confidence, instrument, CMM reading, qty
  const C = [
    [1, "Length", "100 ±0.1", "Linear, symmetric tolerance", 99.9, 100.1, "mm", 0.99, "Vernier caliper", 100.03, 1],
    [2, "Bore Ø", "Ø28 H7", "ISO 286 fit H7 (18–30 mm): +0.000 / +0.021", 28.0, 28.021, "mm", 0.96, "Bore gauge", 28.026, 1],
    [3, "Holes Ø", "4× Ø8", "General tolerance ISO 2768-m: ±0.2 · quantity 4", 7.8, 8.2, "mm", 0.93, "Pin gauge", 8.05, 4],
    [4, "Flatness", "⏥ 0.05", "GD&T frame: flatness within 0.05", 0, 0.05, "mm", 0.84, "Dial indicator", 0.03, 1],
    [5, "Hole spacing", "80 ±0.05", "Linear, symmetric tolerance", 79.95, 80.05, "mm", 0.97, "CMM", 80.02, 1],
    [6, "Height", "50 ±0.1", "Linear, symmetric tolerance", 49.9, 50.1, "mm", 0.99, "Vernier caliper", 49.96, 1],
    [7, "Surface finish", "Ra 1.6", "Roughness symbol near bore; text partly overlaps a centre line", 0, 1.6, "µm", 0.71, "Roughness tester", 1.2, 1],
  ].map(([n, name, text, parse, lo, hi, unit, conf, gauge, cmm, qty]) => ({ n, name, text, parse, lo, hi, unit, conf, gauge, cmm, qty, ok: conf >= 0.9, measured: null }));
  const dp = (c) => (c.unit === "µm" ? 1 : c.hi < 1 ? 2 : c.hi - c.lo < 0.05 ? 3 : 2);
  const fmt = (c, v) => v.toFixed(dp(c));
  const state = { stage: 0, reached: 0, confirmed: false, extracted: false, locked: false, hash: "" };

  function focus(n) {
    $$("[data-c]").forEach((el) => el.classList.toggle("hot", el.dataset.c == n));
  }
  const bad = (c) => c.measured != null && (c.measured < c.lo || c.measured > c.hi);
  const markNok = () => $$(".dim,.balloon", sheet).forEach((el) => el.classList.toggle("nok", state.stage >= 3 && bad(C[el.dataset.c - 1])));
  let stepVersion = 0;
  function go(i) {
    if (i > state.reached) return;
    stepVersion++;
    sheet.classList.remove("scanning");
    state.stage = i;
    steps.forEach((b, k) => { b.setAttribute("aria-current", k === i ? "step" : "false"); b.disabled = k > state.reached; b.classList.toggle("done", k < state.reached); });
    sheet.dataset.stage = i;
    render();
    if (expansion.open && (root.contains(document.activeElement) || document.activeElement === document.body)) {
      const heading = panel.querySelector("h4");
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      if (heading.getBoundingClientRect().top < document.querySelector(".header").offsetHeight ||
          heading.getBoundingClientRect().bottom > innerHeight - 70) {
        panel.scrollIntoView({block:"start",behavior:motionOff() ? "instant" : "smooth"});
      }
    }
  }
  function unlock(i) { state.reached = Math.max(state.reached, i); go(i); }
  const next = (label, i, enabled = true) => `<button class="ppap-next" data-go="${i}" ${enabled ? "" : "disabled"}>${label} →</button>`;
  const gate = '<span class="ppap-gate">Human gate</span>';

  function render() {
    const s = state.stage;
    if (s === 0) {
      panel.innerHTML = `<h4>1 · Upload the drawing ${gate}</h4>
        <p>The engineer uploads the released drawing with its part details. Nothing moves until a person confirms the revision.</p>
        <dl class="ppap-form"><dt>File</dt><dd>flange-plate_rev-B.pdf</dd><dt>Part no.</dt><dd>FP-1042</dd><dt>Revision</dt><dd>B</dd><dt>Customer</dt><dd>Sample Auto Ltd</dd><dt>Submission</dt><dd>PPAP Level 3</dd></dl>
        <label class="ppap-check"><input type="checkbox" ${state.confirmed ? "checked" : ""}> I confirm revision B is the released drawing</label>
        <p class="ppap-sys mono" ${state.confirmed ? "" : "hidden"}>✓ Classified: vector PDF · 1 sheet · front view · title block found</p>
        ${next("Extract characteristics", 1, state.confirmed)}`;
      $("input", panel).onchange = (e) => { state.confirmed = e.target.checked; render(); };
    }
    if (s === 1) {
      panel.innerHTML = `<h4>2 · Extract and balloon</h4>
        <p>The parser reads the vector text layer, groups fragments by position, converts fits to limits and scores its confidence in each one.</p>
        <button class="ppap-run" ${state.extracted ? "disabled" : ""}>${state.extracted ? "Extracted" : "Run extraction"}</button>
        <ul class="ppap-found">${state.extracted ? C.map(row).join("") : ""}</ul>
        <p class="ppap-sys mono" ${state.extracted ? "" : "hidden"}>7 characteristics · numbered clockwise from the top · 2 need review</p>
        ${next("Review balloons", 2, state.extracted)}`;
      $(".ppap-run", panel).onclick = extract;
    }
    if (s === 2) {
      const queue = [...C].sort((a, b) => a.conf - b.conf);
      const pending = C.filter((c) => !c.ok).length;
      panel.innerHTML = `<h4>3 · Review balloons ${gate}</h4>
        <p>The engineer checks every balloon, lowest confidence first, then locks the table. That locked table drives every later document.</p>
        <ul class="ppap-queue">${queue.map((c) => `<li data-c="${c.n}" class="${c.ok ? "is-ok" : "is-flag"}" tabindex="0"><i>${c.n}</i><span><b>${c.text}</b> <small>${c.name}${c.qty > 1 ? " ×" + c.qty : ""}</small>${c.ok ? "" : `<em>${c.n === 7 ? "Text overlaps a centre line. Read as “Ra 1.6”?" : "GD&T symbol read at 84%. Confirm it is flatness."}</em>`}</span>
          <span class="ppap-conf" style="--c:${c.conf}">${Math.round(c.conf * 100)}%</span>
          ${c.ok ? '<span class="ppap-tick">✓</span>' : `<span class="ppap-acts"><button data-ok="${c.n}">Approve</button>${c.n === 7 ? '<button data-fix="7">Correct to Ra 0.8</button>' : ""}</span>`}</li>`).join("")}</ul>
        <button class="ppap-lock" ${pending || state.locked ? "disabled" : ""}>${state.locked ? "🔒 Locked" : pending ? `Approve ${pending} flagged item${pending > 1 ? "s" : ""} to lock` : "Lock balloon table"}</button>
        <p class="ppap-sys mono" ${state.locked ? "" : "hidden"}>Balloon table v1 · rev B · sha256 ${state.hash}</p>
        ${next("Enter measurements", 3, state.locked)}`;
      $$("[data-ok]", panel).forEach((b) => (b.onclick = () => { C[b.dataset.ok - 1].ok = true; focus(b.dataset.ok); render(); }));
      $$("[data-fix]", panel).forEach((b) => (b.onclick = () => { const c = C[6]; c.text = "Ra 0.8"; c.hi = 0.8; c.cmm = 0.7; c.ok = true; c.conf = 1; $('[data-c="7"] text', sheet).textContent = "Ra 0.8"; render(); }));
      $(".ppap-lock", panel).onclick = lock;
    }
    if (s === 3) {
      panel.innerHTML = `<h4>4 · Measure the real part ${gate}</h4>
        <p>Readings come from the inspector or a CMM export, matched to balloons. <b>The AI never writes a measurement.</b></p>
        <div class="ppap-actions"><button class="ppap-run" data-import>Import CMM results</button><button class="ppap-ghost" data-clear>Clear</button></div>
        <table class="ppap-table"><thead><tr><th>#</th><th>Characteristic</th><th>Limits</th><th>Measured</th><th></th></tr></thead><tbody>
        ${C.map((c) => `<tr data-c="${c.n}"><td><i>${c.n}</i></td><td>${c.name}</td><td class="mono">${fmt(c, c.lo)} – ${fmt(c, c.hi)}</td>
          <td><input class="mono" inputmode="decimal" aria-label="Measured ${c.name}" value="${c.measured ?? ""}" data-m="${c.n}"></td><td data-r></td></tr>`).join("")}</tbody></table>
        ${next("Generate report", 4, C.every((c) => c.measured != null))}`;
      const upd = () => {
        for (const c of C) {
          const td = $(`tr[data-c="${c.n}"] [data-r]`, panel), v = c.measured;
          td.textContent = v == null ? "" : v >= c.lo && v <= c.hi ? "OK" : "NOK";
          td.className = v == null ? "" : v >= c.lo && v <= c.hi ? "r-ok" : "r-nok";
        }
        const all = C.every((c) => c.measured != null);
        $(".ppap-next", panel).disabled = !all;
        if (!all && state.reached > 3) { state.reached = 3; steps[4].disabled = true; steps[4].classList.remove("done"); }
        markNok();
      };
      $$("[data-m]", panel).forEach((inp) => (inp.oninput = () => { const v = parseFloat(inp.value); C[inp.dataset.m - 1].measured = Number.isFinite(v) ? v : null; focus(inp.dataset.m); upd(); }));
      $("[data-import]", panel).onclick = async event => {
        const version = stepVersion;
        const button = event.currentTarget;
        button.disabled = true;
        for (const c of C) {
          if (version !== stepVersion) return;
          c.measured = c.cmm; $(`[data-m="${c.n}"]`, panel).value = fmt(c, c.cmm); focus(c.n); upd();
          if (!motionOff()) await new Promise((r) => setTimeout(r, 160));
        }
        button.disabled = false;
      };
      $("[data-clear]", panel).onclick = () => { C.forEach((c) => (c.measured = null)); state.reached = 3; go(3); };
      upd();
    }
    if (s === 4 && !C.every((c) => c.measured != null)) return go(3);
    if (s === 4) {
      const nok = C.filter((c) => c.measured < c.lo || c.measured > c.hi);
      panel.innerHTML = `<h4>5 · Dimensional report</h4>
        <p>One row per balloon, generated from the locked table. No typing.</p>
        <div class="ppap-score"><b class="r-ok">${C.length - nok.length} OK</b><b class="${nok.length ? "r-nok" : "r-ok"}">${nok.length} NOK</b></div>
        ${nok.length ? `<p class="ppap-sys mono">Balloon ${nok.map((c) => c.n).join(", ")} out of tolerance → the engineer decides: rework or deviation.</p>` : '<p class="ppap-sys mono">All characteristics within tolerance.</p>'}
        <table class="ppap-table"><thead><tr><th>#</th><th>Characteristic</th><th>Spec</th><th>Measured</th><th class="pp-g">Gauge</th><th></th></tr></thead><tbody>
        ${C.map((c) => { const ok = c.measured >= c.lo && c.measured <= c.hi; return `<tr data-c="${c.n}"><td><i>${c.n}</i></td><td>${c.name}</td><td class="mono">${c.text}</td><td class="mono">${fmt(c, c.measured)}</td><td class="pp-g">${c.gauge}</td><td class="${ok ? "r-ok" : "r-nok"}">${ok ? "OK" : "NOK"}</td></tr>`; }).join("")}</tbody></table>
        <div class="ppap-actions"><button class="ppap-run" data-csv>Download report (CSV)</button><button class="ppap-ghost" data-restart>Start over</button></div>
        <p class="ppap-later">From the same locked table, the full platform drafts the <b>control plan</b>, <b>checking aids</b>, <b>Cpk / Ppk</b> and the <b>PSW</b>, each reviewed by a person before sign-off.</p>`;
      $("[data-csv]", panel).onclick = csv;
      $("[data-restart]", panel).onclick = restart;
    }
    markNok();
    $$("[data-go]", panel).forEach((b) => (b.onclick = () => unlock(+b.dataset.go)));
    $$("[data-c]", panel).forEach((el) => {
      el.addEventListener("mouseenter", () => focus(el.dataset.c));
      el.addEventListener("focus", () => focus(el.dataset.c));
    });
  }
  const row = (c) => `<li data-c="${c.n}" tabindex="0"><i>${c.n}</i><span><b>${c.text}</b><small>${c.parse}</small></span><span class="ppap-conf ${c.conf < 0.9 ? "low" : ""}" style="--c:${c.conf}">${Math.round(c.conf * 100)}%</span></li>`;

  async function extract() {
    const version = stepVersion;
    $(".ppap-run", panel).disabled = true;
    sheet.classList.add("scanning");
    const list = $(".ppap-found", panel);
    for (const c of C) {
      if (!motionOff()) await new Promise((r) => setTimeout(r, 260));
      if (version !== stepVersion) return;
      $(`.balloon[data-c="${c.n}"]`, sheet).classList.add("on");
      list.insertAdjacentHTML("beforeend", row(c));
      focus(c.n);
    }
    sheet.classList.remove("scanning");
    state.extracted = true;
    render();
  }
  async function lock() {
    const version = stepVersion;
    const data = JSON.stringify(C.map(({ n, text, lo, hi }) => [n, text, lo, hi]));
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("FP-1042/B" + data));
      const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
      state.hash = hex.slice(0, 8) + "…" + hex.slice(-4);
    } catch { state.hash = "(unavailable)"; }
    if (version !== stepVersion) return;
    state.locked = true;
    sheet.classList.add("locked");
    render();
  }
  function csv() {
    const head = ["Balloon", "Characteristic", "Spec", "Lower", "Upper", "Unit", "Qty", "Measured", "Gauge", "Result"];
    const rows = C.map((c) => [c.n, c.name, c.text, fmt(c, c.lo), fmt(c, c.hi), c.unit, c.qty, fmt(c, c.measured), c.gauge, c.measured >= c.lo && c.measured <= c.hi ? "OK" : "NOK"]);
    const text = [["Part FP-1042 rev B · sample data"], head, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" }));
    a.download = "FP-1042_revB_dimensional-report.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function restart() {
    C.forEach((c) => { c.measured = null; c.ok = c.conf >= 0.9; });
    Object.assign(C[6], { text: "Ra 1.6", hi: 1.6, cmm: 1.2, conf: 0.71, ok: false });
    $('[data-c="7"] text', sheet).textContent = "Ra 1.6";
    Object.assign(state, { stage: 0, reached: 0, confirmed: false, extracted: false, locked: false, hash: "" });
    $$(".balloon", sheet).forEach((b) => b.classList.remove("on"));
    sheet.classList.remove("locked");
    go(0);
  }
  steps.forEach((b, i) => (b.onclick = () => go(i)));
  sheet.addEventListener("mouseover", (e) => { const t = e.target.closest("[data-c]"); if (t) focus(t.dataset.c); });
  go(0);
})();
