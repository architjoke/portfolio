// Project artwork for Selected work. Six models share one set of materials,
// one light rig and one camera, so the gallery reads as a single family.
// The stills in assets/img/work are frames of these scenes (tools/render-work.html).
import * as T from "../vendor/three.module.min.js";

const { sin, cos, PI, hypot, floor, min, max, abs } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const random = seed => () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
const V = (x, y, z) => new T.Vector3(x, y, z);

export const accents = { road: "#ffb866", intent: "#a99bff", exam: "#74c6ff", quake: "#ff8468", carbon: "#68f4db", gan: "#f2a5da" };
// The moment each still captures. A live preview starts from the same frame.
export const poses = { road: 1.2, intent: 2.1, exam: 2.4, quake: 1.7, carbon: 2.6, gan: 3.45 };

/* ---------------------------------------------------------------- materials */
const metal = (color, roughness = .36, metalness = .9) => new T.MeshStandardMaterial({ color, roughness, metalness });
const matte = (color, roughness = .8) => metal(color, roughness, .08);
const lit = (color, opacity = 1) => new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, toneMapped: false, side: T.DoubleSide });
const glass = (color = "#bfe9ff", opacity = .14) => new T.MeshPhysicalMaterial({ color, opacity, transparent: true, roughness: .06, metalness: 0, clearcoat: 1, depthWrite: false, side: T.DoubleSide });

function canvasTexture(w, h, paint) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  paint(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
let flare;
function glow(color, size, opacity = .6) {
  flare ||= canvasTexture(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, a] of [[0, 1], [.12, .55], [.35, .17], [.65, .04], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`);
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const s = new T.Sprite(new T.SpriteMaterial({ map: flare, color, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  s.scale.setScalar(size);
  return s;
}

/* ----------------------------------------------------------------- geometry */
function roundedShape(w, d, r) {
  const s = new T.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0);
  s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, PI / 2);
  s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, PI / 2, PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5);
  return s;
}
// Extruded along z, centred, with a small machined bevel.
function plate(w, h, thick, r = .3, bevel = .04) {
  const g = new T.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, r), { depth: thick - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
  return g.translate(0, 0, -(thick - bevel * 2) / 2);
}
const slab = (w, d, h, r, bevel) => plate(w, d, h, r, bevel).rotateX(-PI / 2);
function mesh(geometry, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new T.Mesh(geometry, material);
  m.position.set(x, y, z); m.castShadow = shadow && !material.transparent; m.receiveShadow = shadow;
  return m;
}
const tube = (points, r, material) => mesh(new T.TubeGeometry(points.length > 2 ? new T.CatmullRomCurve3(points, false, "catmullrom", .08) : new T.LineCurve3(...points), points.length > 2 ? 80 : 1, r, 8), material, 0, 0, 0, false);
const UP = V(0, 1, 0);
function link(m, a, b) {
  const d = b.clone().sub(a), l = d.length();
  m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, l, 1);
  m.quaternion.setFromUnitVectors(UP, d.divideScalar(l));
}
// Thin rounded outline lying flat, used as an engraved light line.
function outline(w, d, r, y, material, width = .035) {
  const s = roundedShape(w, d, r);
  s.holes.push(roundedShape(w - width * 2, d - width * 2, max(.01, r - width)));
  return mesh(new T.ShapeGeometry(s, 12).rotateX(-PI / 2), material, 0, y, 0, false);
}
function brackets(w, h, len, width, material) {
  const g = new T.Group();
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    g.add(mesh(new T.BoxGeometry(len, width, width), material, x * (w - len) / 2, 0, z * h / 2, false));
    g.add(mesh(new T.BoxGeometry(width, width, len), material, x * w / 2, 0, z * (h - len) / 2, false));
  }
  return g;
}
// The shared base: two machined plates with a light line between them.
function plinth(group, accent, w = 11, d = 11) {
  group.add(mesh(slab(w + .5, d + .5, .34, .7), metal("#141d29", .34), 0, -.75, 0));
  group.add(mesh(slab(w + .12, d + .12, .07, .6, .01), lit(accent, .85), 0, -.54, 0, false));
  group.add(mesh(slab(w, d, .5, .6), metal("#111a26", .46), 0, -.25, 0));
  const pin = new T.CylinderGeometry(.13, .13, .05, 24), steel = metal("#a9bccd", .22, 1);
  for (const x of [-1, 1]) for (const z of [-1, 1]) group.add(mesh(pin, steel, x * (w / 2 - .5), .01, z * (d / 2 - .5)));
}
// Rectangular ground whose relief fades out at the edges, so it can sit on a block.
function terrain(w, d, nx, nz, height, tint) {
  const g = new T.PlaneGeometry(w, d, nx, nz).rotateX(-PI / 2), p = g.attributes.position;
  const colors = new Float32Array(p.count * 3), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), edge = smooth(0, .8, min(w / 2 - abs(x), d / 2 - abs(z)));
    const y = height(x, z) * edge;
    p.setY(i, y); tint(c, x, z, y); c.toArray(colors, i * 3);
  }
  g.setAttribute("color", new T.BufferAttribute(colors, 3)); g.computeVertexNormals();
  return g;
}
function instances(geometry, material, count) {
  const m = new T.InstancedMesh(geometry, material, count);
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  return m;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d).translate(0, h / 2, 0);

/* ------------------------------------------------------------------- scenes */
const scenes = {
  // Two photos of one pothole. Matched features pull the second photo into register.
  road(g, accent, textures) {
    const W = 11.6, D = 7.2, hole = (x, z) => {
      const a = Math.atan2(z / .72, x), r = hypot(x, z / .72);
      return r / (1.75 + .2 * sin(a * 3 + 1) + .12 * sin(a * 7) + .07 * sin(a * 13 + 2));
    };
    const depth = (x, z) => {
      const h = hole(x, z), rough = sin(x * 9 + z * 4) * sin(z * 11 - x * 3);
      return -.62 * smooth(1.04, .62, h) + rough * (h < .95 ? .035 : .006) + .05 * smooth(1.3, 1.04, h) * (h > 1 ? 1 : 0);
    };
    const top = mesh(terrain(W, D, 260, 170, depth, (c, x, z, y) => c.setScalar(1 - .82 * smooth(-.02, -.4, y))),
      new T.MeshStandardMaterial({ map: textures.asphalt, vertexColors: true, roughness: .82, metalness: .12, color: "#c9d2dc" }), 0, 1.5, 0);
    g.add(top);
    const wall = (h, color, y, rough = .9) => {
      const b = new T.BoxGeometry(W, h, D);
      b.setIndex([...b.index.array].filter((_, i) => floor(i / 6) !== 2)); // open top
      g.add(mesh(b, matte(color, rough), 0, y, 0));
    };
    wall(.7, "#1c232c", 1.15);
    g.add(mesh(new T.BoxGeometry(W, .5, D), matte("#4b4a48"), 0, .5, 0), mesh(new T.BoxGeometry(W, .3, D), matte("#2b2624"), 0, .05, 0));
    const r = random(9), stones = instances(new T.DodecahedronGeometry(.09), matte("#8b8780"), 520), m = new T.Matrix4(), q = new T.Quaternion();
    for (let i = 0; i < 520; i++) {
      const front = i % 2, s = .5 + r() * 1.1;
      q.setFromEuler(new T.Euler(r() * 6, r() * 6, 0));
      m.compose(front ? V((r() - .5) * W, .3 + r() * .42, D / 2) : V(W / 2, .3 + r() * .42, (r() - .5) * D), q, V(s, s, s));
      stones.setMatrixAt(i, m);
    }
    g.add(stones);
    const water = mesh(new T.CircleGeometry(1.32, 48).rotateX(-PI / 2), metal("#7d9db8", .1, .9), .05, 1.2, .02); water.scale.z = .68;
    g.add(water);
    plinth(g, accent, 12.6, 8.2);
    const mark = lit(accent), soft = lit(accent, .09);
    const frame = brackets(4.7, 3.5, .8, .07, mark); frame.position.y = 1.58; g.add(frame);
    g.add(mesh(new T.PlaneGeometry(4.7, 3.5).rotateX(-PI / 2), soft, 0, 1.57, 0, false));
    const photo = new T.Group(); photo.position.y = 4.9;
    photo.add(mesh(slab(6, 4.5, .1, .22, .02), glass("#cfe9ff", .13)));
    photo.add(outline(6, 4.5, .22, .06, lit("#dff4ff", .9), .05), brackets(4.7, 3.5, .8, .06, mark));
    const rim = [];
    for (let i = 0; i <= 90; i++) {
      const a = i / 90 * 2 * PI; let k = 1;
      while (hole(cos(a) * k, sin(a) * k * .72) < 1) k += .02;
      rim.push(V(cos(a) * k, .07, sin(a) * k * .72));
    }
    photo.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rim, true), 160, .035, 6), lit("#eefaff"), 0, 0, 0, false));
    g.add(photo);
    const points = [[-2, -1.4], [-.6, -1.55], [1.3, -1.45], [2.1, -.4], [2, 1.2], [.5, 1.5], [-1.2, 1.45], [-2.15, .4]];
    const ball = new T.SphereGeometry(.075, 16, 12), rod = new T.CylinderGeometry(.014, .014, 1, 6), beam = lit(accent, .5), white = lit("#ffffff");
    const links = points.map(([x, z]) => {
      const a = mesh(ball, mark, x, 1.6, z, false), b = mesh(ball, white, x, .05, z, false), l = mesh(rod, beam, 0, 0, 0, false);
      g.add(a, l); photo.add(b);
      return { a, b, l };
    });
    const end = V(0, 0, 0);
    return t => {
      const off = .5 + .5 * cos(t * .8);
      photo.rotation.set(.05 * off, .3 * off, -.04 * off); photo.position.set(.5 * off, 4.9 + .12 * sin(t), -.35 * off);
      photo.updateMatrix();
      for (const { a, b, l } of links) link(l, a.position, end.copy(b.position).applyMatrix4(photo.matrix));
    };
  },

  // Four channels feed one building. The brightest room is the student to call first.
  intent(g, accent) {
    plinth(g, accent, 11.4, 10.4);
    const tower = new T.Group(); tower.position.set(2.75, 0, -2.45); g.add(tower);
    const S = 4.2, floors = 6, F = 1.02, H = floors * F;
    tower.add(mesh(slab(S + .7, S + .7, .22, .2), metal("#2a3749", .3), 0, .11, 0));
    tower.add(mesh(new T.BoxGeometry(S - .35, H, S - .35), metal("#0c131d", .3, .5), 0, H / 2 + .2, 0));
    const deck = slab(S, S, .13, .14, .02), steel = metal("#8b9db1", .28, 1);
    for (let i = 0; i <= floors; i++) tower.add(mesh(deck, steel, 0, .24 + i * F, 0));
    const post = box(.09, H, .09);
    for (const u of [-1, -1 / 3, 1 / 3, 1]) {
      tower.add(mesh(post, steel, u * (S / 2 - .1), .2, S / 2 - .1), mesh(post, steel, S / 2 - .1, .2, u * (S / 2 - .1)));
    }
    tower.add(mesh(slab(1.5, 1.1, .5, .1), metal("#3a4a5e", .4), -.6, H + .5, -.4), mesh(slab(.7, .7, .3, .08), metal("#3a4a5e", .4), 1, H + .4, .6));
    const rooms = instances(new T.PlaneGeometry(1.1, .74), lit("#ffffff"), floors * 6), m = new T.Matrix4(), q = new T.Quaternion(), r = random(31), score = [];
    for (let i = 0; i < floors * 6; i++) {
      const side = i % 2, col = floor(i / 2) % 3, y = .24 + (floor(i / 6) + .5) * F, u = (col - 1) * 1.33;
      q.setFromAxisAngle(UP, side ? PI / 2 : 0);
      m.compose(side ? V(S / 2 - .16, y, u) : V(u, y, S / 2 - .16), q, V(1, 1, 1));
      rooms.setMatrixAt(i, m); score.push(r() ** 2.2 * .5);
    }
    rooms.castShadow = rooms.receiveShadow = false; tower.add(rooms);
    const pick = 26, halo = glow(accent, 4.2, .75); score[pick] = 1; // fifth floor, middle column
    halo.position.set(0, .24 + 4.5 * F, S / 2 + .15); tower.add(halo);
    const selected = brackets(1.36, 1, .28, .05, lit("#ffffff")); selected.rotation.x = PI / 2; selected.position.set(0, .24 + 4.5 * F, S / 2 + .06); tower.add(selected);
    const icon = paint => canvasTexture(256, 256, c => { c.strokeStyle = c.fillStyle = "#f3f2ff"; c.lineWidth = 11; c.lineCap = c.lineJoin = "round"; paint(c); });
    const icons = [
      icon(c => { c.beginPath(); c.roundRect(48, 62, 160, 132, 14); c.moveTo(48, 100); c.lineTo(208, 100); c.stroke(); for (const x of [68, 88]) { c.beginPath(); c.arc(x, 81, 5, 0, 7); c.fill(); } }),
      icon(c => { c.beginPath(); c.roundRect(46, 58, 164, 112, 34); c.stroke(); c.beginPath(); c.moveTo(82, 170); c.lineTo(74, 206); c.lineTo(116, 171); c.stroke(); for (const x of [94, 128, 162]) { c.beginPath(); c.arc(x, 114, 8, 0, 7); c.fill(); } }),
      icon(c => { c.beginPath(); c.arc(128, 92, 34, 0, 7); c.stroke(); c.beginPath(); c.moveTo(62, 202); c.bezierCurveTo(66, 134, 190, 134, 194, 202); c.closePath(); c.stroke(); }),
      icon(c => { [26, 60, 104, 48, 82, 34].forEach((h, i) => { c.beginPath(); c.moveTo(53 + i * 30, 128 - h / 2); c.lineTo(53 + i * 30, 128 + h / 2); c.stroke(); }); })
    ];
    const tile = plate(1.72, 1.72, .26, .28), frame = plate(1.8, 1.8, .1, .3), dark = metal("#253449", .3, .6), line = lit(accent, .85), pulses = [];
    icons.forEach((map, i) => {
      const z = -2.75 + i * 2.25, x = -4.3, t = new T.Group(); t.position.set(x, 1.12, z); t.rotation.y = PI / 2 - .32;
      t.add(mesh(tile, dark), mesh(frame, line, 0, 0, -.13, false));
      t.add(mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }), 0, 0, .14, false));
      g.add(t, mesh(slab(1.1, 2, .2, .12), metal("#33435a", .3), x, .1, z));
      const into = -3.55 + i * .72, bend = -2 + (3 - i) * .42;
      const path = [V(x + .6, .05, z), V(bend - .35, .05, z), V(bend, .05, z + (into - z) * .1), V(bend + .45, .05, into - (into - z) * .1), V(bend + .8, .05, into), V(.6, .05, into)];
      g.add(tube(path, .035, line));
      const curve = new T.CatmullRomCurve3(path, false, "catmullrom", .08);
      for (let k = 0; k < 2; k++) {
        const p = new T.Group(); p.add(mesh(new T.SphereGeometry(.085, 14, 10), lit("#ffffff"), 0, 0, 0, false), glow(accent, 1.15, .9));
        g.add(p); pulses.push({ p, curve, o: k / 2 + i * .17 });
      }
    });
    // The four parts of the score: readiness, fit, engagement and urgency.
    const track = slab(5.1, .42, .1, .19, .01), bars = [.92, .74, .83, .58].map((v, i) => {
      const z = 1.65 + i * .82; g.add(mesh(track, metal("#0d1520", .5, .5), 2.1, .06, z));
      const b = mesh(slab(1, .3, .12, .13, .01).translate(.5, 0, 0), i ? lit(accent, .9) : lit("#f1eeff"), -.38, .13, z, false); g.add(b);
      return { b, v };
    });
    const c = new T.Color(), low = new T.Color("#141c2b"), warm = new T.Color("#6f66b8"), bright = new T.Color("#e9e5ff");
    return t => {
      for (const { p, curve, o } of pulses) curve.getPointAt((t * .22 + o) % 1, p.position);
      score.forEach((s, i) => {
        const v = i === pick ? 1 : clamp(s + .13 * sin(t * .9 + i * 2.4));
        c.copy(low).lerp(warm, clamp(v * 1.7)); if (i === pick) c.copy(bright);
        rooms.setColorAt(i, c);
      });
      rooms.instanceColor.needsUpdate = true;
      bars.forEach(({ b, v }, i) => { b.scale.x = 4.95 * (v + .025 * sin(t * 1.3 + i * 1.7)); });
      halo.material.opacity = .62 + .16 * sin(t * 2.2);
    };
  },

  // A timed gate. One attempt passes and is scored; its duplicate waits outside.
  exam(g, accent) {
    plinth(g, accent, 13, 7.4);
    const R = 2.95, steel = metal("#a5b7c8", .2, 1), dark = metal("#131c29", .28, .85);
    const gate = new T.Group(); gate.position.set(0, R + .62, 0); gate.rotation.y = PI / 2; g.add(gate);
    gate.add(mesh(new T.TorusGeometry(R, .2, 24, 120), dark), mesh(new T.TorusGeometry(R + .24, .06, 14, 140), steel), mesh(new T.TorusGeometry(R - .23, .035, 10, 120), lit(accent), 0, 0, 0, false));
    g.add(mesh(slab(1.5, 3.6, .5, .2), dark, 0, .25, 0), mesh(slab(1, 2.8, .26, .16), steel, 0, .6, 0));
    const ticks = instances(new T.BoxGeometry(.06, .27, .46), lit("#ffffff"), 60), m = new T.Matrix4(), q = new T.Quaternion(), Z = V(0, 0, 1);
    for (let i = 0; i < 60; i++) {
      const a = PI / 2 - i / 60 * 2 * PI;
      q.setFromAxisAngle(Z, a - PI / 2); m.compose(V(cos(a) * R, sin(a) * R, 0), q, V(i % 5 ? 1 : 1.9, 1, 1)); ticks.setMatrixAt(i, m);
    }
    ticks.castShadow = false; gate.add(ticks);
    const film = mesh(new T.CircleGeometry(R - .25, 80), glass(accent, .07), 0, 0, 0, false); gate.add(film);
    for (const z of [-1.05, 1.05]) g.add(mesh(new T.BoxGeometry(12, .14, .14), steel, 0, .1, z));
    const sheet = done => canvasTexture(384, 512, (c, w, h) => {
      c.fillStyle = done ? "#e9f4fb" : "#dbe7f1"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#203247"; c.fillRect(40, 44, 150, 16); c.fillStyle = "#8ba0b4"; c.fillRect(40, 74, 220, 9);
      for (let j = 0; j < 7; j++) {
        c.fillStyle = "#7f94a8"; c.fillRect(40, 134 + j * 47, 26, 8);
        for (let i = 0; i < 4; i++) {
          c.beginPath(); c.arc(116 + i * 62, 138 + j * 47, 14, 0, 7);
          if (i === [1, 3, 0, 2, 1, 2, 0][j]) { c.fillStyle = "#1583c9"; c.fill(); } else { c.lineWidth = 3; c.strokeStyle = "#8fa4b8"; c.stroke(); }
        }
      }
      if (done) { c.fillStyle = "#1583c9"; c.beginPath(); c.arc(312, 66, 34, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 9; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(297, 67); c.lineTo(308, 79); c.lineTo(328, 54); c.stroke(); }
    });
    const card = (map, ghost) => {
      const c = new T.Group(); c.rotation.y = PI / 2;
      c.add(mesh(plate(2.4, 3.2, .12, .14, .02), ghost ? glass("#a9dcff", .2) : metal("#dce8f2", .4, .1)));
      const face = mesh(new T.PlaneGeometry(2.24, 2.99), new T.MeshStandardMaterial({ map, roughness: .5, transparent: !!ghost, opacity: ghost ? .3 : 1, depthWrite: !ghost }), 0, 0, .064);
      c.add(face);
      if (ghost) { const o = outline(2.4, 3.2, .14, 0, lit(accent, .8), .04); o.rotation.x = PI / 2; o.position.z = .07; c.add(o); }
      g.add(c); return c;
    };
    const plain = sheet(false), passed = card(sheet(true)), copy = card(plain, true), copy2 = card(plain, true);
    const dock = mesh(slab(1, 3, .24, .14), dark, 4.6, .14, 0), light = glow(accent, 6, .3); g.add(dock, light); light.position.set(4.3, 2.2, 0);
    g.add(outline(1.7, 3.5, .2, .012, lit(accent, .9), .05).translateX(4.6));
    const on = new T.Color(accent), off = new T.Color("#26364a");
    return t => {
      const p = t % 8, slide = smooth(.2, 2.4, p), y = 2.05, exit = smooth(7.2, 8, p);
      passed.position.set(-1.6 + 6.2 * slide, y + .05 * sin(t * 1.4), 0); passed.scale.setScalar(max(.001, 1 - exit));
      const bump = smooth(2.6, 3.3, p) - smooth(3.3, 4.1, p);
      copy.position.set(-2.5 + 1.1 * bump, y, 0); copy2.position.set(-4.7 + .3 * bump, y, 0);
      film.material.opacity = .06 + .24 * bump;
      const left = 60 - floor((p / 8 * 60 + 9) % 60);
      for (let i = 0; i < 60; i++) ticks.setColorAt(i, i < left ? on : off);
      ticks.instanceColor.needsUpdate = true;
    };
  },

  // A cutaway of the ground. The shallower the source, the harder the city is hit.
  quake(g, accent) {
    const S = 10.4, h = S / 2, cut = 5.3, inner = h - cut, H = 4.7;
    plinth(g, accent, 11.4, 11.4);
    // Every layer is an L, so both walls of the cut are visible.
    const layer = (y, thick, material) => {
      const s = new T.Shape([[-h, -h], [h, -h], [h, inner], [inner, inner], [inner, h], [-h, h]].map(([x, z]) => new T.Vector2(x, -z)));
      const e = new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).rotateX(-PI / 2);
      g.add(mesh(e, material, 0, y, 0));
    };
    let y = 0;
    for (const [thick, color] of [[.95, "#1b2028"], [.1, "#4a5564"], [.95, "#252c37"], [.75, "#343c49"], [.1, "#697789"], [.8, "#454b57"], [.65, "#5a5d66"]]) { layer(y, thick, matte(color, .72)); y += thick; }
    layer(y, .4, matte("#27323d", .85)); // surface at H
    const top = y + .4;
    const grid = lit("#7d93aa", .2);
    for (let i = -4; i <= 4; i += 2) {
      const cross = i > inner;
      const l = cross ? h + inner : S, c = cross ? (inner - h) / 2 : 0;
      g.add(mesh(new T.BoxGeometry(l, .02, .05), grid, c, top + .012, i, false), mesh(new T.BoxGeometry(.05, .02, l), grid, i, top + .012, c, false));
    }
    const r = random(77), blocks = [];
    for (let x = -4.75; x < 5; x += .5) for (let z = -4.75; z < 5; z += .5) {
      if ((x > inner - .3 && z > inner - .3) || r() < .16 || abs((x + 6) % 2) < .2 || abs((z + 6) % 2) < .2) continue;
      const d = hypot(x - inner, z - inner), core = Math.exp(-((x + 1.6) ** 2 + (z + 1.8) ** 2) / 5);
      blocks.push({ x, z, d, h: .25 + r() * .5 + core * (1 + r() * 2.1), o: r() * 7 });
    }
    const city = instances(box(.36, 1, .36), metal("#ffffff", .38, .35), blocks.length); g.add(city);
    const source = new T.Group(); source.add(mesh(new T.SphereGeometry(.2, 24, 18), lit("#fff2ec"), 0, 0, 0, false), glow(accent, 4.6, .95)); g.add(source);
    // Waves are drawn on the two walls and clipped to the ground.
    const planes = [new T.Plane(V(0, -1, 0), top), new T.Plane(V(0, 1, 0), 0), new T.Plane(V(-1, 0, 0), h), new T.Plane(V(0, 0, -1), h)];
    const waves = Array.from({ length: 7 }, () => {
      const material = lit(accent, .8); material.clippingPlanes = planes;
      const ring = new T.RingGeometry(.975, 1, 128, 1, -PI / 2, PI), a = mesh(ring, material, inner, 0, inner + .015, false), b = mesh(ring, material, inner + .015, 0, inner, false);
      b.rotation.y = -PI / 2; g.add(a, b);
      a.userData.noMirror = b.userData.noMirror = true;
      return { a, b, material };
    });
    const depthLine = mesh(new T.BoxGeometry(.045, 1, .045), lit("#ffffff", .75), inner + .03, 0, inner + .03, false); g.add(depthLine);
    const m = new T.Matrix4(), c = new T.Color(), far = new T.Color("#6f8296"), hot = new T.Color(accent), q = new T.Quaternion(), e = new T.Euler();
    return t => {
      const deep = 1.75 + 1.05 * (.5 - .5 * cos(t * .7)), sy = top - deep;
      source.position.set(inner + .05, sy, inner + .05);
      depthLine.scale.y = deep; depthLine.position.y = top - deep / 2;
      waves.forEach(({ a, b, material }, i) => {
        const k = (i / 7 + t * .11) % 1, s = .3 + k * 6.2;
        for (const w of [a, b]) { w.scale.setScalar(s); w.position.y = sy; }
        material.opacity = (1 - k) ** 1.2 * .95 * smooth(0, .06, k);
      });
      blocks.forEach((b, i) => {
        const power = clamp(1.72 - hypot(b.d * 1.12, deep) * .34), sway = power * .035;
        e.set(sin(t * 13 + b.o) * sway, 0, cos(t * 11 + b.o) * sway); q.setFromEuler(e);
        m.compose(V(b.x, top, b.z), q, V(1, b.h, 1)); city.setMatrixAt(i, m);
        city.setColorAt(i, c.copy(far).lerp(hot, clamp(power * 1.15 - .12)));
      });
      city.instanceMatrix.needsUpdate = city.instanceColor.needsUpdate = true;
    };
  },

  // Evidence first. Trees gain colour once the check passes over them, then a credit is minted.
  carbon(g, accent) {
    const S = 10.4, hills = (x, z) => .42 * sin(x * .62 + 1) * cos(z * .55) + .22 * sin(x * 1.3 + z) + .42;
    plinth(g, accent, 11.4, 11.4);
    g.add(mesh(new T.BoxGeometry(S, .7, S), matte("#1d232b"), 0, .35, 0), mesh(new T.BoxGeometry(S, .55, S), matte("#2d3036"), 0, .975, 0));
    g.add(mesh(terrain(S, S, 90, 90, hills, (c, x, z, y) => c.set("#16252a").lerp(new T.Color("#2c4a45"), clamp(y))), new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), 0, 1.255, 0));
    const r = random(5), trees = [];
    for (let i = 0; i < 2600 && trees.length < 330; i++) {
      const x = (r() - .5) * 9.8, z = (r() - .5) * 9.8, s = .62 + r() * .7;
      if (hypot(x - 2.3, z + .2) < 1.55 || trees.some(t => hypot(t.x - x, t.z - z) < .4)) continue;
      const edge = smooth(0, .8, S / 2 - max(abs(x), abs(z)));
      trees.push({ x, z, s, y: 1.24 + hills(x, z) * edge, a: r() * 6, tint: r() });
    }
    const leaf = matte("#ffffff", .75), tiers = [[.34, .75, .22], [.27, .65, .58], [.18, .55, .94]].map(([rad, high, up]) => instances(new T.ConeGeometry(rad, high, 9).translate(0, up + high / 2, 0), leaf, trees.length));
    const trunk = instances(new T.CylinderGeometry(.04, .055, .3, 6).translate(0, .13, 0), matte("#3c342f"), trees.length);
    const m = new T.Matrix4(), q = new T.Quaternion();
    trees.forEach((t, i) => { q.setFromAxisAngle(UP, t.a); m.compose(V(t.x, t.y, t.z), q, V(t.s, t.s * 1.12, t.s)); for (const k of [...tiers, trunk]) k.setMatrixAt(i, m); });
    g.add(...tiers, trunk);
    const scan = new T.Group(); scan.rotation.y = PI / 2; g.add(scan);
    scan.add(mesh(new T.PlaneGeometry(S + .7, 4.1), glass(accent, .1), 0, 2.05, 0, false));
    const edge = outline(S + .7, 4.1, .12, 0, lit(accent), .055); edge.rotation.x = PI / 2; edge.position.y = 2.05; scan.add(edge);
    // An ERC-1155 token as a machined hexagonal coin.
    const coin = new T.Group(), hex = (rad, h, mat) => { const c = mesh(new T.CylinderGeometry(rad, rad, h, 6), mat); c.rotation.x = PI / 2; return c; };
    const steel = metal("#e6f3f6", .24, .75);
    coin.add(hex(1.5, .26, steel), hex(1.24, .3, metal("#155a52", .32, .45)));
    for (const s of [-1, 1]) {
      const ring = mesh(new T.RingGeometry(1.09, 1.17, 6, 1, PI / 6), lit(accent), 0, 0, s * .157, false);
      const shape = new T.Shape(); shape.moveTo(-.52, -.52); shape.bezierCurveTo(-.72, .28, -.12, .68, .62, .62); shape.bezierCurveTo(.7, -.12, .26, -.72, -.52, -.52);
      const leafy = mesh(new T.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), metal("#b9fff0", .3, .3), 0, 0, s > 0 ? .15 : -.2);
      const vein = mesh(new T.BoxGeometry(1.25, .035, .03), lit("#0c2a2b"), 0, 0, s * .235, false); vein.rotation.z = PI / 4;
      coin.add(ring, leafy, vein);
    }
    g.add(coin);
    const halo = glow(accent, 7, .38), pad = mesh(new T.RingGeometry(1.02, 1.1, 64).rotateX(-PI / 2), lit(accent, .9), 2.3, 1.82, -.2, false); g.add(halo, pad);
    const beam = mesh(new T.CylinderGeometry(1, 1, 2, 48, 1, true), lit(accent, .07), 2.3, 2.8, -.2, false); g.add(beam);
    const c = new T.Color(), grey = new T.Color("#46535f"), deep = new T.Color("#1c8069"), fresh = new T.Color("#79e6bd");
    return t => {
      const x = -1.1 - 3.3 * cos((t - 2.6) * .55 + PI / 2 + .25);
      scan.position.x = x;
      trees.forEach((tree, i) => {
        c.copy(deep).lerp(fresh, tree.tint * .75).lerp(grey, 1 - smooth(-.25, .35, tree.x - x)); // the checked side
        for (const k of tiers) k.setColorAt(i, c);
      });
      for (const k of tiers) k.instanceColor.needsUpdate = true;
      coin.position.set(2.3, 5 + .14 * sin(t * 1.3), -.2); coin.rotation.y = PI / 4 + .45 * sin(t * .7 - 1.5);
      halo.position.copy(coin.position);
    };
  },

  // The real output size: 28 by 28 pixels, rising out of noise into a shirt.
  gan(g, accent) {
    g.rotation.y = PI / 4 - .12;
    plinth(g, accent, 11.6, 11.6);
    const N = 28, P = .37, n = N * P / 2, r = random(41), px = [];
    const shirt = (x, y) => {
      const a = abs(x - 13.5), body = y > 4 && y < 25 && a < 6.6 + (y - 14) * .03, sleeve = y > 3.5 && y < 14 && a < 7 + (y - 3) * .85 && a < 12.6 && y - 3 < (13.4 - a) * 1.9 + 3.6;
      if (!(body || sleeve) || (a < 3.2 && y < 5 + (3.2 - a) * .9)) return 0;
      const seam = abs(a - 6.7) < .55 && y > 7 && y < 14 ? .24 : 0, collar = a < 4.3 && y < 7.4 - a * .45 ? .16 : 0;
      const fold = .2 * abs(sin(x * .55 + y * .3)) + .12 * abs(sin(x * 1.3 - y * .45));
      return clamp(.84 - seam - collar - fold - (a < .6 && y > 6 ? .2 : 0) - (a > 5.4 ? .12 : 0));
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) px.push({ x, y, v: shirt(x, y), a: r(), b: r(), d: r() });
    const cells = instances(new T.BoxGeometry(P * .88, 1, P * .88).translate(0, .5, 0), metal("#ffffff", .46, .1), N * N); g.add(cells);
    g.add(outline(N * P + .5, N * P + .5, .2, .015, lit(accent, .8), .05));
    const wash = glow(accent, 5, .22); g.add(wash);
    const m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), dark = new T.Color("#141c29"), mid = new T.Color(accent).multiplyScalar(.5), pale = new T.Color("#f3d9ea");
    return t => {
      const front = -.25 + 1.5 * (.5 - .5 * cos(t * .62)); // training sweeps across the sample
      px.forEach((p, i) => {
        const learned = smooth(-.16, .2, front - p.x / N + (p.d - .5) * .16);
        const noise = .5 + .5 * sin(p.a * 40 + t * (1.5 + p.b * 3)), v = p.v * learned + noise * (.12 + .75 * p.b) * (1 - learned);
        m.compose(V((p.x + .5) * P - n, 0, (p.y + .5) * P - n), q, V(1, .07 + v * (1.05 + .75 * (1 - learned)), 1)); cells.setMatrixAt(i, m);
        cells.setColorAt(i, c.copy(dark).lerp(mid, clamp(v * 1.7)).lerp(pale, clamp(v * 1.9 - .72) * (.35 + .65 * learned)));
      });
      cells.instanceMatrix.needsUpdate = cells.instanceColor.needsUpdate = true;
      wash.position.set(clamp(front, -.02, 1.02) * N * P - n, .6, 0);
    };
  }
};
const views = {
  road: { y: 1.45, size: 11.8 }, intent: { y: 1.8, size: 13.2 }, exam: { y: 1.95, size: 12.3 },
  quake: { y: 2, size: 14.6 }, carbon: { y: 1.95, size: 14 }, gan: { y: -.35, size: 12.6, lift: 1.5 }
};

/* -------------------------------------------------------------------- stage */
function environment(renderer) {
  // A dark studio with three softboxes. Metals need something to reflect.
  const room = new T.Scene(); room.background = new T.Color("#070c14");
  const panel = (w, h, color, power, x, y, z) => {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
    p.position.set(x, y, z); p.lookAt(0, 0, 0); room.add(p);
  };
  panel(11, 8, "#eaf5ff", 7, -3, 10, -3); panel(4, 12, "#9ccfff", 5, -11, 3, 4); panel(3, 10, "#8ffbe6", 3.4, 11, 2, -5);
  panel(12, 3, "#c4d8ff", 3.4, 3, 3, 12); panel(12, 5, "#b8cdf0", 2.6, 12, 4, 4);
  const pmrem = new T.PMREMGenerator(renderer), map = pmrem.fromScene(room, .035).texture;
  pmrem.dispose();
  return map;
}
export function createStage(canvas = document.createElement("canvas")) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.localClippingEnabled = true; renderer.autoClear = false;
  const env = environment(renderer), built = new Map(), camera = new T.PerspectiveCamera(20, 16 / 9, 1, 200);
  let asphalt;

  async function build(id) {
    if (built.has(id)) return built.get(id);
    const accent = accents[id], scene = new T.Scene(), group = new T.Group();
    if (id === "road" && !asphalt) {
      asphalt = await new T.TextureLoader().loadAsync(new URL("../img/asphalt.webp", import.meta.url).href);
      asphalt.colorSpace = T.SRGBColorSpace; asphalt.anisotropy = 8;
    }
    scene.environment = env; scene.environmentIntensity = .9;
    scene.background = canvasTexture(640, 360, (c, w, h) => {
      c.fillStyle = "#060b14"; c.fillRect(0, 0, w, h);
      const pool = (x, y, s, color) => { const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + "00"); c.fillStyle = g; c.fillRect(0, 0, w, h); };
      pool(w * .5, h * .42, w * .55, "#16283dff"); pool(w * .74, h * .3, w * .36, accent + "1c");
    });
    const key = new T.DirectionalLight("#f2f8ff", 3.1); key.position.set(-7, 15, 6); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.radius = 5;
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
    const back = new T.DirectionalLight(accent, 1.5); back.position.set(9, 6, -10);
    const fill = new T.DirectionalLight("#9fbfe6", .75); fill.position.set(12, 5, 5);
    scene.add(key, back, fill, new T.HemisphereLight("#a9c8ea", "#0a0f18", .5), group);
    const update = scenes[id](group, accent, { asphalt });
    // Dark polished floor. The model is drawn once upside down beneath it.
    const floorMap = canvasTexture(512, 512, c => {
      const f = c.createRadialGradient(256, 256, 30, 256, 256, 256);
      f.addColorStop(0, "rgba(255,255,255,.72)"); f.addColorStop(.55, "rgba(255,255,255,.88)"); f.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = f; c.fillRect(0, 0, 512, 512);
    });
    const ground = new T.Mesh(new T.PlaneGeometry(44, 44).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: floorMap, color: "#0a121e", transparent: true, depthWrite: false }));
    ground.position.y = -.93;
    const floorScene = new T.Scene(); floorScene.add(ground);
    const only = []; group.traverse(o => { if (o.userData.noMirror) only.push(o); });
    const item = { scene, group, update, floorScene, only, spin: group.rotation.y, background: scene.background };
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
    built.set(id, item);
    return item;
  }
  function resize(w, h, ratio = 1) {
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  // px and py tilt the view with the pointer, from -1 to 1. turn is in radians.
  function render(item, id, t, px = 0, py = 0, turn = 0) {
    const v = views[id], { scene, group } = item;
    const distance = v.size / (2 * Math.tan(camera.fov * PI / 360)) * max(1, 1.5 / camera.aspect);
    const dir = V(1, .74 + (v.lift ? .55 : 0) + py * .12, 1).normalize();
    camera.position.copy(dir).multiplyScalar(distance); camera.position.y += v.y; camera.lookAt(0, v.y, 0);
    group.rotation.y = item.spin + px * .2 + turn;
    item.update(t);
    renderer.clear();
    const shown = item.only.map(o => o.visible);
    item.only.forEach(o => { o.visible = false; });
    group.scale.y = -1; group.position.y = -1.86; scene.background = item.background;
    renderer.render(scene, camera);
    group.scale.y = 1; group.position.y = 0; scene.background = null;
    item.only.forEach((o, i) => { o.visible = shown[i]; });
    renderer.clearDepth(); renderer.render(item.floorScene, camera);
    renderer.clearDepth(); renderer.render(scene, camera);
  }
  return { canvas, renderer, build, resize, render };
}
