// Run with node tests/arc-voice.test.cjs
// Fake speech service, clock and voices. No microphone or sound is used.
const assert = require("node:assert/strict");
const { mock } = require("node:test");
mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
let clock = 0;
Object.defineProperty(performance, "now", { value: () => clock, configurable: true });
const wait = ms => { for (let i = 0; i < ms; i += 20) { clock += 20; mock.timers.tick(20); } };
const V = require("../assets/js/arc-voice.js");

class Service {
  static all = [];
  static refuse = null;
  constructor() { Service.all.push(this); this.list = []; }
  start(track) { if (Service.refuse?.(track)) throw Error("InvalidStateError"); this.track = track; this.on = true; }
  stop() { if (this.on) setTimeout(() => this.end(), 40); }
  abort() { this.on = false; this.aborted = true; }
  end() { if (!this.on) return; this.on = false; this.onend(); }
  error(error) { this.onerror({ error }); }
  hear(words, isFinal = true, ...others) {
    if (this.list.length && !this.list.at(-1).isFinal) this.list.pop();
    this.list.push(Object.assign([words, ...others].map(transcript => ({ transcript, confidence: .9 })), { isFinal }));
    this.onresult({ results: this.list });
  }
}
const now = () => Service.all.at(-1);
function listen(options = {}, track) {
  Service.all = []; Service.refuse = null;
  const out = { heard: [], done: null, failed: null };
  const ear = V.createEar({ Recognition: Service, getTrack: () => track || null });
  ear.start({ lang: "en-IN", patience: 2600, onText: t => out.heard.push(t), onDone: t => { out.done = t; }, onFail: (w, t) => { out.failed = [w, t]; }, ...options });
  return Object.assign(out, { ear });
}

{ // A pause in the middle of a question does not end it.
  const t = listen();
  assert.equal(now().continuous, true); assert.equal(now().interimResults, true);
  now().hear("tell me about his work"); wait(2000);
  assert.equal(t.done, null, "two seconds of thinking is fine");
  now().hear("at MSG Technologies"); wait(2000);
  assert.equal(t.done, null); wait(1500);
  assert.equal(t.done, "tell me about his work at MSG Technologies");
  assert.equal(t.ear.active, false);
}
{ // The browser ends its session at each pause. Words survive and listening resumes.
  const t = listen();
  now().hear("which projects", false); now().end(); wait(200);
  assert.equal(Service.all.length, 2, "listening resumed");
  now().hear("has he shipped to production"); now().end(); wait(100);
  assert.equal(Service.all.length, 3); wait(3500);
  assert.equal(t.done, "which projects has he shipped to production");
}
{ // Unfinished sentences and very short ones get extra time.
  const t = listen();
  now().hear("tell me about the"); wait(4200); assert.equal(t.done, null); wait(800); assert.ok(t.done);
  assert.equal(V.endDelay("उनके काम के बारे में", 2600), 4600);
  assert.equal(V.endDelay("projects", 2600), 2900);
  assert.ok(V.endDelay("hi so I am the recruiter in the company", 2600) >= 3400, "an introduction is not a question yet");
  assert.ok(V.endDelay("what is his notice period", 2600) < 2600, "a complete question is answered sooner");
}
{ // The visitor can see the turn closing, and speaking again reopens it.
  const seen = [], t = listen({ onWait: x => seen.push(x) });
  now().hear("what does he do at work"); wait(1800); assert.ok(seen.at(-1) > .4 && seen.at(-1) < 1);
  now().hear("and where"); wait(200); assert.equal(seen.at(-1), 0); assert.equal(t.done, null); t.ear.cancel();
}
{ // Sound without new words holds the turn open, but a noisy room can't hold it for ever.
  const t = listen();
  now().hear("explain his road inspection project");
  for (let i = 0; i < 40; i++) { t.ear.voice(true, 100); wait(100); }
  assert.equal(t.done, null);
  for (let i = 0; i < 60; i++) { t.ear.voice(true, 100); wait(100); }
  assert.ok(t.done);
}
{ // Finishing by hand keeps words that arrive last.
  const t = listen();
  now().hear("what is his", false); t.ear.finish(); now().hear("what is his notice period"); wait(200);
  assert.equal(t.done, "what is his notice period");
}
{ // Silence, one-off errors and hard errors.
  let t = listen({ wait: 5000 });
  now().error("no-speech"); wait(600); now().end(); wait(300); assert.equal(t.failed, null); wait(6000);
  assert.deepEqual(t.failed, ["no-speech", ""]);
  t = listen(); now().error("not-allowed"); assert.equal(t.failed[0], "not-allowed");
  t = listen(); for (let i = 0; i < 12 && !t.failed; i++) { now().end(); wait(2000); }
  assert.ok(t.failed, "a dead service does not restart for ever");
  t = listen(); now().hear("hello there Arc"); t.ear.cancel(); wait(9000);
  assert.equal(t.done, null); assert.equal(t.failed, null);
}
{ // The cleaned-up microphone track is used, with a fallback when the browser refuses or ignores it.
  const track = { readyState: "live" };
  let t = listen({}, track); assert.equal(now().track, track);
  t.ear.cancel();
  Service.all = []; Service.refuse = x => !!x;
  let ear = V.createEar({ Recognition: Service, getTrack: () => track });
  ear.start({ lang: "en-IN", onDone() {}, onFail() { assert.fail("should fall back"); } });
  assert.equal(now().track, undefined); ear.cancel();
  t = listen({}, track);
  for (let i = 0; i < 45; i++) { t.ear.voice(true, 100); wait(100); }
  assert.equal(now().track, undefined, "voice without words switches to the plain microphone");
  now().hear("can you hear me now okay"); wait(3500); assert.ok(t.done);
}
{ // Android repeats everything said so far.
  const t = listen();
  now().hear("what"); now().hear("what is"); now().hear("what is his role"); wait(3500);
  assert.equal(t.done, "what is his role");
}
{ // Names and terms.
  const t = listen();
  now().hear("tell me about the pee pap platform", true, "tell me about the PPAP platform"); wait(3500);
  assert.equal(t.done, "tell me about the PPAP platform");
  assert.equal(V.polish("um tell me about architect"), "tell me about Archit");
  assert.equal(V.polish("is he a software architect"), "is he a software architect");
  assert.equal(V.polish("why should we hire our chit"), "why should we hire Archit");
  // Recorded mistakes: what Chrome really wrote for sentences with his name in them.
  assert.equal(V.polish("I want to know more about our chitwa usually what you do and what type of budget architect made about and how many projects did he meet"),
    "I want to know more about Archit usually what you do and what type of projects Archit made about and how many projects did he make");
  assert.equal(V.polish("and I want to know more about touching usually what does he do"), "and I want to know more about Archit usually what does he do");
  assert.equal(V.polish("and what type of project has that you made"), "and what type of project has Archit made");
  for (const fine of ["how does it work", "tell me about the shipping", "is he an architect", "what is the architecture", "did he ship it", "has it been live"]) assert.equal(V.polish(fine), fine);
}
{ // Microphone set-up and release.
  const made = [];
  const node = () => ({ connect() {}, frequency: {}, Q: {}, gain: {}, threshold: {}, ratio: {}, attack: {}, release: {} });
  let loud = 0;
  class Context {
    createMediaStreamSource() { return node(); }
    createBiquadFilter() { const n = node(); made.push(n); return n; }
    createDynamicsCompressor() { return node(); }
    createMediaStreamDestination() { return { stream: { getAudioTracks: () => [{ readyState: "live" }] } }; }
    createAnalyser() { return { ...node(), getFloatTimeDomainData: b => b.fill(loud) }; }
    close() { this.closed = true; }
  }
  let asked, input, stopped = 0, voiced = false;
  const media = { getUserMedia: async c => { asked = c.audio; const tr = { readyState: "live", stop() { stopped++; } }; input = tr; return { getTracks: () => [tr], getAudioTracks: () => [tr] }; } };
  const mic = V.createCapture({ media, Context, onLevel: (_, v) => { voiced = v; } });
  (async () => {
    await mic.open();
    assert.equal(asked.noiseSuppression, false, "the speech service hears the unfiltered voice"); assert.equal(mic.track, input);
    assert.equal(made[0].type, "highpass"); assert.equal(made[0].frequency.value, 80);
    loud = .002; wait(3000); assert.equal(voiced, false, "a quiet hum is not a voice");
    loud = .08; wait(120); assert.equal(voiced, true);
    mic.close(); assert.equal(stopped, 1); assert.equal(mic.track, null);
    const late = mic.open(); mic.close(); await late;
    assert.equal(stopped, 2, "closing while the permission prompt is open releases the microphone");
    mouth();
    await recordings();
    console.log("Passed pauses, restarts, fallbacks, microphone and speaking checks.");
  })().catch(e => { console.error(e); process.exit(1); });
}
{ // Chrome: one phrase at a time, and what is said between two phrases is played again.
  const calls = [], lagging = { lag: 0 }; const capture = { fresh: () => calls.push("fresh"), away: () => calls.push("away"), back: () => calls.push("back"), get lag() { return lagging.lag; } };
  Service.all = []; const out = { done: null }, track = { id: 1 };
  const ear = V.createEar({ Recognition: Service, getTrack: () => track, phrases: true, capture });
  ear.start({ lang: "en-IN", patience: 2600, onDone: t => { out.done = t; }, onFail() {} });
  assert.equal(now().continuous, false); now().onaudiostart();
  now().hear("and what type of projects is"); now().onaudioend(); now().end(); wait(40);
  assert.equal(Service.all.length, 2, "listens again at once"); now().onaudiostart(); now().hear("projects is architect made");
  lagging.lag = 2; wait(3500); assert.equal(out.done, null, "waits while the recogniser catches up"); lagging.lag = 0; now().end(); wait(6000);
  assert.equal(out.done, "and what type of projects is Archit made", "repeated words are joined");
  assert.deepEqual(calls.slice(0, 4), ["fresh", "back", "away", "away"]);
}
for (const [heard, meant] of [["what is his no sorry when can he join", "when can he join"], ["tell me about orchid Gupta", "tell me about Archit Gupta"], ["what is the hardest problem he has served", "what is the hardest problem he has solved"], ["does he like what he does", "does he like what he does"], ["what projects has he like built", "what projects has he built"]]) assert.equal(V.polish(heard), meant);
function mouth() {
  const long = "Archit built a platform, which reads drawings, and it numbers every feature, then prepares the report for review, so that an engineer can check it quickly, and approve it with confidence, every single time. He tests it. https://example.com";
  const parts = V.pieces(long);
  assert.ok(parts.length >= 3 && parts.every(p => p.length <= 180)); assert.doesNotMatch(parts.join(" "), /http/);
  assert.deepEqual(V.pieces("वे तैयार हैं। धन्यवाद।"), ["वे तैयार हैं।", "धन्यवाद।"]);
  const voices = [["Google US English", "en-US"], ["Microsoft Heera", "en-IN"], ["Microsoft Neerja Natural", "en-IN"], ["Google हिन्दी", "hi-IN"]].map(([name, lang]) => ({ name, lang, voiceURI: name }));
  assert.equal(V.pickVoice(voices, {}).name, "Microsoft Neerja Natural");
  assert.equal(V.pickVoice(voices, { hindi: true, chosen: "Microsoft Heera" }).lang, "hi-IN", "an English voice never reads Hindi");
  assert.equal(V.pickVoice(voices.slice(0, 3), { hindi: true }), null);
  assert.equal(V.pickVoice([["Microsoft Ravi", "en-IN"], ["Google UK English Female", "en-GB"], ["Zarvox", "en-US"]].map(([name, lang]) => ({ name, lang, voiceURI: name })), {}).name, "Google UK English Female", "a natural voice beats a robotic one");
  assert.equal(V.aloud("He can join within 7–14 days. The PPAP tool (at MSG) scored 8.8/10."), "He can join within 7 to 14 days. The P-P-A-P tool, at M-S-G, scored 8.8 out of 10.");
  assert.equal(V.aloud("वे 7–14 दिनों में जुड़ सकते हैं।"), "वे 7 से 14 दिनों में जुड़ सकते हैं।");
  const said = []; let silent = false;
  const tts = { speaking: false, cancel() { this.current = null; }, resume() {}, speak(u) { said.push(u.text); this.current = u; if (!silent) setTimeout(() => { if (this.current === u) { u.onstart(); u.onend(); } }, 100); } };
  class Utterance { constructor(text) { this.text = text; } }
  const m = V.createMouth({ tts, Utterance });
  let ended = 0, broke = 0;
  m.say("One. Two. Three.", { lang: "en-IN", onEnd: () => ended++ }); wait(1000);
  assert.deepEqual(said, ["One.", "Two.", "Three."]); assert.equal(ended, 1);
  m.say("One. Two.", { lang: "en-IN", onEnd: () => ended++ }); m.stop(); wait(1000); assert.equal(ended, 1, "stopping is final");
  silent = true; m.say("One.", { lang: "en-IN", onError: () => broke++ }); wait(9000); assert.equal(broke, 1, "a silent device is reported");
}
async function recordings() {
  const flush = async () => { for (let i = 0; i < 12; i++) await new Promise(r => setImmediate(r)); };
  const run = async ms => { for (let i = 0; i < ms; i += 100) { await flush(); wait(100); } await flush(); };
  URL.createObjectURL = b => "blob:" + b.size; URL.revokeObjectURL = () => {};
  const files = {}, asked = [], played = [], said = [], log = []; let broken = false, online = true;
  files["index.json"] = { json: async () => ({ en: ["One.", "Two.", "It’s lovely to meet you.", ["He builds tools.", "He tests them."]].map(V.clipKey), hi: [V.clipKey("नमस्ते।")], hinglish: ["Hmm.", "Late answer."].map(V.clipKey), same: { [V.clipKey("देर से जवाब।")]: V.clipKey("Late answer.") } }) };
  const late = `hinglish/${V.clipKey("Late answer.")}.mp3`; let delay = 0;
  class Player { get currentTime() { return this.from === undefined ? 0 : (performance.now() - this.from) / 1000; } play() { if (this.src.startsWith("data:")) return Promise.resolve(); this.from = performance.now(); played.push(this.src); log.push("clip"); if (broken) return Promise.reject(Error("no")); setTimeout(() => this.onended?.(), 1000); return Promise.resolve(); } pause() { log.push("pause"); } }
  class Decoder { decodeAudioData() { return Promise.resolve({ sampleRate: 1000, getChannelData: () => new Float32Array(1000).fill(.1) }); } }
  const load = async url => { if (!online) throw Error("offline"); const name = url.replace("base/", ""); asked.push(name); if (name === late && delay) await new Promise(r => setTimeout(r, delay)); const f = files[name]; return f ? { ok: true, ...f } : name.endsWith(".mp3") ? { ok: true, arrayBuffer: async () => new ArrayBuffer(8) } : { ok: false }; };
  const tts = { speaking: false, cancel() { this.current = null; }, resume() {}, speak(u) { said.push(u.text); log.push("browser"); this.current = u; setTimeout(() => { if (this.current === u) { u.onstart(); u.onend(); } }, 100); } };
  class Utterance { constructor(text) { this.text = text; } }
  const player = V.createPlayer({ base: "base/", Player, load, Decoder }), m = V.createMouth({ tts, Utterance, player });
  let ended = 0, why = null; const seen = [], how = { lang: "en-IN", speech: "en", own: true, onPiece: p => seen.push(p), onEnd: () => ended++, onError: w => { why = w; } };
  assert.equal(asked.length, 0, "nothing is downloaded before Arc speaks");
  m.say("One. Two.", how); await run(600);
  assert.ok(m.level() > 0, "the orb hears the recording");
  await run(3000);
  assert.deepEqual([played.length, said.length, ended], [2, 0, 1], "both sentences use the recorded voice"); assert.deepEqual(seen, ["One.", "Two."]);
  assert.equal(m.level(), null);
  m.say("It’s lovely to meet you, Priya.", how); await run(2500);
  assert.equal(played.length, 3, "a name on screen still uses the recording"); assert.equal(seen.at(-1), "It’s lovely to meet you, Priya.");
  m.say("One. Something new.", how); await run(3000);
  assert.deepEqual([played.length, said.at(-1), ended], [4, "Something new.", 3], "a sentence without a recording uses the browser voice");
  m.say("One. Two.", how); await run(300); m.stop(); await run(3000);
  assert.equal(ended, 3, "stopping is final"); assert.equal(log.at(-1), "pause");
  m.say("One.", { ...how, own: false }); await run(500); assert.equal(said.at(-1), "One.", "another voice can be chosen");
  { const n = played.length; seen.length = 0; m.say("One. He builds tools. He tests them.", how); await run(1400); assert.deepEqual(seen, ["One.", "He builds tools."]); await run(1000); assert.deepEqual(seen.slice(2), ["He tests them."], "captions follow the voice"); await run(2000); assert.equal(played.length, n + 2, "an answer plays as one recording"); ended = 3; }
  { // A slow answer starts with a short "Hmm", and only then. Hindi wording plays the Hinglish recording.
    const slow = { ...how, speech: "hinglish", fill: "Hmm." }, n = played.length; delay = 1200; seen.length = 0;
    m.say("Late answer.", slow); await run(500); assert.equal(played.length, n, "no hurry to fill the silence"); await run(400); assert.equal(played.length, n + 1, "Hmm"); assert.deepEqual(seen, [], "it isn't captioned");
    await run(3500); assert.equal(played.length, n + 2, "then the answer"); assert.deepEqual(seen, ["Late answer."]);
    m.say("Late answer.", slow); await run(300); assert.equal(played.length, n + 3, "nothing is added when the answer is ready"); await run(3000);
    m.say("देर से जवाब।", { ...slow, speech: "hi", mute: true }); await run(2500); assert.equal(played.length, n + 4); assert.equal(seen.at(-1), "देर से जवाब।"); ended = 3; }
  broken = true; m.say("Two. One.", how); await run(2000); assert.deepEqual(said.slice(-2), ["Two.", "One."], "one voice for the rest of the reply if a recording fails"); broken = false;
  m.say("नमस्ते।", { ...how, speech: "hi", mute: true }); await run(2500); assert.equal(why, null, "recorded Hindi needs no Hindi voice on the device");
  m.say("नया वाक्य।", { ...how, speech: "hi", mute: true }); await run(500); assert.equal(why, "missing");
  online = false; const offline = V.createMouth({ tts, Utterance, player: V.createPlayer({ base: "base/", Player, load, Decoder }) });
  offline.say("Two.", how); await run(800); assert.equal(said.at(-1), "Two.", "speaks without a connection");
}
