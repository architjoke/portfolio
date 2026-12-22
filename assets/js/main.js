"use strict";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
function setMotion(paused) {
  reduced = paused;
  document.documentElement.classList.toggle("paused",paused);
  const btn = $("#motion");
  btn.title = paused ? "Play motion" : "Pause motion";
  btn.setAttribute("aria-label",btn.title);
  btn.querySelector("path").setAttribute("d",paused ? "M7 5L18 12L7 19Z" : "M9 6v12M15 6v12");
  window.dispatchEvent(new Event("motionchange"));
}
setMotion(reduced);
$("#motion").onclick = () => {
  document.documentElement.classList.add("motion-adjusted");
  setMotion(!reduced);
};
const projects = $$(".project");
document.body.classList.add("ready");

const burger = $(".burger");
const mobileHeader = matchMedia("(max-width:700px)");
const headerTools = [$("#motion"), $("#terminal-open")];
// Keep one set of controls, including keyboard shortcuts and motion state.
function placeTools() {
  menu(false);
  if (mobileHeader.matches) $("#links").append(...headerTools);
  else $(".bar .talk").before(...headerTools);
}
placeTools();
mobileHeader.addEventListener("change", placeTools);
function menu(open) {
  $(".header").classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", open);
  if (open) $("#links a").focus({preventScroll:true});
  else if ($("#links").contains(document.activeElement) && !$("#links").offsetWidth)
    burger.focus({preventScroll:true});
}
burger.onclick = () => menu(burger.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", e => {
  if (burger.getAttribute("aria-expanded") === "true" && !burger.contains(e.target) &&
      !e.target.closest("#motion")) menu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") menu(false);
  if ($("dialog[open]") || e.target.matches("input,select,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "`" || e.key === "/") {
    e.preventDefault();
    $(e.key === "/" ? ".launch" : "#terminal-open").click();
  }
});
const links = $$("nav a");
function activeLink() {
  $(".launch").classList.toggle("compact",scrollY>innerHeight*.52 || innerWidth<=1100);
  $(".progress").style.transform = "scaleX("+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+")";
  const last = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const current = last ? links.at(-1) : links.filter(a => $(a.hash).getBoundingClientRect().top < innerHeight * .35).at(-1);
  for (const link of links) {
    if (link === current) link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  }
}
addEventListener("scroll", activeLink, {passive:true});
addEventListener("resize",activeLink);
activeLink();

const localTime = new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit",timeZone:"Asia/Kolkata"});
function tick(){ $(".place time").textContent = localTime.format(new Date()) + " IST"; }
tick(); setInterval(tick, 1000);
if (location.protocol !== "file:") {
  fetch("https://raw.githubusercontent.com/architjoke/architjoke/main/data/cache.json",{signal: AbortSignal.timeout(5500)})
    .then(r => r.json()).then(data => {
      const stats = data.values || data;
      if (stats.weeks) {
        window.activityWeeks=stats.weeks;
        window.dispatchEvent(new Event("activitydata"));
      }
      for (const el of $$("[data-stat]")) {
        const n = stats[el.dataset.stat];
        if (Number.isSafeInteger(n) && n >= 0) el.textContent = n;
      }
      const y = $("[data-year]");
      if (y) y.textContent = "· last 12 months";
      // Keep repository activity in the case study, away from the gallery captions.
      const ago = (iso) => {
        const d = (Date.now() - Date.parse(iso)) / 864e5;
        return d < 1 ? "today" : d < 2 ? "yesterday" : d < 14 ? Math.round(d) + " days ago" : d < 60 ? Math.round(d / 7) + " weeks ago" : d < 365 ? Math.round(d / 30) + " months ago" : "over a year ago";
      };
      for (const a of projects) {
        const m = (a.dataset.repo || a.href).match(/github\.com\/(architjoke\/[^/?#]+)/i), p = m && stats.projects && stats.projects[m[1]];
        if (!p || !p.pushed) continue;
        a.dataset.activity = (p.commits ? p.commits + " commits · " : "") + "updated " + ago(p.pushed);
        if ($("#study").open && $("#study").dataset.project === a.hash) showActivity(a);
      }
      const synced = document.createElement("small");
      synced.className = "synced mono";
      synced.innerHTML = "<i></i>Live from GitHub · synced " + (data.updated || "recently");
      $("[data-stat=contributions]")?.closest("a")?.parentElement?.append(synced);
      window.liveStats = stats;
      window.dispatchEvent(new Event("statsdata"));
    }).catch(() => {}); // The original snapshot remains visible offline.
}
const email = $("#contact [data-email]").dataset.email;
async function copyText(value) {
  try { await navigator.clipboard.writeText(value); return "Copied"; }
  catch { return "Select the text to copy it manually."; }
}
$("#copy-email").onclick = async () => {
  $("#notice").textContent = (await copyText(email)) === "Copied" ? "Copied " + email : email;
  setTimeout(()=> $("#notice").textContent="", 2400);
};

for (const dialog of $$("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
}
function showActivity(link) {
  if (!link.dataset.activity || $("#study .live-repo")) return;
  const tag = document.createElement("small");
  tag.className = "live-repo mono";
  tag.textContent = "GitHub · " + link.dataset.activity;
  $("#study .actions").after(tag);
}

// A project can be shared independently of its position in Grid or Reel.
function study(link, fromHistory = false) {
  const hash = "#project/" + link.parentElement.id;
  if (!fromHistory && location.hash !== hash) {
    history.pushState({caseStudy:true}, "", hash);
  }
  const dialog = $("#study");
  $(".study-content").replaceChildren(link.nextElementSibling.content.cloneNode(true));
  showActivity(link);
  const image = link.querySelector("img").cloneNode();
  image.loading = "eager";
  const illustration=document.createElement("figure");
  illustration.className="illustration";
  const caption=document.createElement("figcaption");
  caption.className="mono";
  caption.textContent="Concept model";
  illustration.append(image,caption);
  // The model leads. The summary sits beside the build notes on wide screens.
  const content = $(".study-content"), notes = document.createElement("div"), summary = document.createElement("div");
  notes.className = "study-notes"; summary.className = "study-summary";
  const path = content.querySelector(".path"), steps = document.createElement("ol");
  steps.className = "path mono";
  steps.append(...path.textContent.split("→").map(text => Object.assign(document.createElement("li"), {textContent:text.trim()})));
  path.replaceWith(steps);
  const start = [...content.children].indexOf(steps);
  [...content.children].forEach((el, i) => (i < start || el.matches(".tools,.actions,.live-repo") ? summary : notes).append(el));
  content.style.setProperty("--accent", link.style.getPropertyValue("--accent"));
  content.append(illustration, summary, notes);
  $("#study h2").id = "study-name";
  $(".ask-case").onclick = () => {
    dialog.close();
    openAssistant("Tell me about " + link.querySelector("h3").textContent.trim());
  };
  dialog.dataset.project = hash;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dispatchEvent(new CustomEvent("studyopen", {detail:link.parentElement.id}));
}
for(const link of projects) {
  link.setAttribute("aria-haspopup","dialog");
  link.dataset.repo = link.href;
  link.href = "#project/" + link.parentElement.id;
  link.setAttribute("aria-label", "Explore " + link.querySelector("h3").textContent.trim());
  link.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    study(link);
  };
}


function syncStudy() {
  const item = projects.find(a => a.hash === location.hash);
  if (item) study(item, true);
  else if ($("#study").open) $("#study").close();
}
$("#study").addEventListener("close", () => {
  // The event can arrive after another project has already been opened.
  if ($("#study").open || location.hash !== $("#study").dataset.project) return;
  if (history.state?.caseStudy) history.back();
  else {
    history.replaceState(null, "", "#work");
    $("#work").scrollIntoView({behavior:"instant"});
  }
});
// A late event for an address we have already left must not reopen a closed study.
addEventListener("hashchange", e => { if (e.newURL === location.href) syncStudy(); });
if (location.hash.startsWith("#project/")) syncStudy();

function terminal() {
  const box = $("#terminal"), log = $("#terminal pre"), input = $("#cmd");
  const hist = [];
  let cursor = 0;
  const names = ["road-inspection","university-living","cma-engine","impactsense","carbonx","dcgan"];
  const commands = {
    help: () => "whoami · projects · stack · experience · contact\nopen <project> · goto <section> · ask <question>\ninspect · github · linkedin · leetcode · copy email · resume\nls · date · echo · clear · exit",
    whoami: () => "Archit Gupta · AI Engineer Intern @ MSG Technologies\nJaypee University · B.Tech CSE ’27 · Rohtak, India",
    projects: () => projects.map((p,i)=>names[i]+"   "+p.querySelector("h3").textContent).join("\n"),
    open: arg => {
      const i = names.findIndex((s,j)=>arg && (s.startsWith(arg) || projects[j].parentElement.id===arg));
      if (i<0) return "Try open road-inspection";
      window.open(projects[i].dataset.repo,"_blank","noopener");
    },
    ask: arg=>{box.close();openAssistant(arg);},
    stack: ()=> $$("dd").map(el=>el.textContent).join("\n"),
    skills: ()=> commands.stack(),
    ls: ()=> "work/ about/ experience/ lab/ skills/ contact/ resume/",
    resume: ()=>{box.close();openResumes();},
    goto: arg=>{
      const id = arg==="projects" ? "work" : arg==="stack" ? "skills" : arg;
      if(!["work","about","experience","lab","skills","contact","top"].includes(id)) return commands.ls();
      box.close();location.hash=id;
    },
    experience: ()=>commands.goto("experience"),
    contact: ()=>email+" · github.com/architjoke",
    copy: arg=>arg==="email" ? copyText(email) : "Try copy email",
    inspect: ()=> "Scene: "+"AG · three-layer processor"+"\nViewport: "+innerWidth+" × "+innerHeight+
      "\nMotion: "+(reduced?"reduced":"enabled")+"\nVoice input: "+($("#listen").disabled?"unavailable":"supported")+
      "\nAssistant: "+$("#assistant").dataset.engine,
    date: ()=>new Date().toString(),
    echo: arg=>arg,
    clear: ()=>{log.textContent="";},
    exit: ()=>box.close(),
    sudo: arg=>{if (arg.replace(/\s+/g," ").trim().toLowerCase()==="hire archit"){window.open("https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent(email)+"&su="+encodeURIComponent("Hiring: "),"_blank","noopener");return "[sudo] access granted. Opening Gmail to "+email+" …";}return "Try sudo hire archit";},
  };
  commands.arc=commands.ask;
  commands.cd=commands.goto;
  for(const service of ["github","linkedin","leetcode"]) commands[service]=()=>{
    window.open($('.outlinks a[href*="'+service+'"]').href,"_blank","noopener");
  };
  $("#terminal-open").onclick=()=>{
    if (mobileHeader.matches) menu(false);
    box.showModal();
  };
  $("#terminal form").onsubmit=async e=>{
    e.preventDefault();
    const raw=input.value.trim();input.value="";
    if(!raw)return;
    hist.push(raw);cursor=hist.length;
    const [key,...words]=raw.split(/\s+/);
    const cmd=key.toLowerCase();
    log.textContent+="\n❯ "+raw+"\n";
    const reply=Object.hasOwn(commands,cmd) ? await commands[cmd](words.join(" ")) : "Unknown command. Try help.";
    if(reply)log.textContent+=reply+"\n";
    log.scrollTop=log.scrollHeight;
  };
  input.onkeydown=e=>{
    if(e.key==="Tab" && input.value){
      const choices=Object.keys(commands).filter(k=>k.startsWith(input.value));
      if(choices.length===1){e.preventDefault();input.value=choices[0]+" ";}
    }
    if(!["ArrowUp","ArrowDown"].includes(e.key))return;
    e.preventDefault();
    cursor=Math.max(0,Math.min(hist.length,cursor+(e.key==="ArrowUp"?-1:1)));
    input.value=hist[cursor]||"";
  };
}
terminal();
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
    return { el, x: Math.cos(th) * r, y, z: Math.sin(th) * r, fade: 1 };
  });
  // Time-based rotation (radians per second), so speed is the same at 60, 90 or 120 Hz.
  // Dragging sets a target velocity; the globe eases toward it and coasts when released.
  const IDLE_X = 0.09, IDLE_Y = 0.18;
  let vx = IDLE_X, vy = IDLE_Y, tx = IDLE_X, ty = IDLE_Y, drag = null, visible = false, last = 0, R = 0;
  const order = pts.slice();
  // Cache unscaled text bounds. Only transforms and opacity change during rotation.
  const size = () => {
    R = host.clientWidth * 0.4;
    for (const p of pts) {
      p.w = p.el.offsetWidth;
      p.h = p.el.offsetHeight;
      p.minScale = Math.min(1, 11 / parseFloat(getComputedStyle(p.el).fontSize));
    }
    draw(1);
  };
  size(); new ResizeObserver(size).observe(host);
  document.fonts?.ready.then(size);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  host.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; host.setPointerCapture(e.pointerId); });
  host.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dt = Math.max(8, e.timeStamp - drag.t) / 1000;
    ty = Math.max(-6, Math.min(6, (e.clientX - drag.x) / R / dt));
    tx = Math.max(-6, Math.min(6, -(e.clientY - drag.y) / R / dt));
    drag = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  });
  host.addEventListener("lostpointercapture", () => { drag = null; });
  function draw(dt) {
    for (const p of pts) {
      p.scale = Math.max(p.minScale, 0.62 + (p.z + 1) * 0.19);
      p.px = p.x * Math.min(R, Math.max(0, 1.25 * R - p.w * p.scale / 2));
      p.py = p.y * R;
    }
    // A rear label fades before touching a nearer one and eases back into
    // view when clear. The sphere positions and angular velocity are unchanged.
    order.sort((a,b) => b.z - a.z);
    for (let i = 0; i < order.length; i++) {
      const p = order[i], z = Math.round((p.z + 1) * 10);
      let clear = 1;
      for (let j = 0; j < i && clear > 0; j++) {
        const other = order[j];
        if (other.fade < .001) continue;
        const gapX = Math.abs(p.px - other.px) - (p.w*p.scale + other.w*other.scale)/2;
        const gapY = Math.abs(p.py - other.py) - (p.h*p.scale + other.h*other.scale)/2;
        clear = Math.min(clear, Math.max(0, (Math.max(gapX, gapY) - 3) / 10));
      }
      p.fade = Math.min(clear, p.fade + dt * 7);
      p.el.style.transform = `translate3d(${p.px.toFixed(2)}px,${p.py.toFixed(2)}px,0) translate(-50%,-50%) scale(${p.scale.toFixed(3)})`;
      p.el.style.opacity = ((0.22 + (p.z + 1) * 0.39) * p.fade).toFixed(3);
      if (p.zi !== z) { p.el.style.zIndex = z; p.zi = z; }
    }
  }
  function rot(now) {
    requestAnimationFrame(rot);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now;
    if (!visible || document.hidden || document.querySelector("dialog[open]")) return;
    if (reduced && !drag) { vx = vy = 0; }
    else {
      if (!drag) { tx += (IDLE_X - tx) * (1 - Math.exp(-dt * 1.2)); ty += (IDLE_Y - ty) * (1 - Math.exp(-dt * 1.2)); }
      const k = 1 - Math.exp(-dt * (drag ? 14 : 3));
      vx += (tx - vx) * k; vy += (ty - vy) * k;
    }
    const ax = vx * dt, ay = vy * dt;
    if (ax || ay) {
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      for (const p of pts) {
        let y = p.y * cx - p.z * sx, z = p.y * sx + p.z * cx; p.y = y; p.z = z;
        const x = p.x * cy + p.z * sy; z = -p.x * sy + p.z * cy; p.x = x; p.z = z;
      }
    }
    draw(dt);
  }
  requestAnimationFrame(rot);
}


tagSphere();

$("#story").onclick=()=>openAssistant("How did Archit get into AI?");





