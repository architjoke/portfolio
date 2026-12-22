// WebGL "world": one cloud of particles in real 3D that reshapes per chapter.
// It replaces the 2D atmosphere field when WebGL is available; the 2D field
// stays as the fallback. Morphing, colour and the cursor are shader uniforms,
// so each frame the CPU only updates a handful of numbers.
import * as THREE from "../vendor/three.module.min.js";

const TAU = Math.PI * 2;
const rand = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const fill = (n, seed, fn) => { const a = new Float32Array(n * 3), R = rand(seed); for (let i = 0; i < n; i++) a.set(fn(R, i, n), i * 3); return a; };
const onSphere = (R) => { const u = R() * 2 - 1, t = R() * TAU, k = Math.sqrt(1 - u * u); return [k * Math.cos(t), u, k * Math.sin(t)]; };

// One shape per chapter, each with a meaning:
const shapes = [
  // 0 intro: a node sphere, a model's embedding space
  (R) => { const [x, y, z] = onSphere(R), r = R() < 0.8 ? 2.4 * (0.96 + R() * 0.08) : 2.4 * Math.cbrt(R()) * 0.5; return [x * r, y * r, z * r]; },
  // 1 about: two sets joined by a bridge, the union of AI and systems
  (R) => { const g = R(); if (g < 0.1) { const t = R(); return [-2.2 + 4.4 * t, Math.sin(t * Math.PI) * 0.9, (R() - 0.5) * 0.15]; }
    const [x, y, z] = onSphere(R), r = 1.35 * Math.cbrt(R()), cx = g < 0.55 ? -2.3 : 2.3; return [cx + x * r, y * r, z * r]; },
  // 2 experience: a double helix, a timeline that keeps climbing
  (R) => { const t = R(), ang = t * TAU * 3 + (R() < 0.5 ? 0 : Math.PI), rad = R() < 0.12 ? 1.6 * (R() * 2 - 1) : 1.6, j = (R() - 0.5) * 0.12;
    return [Math.cos(ang) * rad + j, (t - 0.5) * 7, Math.sin(ang) * rad + j]; },
  // 3 work: a terrain of output (height is animated in the shader)
  (R, i, n) => { const side = Math.ceil(Math.sqrt(n)); return [((i % side) / side - 0.5) * 11, 0, (Math.floor(i / side) / side - 0.5) * 7]; },
  // 4 lab: a neural network, five layers of neurons with signals on the edges
  (R) => { const sizes = [3, 6, 8, 6, 2], L = (R() * 5) | 0;
    if (R() < 0.35 && L < 4) { const a = (R() * sizes[L]) | 0, b = (R() * sizes[L + 1]) | 0, t = R();
      const y0 = (a - (sizes[L] - 1) / 2) * 0.62, y1 = (b - (sizes[L + 1] - 1) / 2) * 0.62;
      return [(L - 2) * 1.6 + 1.6 * t, y0 + (y1 - y0) * t, (R() - 0.5) * 0.05]; }
    const k = (R() * sizes[L]) | 0, [x, y, z] = onSphere(R), r = 0.17 * Math.cbrt(R());
    return [(L - 2) * 1.6 + x * r, (k - (sizes[L] - 1) / 2) * 0.62 + y * r, z * r]; },
  // 5 stack: everything tied into one knot
  (R) => { const t = R() * TAU, r = 1.25 + 0.55 * Math.cos(3 * t), u = R() * TAU, w = 0.22 * Math.sqrt(R());
    return [r * Math.cos(2 * t) * 1.25 + Math.cos(u) * w, r * Math.sin(2 * t) * 1.25 + Math.sin(u) * w, 0.77 * Math.sin(3 * t) + Math.cos(u * 1.7) * w]; },
  // 6 contact: an open portal
  (R) => { const t = R() * TAU, band = R() < 0.85, rr = band ? 2.6 + (R() - 0.5) * 0.35 : 2.6 * Math.sqrt(R()) * 0.9;
    return [Math.cos(t) * rr, Math.sin(t) * rr, (R() - 0.5) * (band ? 0.35 : 0.1)]; },
];
// Where the cloud sits (x, y in world units), how bright it is, and its colours, per chapter.
const layout = [
  { x: 2.6, y: 0, a: 0.32, c: ["#5eead4", "#818cf8"] },
  { x: 2.4, y: 0.2, a: 0.62, c: ["#64e6ff", "#b5adff"] },
  { x: 3.6, y: 0, a: 0.5, c: ["#65f7cb", "#8b9bff"] },
  { x: 0, y: -1.6, a: 0.42, c: ["#a68aff", "#5eead4"] },
  { x: 3.4, y: 1.2, a: 0.3, c: ["#68f4db", "#60a5fa"] },
  { x: 3.1, y: 0, a: 0.6, c: ["#80c9ff", "#c4b5fd"] },
  { x: 2.6, y: 0, a: 0.75, c: ["#5eead4", "#a78bfa"] },
];

const vert = /* glsl */`
uniform float uTime, uMorph, uSize, uPixel;
uniform vec3 uMouse;
attribute vec3 aS1, aS2, aS3, aS4, aS5, aS6;
attribute float aRand;
varying float vRand, vDepth, vGlow;
float step01(float k){ return smoothstep(0.0, 1.0, clamp(uMorph - k, 0.0, 1.0)); }
void main(){
  vec3 p = position;
  p = mix(p, aS1, step01(0.0));
  p = mix(p, aS2, step01(1.0));
  vec3 w = aS3; w.y = sin(w.x * 0.9 + uTime * 0.9) * 0.45 + cos(w.z * 1.3 + uTime * 0.7) * 0.35;
  p = mix(p, w, step01(2.0));
  p = mix(p, aS4, step01(3.0));
  p = mix(p, aS5, step01(4.0));
  p = mix(p, aS6, step01(5.0));
  p += 0.04 * vec3(sin(uTime * 0.8 + aRand * 40.0), cos(uTime * 0.7 + aRand * 31.0), sin(uTime * 0.6 + aRand * 17.0));
  vec4 world = modelMatrix * vec4(p, 1.0);
  vec3 d = world.xyz - uMouse;
  float f = smoothstep(1.6, 0.0, length(d.xy));
  world.xyz += normalize(d + 0.0001) * f * 0.55;
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  // signals: a pulse travels through the cloud so it reads as "alive"
  vGlow = pow(0.5 + 0.5 * sin(uTime * 1.6 - p.x * 1.4 + aRand * 2.0), 8.0);
  gl_PointSize = uSize * uPixel * (0.55 + aRand * 0.9) * (1.0 + f * 1.4 + vGlow * 0.6) / -mv.z;
  vRand = aRand; vDepth = -mv.z;
}`;
const frag = /* glsl */`
uniform vec3 uColA, uColB;
uniform float uAlpha;
varying float vRand, vDepth, vGlow;
void main(){
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.0, r);
  a = a * a * (0.35 + 0.65 * smoothstep(13.0, 4.0, vDepth));
  vec3 col = mix(uColA, uColB, smoothstep(0.25, 0.95, vRand)) + vGlow * 0.35;
  gl_FragColor = vec4(col * (0.7 + a * 0.9), a * uAlpha);
}`;

function start() {
  const canvas = document.createElement("canvas");
  canvas.id = "world";
  canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { return; }
  if (!renderer.getContext()) return;
  document.getElementById("atmosphere").after(canvas);

  const mobile = innerWidth < 700 || matchMedia("(pointer:coarse)").matches;
  const pixel = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75);
  renderer.setPixelRatio(pixel);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  const N = mobile ? 2600 : 6500, geo = new THREE.BufferGeometry();
  shapes.forEach((fn, i) => geo.setAttribute(i ? "aS" + i : "position", new THREE.BufferAttribute(fill(N, i + 1, fn), 3)));
  const rnd = new Float32Array(N), R = rand(99);
  for (let i = 0; i < N; i++) rnd[i] = R();
  geo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 9);
  const u = {
    uTime: { value: 0 }, uMorph: { value: 0 }, uSize: { value: mobile ? 34 : 30 }, uPixel: { value: pixel }, uAlpha: { value: 0 },
    uMouse: { value: new THREE.Vector3(99, 99, 0) }, uColA: { value: new THREE.Color(layout[0].c[0]) }, uColB: { value: new THREE.Color(layout[0].c[1]) },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const group = new THREE.Group();
  group.add(new THREE.Points(geo, mat));
  scene.add(group);

  let chapter = 0, target = layout[0];
  const colA = new THREE.Color(target.c[0]), colB = new THREE.Color(target.c[1]);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), far = new THREE.Vector3(99, 99, 0), ndc = new THREE.Vector2();
  let narrow = false;
  function resize() {
    const w = innerWidth, h = innerHeight;
    narrow = w < 900;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 700 ? 12.5 : w < 1100 ? 9.5 : 8.5;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);
  addEventListener("chapter", (e) => {
    chapter = Math.max(0, Math.min(layout.length - 1, e.detail | 0));
    target = layout[chapter]; colA.set(target.c[0]); colB.set(target.c[1]);
  });
  addEventListener("pointermove", (e) => {
    mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = -(e.clientY / innerHeight) * 2 + 1; mouse.on = e.pointerType === "mouse";
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { mouse.on = false; });

  const clock = new THREE.Clock();
  let t = 0;
  // This is a backdrop, so it gives way when the device can't keep up. Every step down draws
  // fewer pixels or fewer frames, and leaves the time to whatever the visitor is looking at.
  const steps = [[pixel, 1], [Math.min(pixel, 1), 2], [0.7, 3], [0.6, 4]];
  let step = 0, seen = 0, late = 0, before = 0, tick = 0;
  function pace(now) {
    const gap = now - before; before = now;
    if (now < 3000 || gap > 250 || step === steps.length - 1) return;
    seen++; if (gap > 21) late++;
    if (seen < 60) return;
    if (late > 24) {
      const ratio = steps[++step][0];
      renderer.setPixelRatio(ratio); u.uPixel.value = ratio; resize();
    }
    seen = late = 0;
  }
  function frame(now = 0) {
    requestAnimationFrame(frame);
    if (document.hidden || document.querySelector("dialog[open]")) return;
    pace(now);
    if (window.modelTurning || ++tick % steps[step][1]) return;
    const still = typeof reduced !== "undefined" && reduced;
    const dt = Math.min(clock.getDelta(), 0.1);
    if (!still) t += dt;
    u.uTime.value = t;
    // morph toward the chapter; reduced motion snaps instead of travelling
    u.uMorph.value = still ? chapter : u.uMorph.value + (chapter - u.uMorph.value) * Math.min(1, dt * 2.2);
    const k = still ? 1 : Math.min(1, dt * 3);
    u.uAlpha.value += ((narrow ? target.a * 0.55 : target.a) - u.uAlpha.value) * k;
    group.position.x += ((narrow ? 0 : target.x) - group.position.x) * k;
    group.position.y += (target.y - group.position.y) * k;
    mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
    if (chapter === 4) { // the network faces the viewer and sways a little
      const face = Math.round(group.rotation.y / TAU) * TAU + (still ? 0 : Math.sin(t * 0.4) * 0.35);
      group.rotation.y += (face - group.rotation.y) * k;
    } else if (!still) group.rotation.y += dt * (chapter === 3 ? 0.03 : 0.09);
    group.rotation.x += ((mouse.y * 0.2 + (chapter === 3 ? 0.5 : 0)) - group.rotation.x) * 0.04;
    camera.position.x += (mouse.x * 0.6 - camera.position.x) * 0.04;
    camera.position.y += (mouse.y * 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    if (mouse.on && !still) { ndc.set(mouse.x, mouse.y); ray.setFromCamera(ndc, camera); if (ray.ray.intersectPlane(plane, hit)) u.uMouse.value.lerp(hit, 0.2); }
    else u.uMouse.value.lerp(far, 0.05);
    u.uColA.value.lerp(colA, 0.04); u.uColB.value.lerp(colB, 0.04);
    renderer.render(scene, camera);
  }
  frame();
  window.glWorld = true;
  window.dispatchEvent(new Event("glworld"));
}

// Skip on data-saver connections; the 2D field covers those.
if (!(navigator.connection && navigator.connection.saveData)) start();
