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
  now().hear("tell me about the"); wait(3500); assert.equal(t.done, null); wait(1200); assert.ok(t.done);
  assert.equal(V.endDelay("उनके काम के बारे में", 2600), 4100);
  assert.equal(V.endDelay("projects", 2600), 3100);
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
  let asked, stopped = 0, voiced = false;
  const media = { getUserMedia: async c => { asked = c.audio; const tr = { stop() { stopped++; } }; return { getTracks: () => [tr], getAudioTracks: () => [tr] }; } };
  const mic = V.createCapture({ media, Context, onLevel: (_, v) => { voiced = v; } });
  (async () => {
    await mic.open();
    assert.ok(asked.echoCancellation && asked.noiseSuppression && asked.autoGainControl);
    assert.equal(made[0].type, "highpass"); assert.equal(made[0].frequency.value, 80);
    loud = .002; wait(3000); assert.equal(voiced, false, "a quiet hum is not a voice");
    loud = .08; wait(120); assert.equal(voiced, true);
    mic.close(); assert.equal(stopped, 1); assert.equal(mic.track, null);
    const late = mic.open(); mic.close(); await late;
    assert.equal(stopped, 2, "closing while the permission prompt is open releases the microphone");
    mouth();
    console.log("Passed pauses, restarts, fallbacks, microphone and speaking checks.");
  })().catch(e => { console.error(e); process.exit(1); });
}
function mouth() {
  const long = "Archit built a platform, which reads drawings, and it numbers every feature, then prepares the report for review, so that an engineer can check it quickly, and approve it with confidence, every single time. He tests it. https://example.com";
  const parts = V.pieces(long);
  assert.ok(parts.length >= 3 && parts.every(p => p.length <= 180)); assert.doesNotMatch(parts.join(" "), /http/);
  assert.deepEqual(V.pieces("वे तैयार हैं। धन्यवाद।"), ["वे तैयार हैं।", "धन्यवाद।"]);
  const voices = [["Google US English", "en-US"], ["Microsoft Heera", "en-IN"], ["Microsoft Neerja Natural", "en-IN"], ["Google हिन्दी", "hi-IN"]].map(([name, lang]) => ({ name, lang, voiceURI: name }));
  assert.equal(V.pickVoice(voices, {}).name, "Microsoft Neerja Natural");
  assert.equal(V.pickVoice(voices, { hindi: true, chosen: "Microsoft Heera" }).lang, "hi-IN", "an English voice never reads Hindi");
  assert.equal(V.pickVoice(voices.slice(0, 3), { hindi: true }), null);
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
