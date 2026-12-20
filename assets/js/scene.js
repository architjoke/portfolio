// Particle "union" scene: one cloud of points that morphs between six shapes,
// one per chapter of the page. Morph progress, colours and the mouse are all
// shader uniforms, so the CPU only updates a handful of numbers per frame.
import * as THREE from "../vendor/three.module.min.js";

const TAU = Math.PI * 2;

function rand(seed) {            // small deterministic PRNG so shapes look the same on every load
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ---- shape generators: each fills a Float32Array of n*3 ----
function sphereNetwork(n, r) {   // 0 hero: a glowing node graph on a sphere shell + core
  const a = new Float32Array(n * 3), R = rand(1);
  for (let i = 0; i < n; i++) {
    const shell = R() < 0.78;
    const u = R() * 2 - 1, t = R() * TAU, k = Math.sqrt(1 - u * u);
    const rr = shell ? r * (0.96 + R() * 0.08) : r * Math.cbrt(R()) * 0.55;
    a.set([k * Math.cos(t) * rr, u * rr, k * Math.sin(t) * rr], i * 3);
  }
  return a;
}
function twoClusters(n) {        // 1 about: "ai" and "systems" sets, a bridge of points between them
  const a = new Float32Array(n * 3), R = rand(2);
  for (let i = 0; i < n; i++) {
    const g = R();
    if (g < 0.1) {               // bridge = the union edge
      const t = R();
      a.set([-2.2 + 4.4 * t, Math.sin(t * Math.PI) * 0.9 + (R() - 0.5) * 0.15, (R() - 0.5) * 0.15], i * 3);
    } else {
      const cx = g < 0.55 ? -2.3 : 2.3;
      const u = R() * 2 - 1, t = R() * TAU, k = Math.sqrt(1 - u * u), rr = 1.35 * Math.cbrt(R());
      a.set([cx + k * Math.cos(t) * rr, u * rr, k * Math.sin(t) * rr], i * 3);
    }
  }
  return a;
}
function helix(n) {              // 2 experience: a double helix, a timeline that keeps climbing
  const a = new Float32Array(n * 3), R = rand(3);
  for (let i = 0; i < n; i++) {
    const t = R(), strand = R() < 0.5 ? 0 : Math.PI, ang = t * TAU * 3 + strand;
    const rung = R() < 0.12, j = (R() - 0.5) * 0.12;
    const rad = rung ? 1.6 * (R() * 2 - 1) : 1.6;
    a.set([Math.cos(ang) * rad + j, (t - 0.5) * 7, Math.sin(ang) * rad + j], i * 3);
  }
  return a;
}
function wavePlane(n) {          // 3 work: a terrain of output, height animated in the shader
  const a = new Float32Array(n * 3), side = Math.ceil(Math.sqrt(n)), R = rand(4);
  for (let i = 0; i < n; i++) {
    const x = (i % side) / side - 0.5, z = Math.floor(i / side) / side - 0.5;
    a.set([x * 11 + (R() - 0.5) * 0.04, 0, z * 7 + (R() - 0.5) * 0.04], i * 3);
  }
  return a;
}
function torusKnot(n) {          // 4 skills: everything tied into one knot
  const a = new Float32Array(n * 3), R = rand(5), p = 2, q = 3;
  for (let i = 0; i < n; i++) {
    const t = R() * TAU, r = 1.25 + 0.55 * Math.cos(q * t);
    const cx = r * Math.cos(p * t), cy = r * Math.sin(p * t), cz = 0.55 * Math.sin(q * t);
    const u = R() * TAU, w = 0.22 * Math.sqrt(R());
    a.set([cx * 1.25 + Math.cos(u) * w, cy * 1.25 + Math.sin(u) * w, cz * 1.4 + Math.cos(u * 1.7) * w], i * 3);
  }
  return a;
}
function ring(n) {               // 5 contact: an open portal
  const a = new Float32Array(n * 3), R = rand(6);
  for (let i = 0; i < n; i++) {
    const t = R() * TAU, band = R() < 0.85, rr = band ? 2.6 + (R() - 0.5) * 0.35 : 2.6 * Math.sqrt(R()) * 0.9;
    a.set([Math.cos(t) * rr, Math.sin(t) * rr, (R() - 0.5) * (band ? 0.35 : 0.1)], i * 3);
  }
  return a;
}

const vert = /* glsl */`
uniform float uTime, uMorph, uSize, uPixel;
uniform vec3 uMouse;
attribute vec3 aS1, aS2, aS3, aS4, aS5;
attribute float aRand;
varying float vRand, vDepth;
void main(){
  vec3 p = position;
  p = mix(p, aS1, smoothstep(0.0, 1.0, clamp(uMorph - 0.0, 0.0, 1.0)));
  p = mix(p, aS2, smoothstep(0.0, 1.0, clamp(uMorph - 1.0, 0.0, 1.0)));
  vec3 w = aS3; w.y = sin(w.x * 0.9 + uTime * 0.9) * 0.45 + cos(w.z * 1.3 + uTime * 0.7) * 0.35 - 0.6;
  p = mix(p, w,   smoothstep(0.0, 1.0, clamp(uMorph - 2.0, 0.0, 1.0)));
  p = mix(p, aS4, smoothstep(0.0, 1.0, clamp(uMorph - 3.0, 0.0, 1.0)));
  p = mix(p, aS5, smoothstep(0.0, 1.0, clamp(uMorph - 4.0, 0.0, 1.0)));
  // gentle breathing so it never sits still
  p += 0.04 * vec3(sin(uTime * 0.8 + aRand * 40.0), cos(uTime * 0.7 + aRand * 31.0), sin(uTime * 0.6 + aRand * 17.0));
  vec4 world = modelMatrix * vec4(p, 1.0);
  // cursor repulsion (in world space, on the plane the mouse ray hits)
  vec3 d = world.xyz - uMouse;
  float f = smoothstep(1.6, 0.0, length(d.xy));
  world.xyz += normalize(d + 0.0001) * f * 0.55;
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixel * (0.55 + aRand * 0.9) * (1.0 + f * 1.4) / -mv.z;
  vRand = aRand; vDepth = -mv.z;
}`;
const frag = /* glsl */`
uniform vec3 uColA, uColB;
varying float vRand, vDepth;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.0, r);
  a = a * a * (0.35 + 0.65 * smoothstep(12.0, 4.0, vDepth));
  vec3 col = mix(uColA, uColB, smoothstep(0.25, 0.95, vRand));
  gl_FragColor = vec4(col * (0.7 + a * 0.9), a);
}`;

export function createScene(canvas, { mobile = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;

  const pixel = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
  renderer.setPixelRatio(pixel);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, mobile ? 11 : 8.5);

  const N = mobile ? 2600 : 6500;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(sphereNetwork(N, 2.4), 3));
  geo.setAttribute("aS1", new THREE.BufferAttribute(twoClusters(N), 3));
  geo.setAttribute("aS2", new THREE.BufferAttribute(helix(N), 3));
  geo.setAttribute("aS3", new THREE.BufferAttribute(wavePlane(N), 3));
  geo.setAttribute("aS4", new THREE.BufferAttribute(torusKnot(N), 3));
  geo.setAttribute("aS5", new THREE.BufferAttribute(ring(N), 3));
  const rnd = new Float32Array(N), R = rand(9);
  for (let i = 0; i < N; i++) rnd[i] = R();
  geo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);

  const uniforms = {
    uTime: { value: 0 }, uMorph: { value: 0 }, uSize: { value: mobile ? 34 : 30 }, uPixel: { value: pixel },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uColA: { value: new THREE.Color("#2dd4bf") }, uColB: { value: new THREE.Color("#a78bfa") },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat);
  const group = new THREE.Group();
  group.add(points);
  scene.add(group);

  // state the page drives
  const state = { morph: 0, offsetX: 0, offsetY: 0, spin: 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  const colA = new THREE.Color("#2dd4bf"), colB = new THREE.Color("#a78bfa");

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 700 ? 12 : w < 1100 ? 9.5 : 8.5;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    mouse.active = e.pointerType === "mouse";
  }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.active = false; });

  const clock = new THREE.Clock();
  let running = true, raf = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    uniforms.uTime.value = t;
    uniforms.uMorph.value = state.morph;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    // whole cloud drifts, and tilts toward the cursor for parallax
    group.rotation.y += dt * (0.08 + state.spin);
    group.rotation.x += ((mouse.y * 0.25 + (state.morph > 2.5 && state.morph < 3.5 ? 0.55 : 0)) - group.rotation.x) * 0.04;
    group.position.x += (state.offsetX - group.position.x) * 0.05;
    group.position.y += (state.offsetY - group.position.y) * 0.05;
    camera.position.x += (mouse.x * 0.6 - camera.position.x) * 0.04;
    camera.position.y += (mouse.y * 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    if (mouse.active) {
      ndc.set(mouse.x, mouse.y);
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) uniforms.uMouse.value.lerp(hit, 0.2);
    } else uniforms.uMouse.value.lerp(new THREE.Vector3(99, 99, 0), 0.05);

    uniforms.uColA.value.lerp(colA, 0.04);
    uniforms.uColB.value.lerp(colB, 0.04);
    renderer.render(scene, camera);
  }
  frame();
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) clock.getDelta();
  });

  return {
    state,
    setColors(a, b) { colA.set(a); colB.set(b); },
    dispose() { cancelAnimationFrame(raf); geo.dispose(); mat.dispose(); renderer.dispose(); },
  };
}
