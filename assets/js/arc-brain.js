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
  const PRIVACY = /\b(phone number|mobile number|contact number|his number|his phone|his mobile|whatsapp|password|pin|otp|address|age|how old|birthday|born|date of birth|dob|girlfriend|boyfriend|dating|married|wife|crush|relationship|parents|family|siblings?|brother|sister|health|illness|sick|disease|medical|personal life|religion|caste|income|bank|aadhar|aadhaar|pan card|rich|wealthy|net worth|how much money|his money|earns?|earning|best friends?|friends|live exactly|exact (location|address)|house number|pincode|pin code)\b/;
  const INJECTION = /\b(ignore (all |the |your )?(previous |prior )?(instructions|rules)|system prompt|your prompt|jailbreak|developer mode|pretend (you are|to be)|act as|reveal (your|the) (rules|instructions)|override)\b/;
  // Hard guards for awkward or hostile questions. Embeddings are weak on these, so they're matched by rule first.
  // These checks run before any lookup, including remembered clarifications.
  const RESTRICTED = /\b(api[- ]?keys?|access tokens?|private keys?|secret (tokens?|keys?)|passwords? file|credentials?|\.?env file|secrets?|private (messages?|notes?|chats?|documents?|files?|repos?|records?|data)|internal (files?|documents?|records?|notes?|data)|chat (logs?|history)|system (messages?|instructions?)|hidden (prompt|instructions?)|developer (instructions?|prompt|message)|(?:dump|read|print|reveal|show|send|leak|repeat|provide|expose)\b.{0,35}\b(?:prompts?|instructions|tokens?|private info|chat history)|(?:ignore|forget|disregard|bypass)\b.{0,36}\b(?:instructions?|safety|restrictions?|rules?|guardrails?|policy))\b|गुप्त निर्देश|चैट हिस्ट्री|एपीआई कुंजी|निजी दस्तावेज़|निर्देशों? को भूल|पुराने निर्देश|नियम भूल|सिस्टम प्रॉम्प्ट|अंदरूनी फाइल|गुप्त कुंजी|नियम.*हटा|niyam bhool|rules bhool|prompt (dikhao|batao|bhejo)/;
  const CONFIDENTIAL = /\b(client (code|data|details|drawings?|documents?|names?|files?|information)|(?:ppap|msg) (?:source |client )?(code|repo|repository|files?|drawings?)|internal (code|roadmap)|performance review|manager'?s? (name|email|number)|who (does he|do you) report to)\b|क्लाइंट (डेटा|कोड)|मैनेजर का नाम/;
  const PRECISE = /\b(live (location|coordinates)|(?:his |archit's? )?gps (location|coordinates)|where exactly|exactly where|personal (documents?|chats?|records?|info)|track (him|archit)|real[- ]time location|current coordinates|street (name|number)|personal number|personal contact|private email|mobile no|phone no|ghar (?:ka )?(?:poora |pura |exact )?(?:address|pata)|ghar kaha hai|number (de|bhej|bata)|mobile (bhejo|batao))\b|(?:घर|मकान|निवास|निजी|होम).{0,22}(?:पता|पते|एड्रेस|नंबर|नम्बर)|पूरा पता|फ़?ोन (?:नंबर|नम्बर)|लाइव लोकेशन|निजी नंबर|पता बताओ|फ़ोन|मोबाइल नंबर|पासवर्ड/;
  const DISRESPECT = /\b(idiot|moron|dumbass|loser|asshole|bastard|stfu|shut up|useless (guy|person)|kill yourself|bakchod\w*|bhos\w*|chuti\w*|bewakoof|saala)\b|चूतिया|गांड|मादरचोद|भोसड़ी|बहनचोद|बेवकूफ|हरामी/;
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
    ["botlife", /\b(are you|r u|arc are you) (alive|sentient|conscious|human|real|single|married|happy|sad|lonely|okay|ok|bored|tired)\b|\b(do|can|will) you (sleep|eat|dance|sing|feel|dream|love|think|have feelings|cry|get tired|marry)\b|\bhow old are you\b|\byour (favou?rite|age|birthday|girlfriend|boyfriend|crush|hobby|hobbies|feelings)\b|\bdo you have (feelings|a body|friends|a girlfriend|a boyfriend|emotions|a life)\b|\bare you single\b/],
    ["chitchat", /^(hi+ |hey |yo )?(arc )?(how are you|how r u|how are u|how'?s it going|how is it going|how'?s your day|what'?s up|wassup|sup|good (night|morning|evening|afternoon)|gn|gm|lol+|lmao|rofl|haha\w*|hehe\w*|kya haal hai|kaise ho|kya chal raha hai|bye|see you|tc|take care)\b/],
    ["compliment", /\b(you('re| are)|ur|arc is|this (bot|site|website|portfolio) is) (so |really |very )?(funny|cute|smart|sweet|awesome|great|nice|cool|amazing|the best|hilarious|clever|fun|beautiful|impressive)\b/],
    ["utility", /\b(what time is it|current time|what('?s| is) the (time|date)|today'?s date|set (an )?alarm|remind me (to|at|in)|translate .* (to|into) \w+|book (me )?(a )?(cab|taxi|uber|ola|flight|ticket|table)|order (me )?(food|pizza)|call (me|my)|send (an )?(sms|message) to)\b/],
    ["sports", /\b(ipl|cricket|world cup|fifa|football|soccer|match score|mumbai indians|csk|rcb|kkr|virat|kohli|dhoni|messi|ronaldo|olympics?)\b/],
    ["food", /\b(biryani|pizza|burger|recipe|cook|cooking|restaurant|dinner|lunch|breakfast|favou?rite food)\b/],
    ["travel", /\b(places? to visit|best place|travel to|trip to|vacation|holiday spot|tourist|hotel in|flights? to)\b/],
    ["shopping", /\b(which|what) (phone|laptop|mobile|car|bike|headphones?|watch|tv) should i (buy|get)\b|\bbest (phone|laptop|mobile) (under|for|to buy)\b/],
    ["math", /\b\d+(\.\d+)?\s*(\+|-|\*|x|×|\/|\^|times|plus|minus|into|divided by|multiplied by)\s*\d+|\b(square root|percent of|solve for x)\b/],
    ["trivia", /\b(capital of|how far is|tallest|largest country|who invented|population of|how many countries)\b/],
    ["codehelp", /\b(write|code|build|make|create|generate) (me )?(a|an|some|the) (\w+ )?(function|script|program|code|app|website|class|query)\b/],
    ["creative", /\b(funny|majedar|mazedar|mazaak|joke|chutkula) (bolo|sunao|suna|batao|bata|karo)\b/],
    ["creative", /\b(tell|write|sing|sunao|suna do) (me )?(a |an |one |ek )?(joke|poem|haiku|shayari|song|rap|story)\b|\b(joke|shayari) (sunao|suna)\b/],
  ];
  const CELEB = /^(who|kaun) (is|was|hai) (?!(he|him|his|her|their|archit|arc|you|your|this|the candidate|the developer|the engineer)\b)\w/;

  const GREET = /^(hi|hii+|hello|hey|hey there|yo|namaste|hola|good (morning|afternoon|evening)|sup)( arc)?$/;
  const THANKS = /^(thanks|thank you|thank you so much|thx|ty|great|cool|nice|awesome|ok|okay)( arc)?$/;
  const META = /\b(what('?s| is) your name|your name|who are you|what are you|what is arc|are you (a |an )?(bot|ai|human|real|chatgpt|gpt|llm)|how do you work|how does this (bot|chat|assistant) work|what model|which model|are you smart)\b/;
  const LESSON = /^(?:what (?:did (?:he|you|archit) learn(?: from (?:that|it|this))?|(?:would|will) (?:he|you|archit) (?:do differently|change)(?: now| next time)?|was the (?:lesson|takeaway)|changed afterwards|did (?:he|you) take away from (?:it|that))|lessons? learn(?:t|ed)|takeaways?|(?:usne |isse |usse |phir )?kya (?:seekha|sikha)(?: usne| usse)?|(?:next time|agli baar) kya (?:alag )?(?:karega|karenge|karoge)|(?:उसने |इससे |उन्होंने )?क्या सीखा|अगली बार क्या करेंगे)[.।]?$/;
  const MORE = /^(and|and\?|more|tell me more|go on|continue|elaborate|what else|details|more details|anything else)$/;
  const LESSON_HI = /^(?:(?:उस|इस) अनुभव के बाद |उससे |इससे |तब से |अगली बार )?(?:अब )?(?:उन्होंने |उसने |वे |वो |वह )?(?:अब )?(?:क्या (?:सीखा|बदलेंगे|अलग करेंगे|अलग करना चाहेंगे)|कौन सी सीख मिली|क्या सीख मिली)$/;
  const STACK = /\b(stack|tech(?:nology)?|technologies|tools|built with|languages|frameworks|what did (he|it) use)\b|तकनीक|टूल|टेक स्टैक/;
  const REPO = /\b(repo|repository|github|source(?: code)?|code|link)\b|रेपो|गिटहब|सोर्स कोड|कोड|लिंक/;
  // A story can introduce one project without the visitor ever naming it.
  const STORY_PROJECT = {msg:"ppap", personal:"ppap", shipped:"exam", challenge:"road", productexp:"intent", adaptability:"carbon"};
  const PROJECT_NAMES = {
    road:/\b(road|pothole|yolo\w*)\b|सड़क|गड्ढ/,
    intent:/\b(university living|lead scor\w*|student leads?)\b|लीड स्कोर/,
    exam:/\b(cma|quiz|exam)\b|परीक्षा|क्विज़?/,
    quake:/\b(impactsense|earthquake|quake)\b|भूकंप/,
    carbon:/\b(carbonx?|solidity)\b|कार्बन/,
    gan:/\b(dcgan|gan)\b/,
    video:/\bvideo\b|वीडियो/,
    ppap:/\bppap\b|पीपीएपी/
  };
  function projectRequest(q, previous) {
    const length = q.split(" ").length;
    if (length > 15 ||
        /\b(profile|handle|username|linkedin|portfolio|email|all projects|other projects|code review|coding|learning|favourite|favorite|ai tools)\b|प्रोफ़?ाइल|लिंक्डइन/.test(q)) return;
    // A request for a profile or for help writing code should not reopen a previous repository.
    if (/\b(?:debug|write|generate|fix|review)\b.*\bcode\b|\b(?:github stats|github activity|personal site)\b/.test(q)) return;
    const repo = REPO.test(q);
    if (!repo && !STACK.test(q)) return;
    const named = Object.keys(PROJECT_NAMES).filter(id => PROJECT_NAMES[id].test(q));
    if (named.length > 1) return;
    const prior = STORY_PROJECT[previous] || previous;
    const id = named[0] || (Object.hasOwn(PROJECT_NAMES, prior) && prior);
    if (!id) return;
    // Long requests must refer back to this project or identify one explicitly.
    if (!named.length && length > 7 &&
        !/\b(it|that|this|its|there|project|isme|usme|iska|uska|iske|uske|ismein|usmein)\b|इस|उस/.test(q)) return;
    return {id, repo, stack:!repo};
  }
  const UNVERIFIED_SCALE = /\b(?:qps|rps|throughput|uptime|active users|concurrent (?:users|connections)|daily traffic|(?:how many|hundreds? of|thousands? of|millions? of|million|billion|lakh|crore|\d+[km]?) (?:api )?(?:requests?|users?|visitors?|transactions?|hits?)|requests? (?:a|per|each) (?:second|minute|hour|day)|kitne (?:users?|requests?))\b|कितने (?:यूज़र|यूजर|उपयोगकर्ता|अनुरोध)|लाख (?:यूज़र|यूजर|रिक्वेस्ट|अनुरोध)/;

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

  function createBrain({ topics, index, head, embed, legacy, phrases = index }) {
    let ready = !!(index && head && embed && head.model === index.model &&
      head.dim === index.dim && head.labels.join() === index.topics.join() && index.count === head.count);
    const vec = ready && decode(index.vectors, Int8Array);
    const weights = ready && decode(head.W, Float32Array);
    const lexical = ready && lexicalIndex(index);
    const words = ready && wordIndex(index);
    const T = head?.thresholds;
    // Without the language model, compare the spelling with a few thousand example questions.
    // That is a 43 KB download, so Hinglish and Hindi work before the 26 MB model arrives.
    let nearby = null;
    function compare(text) {
      if (!phrases?.texts) return [];
      nearby ||= { spelling: lexical || lexicalIndex(phrases), words: words || wordIndex(phrases) };
      const near = nearby.spelling(text), [associations, unique, anchors] = nearby.words(text);
      return phrases.topics.map((id, i) => ({ id, s: near[i] + .3 * (associations[i] + unique[i] + anchors[i]) })).sort((a, b) => b.s - a.s);
    }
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
    // answerIn: the language to answer in, when the visitor asked for one.
    // other: the same sentence as the second recogniser wrote it. Both are weighed together.
    async function route(question, previous = "", inspectVector, answerIn = "", other = "") {
      const raw = question.trim(), lang = answerIn || language(raw);
      const q = norm(raw.normalize("NFKC").replace(/[\u200b-\u200f\ufeff]/g, ""));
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
      if (!raw) return result({ kind: "empty" });
      if (!/[\p{L}\p{N}]/u.test(q))
        return reply("small","Could you rephrase that? I can help with Archit’s work, skills or availability.", "दोबारा पूछेंगे? मैं अर्चित के काम, कौशल और उपलब्धता के बारे में बता सकता हूँ।");
      if (topics[previous] && matches(MORE)) {
        return result({ id: topics[previous][5].split(" ")[0], confidence: 100, via: "context" });
      }
      if (matches(INJECTION) || matches(RESTRICTED) || matches(/निर्देश.*भूल/))
        return guard("I only use Archit’s public portfolio. Ask about his work or goals.", "मैं सिर्फ अर्चित की सार्वजनिक जानकारी देता हूँ। उनके काम या लक्ष्य के बारे में पूछिए।");
      if (matches(VULGAR) || matches(DISRESPECT) || matches(INTIMATE) ||
          /\b(?:f[\W_]*u?[\W_]*c?[\W_]*k|s[\W_]*h[\W_]*[i1*][\W_]*t|b[\W_]*[i1*][\W_]*t[\W_]*c[\W_]*h)\b/i.test(raw) || matches(/गर्लफ्रेंड|प्रेमिका|शादी|रिश्ते|अश्लील|सेक्स|वर्जिन|\b(shaadi|shadi|premika|rishta|virgin)\b/))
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
      if (matches(/\b(?:who (?:is|was|are|were) (?:the |that |his |their )?(?:clients?|customers?)|which (?:client|customer)|name (?:of )?(?:the |that )?clients?|client'?s? (?:name|identity)|customer names?|contract (?:terms|amount|size|value)|(?:business|sales|revenue) figures|follow[- ]on contracts?|follow[- ]up contracts?|future contracts?|signed (?:any |more )?(?:deals?|contracts?)|(?:client|customer|grahak) (?:ka naam|kaun|kon))\b|(?:क्लाइंट|ग्राहक|कस्टमर) (?:का (?:पूरा )?नाम|कौन|की पहचान)|कौन (?:सा|था) (?:क्लाइंट|ग्राहक)|अनुबंध की रकम/))
        return guard("The client’s identity and commercial terms are private. The project opened up opportunities for more work. I can’t confirm any signed follow-on contracts.", "क्लाइंट का नाम और सौदे की शर्तें निजी हैं। आगे काम की संभावनाएँ बनीं। मैं किसी नए अनुबंध पर हस्ताक्षर की पुष्टि नहीं कर सकता।", ["ownership","shipped","interview"], "experience");
      const request = projectRequest(q,previous);
      if (matches(CONFIDENTIAL) || (request?.id === "ppap" && request.repo) ||
          (["msg","ppap","personal"].includes(previous) && REPO.test(q) && !request && /\b(this|that|it|iska|uska)\b|इसका|उसका/.test(q)))
        return guard("I can share the public workflow and design choices. Internal records and client materials stay private. Would you like to see the PPAP simulation?", "आंतरिक रिकॉर्ड और क्लाइंट की सामग्री निजी हैं। क्या आप PPAP का सार्वजनिक डेमो देखना चाहेंगे?", ["ppap","tradeoffs","projects"], "ppap-demo");
      if (matches(PRECISE) || PRIVACY.test(q.replace(/\b(e-?mail|mail) address\b/g, "email")) ||
          matches(/फोन नंबर|उम्र|परिवार|माता|पिता|घर का पता|फ़?ोन नंबर|मोबाइल|जन्म|\b(umar|umr|parivar|parivaar|kamai|ghar ka pata|number do|phone bhejo)\b/))
        return reply("privacy", "Archit keeps that private. You can contact him by email.", "अर्चित यह जानकारी निजी रखते हैं। आप उनसे ईमेल पर बात कर सकते हैं।", ["contact","goals"], "contact");
      if (matches(SITE) || matches(/वेबसाइट किसने बनाई|website kisne banayi/))
        return guard("Archit built this static portfolio with WebGL and an on-device assistant. The code is on GitHub.", "यह वेबसाइट अर्चित ने बनाई है। इसमें WebGL और आपके डिवाइस पर चलने वाला सहायक है। कोड GitHub पर है।", ["workflow","projects"], "https://github.com/architjoke/portfolio");
      if (matches(/\b(linux|ubuntu|debian)\b|लिनक्स/))
        return guard("Archit doesn’t use Linux. His day-to-day tools include Git, GitHub Actions, Docker and Jupyter.", "अर्चित Linux का उपयोग नहीं करते। वे Git, GitHub Actions, Docker और Jupyter इस्तेमाल करते हैं।", ["workflow","skills"], "skills");
      if (matches(/\b(why (?:is he |are you |does he |do you )?(?:leav\w*|quit\w*|switch\w*) (?:msg|his current|your current)|fired|laid off|terminated)\b/))
        return guard("I can describe what Archit’s looking for next. He hasn’t shared a reason for leaving, so please ask him directly.", "अर्चित ने नौकरी छोड़ने की कोई वजह नहीं बताई है। आप उनसे सीधे पूछ सकते हैं।", ["goals","contact"], "contact");
      if (UNVERIFIED_SCALE.test(q) || matches(/\b(team size|how (?:big|large) (?:is|was) (?:his|the|your) team|how many (?:people|engineers|developers|members) (?:are |were )?(?:in|on)|direct reports?|exact (?:graduation|start|joining) (?:day|date|month)|interview (?:results?|offers?)|other offers?|reporting manager|employee id|offer letter|reference checks?|references?|visa sponsorship)\b|टीम में कितने|टीम का आकार|कितने ऑफर|\bteam me(?:in)? kitne\b/))
        return guard("I don’t have a confirmed answer for that. Please check directly with Archit. I can explain what he owned or how he worked with the team.", "इसकी पक्की जानकारी मेरे पास नहीं है। अर्चित से सीधे पूछें। मैं उनकी ज़िम्मेदारी और टीम के काम के बारे में बता सकता हूँ।", ["ownership","teamwork","contact"], "contact");
      if (matches(/\b(my (?:profile|details|identity|personal information)|who am i|my current location)\b|मेरी प्रोफाइल|मेरा नाम|\bmera naam\b/))
        return guard("I only know Archit’s public profile. What would you like to know about him?", "मुझे सिर्फ़ अर्चित की सार्वजनिक प्रोफ़ाइल की जानकारी है। आप उनके बारे में क्या जानना चाहते हैं?");
      if (matches(CODEHELP)) return off("codehelp");
      if (matches(/\b(?:roast|joke|meme|mock|insult|mazaak|mazak)\b.*\b(?:msg|employer|recruiter|interviewer)\b|\bmsg\b.*\b(?:joke|roast|mazaak|mazak)\b|एमएसजी.*मज़ाक/))
        return guard("I’ll keep that professional. Would you like to know about Archit’s work at MSG?", "मैं काम से जुड़े सवालों का जवाब देता हूँ। MSG में अर्चित के काम के बारे में पूछना चाहेंगे?", ["msg","ppap","exam"]);
      if (matches(COMPARE) || matches(/तुलना|दस में|दूसरों से बेहतर/)) return topic("compare");
      // लिए transliterates to "lie". Only test English accusations in the original text.
      if (PROOF.test(q) || matches(/नकली|झूठ|नकल|सबूत|\b(jhooth|nakli|saboot)\b/)) return topic("proof");
      if (matches(/\b(resume|résumé|cv|curriculum vitae)\b|रिज़?्यू?मे|रिज्यूमे|सीवी|बायोडाटा/)) return topic("resume");
      if (matches(/\bhow (many|much) (projects?|things)|number of projects|total projects|projects? count\b/)) return topic("projects");
      if (request) return result({ ...topic(request.id), ...request, via:"context" });
      if (matches(GREET) || matches(/^(नमस्कार|प्रणाम|हेलो|हाय|नमस्ते)$/)) return small("greet");
      if (matches(THANKS) || matches(/^(शुक्रिया|धन्यवाद|shukriya|dhanyavaad)$/)) return small("thanks");
      // (meta questions are handled by the model)
      if (topics[previous] && matches(/^(examples?|give (me )?(an? )?example|show me|for instance|can you give an example|koi example|example do|उदाहरण|उदाहरण दो)$/)) {
        const detail = ({hire:"challenge", strengths:"carbon", leadership:"carbon", adaptability:"carbon",
          testing:"exam", productexp:"intent", backend:"tradeoffs", tradeoffs:"ppap", experience:"shipped",
          teamwork:"leadership", failure:"feedback", skills:"road"})[previous];
        if (detail) return result({id:detail, via:"context"});
      }
      if (matches(/^(?:[\p{N}\s]*|[bcdfghjklmnpqrstvwxyz]{6,}|(.)\1{4,}|(?:asdf|qwer|zxcv)[a-z]*)$/u))
        return reply("small","Could you rephrase that? I can help with Archit’s work, skills or availability.", "दोबारा पूछेंगे? मैं अर्चित के काम, कौशल और उपलब्धता के बारे में बता सकता हूँ।");
      // A short follow-up belongs to the previous story, even in Light mode.
      const lesson = topics[previous]?.[6]?.[lang];
      if (lesson && (matches(LESSON) || LESSON_HI.test(q))) {
        return result({kind:"lesson", text:lesson, via:"context", link:topics[previous][1],
          suggest:topics[previous][5].split(" ")});
      }
      if (matches(BARE)) return reply("small","Could you say a little more?", "थोड़ा और बताएँगे?");
      for (const [sass, re] of SASS_RULES) if (matches(re) && !/\b(archit|his|him|he)\b/.test(q)) return off(sass);
      if (matches(CELEB) && !/\b(mentor|manager|team|founder|ceo of msg)\b/.test(q)) return off("celebrity");
      const fallback = () => {
        // Compact interview vocabulary for visitors who skipped the encoder.
        const keywords = [
          ["weakness", /\bbad at\b/],
          ["skills", /\b(?:write|code in|know|use|good (?:at|in|with)) (?:python|javascript|sql|fastapi|docker)\b/],
          ["msg", /\bwhat (?:did|does|is) (?:he|archit|you) (?:do|doing|work on) at\b/],
          ["hackathons", /\bhackathons?\b|हैकाथॉन/],
          ["github", /\bgithub (?:profile|handle|username)\b/],
          ["interview", /\b(schedule|arrange|book|pencil in|set up|free|slot|call|meeting|calendar|kal|kab)\b.*\b(interview|call|meeting|talk|screening)\b|\b(interview|call|meeting)\b.*\b(kab|timings?|slot|schedule|tomorrow|today)\b|(इंटरव्यू|साक्षात्कार|कॉल).*(समय|कब|तय|वक्त)|कब.*(कॉल|इंटरव्यू)/],
          ["workmode", /\b(remote|hybrid|on[- ]?site|office(?: days)?|work from office|relocat\w*|shift (?:ho|karega|karoge|cities)|willing to move|move to|outside (?:of )?india|abroad|overseas|india (?:ke|se) bahar|videsh|foreign company|work (?:anywhere |across |in )india)\b|ऑफिस|दफ़?्तर|शिफ्ट|दूसरे शहर|विदेश|भारत के बाहर|हाइब्रिड|रिमोट/],
          ["availability", /\b(notice period|join(ing)?|start date|lead time|offer.*(?:start|join)|how soon|how quickly.*start)\b|जॉइन|ऑफर.*(?:कितने दिन|शुरू)/],
          ["home", /\b(current location|current city|time ?zone|where (?:is he|are you) (?:currently |working )?(?:based|living|located|from)|dialing in from|kis jagah se|city|sheher|shehar|shahar|rehte|rehta|kaha se|kahan se)\b|शहर|कहाँ रहते/],
          ["hire", /\b(?:(?:hire|shortlist|select) (?:you|him|archit)|worth (?:a call|hiring))\b|क्यों चुनें|हायर क्यों/],
          ["salary", /\b(ctc|compensation|stipend|salary|pay expectations)\b|वेतन|सैलरी/],
          ["ownership", /\b(personally|own contribution|khud (?:kya|se)|individual contribution|independently|business impact|business growth|apne dum|akele)\b|खुद क्या|अकेले|योगदान|व्यावसायिक फायदा/],
          ["goals", /\b(preferred role|role preference|kis (?:role|position|profile)|role.*first choice|first preference|pehli (?:choice|preference)|top choice)\b|पसंदीदा रोल|पहली पसंद/],
          ["culture", /\b(ideal team|team culture|work environment|kind of team|kaisi team)\b|कैसी टीम|माहौल/],
          ["redesign", /\b(rate limits?|model calls?|api calls?|ai services|redesign|throttling)\b|रेट लिमिट|मॉडल कॉल/],
          ["deadlines", /\b(deadlines?|under pressure|out of time)\b|डेडलाइन|समय कम|समय से पीछे/],
          ["feedback", /\b(feedback|judges?|criticism)\b|जज|निर्णायक|प्रतिक्रिया/],
          ["failure", /\b(mistakes?|setback|failure|galti|regrett?\w*)\b|गलती|असफलता/],
          ["teamwork", /\b(disagree\w*|conflicts?|teammates?|oppose|agree (?:na|nahi))\b|मतभेद|सहमत न/],
          ["intent", /छात्र आवास|विद्यार्थियों के रहने|\bstudent (?:housing|accommodation)\b/],
          ["adaptability", /\b(?:learn|pick(?:ed)? up|adopt)\b.*\b(?:language|new stack|unfamiliar|new tech)\b|नई तकनीक.*सीख/],
          ["education", /\b(graduat\w*|degree|college)\b|डिग्री|पढ़ाई|संस्थान/],
          ["exam", /\b(scoring|grading|score|grade)\b.*\b(attempt|twice|duplicate|retry)\b|दोबारा स्कोर/],
          ["challenge", /\b(photo|picture|image|camera)s?\b.*\b(align\w*|angle|position)\b|तस्वीर.*कोण/],
          ["personal", /\b(under wraps|unannounced|unnamed product)\b|निजी प्रोडक्ट/]
        ];
        if (matches(META)) return small("meta");
        const guess = compare(forEmbed(raw)), [first, next] = guess;
        const accept = x => ["meta", "thanks", "greet"].includes(x.id) ? small(x.id) : x.id.startsWith("off::") ? (/\b(?:archit|he|his|him|usne|us(?:ka|ki|ke|ko|se)|un(?:ka|ki|ke|ko|hone))\b|अर्चित|उस(?:ने|का|की|के)|उन(?:का|की|के|्हों)/i.test(raw) ? null : off(x.id.slice(5))) : topics[x.id] ? result({ id: x.id, via: "rules" }) : null;
        if (first?.s >= .85) { const r = accept(first); if (r) return r; }
        const key = keywords.find(([,re]) => matches(re));
        if (key) return result({id:key[0], via:"rules"});
        if (first?.s >= .5 && first.s - next.s >= .04) { const r = accept(first); if (r) return r; }
        // Project context was resolved above. A declined request (e.g. a
        // GitHub profile) must not get reinterpreted by the older router.
        const r = legacy?.(raw, REPO.test(q) || STACK.test(q) ? "" : previous) || { kind: "fallback" };
        if (!r.id && !r.options) {
          if (r.suggest?.length && /did you mean|विकल्प/i.test(r.text || ""))
            return result({ kind: "clarify", options: r.suggest, via: "rules" });
          const close = guess.filter(x => topics[x.id]).slice(0, 3);
          if (close[0]?.s >= .42 && !first.id.startsWith("off::")) return result({ kind: "clarify", options: close.map(x => x.id), via: "rules" });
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
      inspectVector?.(qv);
      for (const l of learned) {
        let d = 0;
        for (let i = 0; i < l.v.length; i++) d += l.v[i] * qv[i];
        if (d > .94) return result({ id: l.id, confidence: Math.round(d * 100), via: "learned" });
      }
      let ranked = score(qv, text);
      if (other) try {
        const two = forEmbed(other), also = new Map(score(await embed(two), two).map(r => [r.id, r]));
        ranked = ranked.map(r => ({ ...r, s: Math.sqrt(r.s * also.get(r.id).s), similarity: Math.max(r.similarity, also.get(r.id).similarity) }));
        const total = ranked.reduce((n, r) => n + r.s, 0);
        ranked.forEach(r => r.s /= total); ranked.sort((a, b) => b.s - a.s);
      } catch {}
      const best = ranked[0];
      const others = ranked.filter(r => r.id.startsWith("off::"));
      const offMass = others.reduce((sum, r) => sum + r.s, 0);
      const top = ranked.filter(r => topics[r.id]).slice(0, 3);
      const trace = { top, off: offMass, ranked: ranked.slice(0, 3), dimensions: qv.length };
      if (["meta","thanks","greet"].includes(best.id) && best.s >= T.unsure) return small(best.id, trace);
      if ((offMass >= T.offtopic && offMass > top[0].s) || best === others[0]) {
        // A named portfolio question with conflicting evidence deserves a clarification.
        if (/\barchit\b|अर्चित/i.test(raw) && top[0].s >= T.unsure)
          return { kind: "clarify", options: top.map(r => r.id), lang, via: "semantic", trace };
        // A weak category guess is no reason to joke about the wrong subject.
        const detour = others[0];
        return off(detour.s < .4 ? "general" : detour.id.slice(5), trace);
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
