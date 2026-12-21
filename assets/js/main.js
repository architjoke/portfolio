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
function menu(open) {
  $(".header").classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", open);
}
burger.onclick = () => menu(burger.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", e => { if (!burger.contains(e.target)) menu(false); });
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
  $(".launch").classList.toggle("compact",scrollY>innerHeight*.52 || innerWidth<=700);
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
      // Live per-repo activity on each project card (commits + last push), from the same feed.
      const ago = (iso) => {
        const d = (Date.now() - Date.parse(iso)) / 864e5;
        return d < 1 ? "today" : d < 2 ? "yesterday" : d < 14 ? Math.round(d) + " days ago" : d < 60 ? Math.round(d / 7) + " weeks ago" : d < 365 ? Math.round(d / 30) + " months ago" : "over a year ago";
      };
      for (const a of projects) {
        const m = a.href.match(/github\.com\/(architjoke\/[^/?#]+)/i), p = m && stats.projects && stats.projects[m[1]];
        if (!p || !p.pushed) continue;
        const tag = document.createElement("span");
        tag.className = "live-repo mono";
        tag.innerHTML = "<i></i>" + (p.commits ? p.commits + " commits · " : "") + "updated " + ago(p.pushed);
        a.querySelector("p")?.after(tag);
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
function study(link) {
  const dialog = $("#study");
  $(".study-content").replaceChildren(link.nextElementSibling.content.cloneNode(true));
  const image = link.querySelector("img").cloneNode();
  image.loading = "eager";
  const illustration=document.createElement("figure");
  illustration.className="illustration";
  const caption=document.createElement("figcaption");
  caption.className="mono";
  caption.textContent="Concept illustration";
  illustration.append(image,caption);
  $("#study h2").after(illustration);
  $("#study h2").id = "study-name";
  $(".ask-case").onclick = () => {
    dialog.close();
    openAssistant("Tell me about " + link.querySelector("h3").textContent.trim());
  };
  dialog.showModal();
  dialog.scrollTop = 0;
}
for(const link of projects) {
  link.setAttribute("aria-haspopup","dialog");
  link.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    study(link);
  };
}

// Illustrative dimensions in integer hundredths of a millimetre.
const panel = $(".drawing");
const notes = [
  "Extract: the parser reads the vector PDF and recovers every dimension and tolerance. Press a step to replay it.",
  "Annotate: each feature gets a numbered balloon. Select a balloon to see which dimension it belongs to.",
  "Report: every row traces back to a balloon on the drawing. Select a row, or drag the bore measurement to test tolerance."];
// Illustrative inspection data in integer hundredths of a millimetre.
const FEAT = [[1, "Length", 10000, 10, 10003], [2, "Height", 5000, 10, 4996], [3, "Bore Ø", 2800, 5, 2803]];
panel.insertAdjacentHTML("beforeend", `<div class="ppap-report" hidden><table><thead><tr><th>#</th><th>Feature</th><th>Spec (mm)</th><th>Measured</th><th>Result</th></tr></thead><tbody>${
  FEAT.map(([n, name, nom, tol]) => `<tr data-f="${n}" tabindex="0"><td><i>${n}</i></td><td>${name}</td><td>${(nom/100).toFixed(2)} ± ${(tol/100).toFixed(2)}</td><td data-m></td><td data-r></td></tr>`).join("")
}</tbody></table><label class="measure">Bore measured by the inspector<input type="range" min="2790" max="2810" value="2803" aria-label="Measured bore diameter in hundredths of a millimetre"></label></div>`);
function checkBore() {
  FEAT[2][4] = +$(".measure input").value;
  for (const [n, , nom, tol, m] of FEAT) {
    const row = $(`.ppap-report tr[data-f="${n}"]`), pass = Math.abs(m - nom) <= tol;
    row.querySelector("[data-m]").textContent = (m/100).toFixed(2);
    row.querySelector("[data-r]").textContent = pass ? "Pass" : "Fail";
    row.classList.toggle("fail", !pass);
  }
  panel.classList.toggle("bore-fail", Math.abs(FEAT[2][4] - FEAT[2][2]) > FEAT[2][3]);
}
$(".measure input").oninput = () => { focusFeature(3); checkBore(); };
checkBore();
function focusFeature(n) {
  panel.querySelectorAll("[data-f]").forEach((el) => el.classList.toggle("hot", el.dataset.f == n));
}
panel.addEventListener("click", (e) => { const f = e.target.closest("[data-f]"); if (f) focusFeature(f.dataset.f); });
panel.addEventListener("keydown", (e) => { const f = e.target.closest("[data-f]"); if (f && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); focusFeature(f.dataset.f); } });
panel.addEventListener("pointerover", (e) => { const f = e.target.closest("[data-f]"); if (f && e.pointerType === "mouse") focusFeature(f.dataset.f); });
const steps = $$(".stages button");
function stage(index) {
  steps.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
  panel.dataset.stage = index;
  panel.classList.remove("play"); void panel.offsetWidth; if (!reduced) panel.classList.add("play");
  $(".drawing p").textContent = notes[index];
  $(".ppap-report").hidden = index !== 2;
  focusFeature(index === 2 ? 3 : 0);
}
steps.forEach((button, index) => button.onclick = () => stage(index));
stage(0);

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
      window.open(projects[i].href,"_blank","noopener");
    },
    ask: arg=>{box.close();openAssistant(arg);},
    stack: ()=> $$("dd").map(el=>el.textContent).join("\n"),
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
    sudo: arg=>{if (arg==="hire archit") location.href="mailto:"+email;else return "Try sudo hire archit";},
  };
  commands.arc=commands.ask;
  commands.cd=commands.goto;
  for(const service of ["github","linkedin","leetcode"]) commands[service]=()=>{
    window.open($('.outlinks a[href*="'+service+'"]').href,"_blank","noopener");
  };
  $("#terminal-open").onclick=()=>box.showModal();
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
  host.addEventListener("lostpointercapture", () => { drag = null; });
  function rot() {
    requestAnimationFrame(rot);
    if (!visible || (reduced && !drag && ax===0 && ay===0)) return;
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


tagSphere();

$("#story").onclick=()=>openAssistant("How did Archit get into AI?");





