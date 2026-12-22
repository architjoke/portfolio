"use strict";
// Draws the hero model on the graphics card. Every frame is one batch of triangles, so it keeps
// the screen's own rate while it is being turned. scene.js decides what to show and when, and
// falls back to its 2D drawing when this returns null.
window.heroGL = (canvas, art) => {
  const { sin, cos, PI, min, max, abs, hypot } = Math;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;

  const VERT = `#version 300 es
  in vec2 aPos, aUV; in vec4 aCol; in vec2 aKind;
  uniform vec2 uSize; out vec2 vUV; out vec4 vCol; flat out vec2 vKind;
  void main(){ vUV=aUV; vCol=aCol; vKind=aKind; gl_Position=vec4(aPos.x/uSize.x*2.-1.,1.-aPos.y/uSize.y*2.,0.,1.); }`;
  // Kind: 0 plain, 1 soft line, 2 disc, 3+ a texture. Colours arrive premultiplied.
  const names = ["flare", "top", "base", "chips", "rings", "logo", "gem", "name", "mask"];
  const FRAG = `#version 300 es
  precision highp float;
  in vec2 vUV; in vec4 vCol; flat in vec2 vKind; out vec4 o;
  uniform sampler2D ${names.map((_, i) => "t" + i).join(",")};
  void main(){
    vec2 dx=dFdx(vUV)*.8, dy=dFdy(vUV)*.8; float k=vKind.x, e=vKind.y;
    if(k<.5) o=vCol;
    else if(k<1.5) o=vCol*clamp(e+.5-abs(vUV.x),0.,1.)*min(1.,e*2.+.25);
    else if(k<2.5) o=vCol*clamp(e+.5-length(vUV),0.,1.);
    ${names.map((_, i) => `else if(k<${i + 3}.5) o=vCol*textureGrad(t${i},vUV,dx,dy);`).join("\n    ")}
  }`;
  const T = Object.fromEntries(names.map((n, i) => [n, i + 3]));

  /* ---------------------------------------------------------------- artwork */
  const sheet = (w, h, paint) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    paint(c.getContext("2d")); return c;
  };
  const NAME_W = 236, NAME_H = 40;
  const images = {
    flare: art.flare, top: art.top, base: art.base,
    chips: sheet(1200, 1200, c => {
      c.scale(3, 3); c.translate(200, 200);
      for (const [side, x, z, w, h] of art.chips) {
        c.save(); c.rotate(side * PI / 2);
        const g = c.createLinearGradient(x, z, x + w, z + h);
        g.addColorStop(0, "#1b2432"); g.addColorStop(.5, "#0d131f"); g.addColorStop(1, "#070b14");
        c.beginPath(); c.roundRect(x + .4, z + .4, w - .8, h - .8, 2.4); c.fillStyle = g; c.fill(); c.strokeStyle = "#8499b0"; c.lineWidth = .9; c.stroke();
        c.fillStyle = "#9db2c8"; c.fillRect(x + 14, z + 11, 36, 2.6); c.fillRect(x + 14, z + 17.5, 23, 2.6);
        c.fillStyle = "#6d8299"; c.beginPath(); c.arc(x + 7, z + 7, 2, 0, 2 * PI); c.fill();
        c.restore();
      }
      c.beginPath(); c.roundRect(-104, -104, 208, 208, 8); c.fillStyle = "#0a0e20"; c.fill(); c.strokeStyle = "#9b83ff"; c.lineWidth = 1.8; c.stroke();
      c.fillStyle = "#6d67b8";
      for (let x = -91; x < 92; x += 14) for (let z = -91; z < 92; z += 14) c.fillRect(x - 2.6, z - 2.6, 5.2, 5.2);
    }),
    rings: sheet(1300, 1300, c => {
      c.scale(2.5, 2.5); c.translate(260, 260);
      ["#56dcf644", "#86a5ff65", "#6ee5ff26"].forEach((col, i) => {
        c.beginPath(); c.arc(0, 0, 225 + 9 * i, 0, 2 * PI); c.strokeStyle = col; c.lineWidth = i === 1 ? 6 : 1.2;
        c.setLineDash(i === 1 ? [1.4, 5.6] : []); c.stroke();
      });
    }),
    // 72 × 44 logo units
    logo: sheet(1152, 704, c => { c.scale(16, 16); c.translate(3, 2); c.fillStyle = "#fff"; c.fill(art.logo); }),
    gem: sheet(1152, 704, c => { c.scale(16, 16); c.translate(3, 2); c.fillStyle = "#fff"; c.fill(new Path2D("M12 36l8-13 4 13Z")); }),
    name: null,
    mask: sheet(512, 512, c => { c.fillStyle = "#fff"; c.beginPath(); c.roundRect(2, 2, 508, 508, 28); c.fill(); }),
  };
  const lettering = () => sheet(NAME_W * 8, NAME_H * 8, c => {
    c.scale(8, 8); c.font = "700 26px Space, sans-serif";
    if ("letterSpacing" in c) c.letterSpacing = "2px";
    const k = min(1.2, 206 / c.measureText("ARCHIT GUPTA").width);
    c.translate(NAME_W / 2 + 1, 30); c.scale(k, k); c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("ARCHIT GUPTA", 0, 0);
  });

  /* ---------------------------------------------------------------- setup */
  let program, buffer, vao, sizeAt, textures = {}, lost = false;
  function upload(name) {
    gl.activeTexture(gl.TEXTURE0 + names.indexOf(name));
    textures[name] ??= gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textures[name]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[name]);
    // Mipmaps and anisotropy keep fine artwork steady and sharp when it is seen at an angle.
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension("EXT_texture_filter_anisotropic");
    if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  const STRIDE = 10;
  function setup() {
    textures = {};
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    program = gl.createProgram();
    gl.attachShader(program, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(program, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn("Hero shader:", gl.getProgramInfoLog(program)); return false; }
    gl.useProgram(program);
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    let at = 0;
    for (const [name, n] of [["aPos", 2], ["aUV", 2], ["aCol", 4], ["aKind", 2]]) {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, STRIDE * 4, at * 4); at += n;
    }
    sizeAt = gl.getUniformLocation(program, "uSize");
    names.forEach((_, i) => gl.uniform1i(gl.getUniformLocation(program, "t" + i), i));
    images.name = lettering();
    names.forEach(upload);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }
  if (!setup()) return null;
  document.fonts?.load("700 26px Space").then(() => { if (!lost) { images.name = lettering(); upload("name"); art.changed(); } }, () => {});
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lost = true; });
  canvas.addEventListener("webglcontextrestored", () => { lost = !setup(); art.changed(); });

  /* ---------------------------------------------------------------- batch */
  let data = new Float32Array(60000 * STRIDE), used = 0;
  let scale, X, Y, cs, sn, tilt, alpha = 1;
  const palette = new Map();
  function rgba(hex) { // premultiplied
    let c = palette.get(hex);
    if (!c) {
      let h = hex.slice(1);
      if (h.length < 6) h = [...h].map(x => x + x).join("");
      const v = [0, 2, 4, 6].map(i => i < h.length ? parseInt(h.slice(i, i + 2), 16) / 255 : 1);
      palette.set(hex, c = [v[0] * v[3], v[1] * v[3], v[2] * v[3], v[3]]);
    }
    return c;
  }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
  const ramp = (stops, t) => { t = max(0, min(.9999, t)) * (stops.length - 1); return mix(rgba(stops[t | 0]), rgba(stops[(t | 0) + 1]), t % 1); };
  const dim = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3]];
  function vert(x, y, u, v, c, kind, extra) {
    const o = used++ * STRIDE;
    data[o] = x; data[o + 1] = y; data[o + 2] = u; data[o + 3] = v;
    data[o + 4] = c[0] * alpha; data[o + 5] = c[1] * alpha; data[o + 6] = c[2] * alpha; data[o + 7] = c[3] * alpha;
    data[o + 8] = kind; data[o + 9] = extra;
  }
  function room(n) {
    if ((used + n) * STRIDE <= data.length) return;
    const bigger = new Float32Array(data.length * 2); bigger.set(data); data = bigger;
  }
  // Corners a, b, c, d go round the quad: [x, y, u, v, colour]
  function quad(a, b, c, d, kind = 0, extra = 0) {
    room(6);
    for (const p of [a, b, c, a, c, d]) vert(p[0], p[1], p[2], p[3], p[4], kind, extra);
  }
  // Model space to pixels
  const px = (x, z) => X + scale * (cs * x - sn * z), py = (x, y, z) => Y + scale * (y + tilt * (sn * x + cs * z));
  const at = (x, y, z) => [px(x, z), py(x, y, z)];

  function strip(points, width, color, closed) { // width in pixels, mitred so joints don't double up
    const c = typeof color === "string" ? rgba(color) : color, half = width / 2, pad = half + 1, n = points.length;
    const side = i => {
      const p = points[i], a = points[closed ? (i + n - 1) % n : max(0, i - 1)], b = points[closed ? (i + 1) % n : min(n - 1, i + 1)];
      let ax = p[0] - a[0], ay = p[1] - a[1], bx = b[0] - p[0], by = b[1] - p[1];
      const la = hypot(ax, ay), lb = hypot(bx, by);
      if (la < 1e-4) { ax = bx / (lb || 1); ay = by / (lb || 1); } else { ax /= la; ay /= la; }
      if (lb < 1e-4) { bx = ax; by = ay; } else { bx /= lb; by /= lb; }
      let nx = -(ay + by), ny = ax + bx; const l = hypot(nx, ny) || 1; nx /= l; ny /= l;
      const k = pad / max(.5, nx * -ay + ny * ax);
      return [p[0], p[1], nx * k, ny * k];
    };
    room(n * 6);
    let last = side(0); const first = last;
    for (let i = 1; i < (closed ? n + 1 : n); i++) {
      const q = i === n ? first : side(i);
      quad([last[0] + last[2], last[1] + last[3], pad, 0, c], [q[0] + q[2], q[1] + q[3], pad, 0, c],
        [q[0] - q[2], q[1] - q[3], -pad, 0, c], [last[0] - last[2], last[1] - last[3], -pad, 0, c], 1, half);
      last = q;
    }
  }
  function line(a, b, color, width) {
    const c = rgba(color), dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, half = width / 2, pad = half + 1, nx = -dy / l * pad, ny = dx / l * pad;
    quad([a[0] + nx, a[1] + ny, pad, 0, c], [b[0] + nx, b[1] + ny, pad, 0, c], [b[0] - nx, b[1] - ny, -pad, 0, c], [a[0] - nx, a[1] - ny, -pad, 0, c], 1, half);
  }
  function disc(p, r, color) {
    const c = rgba(color), k = r + 1;
    quad([p[0] - k, p[1] - k, -k, -k, c], [p[0] + k, p[1] - k, k, -k, c], [p[0] + k, p[1] + k, k, k, c], [p[0] - k, p[1] + k, -k, k, c], 2, r);
  }
  const GLOW = [1, 1, 1, 0]; // no alpha: adds light
  function bloom(p, w, h = w) {
    w *= scale / 2; h *= scale / 2;
    quad([p[0] - w, p[1] - h, 0, 0, GLOW], [p[0] + w, p[1] - h, 1, 0, GLOW], [p[0] + w, p[1] + h, 1, 1, GLOW], [p[0] - w, p[1] + h, 0, 1, GLOW], T.flare);
  }
  const WHITE = [1, 1, 1, 1];
  // A texture lying on a horizontal plane
  function lay(name, y, x0, z0, x1, z1, color = WHITE) {
    const a = at(x0, y, z0), b = at(x1, y, z0), c = at(x1, y, z1), d = at(x0, y, z1);
    quad([...a, 0, 0, color], [...b, 1, 0, color], [...c, 1, 1, color], [...d, 0, 1, color], T[name]);
  }
  // The same, with a colour that changes across it
  function sheen(name, y, x0, z0, x1, z1, tint, n = 14) {
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
      const p = (u, v) => { const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * v; return [...at(x, y, z), u, v, tint(x, z)]; };
      quad(p(i / n, j / 4), p((i + 1) / n, j / 4), p((i + 1) / n, (j + 1) / 4), p(i / n, (j + 1) / 4), T[name]);
    }
  }

  /* ---------------------------------------------------------------- shapes */
  const outlines = new Map();
  function outline(r) { // rounded square: x, z and the direction it faces
    let list = outlines.get(r);
    if (list) return list;
    list = [];
    const k = 19, inner = r - k;
    for (let q = 0; q < 4; q++) {
      const base = q * PI / 2, qx = [1, -1, -1, 1][q] * inner, qz = [1, 1, -1, -1][q] * inner;
      for (let i = 0; i <= 8; i++) { const a = base + i / 8 * PI / 2; list.push([qx + cos(a) * k, qz + sin(a) * k, cos(a), sin(a)]); }
      const a = base + PI / 2, dx = cos(a + PI / 2), dz = sin(a + PI / 2), end = list.at(-1);
      for (let i = 1; i < 10; i++) list.push([end[0] + dx * 2 * inner * i / 10, end[1] + dz * 2 * inner * i / 10, cos(a), sin(a)]);
    }
    outlines.set(r, list); return list;
  }
  const facing = p => sn * p[2] + cs * p[3] > .001;
  function front(r) {
    const list = outline(r), n = list.length;
    let from = 0;
    while (from < n && !(facing(list[from]) && !facing(list[(from + n - 1) % n]))) from++;
    const run = [];
    for (let i = 0; i < n && facing(list[(from + i) % n]); i++) run.push(list[(from + i) % n]);
    return run;
  }
  const edge = (y, r, color, width = 1.3) => strip(outline(r).map(p => at(p[0], y, p[1])), width * scale * .82, color, true);
  const lip = (y, r, color, width) => strip(front(r).map(p => at(p[0], y, p[1])), width * scale, color, false);
  function face(y, r, color) {
    const c = rgba(color), list = outline(r), m = at(0, y, 0);
    room(list.length * 3);
    for (let i = 0; i < list.length; i++) {
      const a = list[i], b = list[(i + 1) % list.length];
      vert(m[0], m[1], 0, 0, c, 0, 0); vert(px(a[0], a[1]), py(a[0], y, a[1]), 0, 0, c, 0, 0); vert(px(b[0], b[1]), py(b[0], y, b[1]), 0, 0, c, 0, 0);
    }
  }
  function slab(y, r, h, colors, surface) {
    const run = front(r);
    const tone = p => ramp(colors, ((cs * p[0] - sn * p[1]) / (r * 1.42) + 1) / 2);
    for (let i = 1; i < run.length; i++) {
      const a = run[i - 1], b = run[i], ca = tone(a), cb = tone(b), x0 = px(a[0], a[1]), x1 = px(b[0], b[1]);
      quad([x0, py(a[0], y, a[1]), 0, 0, ca], [x1, py(b[0], y, b[1]), 0, 0, cb], [x1, py(b[0], y + h, b[1]), 0, 0, dim(cb, .62)], [x0, py(a[0], y + h, a[1]), 0, 0, dim(ca, .62)]);
    }
    if (surface.startsWith("#")) face(y, r, surface); else lay(surface, y, -r, -r, r, r);
    edge(y, r, "#c1eeffca"); lip(y + h, r, "#7486aad0", .9);
  }
  // Contacts set into the walls that face the viewer
  function pins(y, r, n, h) {
    for (let side = 0; side < 4; side++) {
      const a = side * PI / 2, nx = sin(a), nz = cos(a), tx = nz, tz = -nx, light = sn * nx + cs * nz;
      if (light < .04) continue;
      for (let i = 0; i < n; i++) {
        const t = (i / (n - 1) - .5) * (r * 2 - 55), c = dim(rgba(i % 8 < 2 ? "#fff1ba" : "#8497af"), .55 + .45 * light);
        const p = [t - 1.1, t + 1.1].map(k => [nx * (r + .2) + tx * k, nz * (r + .2) + tz * k]);
        quad([...at(p[0][0], y, p[0][1]), 0, 0, c], [...at(p[1][0], y, p[1][1]), 0, 0, c], [...at(p[1][0], y + h, p[1][1]), 0, 0, c], [...at(p[0][0], y + h, p[0][1]), 0, 0, c]);
      }
    }
  }
  const PRINT = 306 / 400; // artwork units to model units
  const boxes = [...art.chips, [0, -104, -104, 208, 208]].map(([side, x, z, w, h]) => {
    const c = [1, 0, -1, 0][side], s = [0, 1, 0, -1][side];
    const turn = (u, v) => [(c * u - s * v) * PRINT, (s * u + c * v) * PRINT];
    return [turn(x, z), turn(x + w, z), turn(x + w, z + h), turn(x, z + h)];
  });
  function components(y, h) {
    for (const b of boxes) for (let i = 0; i < 4; i++) {
      const p = b[i], q = b[(i + 1) % 4], ex = q[0] - p[0], ez = q[1] - p[1], l = hypot(ex, ez), light = (sn * ez - cs * ex) / l;
      if (light <= 0) continue;
      const hi = mix(rgba("#111826"), rgba("#4b5a70"), light), lo = rgba("#04060c");
      quad([...at(p[0], y - h, p[1]), 0, 0, hi], [...at(q[0], y - h, q[1]), 0, 0, hi], [...at(q[0], y, q[1]), 0, 0, lo], [...at(p[0], y, p[1]), 0, 0, lo]);
    }
    lay("chips", y - h, -153, -153, 153, 153);
  }
  const DARK = ["#294255", "#668297", "#eeffff", "#405263", "#0e1b28", "#293849", "#afbad6", "#566077", "#132333"];
  const POLISH = ["#f7fdff", "#b9ccd8", "#ffffff", "#9db2c1", "#d5e4ec", "#f4fbff", "#a9bfcd"];

  /* ---------------------------------------------------------------- frame */
  function draw(s) {
    if (lost) return;
    const w = canvas.width, h = canvas.height, { clock, angle, nodes, edges, dust, focus } = s;
    ({ scale, X, Y, cs, sn, tilt } = s);
    used = 0; alpha = 1;
    const a = s.a, b = 0, d = s.d;

    for (const [u, r, o, z] of dust) {
      const t = u + clock * .07, rise = (o + clock * .04) % 1, p = at(sin(t) * r, (rise - .5) * 315, cos(t) * r);
      alpha = min(1, sin(rise * PI) * 2.5);
      disc(p, (.4 + z * 1.2) * scale, "#8ee6ff89");
      if (z > .85) bloom(p, 13);
    }
    alpha = 1;
    lay("rings", d + 48, -260, -260, 260, 260);
    for (let i = 0; i < 3; i++) {
      const arc = [];
      for (let k = 0; k <= 20; k++) { const t = clock * .28 + i * 2.1 + .62 * k / 20; arc.push(at(cos(t) * 245, d + 48, sin(t) * 245)); }
      strip(arc, 1.5 * scale, "#92bfff", false);
    }
    bloom(at(0, d + 44, 0), 425, 52);

    // Backend: the board
    slab(d + 25, 157, 8, DARK, "#050821");
    edge(d + 23, 160, "#938aff", 3);
    slab(d + 3, 166, 16, ["#191a42", "#8986dc", "#171738", "#0c1325", "#626780", "#1b1537", "#afb8f4"], "#201843");
    pins(d + 8, 166, 54, 6);
    slab(d, 164, 4, DARK, "base");
    edge(d - 2, 160, "#acaaff");
    components(d, 7);
    for (const i of [-1, 1]) for (const j of [-1, 1]) bloom(at(140 * i, d - 2, 140 * j), 36, 18);

    // Light paths carry data between all three levels.
    for (let i = 0; i < 48; i++) {
      const side = i % 4, n = ((i / 4 | 0) - 5.5) * 24, x = [n, 136, n, -136][side], z = [136, n, -136, n][side];
      const start = at(x, d, z), end = at(x, a + 24, z), lift = (clock * .4 + i * .173) % 1, y = start[1] + (end[1] - start[1]) * lift;
      line(start, end, i % 3 ? "#8a89ff38" : "#63ffff80", (i % 3 ? .6 : 1) * scale);
      alpha = min(1, sin(lift * PI) * 3);
      line([start[0], y], [start[0], y + 6 * scale], "#b2fcff", scale);
      if (i % 3 === 0) bloom([start[0], y], 13, 33);
      alpha = 1;
    }

    // AI: the network inside glass
    slab(b + 8, 148, 9, ["#2f76a4", "#999fff", "#2b44ce", "#74f9ff", "#2d31ad", "#85b2fc"], "#0a2457ab");
    lip(b + 15, 148, "#83aaff", 2);
    edge(b + 3, 147, "#7effff", 2.5);
    face(b + 2, 147, "#0067b044");
    const pts = nodes.map(([x, y, z], i) => at(x, y + sin(clock * 2 + i) * 6, z));
    for (const [i, j] of edges) line(pts[i], pts[j], "#78faff8a", scale);
    pts.forEach((p, i) => { disc(p, 1.7 * scale, "#dbffff"); if (i % 3 === 0) bloom(p, 17 + sin(i + clock * 1.5) * 6); });
    bloom([X, Y - 3 * scale], 330 + focus[1] * 100, 128);
    edge(b - 18, 147, "#8af9ff8c", 1.4);
    for (const i of [-1, 1]) for (const j of [-1, 1]) { const p = at(141 * i, b + 6, 141 * j); bloom(p, 76, 32); bloom(p, 118, 4); }

    // Product: the lid
    edge(a + 36, 146, "#5ffaff9a", 2);
    slab(a + 18, 152, 11, ["#18657a", "#396275", "#0a3348", "#419db6", "#0a263f", "#4dcbda"], "#052935");
    pins(a + 21, 152, 53, 5);
    edge(a + 17, 152, "#4affee", 4);
    edge(a + 15, 152, "#efffff", 1);
    slab(a + 7, 156, 6, DARK, "#162736");
    slab(a, 153, 7, DARK, "top");
    const wave = (x, at, reach, k) => { const v = max(0, 1 - abs(x - at) / reach); const g = v * v * (3 - 2 * v) * k; return [g, g, g, g * .6]; };
    // Light rolls across the brushed plate as it turns.
    const roll = sin(angle * 1.7) * 120;
    sheen("mask", a - .4, -97, -97, 97, 97, (x, z) => wave(x + z * .6, roll, 120, .3));
    // Cut into metal: the lower lip catches the light, the upper wall falls into shadow.
    const nx = NAME_W / 2 * PRINT, top = (76 - 30) * PRINT, low = (76 - 30 + NAME_H) * PRINT;
    for (const [drop, color] of [[1.15, "#f1f9ffcc"], [.55, "#c3d6e2aa"], [-.6, "#02060ba6"], [0, "#070e16"]]) lay("name", a - .5 + drop, -nx, top, nx, low, rgba(color));
    // The monogram: solid, polished, standing on the plate
    const k = 2.5 * PRINT, lx = -36 * k, lz = -20 * PRINT - 22 * k, box = [lx, lz, lx + 72 * k, lz + 44 * k];
    for (let j = 0; j < 6; j += .5) lay("logo", a - j, ...box, mix(rgba("#0b141d"), rgba("#7f96a6"), min(1, j / 5.5)));
    const shine = sin(angle * 1.7) * .35;
    sheen("logo", a - 6, ...box, (x, z) => ramp(POLISH, .5 + (x / k / 72 + z / k / 90) * .8 + shine), 18);
    lay("gem", a - 6.1, ...box, rgba("#35e6d0"));
    // A slow highlight over the whole lid
    const sweep = sin(clock * .52 + s.px) * 295;
    sheen("mask", a - 1, -153, -153, 153, 153, (x, z) => wave(x + z * .55, sweep, 100, .17));
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      if (sn * i + cs * j < -.2) continue;
      const p = at(i * 147, a + 16, j * 147); bloom(p, 80, 24); bloom(p, 150, 3);
    }
    for (const c of s.callouts) {
      strip([c.from, c.elbow, c.to], .9 * s.ratio, c.color, false);
      disc(c.from, (c.hot ? 4 : 2.3) * s.ratio, c.color);
    }

    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(sizeAt, w, h);
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, used * STRIDE), gl.STREAM_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, used);
  }
  return { draw };
};
