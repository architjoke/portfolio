"use strict";
// Arc's ears and mouth. No page elements in here, so tests can run it with fake browser APIs.
//   createCapture: microphone clean-up, sound level and voice detection
//   createEar:     one spoken turn. Survives pauses and browser cut-offs
//   createMouth:   reads long replies sentence by sentence
//   createPlayer:  plays the sentences recorded in Arc's own voice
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
  // Two phrases may share words, because the end of the first is played again.
  function join(a, b) {
    const x = squash(a).split(" "), y = squash(b).split(" ");
    if (!squash(a) || !squash(b)) return merge(a, b);
    for (let n = Math.min(5, x.length, y.length); n; n--)
      if (bare(x.slice(-n).join(" ")) === bare(y.slice(0, n).join(" "))) return squash([...x, ...y.slice(n)].join(" "));
    return merge(a, b);
  }
  const KNOWN = /\b(archit|ppap|yolo\w*|impactsense|dcgan|infosys|msg|university living|resume|résumé|react|fastapi|whisper|gemini|leetcode|github|projects?|experience|internship|notice period|skills?|recruiter|availab\w+|portfolio)\b|अर्चित/gi;
  const hits = s => (s.match(KNOWN) || []).length;
  // Speech services offer several guesses. Prefer one that makes sense for this portfolio.
  function bestGuess(result) {
    let best = result[0].transcript, score = hits(polish(best));
    for (let i = 1; i < result.length; i++) {
      const s = hits(polish(result[i].transcript));
      if (s > score) { best = result[i].transcript; score = s; }
    }
    return best;
  }
  // Speech services don't know the name Archit. These are the words they write instead, collected
  // by playing Indian English speech into Chrome. They only count where a person's name belongs.
  const SOUNDS = "(?:touch(?:ing| it| in)?|(?:the |that |a |our |are |or |her |art )?(?:chit(?:wa|va|ra|tu|u|s)?|check|chip|ship|shit|sheet|cheat|jeet|jit|kit)|arch(?:it\\w*|ie?|y|ed|er|ive)?|artist|orchid|arjit|arijit|rachit|rchit|akshit|ark ?it)";
  const DO = "(?:made|make|makes|maid|built|build|builds|done|do|doing|did|worked|work|works|working|know|knows|join|joins|live|lives|study|studied|use|uses|used|learn|learned|handle|handles|speak|speaks|created|create|developed|develop|shipped|start|started|available|good|based|like|want|wants|from|a|an|the|open|free|ready|relocate)";
  const ABOUT = new RegExp(`\\b(about|hire|hiring|introduce|contact|meet|interview) ${SOUNDS}(?='s\\b|[\\s,.?!]|$)(?! (?:role|job|position|market|industry))`, "gi");
  const DOES = new RegExp(`\\b(has|have|did|does|is|was|can|will|could|would|should|why|what|projects?) ${SOUNDS}(?= ${DO}\\b)`, "gi");
  function polish(text) {
    return squash(text
      .replace(/\b(um+|uh+|erm+|hmm+|aam)\b,?/gi, " ").replace(/\b(?:you know what I mean|you know|I mean)\b,? (?=(?:what|how|when|where|who|his|he|built|made)\b)/gi, "").replace(/\b(he|has) like (?=(?:built|made|worked|done)\b)/gi, "$1 ")
      // "What is his… no sorry, when can he join": the correction counts.
      .replace(/^.*\b(?:no,? sorry|sorry,? no|actually,? no|no,? no|no,? wait|wait,? no|sorry,? I mean(?:t)?|no,? I mean(?:t)?)\b,? (?=\S+ \S+)/i, "")
      .replace(/\b(?:orchid|orchard|archer|arshi|achie?|archi|archie|architect|arshit) (gupta)\b/gi, "Archit $1").replace(/\barchies (?=project|experience|work|skill|education|resume|cv)/gi, "Archit’s ")
      .replace(/\b(orchid|orchard|arshi|achie?|arshit)\b(?! (?:flower|plant|farm))/gi, "Archit")
      .replace(/\b(problems?|bugs?|challenges?|issues?)( he(?: has|'s)?| Archit(?: has)?)? served\b/gi, "$1$2 solved").replace(/\b(usually|actually)? ?what I do$/i, "$1 what does he do")
      .replace(/\b(?:arkit|archith|architt|aarchit|archid|arch it|ar chit|(?:our|are|or) ?chit\w*|archie)\b/gi, "Archit")
      .replace(/\b(has|have) (?:that|the|a|it)(?: (?:you|she|he|shit|ship))? (made|maid|built|done|created|developed)\b/gi, "$1 Archit $2")
      .replace(ABOUT, "$1 Archit").replace(DOES, "$1 Archit")
      .replace(/(\b(?:software|solutions?|systems?|cloud|data|enterprise|technical|an?|the|as) )?\barchitect\b(?! (?:role|job|position))/gi, (all, job) => job ? all : "Archit")
      .replace(/\b(Archit|he) maid\b/g, "$1 made")
      .replace(/\b((?:type|kind|sort)s? of|how many|which|what) budgets?\b/gi, "$1 projects")
      .replace(/\b(projects? (?:did|has|have) (?:he|Archit)) (?:meet|met|mate|maid)\b/gi, "$1 make")
      .replace(/\b(?:p\.? ?p\.? ?a\.? ?p|pee pap|p pap|pp ap)\b\.?/gi, "PPAP")
      .replace(/आर्चित|आर्किट|अर्चिट|आर्चिट|अर्जित/g, "अर्चित"));
  }
  // A sentence that stops on one of these words isn't finished.
  const OPEN = /(?:^|\s)(and|or|but|so|because|the|a|an|of|to|in|on|at|for|from|with|about|his|my|is|are|am|was|does|did|has|have|can|if|that|this|which|what|how|many|much|type|kind|like|also|then|usually|actually|basically|want|know|i|um+|uh+|hmm+|aur|ya|lekin|toh|ki|ka|ke|ko|se|mein|matlab|और|या|लेकिन|तो|कि|का|के|की|को|से|में|मतलब)$/i;
  const ASKING = /(?:^|\s)(what|what's|which|who|whose|when|where|why|how|is he|is archit|does|did|has he|has archit|can|could|will|would|tell me|explain|show me|kya|kaun\S*|kab|kaha|kahan|kaise|kyu\S*|kitn\S|batao|bataiye|क्या|कौन\S*|कब|कहाँ|कहां|कैसे|क्यों|कितन\S|बताओ|बताइए)(?=\s|$)/i;
  // How long to wait after the last word. A complete question needs less time than someone
  // who is still introducing themselves or has stopped in the middle of a thought.
  function endDelay(text, patience) {
    const t = bare(text), words = t.split(" ").length;
    if (OPEN.test(t)) return patience + 2000;
    if (words <= 2) return patience + 300;
    return ASKING.test(t) && words >= 4 ? patience - 400 : patience + 900;
  }

  /* ---------------------------------------------------------------- microphone */
  // The speech service gets the microphone's own sound: tests showed that filtering and levelling
  // it first doesn't help. The 80 Hz to 4 kHz filters below only feed the voice meter.
  const LONGEST = 8;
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
        const stream = await media.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
        const drop = () => stream.getTracks().forEach(t => t.stop());
        if (mine !== gen) { drop(); return false; }
        try {
          const ctx = new Context();
          const node = (type, set) => { const n = ctx["create" + type](); set?.(n); return n; };
          const src = ctx.createMediaStreamSource(stream);
          const low = node("BiquadFilter", n => { n.type = "highpass"; n.frequency.value = 80; n.Q.value = .7; });
          src.connect(low);
          // The meter listens only to the band that carries the voice itself.
          const band = node("BiquadFilter", n => { n.type = "lowpass"; n.frequency.value = 4000; });
          const meter = node("Analyser", n => { n.fftSize = 1024; });
          low.connect(band); band.connect(meter);
          // The recogniser is deaf for a moment between two phrases. It listens through a short
          // delay, so that moment can be played to it again and no word is lost.
          const line = ctx.createDelay?.(LONGEST), out = line && ctx.createMediaStreamDestination?.();
          if (out) { src.connect(line); line.connect(out); }
          const hush = []; // recent silences, skipped to catch up with the visitor
          ctx.resume?.()?.catch?.(() => {});
          const buf = new Float32Array(meter.fftSize);
          let floor = -60; const recent = [];
          const timer = setInterval(() => {
            meter.getFloatTimeDomainData(buf);
            let sum = 0;
            for (const v of buf) sum += v * v;
            const db = 10 * Math.log10(sum / buf.length + 1e-9);
            // The room is as loud as the quietest moment of the last three seconds. Speech always has gaps, a fan doesn't.
            recent.push(db); if (recent.length > 50) recent.shift();
            floor = Math.min(...recent);
            const voiced = recent.length > 4 && db > Math.max(floor + 9, -55);
            const t = ctx.currentTime, l = live?.stream === stream ? live : null;
            if (voiced) { if (hush[0]?.open) hush[0].open = false; }
            else if (hush[0]?.open) hush[0].to = t;
            else { hush.unshift({ from: t, to: t, open: true }); hush.length = Math.min(hush.length, 12); }
            if (l?.lag) {
              const at = t - l.lag, gap = hush.find(h => at >= h.from + .3 && h.to - at > .4);
              if (gap) l.shift(gap.open ? 0 : t - gap.to + .3);
            }
            onLevel(Math.max(0, Math.min(1, (db - floor - 4) / 32)), voiced);
          }, 60);
          const input = stream.getAudioTracks()[0];
          const feed = out?.stream?.getAudioTracks()[0];
          live = { stream, ctx, timer, track: input, feed, lag: 0, left: 0,
            shift(to) { this.lag = Math.max(0, Math.min(LONGEST - .1, to)); line.delayTime.setValueAtTime(this.lag, ctx.currentTime); } };
          input.onended = () => { if (live?.stream === stream) { close(); onLost(); } };
          return true;
        } catch (e) { drop(); throw e; }
      })().finally(() => { if (mine === gen) opening = null; });
    }
    return {
      open, close, get on() { return !!live; },
      get track() { return live?.track.readyState !== "live" ? null : live.feed && live.ctx.state === "running" ? live.feed : live.track; },
      // Called as the recogniser stops and starts hearing. The part it missed is played again.
      fresh() { if (live?.feed) { live.left = 0; live.shift(0); } },
      away() { if (live?.feed) live.left ||= live.ctx.currentTime; },
      back() { if (!live?.feed || !live.left) return; const missed = live.ctx.currentTime - live.left; live.left = 0; live.shift(live.lag + missed + .7); },
      get lag() { return live?.lag || 0; } // seconds the recogniser is behind the visitor
    };
  }

  /* ---------------------------------------------------------------- listening */
  const FATAL = new Set(["not-allowed", "service-not-allowed", "audio-capture", "language-not-supported"]);
  // phrases: take one phrase at a time. Chrome's continuous mode silently drops whole phrases of
  // clear speech, while the same sound phrase by phrase is transcribed almost completely.
  function createEar({ Recognition, getTrack = () => null, phrases = false, capture = null }) {
    let run = null, trackWorks = true, twinWorks = true;
    const now = () => performance.now();
    const text = r => (phrases ? join : merge)(r.base, r.live);
    function drop(r) {
      clearInterval(r.timer); clearTimeout(r.again); clearTimeout(r.last);
      if (run === r) run = null;
      const s = r.session; r.session = null;
      if (s) try { s.abort(); } catch {}
      if (r.twin) try { r.twin.abort(); } catch {}
      r.twin = null;
    }
    const otherText = r => polish(r.other.reduce((a, b) => join(a, b), ""));
    function complete(r) {
      if (run !== r) return;
      // The second language may still owe its last words.
      if (r.twin && !r.waited) { r.waited = true; clearTimeout(r.last); r.last = setTimeout(() => complete(r), 700); return; }
      const said = polish(text(r)), other = otherText(r);
      drop(r); r.onDone(said, other);
    }
    // The same sound also goes to a second recogniser in the other language. Whoever speaks Hindi
    // or English is understood without choosing a language first.
    function listenToo(r, track) {
      if (!r.also || !twinWorks || !track || !phrases) return;
      if (r.twin) try { r.twin.stop(); } catch {}
      const s = r.twin = new Recognition(), slot = r.other.push("") - 1;
      s.lang = r.also; s.continuous = false; s.interimResults = true; s.maxAlternatives = 1;
      s.onresult = e => { let all = ""; for (const x of e.results) all = merge(all, x[0].transcript); r.other[slot] = all; twinHeard = true;
        // Hindi that the English ear can't write down still counts as speech.
        if (run === r && !r.finishing) { if (all && !text(r)) r.changed = now(); r.onText(polish(text(r)), otherText(r)); }
      };
      s.onerror = e => { if (!twinHeard && !/no-speech|aborted/.test(e.error)) twinWorks = false; };
      s.onend = () => { if (r.twin !== s) return; r.twin = null; if (r.waited) complete(r); };
      try { s.start(track.clone?.() || track); } catch { r.twin = null; twinWorks = false; }
    }
    let twinHeard = false;
    function fail(r, why) { if (run !== r) return; drop(r); r.onFail(why, polish(text(r))); }
    function finish() {
      const r = run;
      if (!r || r.finishing) return;
      r.finishing = true;
      clearInterval(r.timer); clearTimeout(r.again);
      if (!r.session) return complete(r);
      // stop() still delivers the last words, abort() would lose them.
      r.last = setTimeout(() => complete(r), 1200);
      try { r.twin?.stop(); } catch {}
      try { r.session.stop(); } catch { complete(r); }
    }
    function listen(r) {
      if (run !== r || r.finishing) return;
      const s = r.session = new Recognition();
      s.lang = r.lang; s.continuous = !phrases; s.interimResults = true; s.maxAlternatives = 5;
      const began = now(), track = trackWorks ? getTrack() : null;
      r.usingTrack = !!track;
      if (phrases && track) { s.onaudiostart = () => { if (r.session === s) capture?.back(); }; s.onaudioend = () => { if (r.session === s) capture?.away(); }; }
      s.onresult = e => {
        if (r.session !== s || run !== r) return;
        let all = "";
        for (const result of e.results) all = merge(all, result.isFinal ? bestGuess(result) : result[0].transcript);
        const before = text(r);
        r.live = all; r.errors = r.quick = 0;
        const after = text(r);
        if (!after || after === before) return;
        r.changed = now();
        r.onText(polish(after), otherText(r));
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
        if (phrases && r.usingTrack) capture?.away();
        r.again = setTimeout(() => listen(r), r.quick ? 250 * r.quick : phrases ? 0 : 80);
      };
      try { if (track) s.start(track); else s.start(); listenToo(r, track); }
      catch {
        r.session = null;
        if (track) { trackWorks = false; return listen(r); }
        fail(r, "start");
      }
    }
    function start({ lang, also = "", patience = 2500, wait = 12000, limit = 450, onText = () => {}, onWait = () => {}, onDone, onFail }) {
      if (run) drop(run);
      const t = now();
      const r = run = { lang, also, other: [], patience, wait, limit, onText, onWait, onDone, onFail, base: "", live: "", began: t, changed: 0, voiced: 0, voicedFor: 0, errors: 0, quick: 0 };
      capture?.fresh();
      r.timer = setInterval(() => {
        const t = now(), said = text(r) || otherText(r);
        if (said) {
          // Still talking but no new words yet? Hold on, though not forever in a noisy room.
          const active = Math.max(r.changed, Math.min(r.voiced, r.changed + 5000)) + (r.usingTrack ? (capture?.lag || 0) * 1000 : 0);
          const quiet = t - active, enough = endDelay(said, r.patience);
          r.onWait(Math.max(0, Math.min(1, (quiet - 900) / (enough - 900)))); // how close Arc is to answering
          if (quiet >= enough) finish();
          return;
        }
        // A clear voice but no words: this track isn't reaching the service, so use the plain microphone.
        if (r.usingTrack && r.session && r.voicedFor > (phrases ? 7000 : 3500)) {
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
  // Sentences with live numbers or a visitor's name are recorded once, in a form that stays true.
  const STEADY = [
    [/\b\d[\d,]*\+? (LeetCode problems)/, "hundreds of $1"], [/^(Archit ne) hundreds of (LeetCode problems)/, "$1 sainkdon $2"], [/(LeetCode पर) \d[\d,]*\+? (सवाल)/, "$1 सैकड़ों $2"],
    [/^(His public snapshot shows) \d[\d,]*\+? contributions/, "$1 his recent contributions"], [/(प्रोफ़ाइल में) \d[\d,]*\+? (योगदान)/, "$1 उनके हाल के $2"], [/^(Public snapshot mein) \d[\d,]*\+? (contributions) hain/, "$1 unke recent $2 hain"],
    [/^I run a fine-tuned multilingual .* model in/, "I run a small multilingual model right in"], [/^I compare your question with .*/, "I compare your question with the examples I’ve learned from, and pick the right answer from Archit’s public portfolio."],
    [/मेरा बहुभाषी .* मॉडल सवाल को .* उदाहरणों से/, "मेरा बहुभाषी मॉडल सवाल को उदाहरणों से"], [/^Main aapke browser mein ek fine-tuned .* model chalata/, "Main aapke browser mein ek multilingual model chalata"], [/^Aapka sawaal .* examples se match karke .*/, "Aapka sawaal examples se match karke sahi jawab chunta hoon."],
    [/^(It’s lovely to meet you), [^,.]+\./, "$1."], [/^(आपसे मिलकर खुशी हुई), [^,।]+।/, "$1।"], [/^(Aapse milkar khushi hui), [^,.]+\./, "$1."]
  ];
  const steady = text => STEADY.reduce((s, [from, to]) => s.replace(from, to), text);
  // The voice reads about twenty seconds in one flow. Longer answers divide between sentences.
  function passages(text, lang) {
    const list = pieces(text).map(steady), whole = list.join(" "), parts = Math.ceil(whole.length / (lang === "en" ? 330 : 260)), out = [[]];
    for (const [i, p] of list.entries()) { out.at(-1).push(p); if (i < list.length - 1 && out.length < parts && /[.!?।]$/.test(p) && out.flat().join(" ").length >= whole.length * out.length / parts * .88) out.push([]); }
    return out.map(x => x.join(" "));
  }
  // Written answers contain signs and short forms that voices stumble over.
  function aloud(text, lang = "en") {
    const hi = /[\u0900-\u097f]/.test(text), to = hi ? " से " : lang === "hinglish" ? " se " : " to ";
    return squash(text
      .replace(/(\d)\s*[–-]\s*(?=\d)/g, "$1" + to)
      .replace(/(\d)\s*[×x]\s*(?=\d)/g, "$1 by ")
      .replace(/(\d(?:\.\d+)?)\/(\d+)/g, hi ? "$2 में से $1" : lang === "hinglish" ? "$2 mein se $1" : "$1 out of $2")
      .replace(/\s*\(([^)]*)\)/g, ", $1,").replace(/,\s*([.,!?।])/g, "$1")
      .replace(/\s[·•|]\s|\s[–—]\s/g, ", ").replace(/\s&\s/g, " and ")
      .replace(/\bPPAP\b/g, "P-P-A-P").replace(/\bMSG\b/g, "M-S-G").replace(/\bCMA\b/g, "C-M-A").replace(/\bDCGAN\b/g, "D-C-GAN").replace(/\bAPI(s?)\b/g, "A-P-I$1")
      .replace(/\bYOLOv8\b/g, "YOLO version 8").replace(/\bGitHub\b/g, "Git Hub").replace(/\bPostgreSQL\b/g, "Postgres").replace(/\bSQL\b/g, "sequel").replace(/\bC\+\+/g, "C plus plus").replace(/\bNode\.js\b/g, "Node").replace(/\bOpenCV\b/g, "Open C-V"));
  }
  const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|fred|junior|kathy|ralph|espeak/i;
  function pickVoice(voices, { hindi, hinglish, locale = "en-IN", chosen = "" }) {
    const lang = v => v.lang.toLowerCase().replace("_", "-");
    const mine = voices.find(v => v.voiceURI === chosen);
    if (mine && (!hindi || lang(mine).startsWith("hi"))) return mine;
    // How human a voice sounds matters more than a perfect accent match.
    const score = v => {
      const l = lang(v), hi = l.startsWith("hi");
      if (hindi ? !hi : !(l.startsWith("en") || (hinglish && hi))) return -1;
      const human = /natural|neural|enhanced|premium|siri/i.test(v.name) ? 100 : /google/i.test(v.name) ? 60 : 0;
      const accent = hindi ? 0 : l === (locale === "en-US" ? "en-us" : "en-in") ? 45 : hinglish ? (hi ? 40 : -70) : l === "en-gb" ? 15 : l === "en-us" ? 10 : 0;
      return 1 + Math.max(0, human + accent - (NOVELTY.test(v.name) ? 200 : 0));
    };
    let best = null, top = 0;
    for (const v of voices) { const s = score(v); if (s > top) { best = v; top = s; } }
    return best;
  }
  // Arc's own voice. Whole answers are recorded in one go by tools/voice/record.py, so the speech
  // flows. A recording is named after its text: an edited answer has none until the script runs again.
  function clipKey(sentences) {
    let h = 0x811c9dc5;
    for (const byte of new TextEncoder().encode(squash([].concat(sentences).map(steady).join(" ")))) h = Math.imul(h ^ byte, 0x01000193) >>> 0;
    return h.toString(16).padStart(8, "0");
  }
  const LANGS = ["en", "hi", "hinglish"], STEP = .04;
  function createPlayer({ base, version = "", Player, load, Decoder }) {
    let index = null, same = {}, opening = null, audio = null, now = null;
    const cache = new Map();
    // The list of recordings is fetched on first use, then one sentence at a time.
    const open = () => opening ||= load(base + "index.json" + version).then(r => r.ok ? r.json() : null).then(x => { index = Object.fromEntries(LANGS.map(l => [l, new Set(x[l])])); same = x.same || {}; }).catch(() => { opening = null; });
    // The longest recording that starts with the next sentence.
    function find(queue, lang) {
      if (index) for (let n = Math.min(queue.length, 12); n; n--) {
        const key = clipKey(queue.slice(0, n)), at = [lang, ...LANGS].find(l => index[l]?.has(key));
        if (at) return { name: at + "/" + key, n };
        if (same[key]) return { name: "hinglish/" + same[key], n }; // Hindi wording, same words aloud
      }
      return null;
    }
    async function shape(bytes) { // loudness every 40 ms, so the orb moves with the words
      try {
        const sound = await new Decoder(1, 1, 24000).decodeAudioData(bytes), data = sound.getChannelData(0), n = Math.round(sound.sampleRate * STEP), out = [];
        for (let i = 0; i < data.length; i += n) { let sum = 0; const end = Math.min(i + n, data.length); for (let j = i; j < end; j++) sum += data[j] * data[j]; out.push(Math.min(1, Math.sqrt(sum / (end - i)) * 4)); }
        return out;
      } catch { return null; }
    }
    function get(name) {
      if (cache.has(name)) return cache.get(name);
      const clip = load(base + name + ".mp3").then(async r => {
        if (!r.ok) throw Error("No recording");
        const bytes = await r.arrayBuffer();
        return { url: URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" })), levels: await shape(bytes) };
      });
      cache.set(name, clip);
      clip.catch(() => cache.delete(name));
      if (cache.size > 40) { const [old, was] = cache.entries().next().value; cache.delete(old); was.then(c => URL.revokeObjectURL(c.url), () => {}); }
      return clip;
    }
    function stop() { if (!now) return; now = null; audio.onended = audio.onerror = null; audio.pause(); }
    return {
      open, find, get, stop,
      // Phones only allow sound that starts from a tap. After this the same player may speak later.
      wake() {
        if (audio) return;
        audio = new Player(); audio.preload = "auto";
        audio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
        audio.play()?.catch?.(() => {});
      },
      play(clip, rate, { onEnd, onError }) {
        this.wake(); stop();
        const mine = now = clip, own = f => () => { if (now === mine) { now = null; f(); } };
        audio.onended = own(onEnd); audio.onerror = own(onError);
        audio.src = clip.url; audio.defaultPlaybackRate = audio.playbackRate = rate;
        audio.play()?.catch?.(own(onError));
      },
      time: () => now ? audio.currentTime : 0,
      level: () => now?.levels ? now.levels[Math.floor(audio.currentTime / STEP)] || 0 : null
    };
  }
  function createMouth({ tts, Utterance, player }) {
    let run = null;
    function stop() {
      if (!run) return;
      clearTimeout(run.timer); clearInterval(run.follow); run = null; player?.stop(); tts.cancel();
    }
    const soon = (work, ms) => new Promise((done, fail) => { setTimeout(() => fail(Error("Too slow")), ms); work.then(done, fail); });
    // own: use Arc's recorded voice where there is one. mute: this device has no voice for the language.
    function say(text, { lang, speech, voice, rate = 1, own = false, mute = false, fill = "", onPiece = () => {}, onProgress = () => {}, onEnd = () => {}, onError = () => {} }) {
      const busy = tts.speaking || tts.pending;
      stop();
      if (busy) tts.cancel();
      const r = run = { queue: pieces(text), heard: false, own: own && !!player };
      const after = (piece, ms) => { r.timer = setTimeout(next, !r.queue.length ? 0 : /[,;:]$/.test(piece) ? 90 : ms); }; // a breath between sentences
      const clip = () => r.own && r.queue.length ? player.find(r.queue, speech) : null;
      // The caption moves on with the voice: about as far in as the text, at the nearest pause.
      function captions(list, sound, length) {
        const all = list.join(" ").length, quiet = i => (sound.levels[i - 1] || 0) + (sound.levels[i] || 0) + (sound.levels[i + 1] || 0);
        let seen = 0;
        return list.map(piece => {
          let at = seen / all * length; seen += piece.length + 1;
          if (at && sound.levels) { let best = 9; const mid = Math.round(at / STEP), reach = 1.2 / STEP; for (let i = Math.max(1, mid - reach | 0), end = Math.min(mid + reach, sound.levels.length - 5); i < end; i++) { const cost = quiet(i) + Math.abs(i - mid) / reach * .12; if (cost < best) { best = cost; at = i * STEP; } } }
          return { piece, at };
        });
      }
      async function recorded(list, name) {
        const spokenFrom = i => { r.own = false; r.queue.unshift(...list.slice(i)); next(); };
        let sound;
        const mine = player.get(name), first = fill && !r.began; r.began = true;
        if (first) { // still on its way after half a second: "Hmm, let me see", as a person would
          const hum = player.find([fill], speech), ready = await Promise.race([mine.then(() => 1, () => 1), new Promise(f => setTimeout(f, 550))]);
          if (run !== r) return;
          if (!ready && hum) {
            const bit = await Promise.race([player.get(hum.name).catch(() => null), mine.then(() => null, () => null)]);
            if (run !== r) return;
            if (bit) await new Promise(f => { player.play(bit, rate, { onEnd: f, onError: f }); setTimeout(f, 2500); });
            if (run !== r) return;
          }
        }
        try { sound = await soon(mine, 5000); }
        catch { if (run === r) spokenFrom(0); return; } // keep one voice for the rest of the reply
        if (run !== r) return;
        const length = (sound.levels?.length * STEP || list.join(" ").length * .075), marks = captions(list, sound, length);
        let shown = 0; onPiece(list[0]);
        const over = () => { clearInterval(r.follow); clearTimeout(r.timer); };
        r.follow = setInterval(() => { if (run !== r) return clearInterval(r.follow); const t = player.time(); while (marks[shown + 1] && t >= marks[shown + 1].at) onPiece(marks[++shown].piece); const from = marks[shown].at, to = marks[shown + 1]?.at ?? length; onProgress(Math.min(1, (t - from) / Math.max(.1, to - from))); }, 60);
        r.timer = setTimeout(() => { if (run === r) { over(); player.stop(); after("", 0); } }, 5000 + length * 1000 / rate);
        player.play(sound, rate, { onEnd: () => { if (run === r) { over(); after("", list.join("").length < 30 ? 60 : 170); } }, onError: () => { if (run === r) { over(); spokenFrom(shown); } } });
      }
      function next() {
        if (run !== r) return;
        clearTimeout(r.timer);
        if (!r.queue.length) { run = null; return onEnd(); }
        const now = clip(), list = r.queue.splice(0, now?.n || 1), ahead = clip();
        if (ahead) player.get(ahead.name).catch(() => {});
        if (now) recorded(list, now.name); else spoken(list[0]);
      }
      function spoken(piece) {
        if (mute) { stop(); return onError("missing"); }
        r.heard = false;
        const u = r.utterance = new Utterance(aloud(piece, speech)); // kept: Chrome drops events of collected utterances
        u.lang = voice?.lang || lang; u.rate = rate;
        if (voice) u.voice = voice;
        const broken = () => { if (run === r && r.utterance === u) { stop(); onError(); } };
        // Some voices report each word. The others are followed by the clock.
        const began = () => { r.heard = true; const from = performance.now(), all = 300 + piece.length * 68 / rate; clearInterval(r.follow); r.follow = setInterval(() => run === r ? onProgress(Math.min(1, (performance.now() - from) / all)) : clearInterval(r.follow), 60); };
        u.onstart = began;
        u.onboundary = e => { if (run === r && r.utterance === u && e.charIndex > 0) { clearInterval(r.follow); onProgress(Math.min(1, e.charIndex / u.text.length + .03)); } };
        u.onend = () => { if (run === r && r.utterance === u) { r.heard = true; clearTimeout(r.timer); clearInterval(r.follow); onProgress(1); after(piece, 130); } };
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
      }
      if (r.own) { player.wake(); soon(player.open(), 2500).catch(() => {}).then(next); return; }
      // Chrome can swallow speech that is queued right after a cancel.
      if (busy) r.timer = setTimeout(next, 80); else next();
    }
    return { say, stop, ready(soonNeeded = []) { player?.wake(); player?.open().then(() => { for (const x of soonNeeded) { const c = player.find([x], "en"); if (c) player.get(c.name).catch(() => {}); } }); }, level: () => player?.level() ?? null, get active() { return !!run; } };
  }

  const api = { createCapture, createEar, createMouth, createPlayer, clipKey, merge, join, polish, endDelay, pieces, passages, steady, aloud, pickVoice };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.ArcVoice = api;
})();
