"use strict";
// The Lab: five small interactive versions of ideas from Archit's projects.
// Everything is computed in the browser; each panel says what is simulated.
(() => {
  const root = document.getElementById("lab");
  if (!root) return;
  const q = (s, r = root) => r.querySelector(s), qa = (s, r = root) => [...r.querySelectorAll(s)];
  const rnd = (seed) => () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const bars = (host, rows, unit = "") => {
    const max = Math.max(0.01, ...rows.map((r) => Math.abs(r[1])));
    host.innerHTML = rows.map(([name, v]) => `<div class="lb ${v < 0 ? "neg" : "pos"}"><span>${name}</span><i><b style="width:${Math.round((Math.abs(v) / max) * 100)}%"></b></i><em>${v > 0 ? "+" : ""}${v.toFixed(1)}${unit}</em></div>`).join("");
  };
  // Case-study links inside the lab open the project dialog from main.js
  root.addEventListener("click", (e) => {
    const a = e.target.closest("[data-study]");
    if (!a || typeof study !== "function") return;
    const p = projects.find((x) => x.parentElement.id === a.dataset.study);
    if (p) { e.preventDefault(); study(p); }
  });

  /* ------------------------------------------------------------ tabs */
  const tabs = qa("[role=tab]"), inits = {};
  function show(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus({preventScroll:true});
    if (focus || tab === document.activeElement) {
      const r = tab.getBoundingClientRect();
      if (r.top < document.querySelector(".header").offsetHeight || r.bottom > innerHeight)
        tab.scrollIntoView({block: "center"});
    }
    const id = tab.getAttribute("aria-controls");
    if (id !== "lab-arc" && !inits[id]) { inits[id] = true; ({ "lab-vision": vision, "lab-leads": explain, "lab-quake": quake, "lab-gan": gan })[id](); }
  }
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.onclick = () => show(t);
    t.onkeydown = (e) => {
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault(); show(e.key === "Home" ? tabs[0] : tabs.at(-1), true); return;
      }
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
    };
  });
  new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { show(tabs.find(t => t.getAttribute("aria-selected") === "true")); ob.disconnect(); } }, { rootMargin: "300px" }).observe(root);

  /* ------------------------------------------------------------ 01 vision */
  function vision() {
    const cv = q("[data-road]"), c = cv.getContext("2d"), out = q("[data-road-out]"), steps = qa("[data-steps] span");
    const W = cv.width, H = cv.height;
    let road, running = false, seed = 7;
    function blob(r, cx, cy, rx, ry) {
      const pts = [], n = 14;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 0.72 + r() * 0.5; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
      return pts;
    }
    // Bake the asphalt and synthetic damage once. During a scan only the overlay changes.
    const asphalt = new Image();
    asphalt.onload = () => {
      paintSurface();
      if (!running) draw(-1);
    };
    asphalt.src = "assets/img/asphalt.webp";

    function roughPath(points, r, closed) {
      const path = new Path2D();
      path.moveTo(...points[0]);
      for (let i = 1; i < points.length + Number(closed); i++) {
        const [x, y] = points[i - 1], [u, v] = points[i % points.length];
        const count = Math.ceil(Math.hypot(u - x, v - y) / 3);
        for (let j = 1; j < count; j++) {
          path.lineTo(x + (u - x) * j / count + r() * 4 - 2, y + (v - y) * j / count + r() * 4 - 2);
        }
        path.lineTo(u, v);
      }
      if (closed) path.closePath();
      return path;
    }
    function paintSurface() {
      const t = road.tex.getContext("2d"), r = rnd(road.seed);
      if (asphalt.naturalWidth) {
        t.drawImage(asphalt, 0, 0, W, H);
      } else {
        // The simulation also runs before the surface loads, or offline.
        t.fillStyle = "#303840"; t.fillRect(0, 0, W, H);
        t.fillStyle = "#e7a948"; t.fillRect(0, 14, W, 14);
        t.fillStyle = "#c9caca";
        for (let x = 20; x < W; x += 150) t.fillRect(x, H - 32, 100, 12);
      }
      for (const it of road.items) {
        const hole = it.type === "pothole", path = roughPath(it.pts, r, hole);
        t.save();
        t.lineJoin = "round";
        // A lit chip along one side of each fracture picks up the grazing light.
        t.translate(-1, 1.5);
        t.lineWidth = hole ? 6 : 4;
        t.strokeStyle = "#dac4a168"; t.stroke(path);
        t.translate(1, -1.5);
        t.strokeStyle = "#070b10"; t.stroke(path);
        if (hole) {
          const [x, y, w, h] = it.box;
          t.clip(path);
          t.fillStyle = "#221e1b"; t.fillRect(x, y, w, h);
          // Broken aggregate in the exposed edge of the pit.
          for (let i = 0; i < w * h / 5; i++) {
            const px = x + r() * w, py = y + r() * h, d = r() * 4;
            t.fillStyle = r() < .38 ? "#977c5d" : "#0c0c0d";
            t.fillRect(px, py, d, d);
            t.fillStyle = "#e9cf9a70"; t.fillRect(px, py, d, .8);
          }
          const pool = t.createLinearGradient(0, y, 0, y + h);
          pool.addColorStop(0, "#201f1f"); pool.addColorStop(.43, "#060e19");
          pool.addColorStop(.76, "#37475a"); pool.addColorStop(1, "#b39870");
          t.translate(x + w * .52, y + h * .54);
          t.scale(.82, .70); t.translate(-x - w / 2, -y - h / 2);
          t.shadowColor = "#000"; t.shadowBlur = 9;
          t.fillStyle = pool; t.fill(path);
        } else {
          t.lineWidth = 1.5;
          for (let i = 2; i < it.pts.length - 1; i += 3) {
            const [x, y] = it.pts[i], [u, v] = it.pts[i + 1], k = r() - .5;
            t.stroke(roughPath([[x, y], [x + (v-y)*k, y + (x-u)*k], [u + k*12, v + k*14]], r, false));
          }
        }
        t.restore();
      }
    }
    function make() {
      const r = rnd(seed++ * 9973);
      const items = [];
      const nP = 1 + Math.floor(r() * 2), nC = 1 + Math.floor(r() * 2);
      for (let i = 0; i < nP; i++) {
        const rx = 50 + r() * 70, ry = 26 + r() * 34, cx = 140 + r() * (W - 280), cy = 120 + r() * (H - 240);
        const pts = blob(r, cx, cy, rx, ry), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        items.push({ type: "pothole", pts, box: [Math.min(...xs) - 8, Math.min(...ys) - 8, Math.max(...xs) - Math.min(...xs) + 16, Math.max(...ys) - Math.min(...ys) + 16], conf: 0.86 + r() * 0.11 });
      }
      const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      for (let i = 0, tries = 0; i < nC && tries < 40; tries++) {
        let x = 80 + r() * (W - 300), y = 80 + r() * (H - 160); const pts = [[x, y]];
        const ang = r() * Math.PI, len = 8 + Math.floor(r() * 8);
        for (let k = 0; k < len; k++) { x += Math.cos(ang) * 16 + (r() - 0.5) * 18; y += Math.sin(ang) * 12 + (r() - 0.5) * 18; pts.push([x, y]); }
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        const box = [Math.min(...xs) - 10, Math.min(...ys) - 10, Math.max(...xs) - Math.min(...xs) + 20, Math.max(...ys) - Math.min(...ys) + 20];
        if (box[0] < 10 || box[1] < 40 || box[0] + box[2] > W - 10 || box[1] + box[3] > H - 70 || items.some((it) => hit(box, it.box))) continue;
        i++;
        items.push({ type: "crack", pts, box: [Math.min(...xs) - 10, Math.min(...ys) - 10, Math.max(...xs) - Math.min(...xs) + 20, Math.max(...ys) - Math.min(...ys) + 20], conf: 0.7 + r() * 0.18 });
      }
      const tex = document.createElement("canvas");
      tex.width = W; tex.height = H;
      road = { items, tex, found: [], seed };
      paintSurface();
      steps.forEach((s) => s.classList.remove("on"));
      out.innerHTML = "<p>Press <b>Run detection</b> to scan this road.</p>";
      draw(-1);
    }
    function draw(scan) {
      c.drawImage(road.tex, 0, 0);
      if (scan >= 0) {
        const g = c.createLinearGradient(0, scan - 60, 0, scan);
        g.addColorStop(0, "#68f4db00"); g.addColorStop(1, "#68f4db55"); c.fillStyle = g; c.fillRect(0, scan - 60, W, 60);
        c.fillStyle = "#68f4db"; c.fillRect(0, scan - 1, W, 2);
      }
      if (!road.found.length) return;
      const font = Math.max(17, Math.ceil(11 * W / (cv.clientWidth || W)));
      c.font = "700 " + font + "px Jet, monospace";
      const occupied = road.items.map(it => it.box);
      for (const it of road.found) {
        const [x, y, w, h] = it.box, col = it.type === "pothole" ? "#fb923c" : "#facc15";
        c.lineWidth = Math.max(3, font / 7);
        c.strokeStyle = col; c.strokeRect(x, y, w, h);
        c.fillStyle = col + "18"; c.fillRect(x, y, w, h);
        const label = it.type + " " + Math.round(it.conf * 100) + "%";
        const tw = Math.ceil(c.measureText(label).width) + 18, th = font + 12;
        // Place the label above or below the box, avoiding other labels and damage.
        const edge = Math.min(W - tw - 4, Math.max(4, x - c.lineWidth / 2));
        const right = Math.max(4, x + w - tw);
        const candidates = [[edge,y-th], [edge,y+h], [right,y-th], [right,y+h]];
        const fits = ([l,t]) => t>=0 && t+th<=H && occupied.every(([bx,by,bw,bh]) =>
          l+tw<=bx || l>=bx+bw || t+th<=by || t>=by+bh);
        const [left, top] = candidates.find(fits) || [edge, y>=th ? y-th : y+h];
        occupied.push([left,top,tw,th]);
        c.fillStyle = col; c.fillRect(left, top, tw, th);
        c.fillStyle = "#101216"; c.fillText(label, left + 9, top + font + 4);
      }
    }
    function light(n) { steps.forEach((s, i) => s.classList.toggle("on", i < n)); }
    function report() {
      const px = 0.006; // 1 px ≈ 6 mm at this capture height (illustrative)
      let total = 0, worst = "Low";
      const rows = road.found.map((it) => {
        const [, , w, h] = it.box;
        if (it.type === "pothole") {
          const area = w * h * px * px * 0.62, sev = area > 0.3 ? "High" : area > 0.15 ? "Medium" : "Low", cost = Math.max(900, area * 2400);
          total += cost; if (sev === "High" || (sev === "Medium" && worst === "Low")) worst = sev;
          return `<li><b>Pothole</b> · ${area.toFixed(2)} m² · <span class="sev ${sev}">${sev}</span> · ${inr(cost)}</li>`;
        }
        const len = it.pts.reduce((a, p, i, arr) => (i ? a + Math.hypot(p[0] - arr[i - 1][0], p[1] - arr[i - 1][1]) : 0), 0) * px, cost = Math.max(300, len * 260);
        total += cost; if (worst === "Low") worst = "Medium";
        return `<li><b>Crack</b> · ${len.toFixed(1)} m · <span class="sev Medium">Seal</span> · ${inr(cost)}</li>`;
      });
      out.innerHTML = `<ul>${rows.join("")}</ul><p class="lab-total">Ward priority <span class="sev ${worst}">${worst}</span> · estimated repair <b>${inr(total)}</b></p>`;
    }
    function run() {
      if (running) return; running = true; road.found = []; light(1);
      const todo = [...road.items].sort((a, b) => a.box[1] - b.box[1]);
      const t0 = performance.now(), dur = reduced ? 1 : 1500;
      (function step(now) {
        const p = Math.min(1, (now - t0) / dur), scan = p * (H + 60);
        while (todo.length && todo[0].box[1] + todo[0].box[3] / 2 < scan) road.found.push(todo.shift());
        if (p > 0.1) light(2);
        draw(p < 1 ? scan : -1);
        if (p < 1) return requestAnimationFrame(step);
        road.found.push(...todo); draw(-1);
        setTimeout(() => light(3), 150); setTimeout(() => light(4), 400); setTimeout(() => { light(5); report(); running = false; }, 650);
      })(t0);
    }
    q("[data-run-road]").onclick = run;
    q("[data-new-road]").onclick = () => { if (!running) make(); };
    make();
    new ResizeObserver(() => {
      if (cv.clientWidth && !running && road.found.length) draw(-1);
    }).observe(cv);
  }

  /* ------------------------------------------------------------ 03 impact model */
  function quake() {
    const cv = q("[data-quake]"), c = cv.getContext("2d"), W = cv.width, H = cv.height;
    const ctl = q("[data-quake-controls]");
    const F = [
      ["mag", "Magnitude", 4, 8, 0.1, 6.2, (v) => "M " + v.toFixed(1)],
      ["depth", "Depth", 5, 300, 5, 35, (v) => v + " km"],
      ["dist", "Distance to city", 0, 200, 5, 30, (v) => v + " km"],
    ];
    ctl.innerHTML = F.map(([k, l, a, b, s, v, f]) => `<label class="lab-range mono">${l} <b data-v="${k}">${f(v)}</b><input type="range" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`).join("") +
      `<div class="soil mono" role="radiogroup" aria-label="Soil type">Soil ${["Rock", "Stiff", "Soft"].map((s, i) => `<label><input type="radio" name="soil" value="${i}" ${i === 1 ? "checked" : ""}><span>${s}</span></label>`).join("")}</div>`;
    // Intensity at the city on the Modified Mercalli scale (simplified attenuation):
    // I = 1.5·M − 3.5·log10(hypocentral distance) + 3 + soil amplification.
    const AMP = [-0.5, 0, 0.8], ROMAN = ["I", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
    const mmi = (M, R, soil) => 1.5 * M - 3.5 * Math.log10(Math.max(R, 1)) + 3 + AMP[soil];
    const ringKm = (M, depth, soil, I) => { const R = Math.pow(10, (1.5 * M + 3 + AMP[soil] - I) / 3.5); return R > depth ? Math.sqrt(R * R - depth * depth) : null; };
    let t0 = performance.now(), st = {};
    function model() {
      const v = Object.fromEntries(qa("input[type=range]", ctl).map((i) => [i.dataset.k, +i.value]));
      const soil = +q("input[name=soil]:checked", ctl).value;
      F.forEach(([k, , , , , , f]) => (q(`[data-v=${k}]`, ctl).textContent = f(v[k])));
      const R = Math.hypot(v.dist, v.depth), I = mmi(v.mag, R, soil);
      const pts = (x) => x * 100 / 7; // MMI steps → score points
      const lg = (d, h) => Math.log10(Math.hypot(d, h));
      const parts = [["Magnitude", pts(1.5 * (v.mag - 6))], ["Depth", pts(-3.5 * (lg(v.dist, v.depth) - lg(v.dist, 35)))],
        ["Distance", pts(-3.5 * (lg(v.dist, 35) - lg(30, 35)))], ["Soil", pts(AMP[soil])]];
      const score = clamp(Math.round((I - 2) / 7 * 100), 0, 100);
      const tier = I >= 7.5 ? "Severe" : I >= 6 ? "Strong" : I >= 4 ? "Moderate" : "Light";
      q("[data-quake-score]").textContent = score;
      q("[data-quake-tier]").textContent = `MMI ${ROMAN[clamp(Math.round(I), 1, 12)]} · ${tier} damage expected`;
      q("[data-quake-tier]").className = "mono qt-" + tier;
      bars(q("[data-quake-why]"), parts);
      st = { ...v, soil, I, R };
      if (reduced) refresh();
    }
    function draw(now = performance.now()) {
      const t = Math.max(0, now - t0) / 1000, { mag = 6.2, depth = 35, dist = 30, soil = 1, I = 6, R = 46 } = st;
      const mapH = 300, ex = 120, ey = 140, kx = 3.8; // 1 km = 3.8 px on the map
      const cx = ex + dist * kx, col = I >= 7.5 ? "#ef4444" : I >= 6 ? "#fb923c" : I >= 4 ? "#facc15" : "#4ade80";
      c.clearRect(0, 0, W, H);
      // ---- map (top)
      c.fillStyle = "#0b1422"; c.fillRect(0, 0, W, mapH);
      c.strokeStyle = "#ffffff0a"; c.lineWidth = 1;
      for (let x = 0; x < W; x += 36) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, mapH); c.stroke(); }
      for (let y = 0; y < mapH; y += 36) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      c.save(); c.beginPath(); c.rect(0, 0, W, mapH); c.clip();
      [[8, "#ef4444"], [6, "#fb923c"], [4, "#facc15"]].forEach(([lvl, rc]) => {
        const km = ringKm(mag, depth, soil, lvl); if (!km) return;
        const r = km * kx; c.fillStyle = rc + "1c"; c.strokeStyle = rc + "aa"; c.lineWidth = 1.5;
        c.beginPath(); c.arc(ex, ey, r, 0, 7); c.fill(); c.stroke();
        c.fillStyle = rc; c.font = "600 12px Jet, monospace"; c.fillText("MMI " + ROMAN[lvl], ex + r * 0.7 + 4, ey - r * 0.7 - 4);
      });
      if (!reduced) for (let k = 0; k < 3; k++) { // wavefronts travelling out from the epicentre
        const p = (t * 0.45 + k / 3) % 1; c.strokeStyle = `rgba(251,146,60,${(1 - p) * 0.5})`; c.lineWidth = 2;
        c.beginPath(); c.arc(ex, ey, p * W * 0.9, 0, 7); c.stroke();
      }
      c.restore();
      c.fillStyle = "#fb923c"; c.beginPath(); c.arc(ex, ey, 6, 0, 7); c.fill();
      c.font = "600 12px Jet, monospace"; c.fillStyle = "#fde2c8"; c.fillText("EPICENTRE · M " + mag.toFixed(1), ex - 60, ey - 16);
      c.strokeStyle = "#ffffff55"; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(ex + 10, ey); c.lineTo(cx - 40, ey); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#cbd5e1"; c.fillText(dist + " km", (ex + cx) / 2 - 22, ey + 22);
      // city: buildings sway with the intensity that reaches them
      const sway = reduced ? 0 : Math.max(0, I - 3) * 1.3 * Math.sin(t * 14), hs = [34, 52, 42, 64, 30, 46];
      hs.forEach((h, i) => {
        const bx = cx - 30 + i * 11, by = ey + 4, tilt = sway * (h / 64);
        c.save(); c.translate(bx, by); c.transform(1, 0, tilt / h, 1, 0, 0);
        c.fillStyle = "#273449"; c.fillRect(0, -h * 0.8, 9, h * 0.8); c.fillStyle = col; c.globalAlpha = 0.9; c.fillRect(0, -h * 0.8, 9, 3);
        c.globalAlpha = 1; c.restore();
      });
      c.fillStyle = "#e2e8f0"; c.fillText("CITY · MMI " + ROMAN[clamp(Math.round(I), 1, 12)], cx - 34, ey + 44);
      // ---- cross-section (bottom): how deep the rupture is
      const gy = mapH + 44, dy = (d) => gy + Math.sqrt(d / 300) * (H - gy - 24); // square-root depth scale keeps shallow quakes readable
      c.fillStyle = "#08101b"; c.fillRect(0, mapH, W, H - mapH);
      c.fillStyle = "#7f8ea3"; c.fillText("CROSS-SECTION", 16, mapH + 22);
      const grd = c.createLinearGradient(0, gy, 0, H); grd.addColorStop(0, "#2a2320"); grd.addColorStop(1, "#120e0c");
      c.fillStyle = grd; c.fillRect(0, gy, W, H - gy);
      const soilH = [4, 12, 26][soil]; c.fillStyle = ["#64748b", "#a16207", "#b45309"][soil] + "aa";
      c.fillRect(cx - 60, gy, 120, soilH); c.fillStyle = "#e2e8f0"; c.fillText(["ROCK", "STIFF SOIL", "SOFT SOIL"][soil], cx + 66, gy + 14);
      c.strokeStyle = "#94a3b8"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
      const hy = dy(depth);
      c.strokeStyle = "#ffffff44"; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(ex, gy); c.lineTo(ex, hy); c.stroke(); c.setLineDash([]);
      c.strokeStyle = col + "cc"; c.lineWidth = 2; c.beginPath(); c.moveTo(ex, hy); c.lineTo(cx, gy); c.stroke();
      if (!reduced) for (let k = 0; k < 3; k++) { const p = (t * 0.45 + k / 3) % 1; c.strokeStyle = `rgba(251,146,60,${(1 - p) * 0.55})`; c.beginPath(); c.arc(ex, hy, p * 420, Math.PI, 2 * Math.PI); c.stroke(); }
      c.fillStyle = "#fb923c"; c.beginPath(); c.arc(ex, hy, 6, 0, 7); c.fill();
      c.fillStyle = "#fde2c8"; c.fillText("HYPOCENTRE · " + depth + " km deep", ex + 12, hy + 4);
      c.fillStyle = "#cbd5e1"; c.fillText("Waves travel " + Math.round(R) + " km to reach the city", W - 330, mapH + 22);
      c.fillStyle = "#273449"; hs.forEach((h, i) => c.fillRect(cx - 30 + i * 11, gy - h * 0.4, 9, h * 0.4));
      if (visible && !reduced) frame = requestAnimationFrame(draw);
    }
    let visible = false, frame = 0;
    function refresh() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(cv);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("motionchange", refresh);
    ctl.addEventListener("input", model);
    model();
  }

  /* ------------------------------------------------------------ 04 GAN */
  function gan() {
    const cv = q("[data-gan]"), c = cv.getContext("2d"), lc = q("[data-gan-loss]"), l = lc.getContext("2d");
    const range = q("[data-gan-range]"), label = q("[data-gan-step]"), play = q("[data-gan-play]");
    const N = 28, shapes = [];
    const draws = [
      (t) => { t.fillRect(6, 7, 16, 17); t.fillRect(2, 7, 6, 7); t.fillRect(20, 7, 6, 7); t.clearRect(11, 6, 6, 3); },               // t-shirt
      (t) => { t.fillRect(8, 3, 12, 6); t.fillRect(8, 8, 5, 18); t.fillRect(15, 8, 5, 18); },                                         // trouser
      (t) => { t.fillRect(7, 5, 14, 20); t.fillRect(3, 6, 5, 18); t.fillRect(20, 6, 5, 18); },                                        // pullover
      (t) => { t.beginPath(); t.moveTo(11, 3); t.lineTo(17, 3); t.lineTo(23, 26); t.lineTo(5, 26); t.fill(); },                       // dress
      (t) => { t.beginPath(); t.moveTo(2, 20); t.lineTo(10, 13); t.lineTo(17, 14); t.lineTo(26, 18); t.lineTo(26, 23); t.lineTo(2, 23); t.fill(); }, // sneaker
      (t) => { t.fillRect(4, 10, 20, 15); t.strokeStyle = "#fff"; t.lineWidth = 2; t.beginPath(); t.arc(14, 10, 6, Math.PI, 0); t.stroke(); }, // bag
      (t) => { t.fillRect(2, 21, 24, 3); t.fillRect(6, 15, 3, 7); t.fillRect(14, 14, 3, 8); t.fillRect(20, 16, 3, 6); },             // sandal
      (t) => { t.fillRect(9, 4, 9, 16); t.beginPath(); t.moveTo(9, 18); t.lineTo(26, 20); t.lineTo(26, 25); t.lineTo(6, 25); t.fill(); }, // boot
    ];
    for (const d of draws) {
      const o = document.createElement("canvas"); o.width = o.height = N;
      const t = o.getContext("2d"); t.fillStyle = "#fff"; d(t);
      const a = t.getImageData(0, 0, N, N).data, m = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) m[i] = a[i * 4 + 3] / 255;
      const b = new Float32Array(N * N); // blurred version for the "blobby" middle of training
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, n = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) { s += m[Y * N + X]; n++; } } b[y * N + x] = s / n; }
      // texture so outputs look like fabric, not flat masks
      for (let i = 0; i < N * N; i++) m[i] *= 0.75 + 0.25 * Math.sin(i * 0.9) * Math.cos(i * 0.31);
      shapes.push([m, b]);
    }
    let zSeed = 3, Z = [];
    const newZ = () => { const r = rnd(zSeed++ * 7919); Z = Array.from({ length: 16 }, () => ({ cls: Math.floor(r() * 8), n: Float32Array.from({ length: N * N }, () => r()) })); };
    const img = c.createImageData(N, N), tile = document.createElement("canvas"); tile.width = tile.height = N;
    const tc = tile.getContext("2d");
    const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    function render() {
      const step = +range.value, p = step / 10000;
      label.textContent = step.toLocaleString("en-IN");
      const wShape = ss(0.04, 0.75, p), wSharp = ss(0.3, 0.95, p), noise = (1 - p) * 0.9 + 0.06;
      c.fillStyle = "#05080f"; c.fillRect(0, 0, cv.width, cv.height);
      const cell = cv.width / 4;
      c.imageSmoothingEnabled = false;
      Z.forEach((z, k) => {
        const [m, b] = shapes[z.cls];
        for (let i = 0; i < N * N; i++) {
          const target = b[i] * (1 - wSharp) + m[i] * wSharp;
          const v = clamp((1 - wShape) * z.n[i] + wShape * target + (z.n[i] - 0.5) * noise * 0.5, 0, 1) * 255;
          img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
        }
        tc.putImageData(img, 0, 0);
        c.drawImage(tile, (k % 4) * cell + 6, Math.floor(k / 4) * cell + 6, cell - 12, cell - 12);
      });
      // losses
      const LW = lc.width, LH = lc.height;
      l.fillStyle = "#0a1220"; l.fillRect(0, 0, LW, LH);
      const curve = (fn, col) => { const r = rnd(col === "#68f4db" ? 42 : 75); l.strokeStyle = col; l.lineWidth = 2; l.beginPath(); for (let x = 0; x <= LW * p; x += 2) { const s = x / LW, y = fn(s) + (r() - 0.5) * 0.08; l.lineTo(x, LH - 14 - y * (LH - 30)); } l.stroke(); };
      curve((s) => 0.85 - 0.45 * (1 - Math.exp(-s * 5)) + 0.08 * Math.sin(s * 40), "#68f4db");
      curve((s) => 0.2 + 0.45 * (1 - Math.exp(-s * 4)) + 0.1 * Math.sin(s * 33 + 1), "#f472b6");
      l.font = "600 12px Jet, monospace"; l.fillStyle = "#68f4db"; l.fillText("generator loss", 10, 18); l.fillStyle = "#f472b6"; l.fillText("discriminator loss", 130, 18);
    }
    let anim = 0;
    const stop = () => {
      cancelAnimationFrame(anim); anim = 0;
      play.textContent = "▶ Play simulation";
    };
    new IntersectionObserver(([entry]) => { if (!entry.isIntersecting && anim) stop(); }).observe(cv);
    document.addEventListener("visibilitychange", () => { if (document.hidden && anim) stop(); });
    window.addEventListener("motionchange", () => { if (reduced && anim) stop(); });
    play.onclick = () => {
      if (anim) return stop();
      if (+range.value >= 10000) range.value = 0;
      play.textContent = "❚❚ Pause";
      const start = performance.now(), from = +range.value;
      (function f(now) {
        range.value = Math.min(10000, from + (now - start) * 2.2); render();
        if (+range.value < 10000) anim = requestAnimationFrame(f); else { anim = 0; play.textContent = "▶ Replay"; }
      })(start);
    };
    q("[data-gan-z]").onclick = () => { newZ(); render(); };
    range.oninput = () => { stop(); render(); };
    newZ(); render();
  }

  // Additive simulation. Individual bounds sum to 50, so the breakdown
  // always reconciles with the final score without any hidden clipping.
  function explain() {
    const form = q(".explain-fields"), fields = form.elements;
    const locations = { London: [1200, -6], Leeds: [700, 6], Bristol: [900, 0] };
    const now = new Date();
    const day = 86400000, start = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const date = offset => new Date(start + offset * day).toISOString().slice(0,10);
    fields.move.min = date(0);
    fields.move.defaultValue = date(21);
    const signed = n => n > 0 ? "+" + n : String(n);
    const list = q(".explain-bars");
    const labels = ["Budget fit", "Move-in", "City supply", "Messages", "Sentiment"];
    const bars = labels.map(name => {
      const li = document.createElement("li");
      li.innerHTML = "<span></span><i aria-hidden='true'></i><b class='mono'></b>";
      li.firstElementChild.textContent = name;
      list.append(li);
      return li;
    });
    function update() {
      const city = fields.city.value, [rent, supply] = locations[city];
      const amount = +fields.budget.value, count = +fields.messages.value;
      const days = (fields.move.valueAsNumber - start) / day;
      const dateValid = fields.move.validity.valid && Number.isFinite(days);
      const factors = [
        clamp(Math.round((amount - rent) / 25), -14, 14),
        dateValid ? clamp(Math.round(12 - days / 4), -12, 12) : 0,
        supply, clamp((count - 4) * 2, -8, 8), +fields.tone.value
      ];
      const score = 50 + factors.reduce((sum, n) => sum + n, 0);
      const order = factors.map((_, i) => i).sort((a,b) => Math.abs(factors[b]) - Math.abs(factors[a]));
      q('output[for="lead-budget"]').value = "£" + amount;
      q('output[for="lead-messages"]').value = count;
      q("[data-score]").textContent = score;
      q("[data-mobile-score]").textContent = score + " / 100";
      q(".explain-dial").style.setProperty("--score", score + "%");
      const priority = !dateValid ? "Check date" : +fields.tone.value < 0 ? "Resolve concern" :
        amount < rent ? "Check budget" : days > 60 ? "Follow up later" : score >= 70 ? "Call first" : "Follow up";
      q("[data-priority]").textContent = q("[data-mobile-priority]").textContent = priority;
      q("[data-enquiry]").textContent = "Priya S.  ·  “Can I find a room in " + city + " for £" + amount + " a month?”";
      q("[data-lead-next]").textContent = !dateValid ? "Confirm a valid move-in date before arranging a viewing."
        : +fields.tone.value < 0 ? "Ask what went wrong on the last call before suggesting a viewing."
        : amount < rent ? "Look for a cheaper room. The sample listing is £" + (rent - amount) + " over budget."
        : days > 60 ? "Send a shortlist and schedule a follow-up closer to the move."
        : score >= 70 ? "Call Priya to confirm availability and offer a viewing."
        : "Send matching rooms and ask which one she would like to see.";
      const lead = order[0];
      q("[data-reason]").textContent = dateValid ?
        (factors[lead] ? labels[lead] + " has the largest impact (" + signed(factors[lead]) + "). " : "All signals are neutral. ") +
        "Sample rent in " + city + " is £" + rent + "." : "Choose today or later. A missing date adds zero points.";
      for (const i of order) {
        const li = bars[i], value = factors[i];
        li.classList.toggle("negative", value < 0);
        li.style.setProperty("--extent", Math.abs(value) / 14 * 50 + "%");
        li.lastElementChild.textContent = signed(value);
        list.append(li);
      }
      q("[data-total]").textContent = "50 " + factors.map(signed).map(x => x === "0" ? "+0" : x).join(" ") + " = " + score;
    }
    form.oninput = update;
    form.onreset = () => requestAnimationFrame(update);
    form.onsubmit = e => e.preventDefault();
    update();
  }
})();
