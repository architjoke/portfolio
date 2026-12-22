"use strict";
// Arc's ears and mouth. No page elements in here, so tests can run it with fake browser APIs.
//   createCapture: microphone clean-up, sound level and voice detection
//   createEar:     one spoken turn. Survives pauses and browser cut-offs
//   createMouth:   reads long replies sentence by sentence
(() => {
  /* ---------------------------------------------------------------- text */
  const squash = s => s.replace(/\s+/g, " ").trim();
  const bare = s => s.toLowerCase().replace(/[.,!?।]+/g, "").trim();
  // Some Android browsers repeat everything said so far in each new result.
  function merge(a, b) {
    a = squash(a); b = squash(b);
    if (!a || !b) return a || b;
    const x = bare(a), y = bare(b);
    if (y === x || y.startsWith(x + " ")) return b;
    return a + " " + b;
  }
  const KNOWN = /\b(archit|ppap|yolo\w*|impactsense|dcgan|infosys|msg|university living|resume|résumé|react|fastapi|whisper|gemini|leetcode|github)\b|अर्चित/gi;
  const hits = s => (s.match(KNOWN) || []).length;
  // Speech services offer several guesses. Prefer one that contains a word from this portfolio.
  function bestGuess(result) {
    let best = result[0].transcript;
    for (let i = 1; i < result.length; i++) if (hits(result[i].transcript) > hits(best)) best = result[i].transcript;
    return best;
  }
  function polish(text) {
    return squash(text
      .replace(/\b(um+|uh+|erm+|hmm+)\b,?/gi, " ")
      .replace(/\b(?:arkit|archith|architt|aarchit|archid|arch it|ar chit|our chit|archie)\b/gi, "Archit")
      .replace(/\b(about|does|did|has|can|hire|contact|introduce) architect(?='s|\s*[?.]?$| (?:do|have|work|build|built|know|join|live|study|use|handle|speak|relocate)\b)/gi, "$1 Archit")
      .replace(/\b(?:p\.? ?p\.? ?a\.? ?p|pee pap|p pap|pp ap)\b\.?/gi, "PPAP")
      .replace(/आर्चित/g, "अर्चित"));
  }
  // A sentence that stops on one of these words isn't finished.
  const OPEN = /(?:^|\s)(and|or|but|so|because|the|a|an|of|to|in|on|at|for|with|about|his|is|was|does|did|if|that|which|like|um+|uh+|hmm+|aur|ya|lekin|toh|ki|ka|ke|ko|mein|matlab|और|या|लेकिन|तो|कि|का|के|की|को|में|मतलब)$/i;
  function endDelay(text, patience) {
    const t = bare(text);
    if (OPEN.test(t)) return patience + 1500;
    return t.split(" ").length <= 2 ? patience + 500 : patience;
  }

  /* ---------------------------------------------------------------- microphone */
  // Human speech sits between roughly 80 Hz and 8 kHz. Rumble below that is removed,
  // consonants (about 2.8 kHz) are lifted, and quiet and loud speech are evened out.
  function createCapture({ media, Context, onLevel = () => {}, onLost = () => {} }) {
    let gen = 0, opening = null, live = null;
    function close() {
      gen++; opening = null;
      if (!live) return;
      const l = live; live = null;
      clearInterval(l.timer);
      l.stream.getTracks().forEach(t => t.stop());
      l.ctx.close?.()?.catch?.(() => {});
      onLevel(0, false);
    }
    function open() {
      if (live) return Promise.resolve(true);
      if (opening) return opening;
      const mine = ++gen;
      return opening = (async () => {
        const stream = await media.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
        const drop = () => stream.getTracks().forEach(t => t.stop());
        if (mine !== gen) { drop(); return false; }
        try {
          const ctx = new Context();
          const node = (type, set) => { const n = ctx["create" + type](); set?.(n); return n; };
          const src = ctx.createMediaStreamSource(stream);
          const low = node("BiquadFilter", n => { n.type = "highpass"; n.frequency.value = 80; n.Q.value = .7; });
          const clear = node("BiquadFilter", n => { n.type = "peaking"; n.frequency.value = 2800; n.Q.value = .8; n.gain.value = 3; });
          const even = node("DynamicsCompressor", n => { n.threshold.value = -30; n.ratio.value = 3; n.attack.value = .005; n.release.value = .2; });
          const out = ctx.createMediaStreamDestination();
          src.connect(low); low.connect(clear); clear.connect(even); even.connect(out);
          // The meter listens only to the band that carries the voice itself.
          const band = node("BiquadFilter", n => { n.type = "lowpass"; n.frequency.value = 4000; });
          const meter = node("Analyser", n => { n.fftSize = 1024; });
          low.connect(band); band.connect(meter);
          ctx.resume?.()?.catch?.(() => {});
          const buf = new Float32Array(meter.fftSize);
          let floor = null;
          const timer = setInterval(() => {
            meter.getFloatTimeDomainData(buf);
            let sum = 0;
            for (const v of buf) sum += v * v;
            const db = 10 * Math.log10(sum / buf.length + 1e-9);
            floor ??= Math.min(db, -45);
            const voiced = db > Math.max(floor + 10, -55);
            // Learn the room's noise: drop quickly, rise slowly.
            floor += db < floor ? (db - floor) * .3 : voiced ? .05 : .15;
            onLevel(Math.max(0, Math.min(1, (db - floor - 4) / 32)), voiced);
          }, 60);
          live = { stream, ctx, timer, track: out.stream.getAudioTracks()[0] };
          const input = stream.getAudioTracks()[0];
          input.onended = () => { if (live?.stream === stream) { close(); onLost(); } };
          return true;
        } catch (e) { drop(); throw e; }
      })().finally(() => { if (mine === gen) opening = null; });
    }
    return { open, close, get track() { return live?.track.readyState === "live" ? live.track : null; }, get on() { return !!live; } };
  }

  /* ---------------------------------------------------------------- listening */
  const FATAL = new Set(["not-allowed", "service-not-allowed", "audio-capture", "language-not-supported"]);
  function createEar({ Recognition, getTrack = () => null }) {
    let run = null, trackWorks = true;
    const now = () => performance.now();
    const text = r => merge(r.base, r.live);
    function drop(r) {
      clearInterval(r.timer); clearTimeout(r.again); clearTimeout(r.last);
      if (run === r) run = null;
      const s = r.session; r.session = null;
      if (s) try { s.abort(); } catch {}
    }
    function complete(r) { if (run !== r) return; const said = polish(text(r)); drop(r); r.onDone(said); }
    function fail(r, why) { if (run !== r) return; drop(r); r.onFail(why, polish(text(r))); }
    function finish() {
      const r = run;
      if (!r || r.finishing) return;
      r.finishing = true;
      clearInterval(r.timer); clearTimeout(r.again);
      if (!r.session) return complete(r);
      // stop() still delivers the last words, abort() would lose them.
      r.last = setTimeout(() => complete(r), 1200);
      try { r.session.stop(); } catch { complete(r); }
    }
    function listen(r) {
      if (run !== r || r.finishing) return;
      const s = r.session = new Recognition();
      s.lang = r.lang; s.continuous = true; s.interimResults = true; s.maxAlternatives = 3;
      const began = now(), track = trackWorks ? getTrack() : null;
      r.usingTrack = !!track;
      s.onresult = e => {
        if (r.session !== s || run !== r) return;
        let all = "";
        for (const result of e.results) all = merge(all, result.isFinal ? bestGuess(result) : result[0].transcript);
        const before = text(r);
        r.live = all; r.errors = r.quick = 0;
        const after = text(r);
        if (!after || after === before) return;
        r.changed = now();
        r.onText(polish(after));
        if (after.length >= r.limit) finish();
      };
      s.onerror = e => {
        if (r.session !== s || run !== r) return;
        if (e.error === "audio-capture" && r.usingTrack) { trackWorks = false; return; }
        if (FATAL.has(e.error)) return fail(r, e.error);
        if (e.error === "network" && ++r.errors >= 3) fail(r, "network");
      };
      // Browsers end a session after a short pause. That is not the end of the visitor's turn.
      s.onend = () => {
        if (r.session !== s || run !== r) return;
        r.session = null;
        const spoke = !!r.live;
        r.base = text(r); r.live = "";
        if (r.finishing) return complete(r);
        r.quick = !spoke && now() - began < 500 ? r.quick + 1 : 0;
        if (r.quick >= 6) return fail(r, "network");
        r.again = setTimeout(() => listen(r), r.quick ? 250 * r.quick : 80);
      };
      try { if (track) s.start(track); else s.start(); }
      catch {
        r.session = null;
        if (track) { trackWorks = false; return listen(r); }
        fail(r, "start");
      }
    }
    function start({ lang, patience = 2500, wait = 12000, limit = 450, onText = () => {}, onDone, onFail }) {
      if (run) drop(run);
      const t = now();
      const r = run = { lang, patience, wait, limit, onText, onDone, onFail, base: "", live: "", began: t, changed: 0, voiced: 0, voicedFor: 0, errors: 0, quick: 0 };
      r.timer = setInterval(() => {
        const t = now(), said = text(r);
        if (said) {
          // Still talking but no new words yet? Hold on, though not forever in a noisy room.
          const active = Math.max(r.changed, Math.min(r.voiced, r.changed + 5000));
          if (t - active >= endDelay(said, r.patience)) finish();
          return;
        }
        // A clear voice but no words: the cleaned-up track isn't reaching the service, so use the plain microphone.
        if (r.usingTrack && r.session && r.voicedFor > 3500) {
          trackWorks = false; r.voicedFor = 0;
          const s = r.session; r.session = null;
          try { s.abort(); } catch {}
          r.again = setTimeout(() => listen(r), 250);
        }
        const extra = t - r.voiced < 1500 ? 8000 : 0;
        if (t - r.began >= r.wait + extra) fail(r, "no-speech");
      }, 100);
      listen(r);
    }
    return {
      start, finish,
      cancel() { if (run) drop(run); },
      voice(on, ms = 60) { if (run && on) { run.voiced = now(); run.voicedFor += ms; } },
      get active() { return !!run; }
    };
  }

  /* ---------------------------------------------------------------- speaking */
  // Chrome goes silent on long passages, so replies are read in short pieces.
  function pieces(text, max = 180) {
    const out = [];
    const clean = squash(text.replace(/https?:\/\/\S+/g, " ").replace(/[\p{Extended_Pictographic}\u200d\ufe0f*_`]/gu, " "));
    for (const sentence of clean.split(/(?<=[.!?।])\s+/)) {
      let rest = sentence;
      while (rest.length > max) {
        const cut = Math.max(rest.lastIndexOf(", ", max), rest.lastIndexOf("; ", max));
        const at = cut > 40 ? cut + 1 : rest.lastIndexOf(" ", max) > 0 ? rest.lastIndexOf(" ", max) : max;
        out.push(rest.slice(0, at).trim()); rest = rest.slice(at).trim();
      }
      if (rest) out.push(rest);
    }
    return out;
  }
  function pickVoice(voices, { hindi, hinglish, locale = "en-IN", chosen = "" }) {
    const lang = v => v.lang.toLowerCase().replace("_", "-");
    const mine = voices.find(v => v.voiceURI === chosen);
    if (mine && (!hindi || lang(mine).startsWith("hi"))) return mine;
    const order = hindi ? ["hi"] : hinglish ? ["en-in", "hi", "en"] : locale === "en-US" ? ["en-us", "en"] : ["en-in", "en-gb", "en"];
    for (const want of order) {
      const found = voices.filter(v => lang(v).startsWith(want));
      if (found.length) return found.find(v => /natural|neural|enhanced|premium/i.test(v.name)) || found.find(v => /google/i.test(v.name)) || found[0];
    }
    return null;
  }
  function createMouth({ tts, Utterance }) {
    let run = null;
    function stop() {
      if (!run) return;
      clearTimeout(run.timer); run = null; tts.cancel();
    }
    function say(text, { lang, voice, rate = 1, onPiece = () => {}, onEnd = () => {}, onError = () => {} }) {
      const busy = tts.speaking || tts.pending;
      stop();
      if (busy) tts.cancel();
      const r = run = { queue: pieces(text), heard: false };
      const next = () => {
        if (run !== r) return;
        clearTimeout(r.timer);
        const piece = r.queue.shift();
        if (!piece) { run = null; return onEnd(); }
        const u = r.utterance = new Utterance(piece); // kept: Chrome drops events of collected utterances
        u.lang = voice?.lang || lang; u.rate = rate;
        if (voice) u.voice = voice;
        const broken = () => { if (run === r && r.utterance === u) { stop(); onError(); } };
        u.onstart = () => { r.heard = true; };
        u.onend = () => { if (r.utterance === u) { r.heard = true; next(); } };
        u.onerror = broken;
        // If the browser forgets to report the end, carry on anyway.
        r.timer = setTimeout(() => {
          if (run !== r) return;
          if (!r.heard) return broken();
          r.utterance = null; tts.cancel(); next();
        }, 6000 + piece.length * 140 / rate);
        onPiece(piece);
        if (tts.paused) tts.resume();
        tts.speak(u);
      };
      // Chrome can swallow speech that is queued right after a cancel.
      if (busy) r.timer = setTimeout(next, 80); else next();
    }
    return { say, stop, get active() { return !!run; } };
  }

  const api = { createCapture, createEar, createMouth, merge, polish, endDelay, pieces, pickVoice };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.ArcVoice = api;
})();
