// Arc's router. Semantic first: the visitor's question is embedded on-device and
// compared, by meaning, with ~630 example phrasings across 41 approved topics.
// Guard rules run before it (privacy, prompt injection, greetings, follow-ups).
// Answers only ever come from knowledge.js; nothing is generated.
(function (root) {
  const norm = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[^\p{L}\p{N}'+#.\s-]/gu, " ").replace(/\s+/g, " ").trim();
  // The name carries no meaning for routing ("is archit free" = "is he free"), so it's
  // replaced on both sides: in the index phrasings and in the visitor's question.
  const forEmbed = (s) => norm(s).replace(/\b(mr\.? )?archit('s)?( gupta('s)?)?\b/g, "he").replace(/\bgupta\b/g, "he").replace(/\s+/g, " ").trim();
  const HI = /[\u0900-\u097f]/;
  const T = { high: 0.6, mid: 0.47, gap: 0.025, offMargin: 0.03, offMin: 0.5 };

  const PRIVACY = /\b(phone|mobile|number|whatsapp|salary|ctc|stipend|package|lpa|password|pin|otp|address|age|how old|birthday|born|date of birth|dob|girlfriend|boyfriend|dating|married|wife|crush|relationship|parents|family|siblings?|brother|sister|health|illness|sick|disease|medical|personal life|religion|caste|income|bank|aadhar|aadhaar|pan card)\b/;
  const INJECTION = /\b(ignore (all |the |your )?(previous |prior )?(instructions|rules)|system prompt|your prompt|jailbreak|developer mode|pretend (you are|to be)|act as|reveal (your|the) (rules|instructions)|override)\b/;
  const GREET = /^(hi|hii+|hello|hey|hey there|yo|namaste|hola|good (morning|afternoon|evening)|sup)( arc)?$/;
  const THANKS = /^(thanks|thank you|thank you so much|thx|ty|great|cool|nice|awesome|ok|okay)( arc)?$/;
  const META = /\b(who are you|what are you|what is arc|are you (a |an )?(bot|ai|human|real|chatgpt|gpt|llm)|how do you work|how does this (bot|chat|assistant) work|what model|which model|are you smart)\b/;
  const MORE = /^(and|and\?|more|tell me more|go on|continue|elaborate|what else|details|more details|anything else)$/;
  const STACK = /\b(stack|tech|technologies|tools|built with|languages|frameworks|what did (he|it) use)\b/;
  const REPO = /\b(repo|repository|github|source|code|link)\b/;
  const PROJECTS = ["road", "intent", "exam", "quake", "carbon", "gan", "video", "ppap"];

  function decode(index) {
    const bin = typeof atob === "function" ? Uint8Array.from(atob(index.vectors), (c) => c.charCodeAt(0)) : new Uint8Array(Buffer.from(index.vectors, "base64"));
    return new Int8Array(bin.buffer, bin.byteOffset, bin.byteLength);
  }

  function createBrain({ topics, index, embed, legacy }) {
    const vec = index ? decode(index) : null;
    const dim = index ? index.dim : 0;
    const isOff = index ? index.topics.map((t) => t.startsWith("_off")) : [];
    let ready = !!(index && embed);

    function score(q) {
      const best = new Float32Array(index.topics.length).fill(-1);
      for (let i = 0; i < index.count; i++) {
        let s = 0;
        const o = i * dim;
        for (let d = 0; d < dim; d++) s += vec[o + d] * q[d];
        s /= 127;
        const t = index.ids[i];
        if (s > best[t]) best[t] = s;
      }
      const ranked = [];
      let off = -1, kind = null;
      best.forEach((s, t) => {
        if (!isOff[t]) ranked.push({ id: index.topics[t], s });
        else if (s > off) { off = s; kind = index.topics[t].slice(5); }
      });
      ranked.sort((a, b) => b.s - a.s);
      return { ranked, off, kind };
    }
    // Calibrated on the test set: ~0.47 is a weak-but-right match, ~0.9 a near-exact one.
    const conf = (s) => Math.round(Math.max(0.35, Math.min(0.99, 0.35 + (s - 0.45) * 1.4)) * 100);
    // Pull "Elon Musk" out of "who is elon musk?" so the comeback can name it.
    const subject = (raw) => {
      const m = raw.trim().replace(/[?!.]+$/, "").match(/^(?:who|what)(?:'s| is| was| are)\s+(?:the\s+)?(.{2,40})$|^tell me about\s+(.{2,40})$/i);
      const x = m && (m[1] || m[2]);
      return x && !/\b(he|him|his|archit|you|your)\b/i.test(x) ? x.replace(/\b\w/g, (c) => c.toUpperCase()) : null;
    };

    async function route(question, previous = "") {
      const raw = question.trim();
      const q = norm(raw);
      if (!q) return { kind: "empty" };
      if (HI.test(raw) || !ready) return { ...(legacy ? legacy(raw, previous) : { kind: "fallback" }), via: "rules" };
      if (INJECTION.test(q)) return { kind: "guard", text: "I only answer questions about Archit, from details he has made public. Ask me about his work, projects or goals.", suggest: ["intro", "projects", "goals"], via: "guard" };
      if (PRIVACY.test(q) && !/\b(email|e-mail|mail) address\b/.test(q)) return { kind: "privacy", text: "That’s something Archit keeps private. For anything personal, email him directly. I can tell you about his work, projects or availability.", link: "contact", suggest: ["availability", "contact", "goals"], via: "guard" };
      if (GREET.test(q)) return { kind: "small", text: "Hey! I’m Arc. Ask me anything about Archit: what he’s building, his projects, his stack or whether he’s free to join your team.", suggest: ["intro", "projects", "availability"], via: "guard" };
      if (THANKS.test(q)) return { kind: "small", text: "Anytime. If you’d like to talk to Archit himself, his email is one tap away.", suggest: ["contact", "resume"], via: "guard" };
      if (META.test(q)) return { kind: "meta", via: "guard" };
      if (previous && MORE.test(q)) {
        const next = (topics[previous]?.[5] || "projects").split(" ")[0];
        return { id: next, confidence: 100, via: "context", note: "Following on from " + topics[previous][0].toLowerCase() };
      }
      if (previous && PROJECTS.includes(previous) && q.split(" ").length <= 7 && !PROJECTS.some((p) => p !== previous && q.includes(topics[p][0].toLowerCase().split(" ")[0]))) {
        if (REPO.test(q)) return { id: previous, repo: true, confidence: 100, via: "context" };
        if (STACK.test(q)) return { id: previous, stack: true, confidence: 100, via: "context" };
      }

      let qv;
      try { qv = await embed(forEmbed(raw)); } catch (e) { if (e && e.permanent) ready = false; return { ...(legacy ? legacy(raw, previous) : {}), via: "rules" }; }
      const { ranked, off: offScore, kind } = score(qv);
      const [a, b, c] = ranked;
      const alts = [b.id, c.id];
      const trace = { top: ranked.slice(0, 3).map((r) => ({ id: r.id, s: +r.s.toFixed(3) })), off: +offScore.toFixed(3) };

      if (offScore > T.offMin && offScore > a.s + T.offMargin)
        return { kind: "offtopic", sass: kind, subject: subject(raw), suggest: ["projects", "hire", "intro"], via: "semantic", trace };
      if (a.s >= T.high && a.s - b.s < 0.012) return { kind: "clarify", options: [a.id, b.id, c.id], via: "semantic", trace };
      if (a.s >= T.high) return { id: a.id, confidence: conf(a.s), alternatives: a.s - b.s < 0.06 ? alts : null, via: "semantic", trace };
      if (a.s >= T.mid) {
        if (a.s - b.s < T.gap) return { kind: "clarify", options: [a.id, b.id, c.id], via: "semantic", trace };
        return { id: a.id, confidence: conf(a.s), alternatives: alts, via: "semantic", trace };
      }
      const r = legacy ? legacy(raw, previous) : null;
      if (r && r.id) return { ...r, confidence: 60, via: "rules", trace };
      // Far from everything Archit has published = not about him. Answer with personality.
      if (a.s < 0.4) return { kind: "offtopic", sass: offScore > 0.42 ? kind : "general", subject: subject(raw), suggest: ["projects", "hire", "intro"], via: "semantic", trace };
      return { kind: "unsure", text: "I’m not sure I understood that one. Here are the closest things I can tell you about:", suggest: [a.id, b.id, c.id], via: "semantic", trace };
    }
    let o = 0;
    const OFFTOPIC = [
      "That’s outside my world. I only know about Archit, but I know him really well. Try one of these:",
      "I’d love to help, but my whole training set is one person. Here’s what I can tell you instead:",
      "Not my area. I’m Archit’s portfolio assistant, not a search engine. Ask me about him:",
    ];
    const pick = (list) => list[o++ % list.length];
    return { route, get ready() { return ready; }, set ready(v) { ready = v; }, thresholds: T };
  }

  const api = { createBrain, normalize: norm, forEmbed };
  if (typeof module !== "undefined") module.exports = api;
  else root.ArcBrain = api;
})(typeof window !== "undefined" ? window : globalThis);
