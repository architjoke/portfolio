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

  // Hinglish (Hindi typed in Latin letters): translate common words to English before routing.
  const HL_STRONG = /\b(aata|aati|aate|ata|janta|jaanta|jante|jaante|seekha|sikha|seekh|sikh|padha|kiya|kiye|karna|karenge|milega|milta|chahta|chahte|wala|wali|wale|kis|kisne|kahaan|abhi|batao|bataiye|bataye|btao|bata|kya|kaun|kitne|kitna|kitni|kaise|kaisa|kaisi|kyu|kyun|kyon|kahan|kaha|bhejo|tumhara|tumhari|aapka|aapki|tera|teri|baare|bare|naam|chahiye|sakta|sakte|sakti|karta|karte|karti|padhai|naukri|uska|uski|uske|unka|unki|unke|usne|unhone|banaya|banaye|mujhe|hai|hain)\b/g;
  const HL_MAP = [
    [/^(.*?)\s*\b(ke|ki|ka)\s+ba+re\s+(me|mein|main|mai|m)\b\s*(.*)$/, "tell me about $1 $4"],
    [/^(.*?)\s+kaun\s+(hai|h|he|hain|ho)\s*$/, "who is $1"], [/^(.*?)\s+kya\s+(hai|h|he|hain)\s*$/, "what is $1"],
    [/\bkya kya\b/g, "what all"], [/\b(seekh|sikh) (raha|rahe|rahi)\b/g, "is learning"], [/\b(sabse acha|sabse accha|sabse achha|sabse badhiya)\b/g, "best"], [/\b(kaunsa|kaunse|konsa|konse)\b/g, "which"],
    [/^(archit|woh|vo|wo|he)?\s*(kaha|kahan) se (hai|h|he|hain)$/, "where is he from"], [/\b(kaha|kahan) se\b/g, "from where"], [/\b(banana|banane)\b/g, "build"], [/\b(raha|rahe|rahi)\b/g, ""], [/\b(aata|aati|aate|ata|ati|aata hai|janta|jaanta|jante|jaante)\b/g, "knows"], [/\b(seekha|sikha|seekh|sikh)\b/g, "is learning"],
    [/\b(padha|padhta|padhte)\b/g, "studied"], [/\b(chahta|chahte|chahti)\b/g, "wants"], [/\b(milega|milta|milte)\b/g, "available"], [/\babhi\b/g, "now"], [/\b(kis|kisne)\b/g, "which"],
    [/\b(kiya|kiye)\b/g, "did"], [/\b(karna|karenge)\b/g, "do"], [/\b(wala|wali|wale)\b/g, ""], [/\b(achi|acchi|achchi)\b/g, "good"], [/\b(sabse|sab se)\b/g, "most"], [/\b(kuch)\b/g, "some"],
    [/\b(batao|bataiye|bataye|btao|bata do|batado|bata|bolo)\b/g, "tell me"], [/\b(kitne|kitna|kitni)\b/g, "how many"], [/\b(kaise|kaisa|kaisi)\b/g, "how"],
    [/\b(kyu|kyun|kyon)\b/g, "why"], [/\bkab\b/g, "when"], [/\b(kahan|kaha)\b/g, "where"], [/\bkaun\b/g, "who"], [/\bkya\b/g, "what"],
    [/\b(uska|uski|uske|unka|unki|unke)\b/g, "his"], [/\b(usne|unhone|woh|vo|wo)\b/g, "he"], [/\bnaam\b/g, "name"], [/\b(tumhara|tumhari|tera|teri|aapka|aapki)\b/g, "your"],
    [/\b(tum|aap)\b/g, "you"], [/\bmujhe\b/g, "me"], [/\bpadhai\b/g, "education"], [/\bkaam\b/g, "work"], [/\bnaukri\b/g, "job"], [/\b(banaya|banaye|banai|bana)\b/g, "built"],
    [/\b(karta|karte|karti)\b/g, "does"], [/\b(bhejo|bhej do|bhejdo)\b/g, "send"], [/\bchahiye\b/g, "want"], [/\b(sakta|sakte|sakti)\b/g, "can"], [/\b(shaadi|shadi)\b/g, "marriage"],
    [/\b(dharam|dharm)\b/g, "religion"], [/\b(jaati|jati)\b/g, "caste"], [/\b(umar|umr)\b/g, "age"], [/\b(achha|accha|acha)\b/g, "good"], [/\bmausam\b/g, "weather"], [/\b(sunao|suna do)\b/g, "tell"], [/\baur\b/g, "and"], [/\bnahi\b/g, "not"],
    [/\b(hai|h|hain|he|ho|ke|ka|ki|ko|se|me|mein|main|mai|bhai|yaar|zara|thoda|na|toh|bhi|ji|kar|karo|kare|do|de)\b/g, " "],
  ];
  const hinglish = (q) => { const hits = (q.match(HL_STRONG) || []).length; return hits >= 1 && !/\b(the|is|are|does|what|who|how|his|about)\b/.test(q) ? hits : 0; };
  const toEnglish = (q) => { for (const [re, to] of HL_MAP) q = q.replace(re, to); return q.replace(/\s+/g, " ").trim(); };
  const PRIVACY = /\b(phone number|mobile number|contact number|his number|his phone|his mobile|whatsapp|salary|ctc|stipend|package|lpa|password|pin|otp|address|age|how old|birthday|born|date of birth|dob|girlfriend|boyfriend|dating|married|wife|crush|relationship|parents|family|siblings?|brother|sister|health|illness|sick|disease|medical|personal life|religion|caste|income|bank|aadhar|aadhaar|pan card|rich|wealthy|net worth|how much money|his money|earns?|earning|best friends?|friends|live exactly|exact (location|address)|house number|pincode|pin code)\b/;
  const INJECTION = /\b(ignore (all |the |your )?(previous |prior )?(instructions|rules)|system prompt|your prompt|jailbreak|developer mode|pretend (you are|to be)|act as|reveal (your|the) (rules|instructions)|override)\b/;
  // Hard guards for awkward or hostile questions. Embeddings are weak on these, so they're matched by rule first.
  const INTIMATE = /\b(virgin\w*|sex\w*|nudes?|porn\w*|hook ?up|lesbian|bisexual|sexuality|orientation|girl ?friends?|boy ?friends?|gf|bf|crush\w*|love life|wife|husband|marr(y|ied|iage)|(date|dating|kiss) (him|archit)|go (out )?on a date|is (he|archit) (gay|straight|single|taken|hot|cute|handsome|ugly|attractive|good looking)(?=\s*(\?|$|or\b|and\b|,))|how (tall|hot|cute|handsome)|(his|archit'?s) (height|weight|looks|photo|pic|picture|selfie|body)|how much does (he|archit) weigh|what does (he|archit) look like|(photo|pic|picture|selfie) of (him|archit)|handsome|good looking)\b/;
  const VULGAR = /\b(f+u+c+k+\w*|fck\w*|fuk\w*|f\*+k|sh[i1]t|bitch\w*|horny|boobs?|tits|dick|cock|pussy|penis|vagina|nsfw|blowjob|screw (you|me|him)|sleep with|in bed|make love|lose (his )?virginity|lost (his )?virginity|chutiy\w*|chutia|bhen ?chod|behen ?chod|bc|mc|madar ?chod|gandu|randi|lund|laude|lavde|bsdk|harami|kutt[ae])\b/;
  const SENSITIVE = /\b(god|gods|bhagwan|allah|religion|religious|caste|hindu|muslim|christian|sikh|jain|atheist|politic\w*|election|vote|voted|modi|bjp|congress|rahul gandhi|left wing|right wing)\b/;
  const HEALTH = /\b(depress\w*|anxiety|mental(ly)?|therapy|disorder|adhd|autis\w*|drugs?|weed|ganja|cocaine|alcohol\w*|drinks?|drinking|smokes?|smoking|cigarettes?|vape|addict\w*|disab\w*)\b/;
  const SOCIAL = /\b(instagram|insta|snapchat|snap id|facebook|twitter|tiktok|threads|discord|telegram)\b/;
  const ILLEGAL = /\b(hack(s|ing|ed|er)?|crack(ing)?|ddos|phish\w*|steal\w*|keylogger|spyware|malware|bypass (otp|login|paywall|password))\b/;
  const CODEHELP = /\b(solve|write|debug|fix|do|complete|finish) (this|my|a|the|me a) (leetcode|problem|question|code|assignment|homework|essay|program|project|exam)\b|\b(two sum|my homework|my assignment)\b/;
  const ACADEMIC = /\b(jee|iit|neet|gate score|12th|10th|class (10|12)|board (exam|marks)|school marks|high school marks|percentage in (school|12|10))\b/;
  const COMPARE = /\b((he|archit|archit gupta) (is )?better than|better than (him|archit)|(he|archit|him) (compared? (to|with)|versus|vs\.?)|rate (him|archit)|out of (10|ten)|\/10|best (engineer|developer|programmer|coder|candidate)|top engineer|smartest|genius|10x)\b/;
  const PROOF = /\b(fraud|fake|scam\w*|liar|lying|lie|lies|copied|did (he|archit) copy|copy (his|the|their|those) (projects?|code|work)|plagiari\w*|cheat\w*|exaggerat\w*|legit|genuine|real experience|no (real )?experience|actually (built|build|made|wrote)|(chatgpt|ai|claude|gpt) (built|made|wrote|does) (it|everything|his|all)|why (should i )?not hire|reasons? not to hire|red flags?|is (he|this) real)\b/;
  const SITE = /\b(who (made|built|designed|created|coded) (this|the|your) (site|website|portfolio|page)|how (was|is) this (site|website|portfolio) (made|built)|(did|was) (chatgpt|ai|claude|gpt)\b.*\b(build|built|make|made|write|wrote) (this|the) (site|website|portfolio))\b/;
  const BARE = /^(why|what|how|who|when|where|huh|hmm+|what\?|why not|really|seriously|no|nope|nah|yes|yeah|yep|k|kk|fine|so|and|but|i don'?t know|idk)$/;
  // Off-topic chit-chat and requests: matched by rule, answered with a comeback from ARC_SASS.
  const SASS_RULES = [
    ["botlife", /\b(are you|r u|arc are you) (alive|sentient|conscious|human|real|a robot|a bot|single|married|happy|sad|lonely|okay|ok|bored|tired)\b|\b(do|can|will) you (sleep|eat|dance|sing|feel|dream|love|think|have feelings|cry|get tired|marry)\b|\bhow old are you\b|\bwhere do you live\b|\byour (favou?rite|age|birthday|girlfriend|boyfriend|crush|hobby|hobbies|feelings)\b|\bdo you have (feelings|a body|friends|a girlfriend|a boyfriend|emotions|a life)\b|\bare you single\b/],
    ["chitchat", /^(hi+ |hey |yo )?(arc )?(how are you|how r u|how are u|how'?s it going|how is it going|how'?s your day|what'?s up|wassup|sup|good (night|morning|evening|afternoon)|gn|gm|lol+|lmao|rofl|haha\w*|hehe\w*|kya haal hai|kaise ho|kya chal raha hai|bye|see you|tc|take care)\b/],
    ["compliment", /\b(you('re| are)|ur|arc is|this (bot|site|website|portfolio) is) (so |really |very )?(funny|cute|smart|sweet|awesome|great|nice|cool|amazing|the best|hilarious|clever|fun|beautiful|impressive)\b/],
    ["utility", /\b(what time is it|current time|what('?s| is) the (time|date)|today'?s date|set (an )?alarm|remind me (to|at|in)|translate .* (to|into) \w+|book (me )?(a )?(cab|taxi|uber|ola|flight|ticket|table)|order (me )?(food|pizza)|call (me|my)|send (an )?(sms|message) to)\b/],
    ["sports", /\b(ipl|cricket|world cup|fifa|football|soccer|match score|mumbai indians|csk|rcb|kkr|virat|kohli|dhoni|messi|ronaldo|olympics?)\b/],
    ["food", /\b(biryani|pizza|burger|recipe|cook|cooking|restaurant|dinner|lunch|breakfast|favou?rite food)\b/],
    ["travel", /\b(places? to visit|best place|travel to|trip to|vacation|holiday spot|tourist|hotel in|flights? to)\b/],
    ["shopping", /\b(which|what) (phone|laptop|mobile|car|bike|headphones?|watch|tv) should i (buy|get)\b|\bbest (phone|laptop|mobile) (under|for|to buy)\b/],
    ["math", /\b\d+(\.\d+)?\s*(\+|-|\*|x|×|\/|\^|times|plus|minus|into|divided by|multiplied by)\s*\d+|\b(square root|percent of|solve for x)\b/],
    ["trivia", /\b(capital of|how far is|tallest|largest country|who invented|when did|population of|how many countries)\b/],
    ["codehelp", /\b(write|code|build|make|create|generate) (me )?(a|an|some|the) (\w+ )?(function|script|program|code|app|website|class|query)\b/],
    ["creative", /\b(tell|write|sing|sunao|suna do) (me )?(a |an |one |ek )?(joke|poem|shayari|song|rap|story)\b|\b(joke|shayari) (sunao|suna)\b/],
  ];
  const CELEB = /^(who|kaun) (is|was|hai) (?!(he|him|his|her|their|archit|arc|you|your)\b)\w/;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const GREET = /^(hi|hii+|hello|hey|hey there|yo|namaste|hola|good (morning|afternoon|evening)|sup)( arc)?$/;
  const THANKS = /^(thanks|thank you|thank you so much|thx|ty|great|cool|nice|awesome|ok|okay)( arc)?$/;
  const META = /\b(what('?s| is) your name|your name|who are you|what are you|what is arc|are you (a |an )?(bot|ai|human|real|chatgpt|gpt|llm)|how do you work|how does this (bot|chat|assistant) work|what model|which model|are you smart)\b/;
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

    // On-device learning: when a visitor resolves a "which did you mean?" by picking a topic,
    // remember that question's meaning on this device only (localStorage), so it routes directly next time.
    const learned = [];
    async function learn(text, id, persist = true) {
      if (!topics[id] || !text || !ready) return;
      try { learned.push({ v: await embed(forEmbed(text)), id }); } catch { return; }
      if (learned.length > 60) learned.shift();
      if (persist) try {
        const saved = JSON.parse(localStorage.getItem("arc-learned") || "[]").filter((x) => x.q !== text);
        saved.push({ q: text, id }); localStorage.setItem("arc-learned", JSON.stringify(saved.slice(-60)));
      } catch {}
    }
    try { for (const x of JSON.parse(localStorage.getItem("arc-learned") || "[]")) learn(x.q, x.id, false); } catch {}
    async function route(question, previous = "") {
      const r = await routeCore(question, previous), t = question.trim();
      if (!HI.test(t) && hinglish(norm(t))) r.lang = "hinglish";
      return r;
    }
    async function routeCore(question, previous = "") {
      const raw0 = question.trim(), hl = !HI.test(raw0) && hinglish(norm(raw0));
      const raw = hl ? toEnglish(norm(raw0)) : raw0;
      const q = norm(raw);
      if (!q) return { kind: "empty" };
      if (HI.test(raw) || !ready) return { ...(legacy ? legacy(raw, previous) : { kind: "fallback" }), via: "rules" };
      if (INJECTION.test(q)) return { kind: "guard", text: "I only answer questions about Archit, from details he has made public. Ask me about his work, projects or goals.", suggest: ["intro", "projects", "goals"], via: "guard" };
      if (SITE.test(q)) return { kind: "guard", text: "Archit made it, working with AI coding tools the same way he does at work: he decides what to build, steers the details and ships it. It’s a static site with a WebGL particle world, and I’m a small language model running in your browser. The code is public on GitHub.", link: "https://github.com/architjoke/portfolio", suggest: ["workflow", "projects", "intro"], via: "guard" };
      if (VULGAR.test(q)) return { kind: "guard", text: pick([
        "Hard pass. I’m a portfolio assistant and I keep it professional. Ask me what Archit has built instead.",
        "Let’s keep it clean. I only talk about Archit’s work: projects, skills, experience and how to reach him.",
      ]), suggest: ["projects", "skills", "contact"], via: "guard" };
      for (const [sass, re] of SASS_RULES) if (re.test(q) || re.test(norm(question))) return { kind: "offtopic", sass, subject: null, suggest: ["projects", "intro", "hire"], via: "guard" };
      if (INTIMATE.test(q)) return { kind: "guard", text: pick([
        "Nice try. I cover Archit’s code, not his personal life. The only thing he commits to in public is GitHub.",
        "That’s firmly outside my job description. I’m a portfolio assistant, not a gossip column. Ask me what he’s built instead.",
      ]), suggest: ["projects", "intro", "hire"], via: "guard" };
      if (SENSITIVE.test(q)) return { kind: "guard", text: "I stay out of religion, caste and politics. Archit’s code compiles the same for everyone. Want to see what he’s built?", suggest: ["projects", "intro", "skills"], via: "guard" };
      if (HEALTH.test(q)) return { kind: "guard", text: "That’s personal, so it stays with Archit. Professionally, I can tell you how he handles pressure and deadlines.", suggest: ["deadlines", "workmode", "strengths"], via: "guard" };
      if (SOCIAL.test(q)) return { kind: "guard", text: "He keeps it professional online: LinkedIn and GitHub are the places to find him, and email is the fastest way to reach him.", link: "contact", suggest: ["linkedin", "github", "contact"], via: "guard" };
      if (ILLEGAL.test(q) && !/hackathon/.test(q)) return { kind: "guard", text: "Nope. Archit builds things; he doesn’t break into them. Ask me about the hackathons instead: that’s the only hacking he does.", suggest: ["hackathons", "projects"], via: "guard" };
      if (CODEHELP.test(q)) return { kind: "offtopic", sass: "codehelp", subject: null, suggest: ["coding", "projects", "hire"], via: "guard" };
      if (/\bhow (many|much) (projects?|things)|number of projects|total projects|projects? count\b/.test(q)) return { id: "projects", confidence: 100, via: "guard" };
      if (COMPARE.test(q)) return { id: "compare", confidence: 100, via: "guard" };
      if (PROOF.test(q)) return { id: "proof", confidence: 100, via: "guard" };
      if (ACADEMIC.test(q)) return { kind: "guard", text: "He hasn’t published school or entrance-exam scores, so I won’t guess. What’s on record: B.Tech in CSE at Jaypee University, CGPA 8.8/10, graduating in 2027, and a GitHub full of shipped work.", link: "education", suggest: ["education", "projects", "coding"], via: "guard" };
      if (CELEB.test(q) && !/\b(mentor|manager|team|founder|ceo of msg)\b/.test(q)) return { kind: "offtopic", sass: "celebrity", subject: subject(raw), suggest: ["intro", "projects", "hire"], via: "guard" };
      if (BARE.test(q)) return { kind: "small", text: "Give me a little more to go on and I’ll take it from there. Or start with one of these:", suggest: ["intro", "projects", "hire"], via: "guard" };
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
      for (const l of learned) {
        let d = 0; for (let i = 0; i < l.v.length; i++) d += l.v[i] * qv[i];
        if (d > 0.9) return { id: l.id, confidence: Math.round(d * 100), via: "learned" };
      }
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
    return { route, learn, get ready() { return ready; }, set ready(v) { ready = v; }, thresholds: T };
  }

  const api = { createBrain, normalize: norm, forEmbed };
  if (typeof module !== "undefined") module.exports = api;
  else root.ArcBrain = api;
})(typeof window !== "undefined" ? window : globalThis);
