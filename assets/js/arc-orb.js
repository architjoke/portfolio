"use strict";
// The living orb in Arc's voice mode. One small shader: it breathes while it listens, swells with the
// visitor's voice, swirls while Arc thinks and ripples while Arc speaks. Returns null without WebGL,
// and arc.css then shows a still orb that scales instead.
window.arcOrb = (canvas, voice) => {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const FRAG = `precision highp float;
  uniform vec2 size; uniform float t, flow, level, hold; uniform vec4 mood; // listening, thinking, speaking, resting
  float hash(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
  float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ return noise(p)*.55+noise(p*2.1+3.1)*.29+noise(p*4.3+7.7)*.16; }
  void main(){
    vec2 p=(gl_FragCoord.xy*2.-size)/min(size.x,size.y); float r=length(p), a=atan(p.y,p.x);
    vec3 dir=vec3(cos(a),sin(a),0.);
    float wave=noise(dir*1.6+vec3(0,0,flow*.55))-.5, fine=noise(dir*4.+vec3(0,0,flow*1.3))-.5;
    float edge=.55+.012*sin(t*1.5)+level*.075+wave*(.03+level*.16)+fine*level*(.05+.05*mood.z);
    float px=2./min(size.x,size.y), body=smoothstep(edge+px*1.5,edge-px*1.5,r);
    float q=min(r/edge,1.), z=sqrt(max(0.,1.-q*q)); vec3 n=vec3(p/edge,z);
    // Ribbons of light folded through the sphere.
    vec3 s=n*1.15; float turn=flow*.32; s.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*s.xz;
    float w1=fbm(s*1.3+vec3(0,flow*.24,flow*.1)), w2=fbm(s*1.1+vec3(w1*2.6,-flow*.17,w1*1.7)), w3=fbm(s*1.7+vec3(w2*3.2,w1*2.,flow*.2));
    vec3 mint=vec3(.41,.96,.86), blue=vec3(.13,.42,1.), violet=vec3(.55,.24,1.), deep=vec3(.02,.07,.30), sun=vec3(1.,.72,.38);
    float ribbon=pow(1.-abs(2.*w3-1.),6.), veil=smoothstep(.3,.66,w2);
    vec3 col=mix(deep,mix(blue,violet,smoothstep(.38,.62,w1+mood.z*.12+mood.y*.08)),.35+.65*veil);
    col+=mix(mint,violet*1.25,clamp(mood.z*.5+smoothstep(.45,.65,w1)*.55,0.,1.))*ribbon*(.6+level*.9);
    col+=vec3(.9,1.,1.)*pow(ribbon,3.)*(.35+level*.6);
    col=mix(col,(col.r*.3+col.g*.5+col.b*.2)*vec3(1.1,.85,.6)+sun*.10,mood.w*.8);
    float rim=pow(1.-z,2.6); col+=mix(mint,violet,.5+.5*sin(a+flow*.5))*rim*(.75+level*.6);
    col+=vec3(1.)*pow(max(0.,dot(n,normalize(vec3(-.42,.62,.66)))),26.)*.65; col*=.62+.5*z;
    vec4 o=vec4(col*body,body);
    float out1=max(0.,r-edge); vec3 aura=mix(mint,violet,clamp(mood.z*.7+mood.y*.5+.25*sin(a*2.+flow),0.,1.)); aura=mix(aura,sun*.7,mood.w*.7);
    float fade=smoothstep(1.,.72,r), glow=(exp(-out1*9.)*(.42+level*.75)+exp(-out1*3.4)*.13)*fade*(1.-body);
    o.rgb+=aura*glow; o.a+=glow*.35;
    for(int i=0;i<3;i++){ float k=fract(t*.32+float(i)/3.), ring=edge+k*(.36+level*.08);
      float line=smoothstep(px*2.2,0.,abs(r-ring))*(1.-k)*(1.-k)*(mood.x*(.10+level*.9)+mood.z*(.18+level*.55)); o.rgb+=aura*line*fade; o.a+=line*.2*fade; }
    float turnA=fract((1.5707963-a)/6.2831853), arc=smoothstep(px*2.6,px*.6,abs(r-.87))*step(turnA,hold)*step(.01,hold); // fills just before Arc answers
    float track=smoothstep(px*2.,px*.5,abs(r-.87))*.13*smoothstep(0.,.12,hold);
    o.rgb+=mint*(arc*.85+track); o.a+=arc*.6+track*.4;
    float spin=mood.y*smoothstep(px*2.6,px*.6,abs(r-.74))*pow(fract((a-t*2.6)/6.2831853),3.); o.rgb+=mix(mint,violet,.5)*spin; o.a+=spin*.5;
    gl_FragColor=min(o,vec4(1.));
  }`;
  let at = {}, lost = false;
  function setup() {
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn("Arc orb:", gl.getProgramInfoLog(program)); return false; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    for (const u of ["size", "t", "flow", "level", "hold", "mood"]) at[u] = gl.getUniformLocation(program, u);
    return true;
  }
  if (!setup()) return null;
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lost = true; });
  canvas.addEventListener("webglcontextrestored", () => { lost = !setup(); });
  const MOODS = { listening: [1, 0, 0, 0], thinking: [0, 1, 0, 0], speaking: [0, 0, 1, 0], paused: [0, 0, 0, 1], connecting: [0, .6, 0, .3] };
  const mood = [0, 1, 0, 0];
  let want = MOODS.connecting, target = 0, level = 0, hold = 0, holdTo = 0, flow = Math.random() * 40, t = 0, last = 0, frame = 0, still = false;
  function draw(now) {
    frame = still ? 0 : requestAnimationFrame(draw);
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000 || 0)); last = now; // the first frame can carry an earlier time
    if (lost) return;
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    // Arc's recordings know their loudness. A browser voice can't be measured, so shape it like syllables.
    const real = want === MOODS.speaking ? voice?.() ?? null : null;
    const speech = real !== null ? .1 + real * .85 : want === MOODS.speaking ? .24 + .3 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1)) + .2 * Math.max(0, Math.sin(t * 1.7)) : target;
    const k = still ? 1 : 1 - Math.exp(-dt * (speech > level ? 16 : 6)), m = still ? 1 : 1 - Math.exp(-dt * 5);
    level += (speech - level) * k; hold += (holdTo - hold) * (still ? 1 : 1 - Math.exp(-dt * (holdTo < hold ? 14 : 9)));
    for (let i = 0; i < 4; i++) mood[i] += (want[i] - mood[i]) * m;
    t += dt; flow += dt * (.55 + mood[1] * 1.9 + mood[2] * .7 + level * 1.6 - mood[3] * .35);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(at.size, w, h); gl.uniform1f(at.t, t); gl.uniform1f(at.flow, flow); gl.uniform1f(at.level, level); gl.uniform1f(at.hold, hold); gl.uniform4f(at.mood, ...mood);
    gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.style.visibility = "";
  }
  canvas.style.visibility = "hidden"; // until there is something to show
  const once = () => { if (still) requestAnimationFrame(draw); };
  return {
    start(quiet) { still = quiet; cancelAnimationFrame(frame); last = performance.now(); frame = requestAnimationFrame(draw); },
    stop() { cancelAnimationFrame(frame); frame = 0; target = level = hold = holdTo = 0; },
    mood(name) { want = MOODS[name] || MOODS.connecting; if (name !== "listening") target = holdTo = 0; once(); },
    level(v) { target = v; }, hold(v) { holdTo = v; }
  };
};
