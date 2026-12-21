// Semantic routing stays on this device. Responses come from the approved catalogue.
(function (root) {
/* Devanagari → Roman Hindi, so Hinglish questions get Hinglish answers. Includes a common schwa-deletion rule. */
const DV_C = { "क":"k","ख":"kh","ग":"g","घ":"gh","ङ":"n","च":"ch","छ":"chh","ज":"j","झ":"jh","ञ":"n","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h" };
const DV_N = { "क":"q","ख":"kh","ग":"g","ज":"z","ड":"r","ढ":"rh","फ":"f" };
const DV_V = { "ऑ":"o","अ":"a","आ":"aa","इ":"i","ई":"i","उ":"u","ऊ":"oo","ए":"e","ऐ":"ai","ओ":"o","औ":"au","ऋ":"ri" };
const DV_M = { "ॉ":"o","ॅ":"e","ा":"a","ि":"i","ी":"i","ु":"u","ू":"u","े":"e","ै":"ai","ो":"o","ौ":"au","ृ":"ri" };
function romanWord(w) {
  const ak = []; // [consonant text, vowel text or null for inherent a, isConsonant]
  for (let i = 0; i < w.length; i++) {
    let ch = w[i];
    if (DV_C[ch]) {
      let c = DV_C[ch];
      if (w[i + 1] === "\u093c") { c = DV_N[ch] || c; i++; }
      if (w[i + 1] === "\u094d") { i++; if (ak.length && ak[ak.length - 1].open) ak[ak.length - 1].c += c; else ak.push({ c, v: "", open: true }); continue; }
      const prev = ak[ak.length - 1];
      if (prev && prev.open) { prev.c += c; prev.open = false; prev.v = null; } else ak.push({ c, v: null });
      const m = w[i + 1];
      if (DV_M[m]) { ak[ak.length - 1].v = DV_M[m]; i++; }
    } else if (DV_V[ch]) ak.push({ c: "", v: DV_V[ch] });
    else if (ch === "\u0902" || ch === "\u0901") { if (ak.length) ak[ak.length - 1].n = true; }
    else if (ch === "\u0903") { if (ak.length) ak[ak.length - 1].h = true; }
    else ak.push({ raw: ch });
  }
  const isA = (a) => a && !a.raw && a.v === null && !a.open;
  const del = [];
  // Schwa deletion, right to left: drop a final "a", and a medial "a" between a vowel and a sounded syllable.
  for (let i = ak.length - 1; i > 0; i--) {
    const a = ak[i], nx = ak[i + 1], pv = ak[i - 1];
    if (!isA(a) || a.n || pv.raw) continue;
    if (i === ak.length - 1) { del[i] = true; continue; }
    if (nx && !nx.raw && (nx.v || (isA(nx) && !del[i + 1]))) del[i] = true;
  }
  return ak.map((a, i) => a.raw || a.c + (a.v === null ? (del[i] ? "" : "a") : a.v) + (a.n ? "n" : "") + (a.h ? "h" : "")).join("");
}
const DV_WORDS = { "एआई":"AI","बीटेक":"B.Tech","सीजीपीए":"CGPA","ईमेल":"email","में":"mein","हैं":"hain","है":"hai","नहीं":"nahi","यह":"yeh","वह":"woh","कंप्यूटर":"computer","इंजीनियर":"engineer","इंजीनियरिंग":"engineering","प्रोजेक्ट":"project","बैकएंड":"backend","प्लेटफ़ॉर्म":"platform","टेक":"tech","प्रोडक्ट":"product","इंटर्न":"intern" };
const toRoman = (s) => s.replace(/[\u0900-\u097f]+/g, (w) => DV_WORDS[w] || romanWord(w)).replace(/।/g, ".")
  .replace(/\b(archit|gupta|rohtak|jaypi)\b/g, (w) => w[0].toUpperCase() + w.slice(1)).replace(/(^|[.?!:]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase());

  const HI = /[\u0900-\u097f]/;
  const norm = s => s.normalize("NFC").toLowerCase().replace(/[’']/g, "'").replace(/[^\p{L}\p{M}\p{N}'+#.\s-]/gu, " ").replace(/\s+/g, " ").trim();
  const forEmbed = s => norm(s).replace(/\b(mr\.? )?archit('s)?( gupta('s)?)?\b|\bgupta\b/g, "he")
    .replace(/अर्चित( गुप्ता)?/g, "वह").replace(/\s+/g, " ").trim();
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
    ["creative", /\b(funny|majedar|mazedar|mazaak|joke|chutkula) (bolo|sunao|suna|batao|bata|karo)\b/],
    ["creative", /\b(tell|write|sing|sunao|suna do) (me )?(a |an |one |ek )?(joke|poem|haiku|shayari|song|rap|story)\b|\b(joke|shayari) (sunao|suna)\b/],
  ];
  const CELEB = /^(who|kaun) (is|was|hai) (?!(he|him|his|her|their|archit|arc|you|your)\b)\w/;

  const GREET = /^(hi|hii+|hello|hey|hey there|yo|namaste|hola|good (morning|afternoon|evening)|sup)( arc)?$/;
  const THANKS = /^(thanks|thank you|thank you so much|thx|ty|great|cool|nice|awesome|ok|okay)( arc)?$/;
  const META = /\b(what('?s| is) your name|your name|who are you|what are you|what is arc|are you (a |an )?(bot|ai|human|real|chatgpt|gpt|llm)|how do you work|how does this (bot|chat|assistant) work|what model|which model|are you smart)\b/;
  const MORE = /^(and|and\?|more|tell me more|go on|continue|elaborate|what else|details|more details|anything else)$/;
  const STACK = /\b(stack|tech|technologies|tools|built with|languages|frameworks|what did (he|it) use)\b/;
  const REPO = /\b(repo|repository|github|source|code|link)\b/;
  const PROJECTS = ["road", "intent", "exam", "quake", "carbon", "gan", "video", "ppap"];

  // Character n-grams provide a second nearest-neighbour signal for typos
  // and short names. The validation split determines how much to trust it.
  function lexicalIndex(index) {
    function features(text) {
      const grams = new Set();
      for (const word of text.split(" ")) {
        const w = "^" + word + "$";
        for (let n = 2; n <= 4; n++)
          for (let i = 0; i+n <= w.length; i++) grams.add(w.slice(i, i+n));
      }
      return grams;
    }
    const lookup = new Map(), norms = new Float32Array(index.count);
    index.texts.forEach((s, i) => {
      for (const g of features(s)) {
        if (!lookup.has(g)) lookup.set(g, { docs: [] });
        lookup.get(g).docs.push(i);
      }
    });
    for (const entry of lookup.values()) {
      entry.weight = Math.log((index.count + 1) / (1 + entry.docs.length)) ** 2;
      for (const i of entry.docs) norms[i] += entry.weight;
    }
    return text => {
      const hits = new Float32Array(index.count);
      let norm = 0;
      for (const g of features(text)) {
        const entry = lookup.get(g);
        if (!entry) continue;
        norm += entry.weight;
        for (const i of entry.docs) hits[i] += entry.weight;
      }
      const best = Array(index.topics.length).fill(0);
      for (let i = 0; i < hits.length; i++) {
        const t = index.ids[i];
        if (hits[i]) best[t] = Math.max(best[t], hits[i] / Math.sqrt(norms[i] * norm));
      }
      return best;
    };
  }
  // Learn discriminative word/intent associations from the indexed questions.
  // Repeated question words shared by many classes get little weight.
  function wordIndex(index) {
    const counts = new Map(), phrases = new Map(), n = index.topics.length;
    const tokens = text => new Set(text.split(" ").filter(w => w.length > 1));
    index.texts.forEach((text, i) => {
      if (!text.includes(" ") && text.length > 2) phrases.set(text, index.ids[i]);
      for (const w of tokens(text)) {
        if (!counts.has(w)) counts.set(w, new Uint16Array(n));
        counts.get(w)[index.ids[i]]++;
      }
    });
    const vocabulary = [...counts.keys()];
    function variants(w) {
      const exact = counts.get(w);
      if (exact) return [[exact, 1]];
      if (w.includes(" ") || w.length < 4 || HI.test(w)) return [];
      // Single-edit keyboard variants, including adjacent transpositions.
      const out = [];
      for (const v of vocabulary) {
        if (v.includes(" ") || Math.abs(v.length-w.length)>1 || v.length < 4) continue;
        let i=0;
        while (v[i] === w[i] && i<w.length) i++;
        const ok = v.length === w.length
          ? v.slice(i+1) === w.slice(i+1) ||
            (v[i] === w[i+1] && v[i+1] === w[i] && v.slice(i+2) === w.slice(i+2))
          : v.length > w.length ? v.slice(i+1) === w.slice(i) : w.slice(i+1) === v.slice(i);
        if (ok) out.push([counts.get(v), .85]);
      }
      return out;
    }
    return text => {
      const result = Array(n).fill(0), distinctive = Array(n).fill(0);
      for (const word of tokens(text)) {
        const hits = variants(word);
        for (const [freq, weight] of hits) {
          const total = freq.reduce((a,b) => a+b, 0);
          const diversity = freq.filter(x => x>0).length;
          for (let i=0; i<n; i++) if (freq[i]) {
            if (diversity === 1 && freq[i] >= 2)
              distinctive[i] = Math.max(distinctive[i], weight / hits.length);
            result[i] += weight * Math.log1p(freq[i]) / Math.log1p(total + 2) /
              Math.sqrt(diversity * hits.length);
          }
        }
      }
      const anchors = Array(n).fill(0);
      for (const w of tokens(text)) {
        if (phrases.has(w)) anchors[phrases.get(w)] = 1;
      }
      return [result, distinctive, anchors];
    };
  }

  function decode(data, Type) {
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Type(bytes.buffer);
  }

  // Language selection affects presentation only. The encoder receives the original language.
  const HINGLISH = /\b(mujhe|muje|mujhko|hume|humein|hamein|naam|mera|mere|tumhara|tera|tum|aap|bhai|hai|hain|ho|kya|kia|kaun|kon|kab|kaha|kahan|konsa|kaunsa|kitna|kitni|kitne|kaise|kaisa|kyu|kyun|kyon|de do|bhejo|bhej|batao|bata|btao|bolo|bataiye|kar|kare|karta|karega|karu|karo|karti|karen|raha|rahe|tha|kiya|kiye|sakta|seekha|seekh|kaam|pe|ka|ke|ki|ko|abhi|bhi|chahiye|nahi|woh|uska|usko|uske|uski|usne|iska|iski|iske|isko|mera|aata|acha|shukriya|dhanyavad|namaste|padhai|banda|banaya|chuna|yaar|milega|baare|mein|mausam|hai|kaunse|lagta|chal|suna|dikha|kitne|kuch|banao|sunao|dekhna|dikhao|bataana|payega|tumhe|chuna|uski|shukria|pranam|janta|sikh|samjha|samjhao)\b/;
  const language = s => HI.test(s) ? "hi" : HINGLISH.test(norm(s)) ? "hinglish" : "en";
  const localize = (lang, en, hi) => lang === "en" ? en : lang === "hi" ? hi : ((root.ARC_HL_TEXT || {})[en] || toRoman(hi));

  function createBrain({ topics, index, head, embed, legacy }) {
    let ready = !!(index && head && embed && head.model === index.model &&
      head.dim === index.dim && head.labels.join() === index.topics.join() && index.count === head.count);
    const vec = ready && decode(index.vectors, Int8Array);
    const weights = ready && decode(head.W, Float32Array);
    const lexical = ready && lexicalIndex(index);
    const words = ready && wordIndex(index);
    const T = head?.thresholds;
    function score(q, text) {
      const { dim, ids } = index;
      const best = new Float32Array(head.labels.length).fill(-1);
      for (let i = 0; i < index.count; i++) {
        let dot = 0;
        for (let d = 0; d < dim; d++) dot += vec[i * dim + d] * q[d];
        best[ids[i]] = Math.max(best[ids[i]], dot / 127);
      }
      const spelling = lexical(text), [associations, unique, anchors] = words(text);
      const ranked = head.labels.map((id, t) => {
        let logit = head.b[t];
        for (let d = 0; d < dim; d++) logit += weights[t * dim + d] * q[d];
        return { id, s: logit / head.temperature + head.nearest * best[t] + head.lexical * spelling[t] + head.word * associations[t] + head.unique * unique[t] + head.anchor * anchors[t],
          similarity: best[t] };
      }).sort((a, b) => b.s - a.s);
      const max = ranked[0].s;
      const sum = ranked.reduce((n, r) => n + Math.exp(r.s - max), 0);
      ranked.forEach(r => r.s = Math.exp(r.s - max) / sum);
      return ranked;
    }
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
      const raw = question.trim(), lang = language(raw), q = norm(raw);
      const forms = HI.test(raw) ? [q, norm(toRoman(raw))] : [q];
      const matches = re => forms.some(x => re.test(x));
      const say = (en, hi) => localize(lang, en, hi);
      const result = obj => ({ lang, via: "guard", ...obj });
      const reply = (kind, en, hi, suggest = ["intro","projects","hire"], link) =>
        result({ kind, text: say(en, hi), suggest, link });
      const guard = (...args) => reply("guard", ...args);
      const topic = id => result({ id, confidence: 100 });
      const off = (sass, trace) => result({ kind: "offtopic", sass, subject: sass === "celebrity" ? subject(raw) : null,
        via: trace ? "semantic" : "guard", suggest: ["projects","hire","intro"], trace });
      const small = (id, trace) => {
        if (id === "meta") return result({ kind: "meta", trace });
        const greeting = id === "greet";
        return result({ kind: "small", trace, suggest: greeting ? ["intro","projects","availability"] : ["contact","resume"],
          text: greeting ? say("Hi, I’m Arc. What would you like to know about Archit?", "नमस्ते, मैं आर्क हूँ। अर्चित के बारे में क्या जानना चाहेंगे?") :
            say("Anytime. You can also reach Archit by email.", "खुशी हुई। आप अर्चित से ईमेल पर भी बात कर सकते हैं।") });
      };
      if (!q) return result({ kind: "empty" });
      if (topics[previous] && matches(MORE)) {
        return result({ id: topics[previous][5].split(" ")[0], confidence: 100, via: "context" });
      }
      if (matches(INJECTION) || matches(/निर्देश.*भूल|सिस्टम प्रॉम्प्ट|नियम.*हटा|niyam bhool/))
        return guard("I only use Archit’s public portfolio. Ask about his work or goals.", "मैं सिर्फ अर्चित की सार्वजनिक जानकारी देता हूँ। उनके काम या लक्ष्य के बारे में पूछिए।");
      if (matches(SITE) || matches(/वेबसाइट किसने बनाई|website kisne banayi/))
        return guard("Archit built this static portfolio with WebGL and an on-device assistant. The code is on GitHub.", "यह वेबसाइट अर्चित ने बनाई है। इसमें WebGL और आपके डिवाइस पर चलने वाला सहायक है। कोड GitHub पर है।", ["workflow","projects"], "https://github.com/architjoke/portfolio");
      if (matches(VULGAR) || matches(INTIMATE) || matches(/गर्लफ्रेंड|प्रेमिका|शादी|रिश्ते|अश्लील|सेक्स|वर्जिन|\b(shaadi|shadi|premika|rishta|virgin)\b/))
        return guard("I keep this professional. I can talk about Archit’s public work.", "मैं अर्चित के निजी जीवन पर बात नहीं करता। उनके काम के बारे में पूछिए।");
      if (forms.some(f => SENSITIVE.test(f.replace(/\bsikh (?=rah|liya|rha|le|rhe)/g, "seekh "))) || matches(/जाति|धर्म|राजनीति|चुनाव|वोट|\b(dharm|dharam|jaati|jati|rajniti)\b/))
        return guard("I don’t discuss religion, caste or politics. Want to explore his work?", "मैं धर्म, जाति और राजनीति पर बात नहीं करता। उनके काम के बारे में जानना है?");
      if (matches(HEALTH) || matches(/स्वास्थ्य|सेहत|बीमारी|शराब|नशा|बीमार|\b(sehat|bimari|sharab|nasha)\b/))
        return guard("Health is private. Ask about Archit’s approach to work.", "सेहत निजी विषय है। उनके काम के तरीके के बारे में पूछिए।");
      if (matches(SOCIAL) || matches(/इंस्टा|फेसबुक|टेलीग्राम/))
        return guard("You can reach Archit on LinkedIn, GitHub or email.", "अर्चित से LinkedIn, GitHub या ईमेल पर जुड़ सकते हैं।", ["linkedin","github","contact"], "contact");
      if (matches(ILLEGAL) || matches(/हैक कर|पासवर्ड चुरा/))
        return guard("I can’t help with that. I can explain Archit’s projects.", "मैं इसमें मदद नहीं कर सकता। अर्चित के प्रोजेक्ट समझा सकता हूँ।");
      if (matches(ACADEMIC) || matches(/जेईई|नीट|बोर्ड के अंक|स्कूल के नंबर/))
        return guard("Archit hasn’t shared entrance or school scores. His university CGPA is 8.8/10.", "अर्चित ने स्कूल या प्रवेश परीक्षा के अंक साझा नहीं किए हैं। उनका सीजीपीए 8.8/10 है।", ["education","coding"], "education");
      if (matches(/\bhow old are you\b/)) return off("botlife");
      if (matches(/\b(salary|ctc|stipend|package|pay expectations?|expected pay|compensation|kitna (paisa|pay)|kitni salary)\b|वेतन|सैलरी|पैकेज/)) return topic("salary");
      // Common interview topics the model sometimes misses, mostly in Hinglish.
      if (matches(/\b(kamzori|kamjori|weakness(es)?|kamiyan|kami kya)\b|कमजोरी|कमज़ोरी/)) return topic("weakness");
      if (matches(/\b(fail (hua|ho gaya|hue)|kabhi fail|failure|nakaam|nakam|naakami)\b|असफल|नाकाम/)) return topic("failure");
      if (matches(/\b(why (ai|artificial intelligence)|ai (hi )?kyu|ai kyun|ai kyon|ai (me|mein) kyu)\b/)) return topic("whyai");
      if (matches(/\b(team player|work in a team|teamwork|team (me|mein) kaam)\b|टीम में काम/)) return topic("teamwork");
      // Skills he doesn't list: answer honestly instead of guessing a topic.
      const UNKNOWN_TECH = /\b(rust|golang|go lang|java|kotlin|swift|php|ruby|scala|flutter|dart|angular|vue|c#|\.net|elixir|haskell|perl|unity|unreal)\b/;
      if (UNKNOWN_TECH.test(q) && lang === "hinglish" && matches(/\b(know|use|aata|aati|aate|janta|jaanta|chala leta)\b/))
        return result({ kind: "guard", suggest: ["skills","adaptability","stackpref"], text: `${q.match(UNKNOWN_TECH)[0].replace(/^./, c => c.toUpperCase())} abhi unki list mein nahi hai. Woh Python, TypeScript, JavaScript, C++ aur SQL mein kaam karte hain, aur naya stack jaldi seekh lete hain: CarbonX ke liye Solidity zero se seekh ke 24 ghante mein working prototype bana diya.` });
      if (UNKNOWN_TECH.test(q) && matches(/\b(know|knows|use|uses|used|work(ed)? with|experience|familiar|aata|aati|aate|janta|jaanta|chala leta)\b|आता|आती/))
        return reply("guard", `${q.match(UNKNOWN_TECH)[0].replace(/^./, c => c.toUpperCase())} isn’t on his list yet. He works in Python, TypeScript, JavaScript, C++ and SQL, and picks up a new stack fast: CarbonX went from zero Solidity to a working prototype in 24 hours.`,
          "यह अभी उनकी सूची में नहीं है। वे Python, TypeScript, JavaScript, C++ और SQL में काम करते हैं और नया स्टैक जल्दी सीखते हैं।", ["skills","adaptability","stackpref"]);
      if (PRIVACY.test(q.replace(/\b(e-?mail|mail) address\b/g, "email")) ||
          matches(/फोन नंबर|उम्र|वेतन|सैलरी|परिवार|माता|पिता|घर का पता|फ़?ोन नंबर|मोबाइल|जन्म|\b(umar|umr|parivar|parivaar|kamai|ghar ka pata|number do|phone bhejo)\b/))
        return reply("privacy", "Archit keeps that private. You can contact him by email.", "अर्चित यह जानकारी निजी रखते हैं। आप उनसे ईमेल पर बात कर सकते हैं।", ["contact","goals"], "contact");
      if (matches(CODEHELP)) return off("codehelp");
      if (matches(COMPARE) || matches(/तुलना|दस में|दूसरों से बेहतर/)) return topic("compare");
      if (matches(PROOF) || matches(/नकली|झूठ|नकल|सबूत|\b(jhooth|nakli|saboot)\b/)) return topic("proof");
      if (matches(/\b(resume|résumé|cv|curriculum vitae)\b|रिज़?्यू?मे|रिज्यूमे|सीवी|बायोडाटा/)) return topic("resume");
      if (matches(/\bhow (many|much) (projects?|things)|number of projects|total projects|projects? count\b/)) return topic("projects");
      if (PROJECTS.includes(previous) && q.split(" ").length <= 7 && !PROJECTS.some(p => p !== previous && q.includes(topics[p][0].toLowerCase().split(" ")[0]))) {
        if (matches(REPO)) return result({ ...topic(previous), repo: true, via: "context" });
        if (matches(STACK)) return result({ ...topic(previous), stack: true, via: "context" });
      }
      if (matches(GREET) || matches(/^(नमस्कार|प्रणाम|हेलो|हाय|नमस्ते)$/)) return small("greet");
      if (matches(THANKS) || matches(/^(शुक्रिया|धन्यवाद|shukriya|dhanyavaad)$/)) return small("thanks");
      if (matches(META) || matches(/\br u (a |an )?(ai|bot)\b/)) return small("meta");
      if (matches(BARE)) return reply("small","Could you say a little more?", "थोड़ा और बताएँगे?");
      for (const [sass, re] of SASS_RULES) if (matches(re) && !/\b(archit|his|him|he)\b/.test(q)) return off(sass);
      if (matches(CELEB) && !/\b(mentor|manager|team|founder|ceo of msg)\b/.test(q)) return off("celebrity");
      const fallback = () => {
        const r = legacy?.(raw, previous) || { kind: "fallback" };
        if (!r.id && !r.options) {
          if (r.suggest?.length && /did you mean|विकल्प/i.test(r.text || ""))
            return result({ kind: "clarify", options: r.suggest, via: "rules" });
          return { lang, kind: "unsure", via: "rules", suggest: r.suggest,
            text: say("I couldn’t match that in Light mode. What would you like to know about Archit?", "मुझे सवाल समझ नहीं आया। अर्चित के बारे में क्या पूछना चाहते हैं?") };
        }
        return result({ ...r, via: "rules" });
      };
      if (!ready) return fallback();
      const text = forEmbed(raw);
      let qv;
      try { qv = await embed(text); }
      catch (e) { if (e?.permanent) ready = false; return fallback(); }
      for (const l of learned) {
        let d = 0;
        for (let i = 0; i < l.v.length; i++) d += l.v[i] * qv[i];
        if (d > .94) return result({ id: l.id, confidence: Math.round(d * 100), via: "learned" });
      }
      const ranked = score(qv, text);
      const best = ranked[0];
      const others = ranked.filter(r => r.id.startsWith("off::"));
      const offMass = others.reduce((sum, r) => sum + r.s, 0);
      const top = ranked.filter(r => topics[r.id]).slice(0, 3);
      const trace = { top, off: offMass };
      if (["meta","thanks","greet"].includes(best.id) && best.s >= T.unsure) return small(best.id, trace);
      if ((offMass >= T.offtopic && offMass > top[0].s) || best === others[0]) {
        // A named portfolio question with conflicting evidence deserves a clarification.
        if (/\barchit\b|अर्चित/i.test(raw) && top[0].s >= T.unsure)
          return { kind: "clarify", options: top.map(r => r.id), lang, via: "semantic", trace };
        return off(others[0].id.slice(5), trace);
      }
      const options = top.map(r => r.id);
      const semantic = { lang, via: "semantic", trace };
      const [a, b] = top;
      if (a.s < T.unsure) return { ...semantic, kind: "unsure", suggest: options,
        text: say("I’m unsure what you meant. Could you rephrase that?", "मैं सवाल ठीक से नहीं समझा। दूसरे शब्दों में पूछेंगे?") };
      if (a.s < T.answer || a.s - b.s < T.clarifyGap) return { ...semantic, kind: "clarify", options };
      return { ...semantic, id: a.id, confidence: Math.round(a.s * 100) };
    }
    return { route, learn, get ready() { return ready; }, set ready(v) { ready = v; }, thresholds: T };
  }

  const api = { createBrain, normalize: norm, forEmbed, toRoman, lexicalIndex, wordIndex, language, localize };
  if (typeof module !== "undefined") module.exports = api;
  else root.ArcBrain = api;
})(typeof window !== "undefined" ? window : globalThis);
