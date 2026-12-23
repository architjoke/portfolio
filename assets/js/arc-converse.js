"use strict";
// Arc's manners and hearing aid: greetings, small talk, typing mistakes and long questions
// with several parts. No page elements in here, so tests can run it directly.
(() => {
  /* ---------------------------------------------------------------- typing mistakes */
  // Everyday words that must never be "corrected" into a word from the portfolio.
  const ENGLISH = ("a about above after again against all almost along already also although always am an and another any anyone anything are around as ask asked at away back bad be became because become been before began behind being believe below best better between big bit book both bring but buy by call came can cannot care case change child children city clear close cold come company could country course cut date dark day days dear deep did didn different do does doesn doing don done door down draw drive during each early easy eat either else end enough even ever every everyone everything example eye face fact fall family far fast father feel few find fine fire first five follow food foot for form found four free friend from full game gave get girl give given go goes going gold gone good got great green group grow guy had half hand happen happy hard has have he head hear heard heart heat hello help her here hers hi high him his hold home hope horse hot hour house how human hundred i idea if important in inside instead into is isn it its job just keep kept key kid kind king knew know known land large last late later laugh law lead learn least leave left less let letter level lie life light like line list listen little live lives long look lost lot love loves low made main make man many mark may me mean meet men met might mind mine minute miss money month more morning most mother move movie much music must my name near need never new news next nice night nine no none north not note nothing now number of off office often oh okay old on once one only open or order other our out outside over own page paper part party pass past pay people per person phone pick place plan play please point poor power price put question quick quite rain ran rate read ready real really red rest rich ride right road room round run said same sat save saw say school sea second see seem seen sell send sent serious set seven shall she ship short should show shut side since sing sister sit six sleep slow small so some someone something song soon sorry sort sound south space speak spend spoke stand start state stay step still stop story street strong study such sun sure table take taken talk tall taste teach team tell ten test than thank thanks that the their them then there these they thing things think third this those though thought three through time times to today together told tomorrow tonight too took top touch town travel tree true try turn two type under until up upon us use used using usually very visit voice wait walk wall want wanted war warm was wash watch water way we weather week weekend well went were what when where whether which while white who whole whom why wide wife will win wind window wish with within without woman women wonder word words work world worry would write wrong wrote year years yes yesterday yet you young your yourself " +
    "add address age ago agree air animal animals army arrive art baby ball band bank bar base battle bear beat beautiful bed bird birds blood blow board boat body bone born bottom bowl box brain branch bread break bright broken brown build burn bus busy cake camera camp cap card cars cat catch cause cell chair chance chart chat cheap check chess chief choose church circle class clean climb clock cloth clothes cloud coach coast coat coffee coin collect color cook cool copy corn corner cost couple cover cow cream cross crowd cry cup current dance danger deal death decide desk detail dinner dish doctor dog dogs doubt dress drink drop dry dust duty earth east edge egg eight empty enemy engine enter equal evening event exact except expect fair farm fat fear feed feet field fight fill film final finger finish fish fit flat floor flow flower fly forest forget forward fruit fun garden gas gate gather glass goat goldfish grass guess guest guide gun hair hall hat hate hill hit hole hospital hotel hurt husband ice inch iron island join joke judge jump juice keys kill kiss kitchen lake lamp lane laptop leader leaf leg lend lift lip liquid load local loud lunch machine magic mail map march market marry match matter mayor meal measure meat meeting melt metal middle milk mix model moon mountain mouse mouth music nation nature neck nerve noise nose object ocean offer oil opinion orange pack paint pair pan parent park path pattern peace pencil perfect pet picture piece pilot plane plant plate player pocket poem police pool post pot pound practice prepare president press pretty print prize produce protect proud pull push queen race radio rail raise reach reason record rent repeat reply report result return rice rise river rock roll roof rope row rule sad safe sail salt sand scale score screen search season seat secret shape share sharp sheet shine shirt shoe shoes shop shoulder shout sick sign silver singer size skin sky smell smile smooth snow soap soft soil soldier son spot spread spring square stage star steal steam steel stick stone store storm stream stretch string sugar suit summer supper surprise sweet swim system tail tea tears teeth temple tent thick thin throat throw ticket tie tiger tiny tip tired title toaster tone tongue tool tooth touch tower toy track trade train trip trouble truck trust turned twice uncle understand unit value view village voice vote wage wave wear wheel whole wild win wing winner winter wire wise wolf wood wool worst yard yellow zero gear black fully khan request requests intro repo repos predict ignore promise colleague fridge shot dial invent trace rank smoke suck limit context align alignment homework topic const scope fixture shortlist bypass pushback fallback keyword someday breakdown feature bridge critical crisis debate decline define deliver demand depend deploy deserve device digital direct discover display document domain driven effort email emerge enable enjoy ensure essay estimate evidence evolve excellent exist expand expense explore express extra factor failure feedback flexible focus formal format forward function further global gradual growth guarantee handover headline honest ideal impact improve include income indeed industry initial inspire intend invest invite involve issue journey keen label launch layer legal likely logic loyal major manual mature medium member mention mentor merge method metric minor missing mobile modern monitor moral motion motive multiple mutual narrow native neutral notion notice numerous object obtain obvious occur official option organic original outcome overall partner patience payment percent permit phase physical policy popular portion positive potential precise prefer premium pressure prevent previous primary principle priority private proceed profit progress promote prompt proof proper propose prospect provide public purpose quality quarter random rapid rational react recall recent refer reflect refuse regard regular reject relate release relevant rely remain remote remove replace require rescue resist resolve resource respond restore retain reveal review revise reward rigid robust role root routine salary sample satisfy schedule scheme sector secure select senior sense sequence series session severe shift signal similar single site slight smart social solid solve source specific spoken stable staff standard static status stock strategy stress strict structure submit succeed sudden suggest supply support surface survey switch symbol target task technique tempo term theory threat title total tough trend trial trigger typical unique unusual update urgent usage useful usual valid value variety vary vendor version via victim video virtual vital volume warning weak welcome wonder worth").split(" ");
  const HINGLISH = ("aap aapka aapke aata aati accha acha achha aise apna apne aur baad baat bahut batao bata bhi bolo chahiye dikhao din diya gaya haan hain hai hoga hoon hota iska iske isme jab jaise jo kab kaam kaha kahan kahin kaise kar karke karna karo karta karte karti kaun kaunsa kaunse ke ki kis kitna kitne kitni kiya ko koi kuch kya kyu kyun lekin liye log main matlab mein mera mere milega mujhe naam nahi nahin namaste padhai pata pehle phir raha rahe rahi sab sahi sakta sakte sakti shukriya suno tak tha the theek toh tum tumhara unka unke unki unhone usaka uska uske uski usne wahan wala wale wali woh yaar yahan yeh").split(" ");
  const COMMON = new Set([...ENGLISH, ...HINGLISH]), ROMAN = new Set(HINGLISH);
  const SHORT = { u: "you", ur: "your", wat: "what", wht: "what", wt: "what", wats: "what is", whts: "what is", hw: "how", hws: "how is", hes: "he is", shes: "she is", abt: "about", abut: "about", bout: "about", pls: "please", plz: "please", plss: "please", tel: "tell", tll: "tell", thx: "thanks", thnx: "thanks", thanx: "thanks", ty: "thank you", wrk: "work", wrks: "works", wrkd: "worked", hv: "have", dnt: "don't", knw: "know", kno: "know", frm: "from", wth: "with", wid: "with", bcoz: "because", bcz: "because", cuz: "because", shd: "should", cud: "could", wud: "would", thr: "there", thru: "through", ppl: "people", smthng: "something", exp: "experience", edu: "education", skillz: "skills", proj: "project", projs: "projects", teh: "the", hte: "the", si: "is", adn: "and", nad: "and", hsi: "his", ihs: "his", hwo: "how", waht: "what", whta: "what", whos: "who is", whr: "where", wher: "where", whn: "when", wich: "which", whch: "which", helo: "hello", hllo: "hello", hlo: "hello", heloo: "hello", gud: "good", gd: "good", mrng: "morning", r: "are" };
  // Distance in single slips: a wrong, missing, extra or swapped letter.
  function slips(a, b, most) {
    if (Math.abs(a.length - b.length) > most) return most + 1;
    let two = null, one = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) {
        let v = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (two && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, two[j - 2] + 1);
        row.push(v); low = Math.min(low, v);
      }
      if (low > most) return most + 1;
      two = one; one = row;
    }
    return one[b.length];
  }
  const FUNCTION = new Set("tell me what is his him he about the who can does how to for my of in and do did has are you why when where a i".split(" "));
  // "timers" and "dialing" are known if "timer" and "dial" are.
  const stems = w => [w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ies$/, "y"), w.replace(/e?d$/, ""), w.replace(/ed$/, "e"), w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/(.)\1(?:ing|ed|er)$/, "$1"), w.replace(/e?rs?$/, ""), w.replace(/ers?$/, "e"), w.replace(/ly$/, ""), w.replace(/ally$/, "al")].filter(x => x !== w && x.length > 2);
  const bones = w => w.replace(/ph/g, "f").replace(/ck|c(?=[aou])|q/g, "k").replace(/z/g, "s").replace(/(.)\1+/g, "$1").replace(/(?!^)[aeiouy]/g, "");
  // Words Arc knows, with how often each appears in its example questions.
  function vocabulary(clean, examples = []) {
    const words = new Map(), sure = new Set();
    const split = s => s.toLowerCase().match(/[a-z]+/g) || [];
    for (const s of clean) for (const w of split(s)) { sure.add(w); words.set(w, (words.get(w) || 0) + 2); }
    const seen = new Map();
    for (const s of examples) for (const w of split(s)) seen.set(w, (seen.get(w) || 0) + 1);
    // The examples contain deliberate misspellings, so a rare word there proves nothing.
    for (const [w, n] of seen) if (sure.has(w) || n >= 5) words.set(w, (words.get(w) || 0) + n);
    return words;
  }
  function fixWord(w, words, strict) {
    const known = x => words.has(x) || COMMON.has(x);
    if (w.length < (strict ? 6 : 4) || known(w)) return w;
    if (/^a/.test(w) && w.length >= 5 && w.length <= 8 && slips(w, "archit", 2) <= 2 && /[ck]/.test(w)) return "archit";
    if (stems(w).some(known)) return w;
    const most = strict ? 1 : w.length >= 7 ? 2 : 1, frame = bones(w);
    let best = null, score = Infinity;
    const consider = (v, n) => {
      if (v.length < 4 || (!strict && ROMAN.has(v)) || Math.abs(v.length - w.length) > most) return;
      const d = slips(w, v, most);
      if (d > most) return;
      const alike = bones(v) === frame;
      if (d === 2 && !alike && (w.length < 9 || v[0] !== w[0])) return;
      if (strict && (ROMAN.has(v) || n < 12 || (!alike && w.length < 8))) return;
      if (w.length === 4 && !alike && [...w].sort().join() !== [...v].sort().join() && v.length <= 4) return;
      const s = d * 10 + (v[0] === w[0] ? 0 : 7) - (alike ? 5 : 0) - Math.min(6, Math.log2(n + 1));
      if (s < score) { score = s; best = v; }
    };
    for (const [v, n] of words) consider(v, n);
    if (!strict) for (const v of COMMON) if (!words.has(v)) consider(v, 3);
    if (best) return best;
    // Two words typed without the space.
    if (w.length >= 6 && !strict) for (let i = 2; i <= w.length - 2; i++) {
      const a = w.slice(0, i), b = w.slice(i), ok = x => FUNCTION.has(x);
      if (ok(a) && ok(b)) return a + " " + b;
    }
    return w;
  }
  function repair(text, words, lang = "en") {
    if (!words?.size || /[\u0900-\u097f]/.test(text)) return text;
    let index = 0;
    return text.replace(/https?:\S+|\S+@\S+|[A-Za-z]+(?:['’][A-Za-z]+)?/g, (token, at) => {
      const first = !index++;
      if (/[:@'’]/.test(token)) return token;
      const w = token.toLowerCase();
      if (/^[A-Z]{2,}$/.test(token) && token.length < 6 && text !== text.toUpperCase()) return token; // an abbreviation
      if (lang === "en" && Object.hasOwn(SHORT, w)) {
        if (w === "r" && !/^\s+(?:u|you|his|the|there|these|they|we)\b/i.test(text.slice(at + 1))) return token; // the R language
        return SHORT[w];
      }
      if (!first && /^[A-Z][a-z]+$/.test(token) && text !== text.toLowerCase() && slips(w, "archit", 2) > 2) return token; // someone's name
      const out = fixWord(w, words, lang !== "en");
      return out === w ? token : out;
    });
  }

  /* ---------------------------------------------------------------- small talk */
  const END = "(?=$|[\\s,.!?।])";
  const re = s => new RegExp(s, "iu");
  const FOLKS = "(?:\\s+(?:there|everyone|every one|everybody|all|guys|team|folks|again|arc|ark|art|sir|ma'?am|madam|ji|जी|friend|buddy|bro|dear))*";
  const HELLO = re(`^(hi+|(?:hello+ )*hello+|hey+|hiya|yo|namaste|namaskar|pranam|greetings|good (?:morning|afternoon|evening)|नमस्ते|नमस्कार|प्रणाम|हेलो|हैलो|हाय|गुड मॉर्निंग)${END}${FOLKS}${END}`);
  const HOW = re("^(?:how (?:are|r) (?:you|u|things)(?: all| guys)?(?: doing| feeling)?(?: today| now| this (?:morning|evening))?|how(?:'?s| is| has) (?:it going|everything|life|your day(?: going| been)?)(?: today)?|how do you do|what(?:'?s| is) up|hope you(?:'re| are) (?:doing )?(?:well|good|fine)|(?:aap |tum )?kais[ei] (?:ho|hain|hai)(?: aap| tum)?|kya haal(?: chaal)?(?: hai| hain)?|(?:आप |तुम )?कैसे (?:हैं|हो)(?: आप)?|क्या हाल(?:चाल)?(?: है| हैं)?)" + END + "(?!\\s+(?:different|better|built|trained|made|able|sure|related|using|so|going))");
  const FINE = re("^(?:(?:i'?m|i am|we'?re|we are|main|mai|मैं)\\s+(?:also |doing |feeling |all |very |pretty |bhi |भी )*(?:good|fine|great|well|okay|ok|alright|theek|thik|badhiya|accha|बढ़िया|ठीक|अच्छा)(?: hoon| hun| hu| हूँ| हूं)?|(?:all good|not bad|doing (?:well|good|great|fine)))(?: too| as well)?" + END + "(?:[\\s,]*(?:thanks|thank you|shukriya|धन्यवाद))?(?:[\\s,.]*(?:and |how about |what about |aur )?(?:you|yourself|aap|आप)(?=$|[?.!]))?");
  const ROLE = "recruit(?:er|or|ing|ment)?(?: manager| lead| head)?|h ?r(?: manager| executive| head| team)?|talent (?:acquisition|partner|manager)(?: \\w+)?|hiring (?:manager|lead|team)|interviewer|(?:engineering |product |project )?manager|(?:co-?)?founder|ceo|cto|investor|client|(?:software |ai |ml |data )?(?:engineer|developer|scientist)|student|professor|teacher|designer|रिक्रूटर|एचआर";
  const WHO = re("^(?:(?:actually|basically|well)\\s+)?(?:i am|i'?m|this is|myself|we are|main|मैं)\\s+(?:(?:the|a|an|one of the|ek|एक)\\s+)?(?:from\\s+)?(?:(?:senior|technical|tech|lead|it|campus)\\s+)?(" + ROLE + ")" + END +
    "(?:\\s+(?:in|at|from|of|with|for|se|में|से)\\s+(?:(?:the|a|an|my|our|this|one|some)\\s+)?(?!(?:and|to|looking|i)\\b)[\\p{L}\\p{M}\\d&.-]+(?:\\s+(?:technologies|solutions|systems|company|india|labs|limited|ltd|inc|corp|university|college|startup|firm|agency|कंपनी))?)?(?:\\s+(?:here|hoon|hun|hu|हूँ|हूं))?" + END);
  const NAME = re("^(?:my name is|my name'?s|mera naam|मेरा नाम)\\s+([\\p{L}\\p{M}]{2,16})(?:\\s+(?:hai|है))?" + END);
  // "I'm Rahul, a recruiter from TCS" and "this is Sneha from HR"
  const CALLED = re("^(?:i am|i'?m|this is|myself)\\s+([\\p{L}]{3,16}),?\\s+(?:here,?\\s+)?(?=(?:a|an|the|from|and i'?m|and i am|working|calling)\\s)");
  const NICE = re("^(?:it'?s |it is )?(?:so |very |really )?(?:nice|good|great|lovely|glad|happy|a pleasure|pleasure) (?:to (?:meet|see|talk to|talk with|speak to|speak with) (?:you|u)|meeting (?:you|u))(?: too)?(?: arc| ark)?" + END);
  const JOIN = re("^(?:[\\s,.!?।]+|(?:and|so|but|then|okay|ok|well|now|aur|toh|और|तो)(?=[\\s,]))+");
  const ALL = s => re("^(?:" + s + ")(?: arc| please| ji| जी)?$");
  const THERE = ALL("(?:hello )*(?:can you hear me|do you hear me|are you (?:there|listening|hearing me)|you there|is (?:anyone|anybody|someone) there|am i audible|(?:mic|mike|testing|test) (?:check|testing|test)(?: \\w+)?|(?:kya )?(?:aap )?(?:sun|suna?i) (?:rahe|rahi|pa rahe|de raha) (?:ho|hain|hai|hoon)|(?:क्या )?(?:आप )?सुन (?:रहे|पा रहे) (?:हैं|हो))");
  const AGAIN = ALL("(?:sorry|pardon|huh|what|kya|क्या)(?: (?:what|sorry|kya))?|(?:huh |sorry |oh )?i (?:didn'?t|did not|don'?t) (?:get|understand|follow|catch) (?:you|that|it)|(?:samajh|samjh) (?:nahi|nahin) (?:aaya|aya)|समझ नहीं आया");
  const HELP = ALL("(?:so )?(?:what (?:all )?(?:can|do) (?:you|u) (?:do|help(?: me)?(?: with)?|tell me|answer|know)|what (?:can|should|could) i ask(?: you)?|how (?:can|do|does|will) (?:you|this|it) (?:help|work for me|be helpful)(?: me)?|(?:can|could|will) you (?:please )?help(?: me)?|help(?: me)?|i need (?:some |your )?help|(?:aap |tum )?(?:kya|meri kya) (?:kar sakte|madad kar sakte|bata sakte) (?:ho|hain)|(?:आप )?क्या (?:कर|बता) सकते (?:हैं|हो))");
  const THANKS = ALL("(?:(?:ok|okay|great|alright|perfect|cool|nice|good|wow|oh)[ ,]+)*(?:thanks|thank you|thank u|many thanks|shukriya|dhanyavaad|dhanyavad|शुक्रिया|धन्यवाद)(?: (?:so|very) much| a lot| a ton| again| bahut)?(?: for [\\p{L}\\p{M} ]{2,40})?");
  const BYE = ALL("(?:(?:ok|okay|alright|thanks|thank you)[ ,]+)*(?:bye(?: bye)?|good ?bye|see (?:you|ya)(?: later| soon)?|take care|talk (?:to you )?later|good night|alvida|phir milenge|अलविदा|फिर मिलेंगे|शुभ रात्रि)(?: for now)?");
  const WAIT = ALL("(?:ok |okay )?(?:wait|hold on|hang on|one (?:second|minute|moment|sec|min)|(?:wait |just )(?:a |one )?(?:second|minute|moment|sec|min)|give me (?:a|one) (?:second|minute|moment|sec|min)|let me think|ek (?:minute|second)|ruko|rukiye|रुको|रुकिए|एक (?:मिनट|सेकंड))");
  const PRAISE = ALL("(?:(?:you(?:'re| are)|that(?:'s| is| was| sounds)|this is|it(?:'s| is)|sounds|very|so|really|oh|wow|ok|okay|its)\\s+)*(?:good|nice|great|amazing|awesome|impressive|helpful|wonderful|interesting|cool|excellent|perfect|fantastic|brilliant|smart|wow|bahut accha|bahut badhiya|बहुत अच्छा|बढ़िया|बहुत बढ़िया)(?: (?:work|job|answer|one|to hear|to know|bot|assistant))?");
  const NOTHING = ALL("(?:no|nope|nah|nahi|नहीं)?[ ,]*(?:nothing(?: else)?(?: for now)?|that(?:'?s| is| will be) (?:all|it)(?: for now)?|i(?:'m| am) (?:done|good)|bas|kuch nahi|बस|कुछ नहीं)");

  const LINES = {
    welcome: ["Hello, I’m Arc, Archit’s assistant. You can talk to me in English, Hindi or Hinglish. What would you like to know about him?", "नमस्ते, मैं आर्क हूँ, अर्चित का सहायक। आप हिंदी या English, जिसमें चाहें बात कीजिए। उनके बारे में क्या जानना चाहेंगे?", "Namaste, main Arc hoon, Archit ka assistant. Aap Hindi ya English, jisme chahein baat kijiye. Unke baare mein kya jaanna chahenge?"],
    rephrase: ["Sure, let me put it another way.", "ज़रूर, दूसरे तरीके से बताता हूँ।", "Zaroor, doosre tareeke se batata hoon."],
    turn: ["Sure, let’s talk in English.", "ज़रूर, अब हिंदी में बात करते हैं।", "Haan bilkul, ab Hinglish mein baat karte hain."],
    think: ["Hmm, let me see.", "हम्म, एक सेकंड।", "Hmm, ek second."],
    hello: ["Hey, welcome!", "नमस्ते, आपका स्वागत है!", "Namaste, aapka swagat hai!"],
    how: ["I’m doing great, thanks for asking!", "मैं एकदम बढ़िया, पूछने के लिए शुक्रिया!", "Main ekdum badhiya, poochne ke liye shukriya!"],
    wish: ["I hope your day is going well too.", "आशा है आपका दिन भी अच्छा जा रहा है।", "Umeed hai aapka din bhi accha ja raha hai."],
    fine: ["I’m glad to hear that.", "यह सुनकर अच्छा लगा।", "Yeh sunkar accha laga."],
    recruiter: ["It’s a pleasure to meet you, and thank you for considering Archit.", "आपसे मिलकर खुशी हुई। अर्चित में रुचि लेने के लिए धन्यवाद।", "Aapse milkar khushi hui. Archit mein interest lene ke liye shukriya."],
    guest: ["It’s a pleasure to meet you.", "आपसे मिलकर खुशी हुई।", "Aapse milkar khushi hui."],
    nice: ["It’s a pleasure to meet you too.", "मुझे भी आपसे मिलकर खुशी हुई।", "Mujhe bhi aapse milkar khushi hui."],
    arc: ["I’m Arc, Archit’s assistant.", "मैं आर्क हूँ, अर्चित का सहायक।", "Main Arc hoon, Archit ka assistant."],
    ask: ["What would you like to know about Archit?", "अर्चित के बारे में क्या जानना चाहेंगे?", "Archit ke baare mein kya jaanna chahenge?"],
    start: ["Shall I start with his experience, his projects or his availability?", "उनके अनुभव, प्रोजेक्ट या उपलब्धता में से किससे शुरू करें?", "Unke experience, projects ya availability mein se kisse shuru karein?"],
    there: ["Yes, I’m here and I can follow you clearly. Please go ahead.", "जी, मैं यहीं हूँ और आपकी बात समझ रहा हूँ। बताइए।", "Ji, main yahin hoon aur aapki baat samajh raha hoon. Bataiye."],
    again: ["I’m sorry, let me try that again. You can ask me about Archit’s projects, his experience or how soon he can join.", "माफ़ कीजिए, फिर से कोशिश करते हैं। आप अर्चित के प्रोजेक्ट, अनुभव या उपलब्धता के बारे में पूछ सकते हैं।", "Maaf kijiye, phir se koshish karte hain. Aap Archit ke projects, experience ya availability ke baare mein pooch sakte hain."],
    help: ["I can tell you about Archit’s projects, his work at MSG Technologies, his skills and how soon he can join. I can also help you choose a résumé or arrange an interview. Where would you like to start?", "मैं अर्चित के प्रोजेक्ट, MSG Technologies में उनके काम, उनके कौशल और वे कब जुड़ सकते हैं, यह सब बता सकता हूँ। रिज़्यूमे चुनने या इंटरव्यू तय करने में भी मदद कर सकता हूँ। कहाँ से शुरू करें?", "Main Archit ke projects, MSG Technologies mein unka kaam, unki skills aur woh kab join kar sakte hain, yeh sab bata sakta hoon. Résumé chunne ya interview arrange karne mein bhi madad kar sakta hoon. Kahan se shuru karein?"],
    thanks: ["Any time, that’s what I’m here for. Anything else you’d like to know about Archit?", "अरे, इसमें शुक्रिया कैसा! अर्चित के बारे में कुछ और जानना चाहेंगे?", "Arre, isme shukriya kaisa! Archit ke baare mein kuch aur jaanna chahenge?"],
    bye: ["That was fun, thank you for stopping by. Do drop Archit an email, he’d be glad to hear from you. Take care!", "बात करके अच्छा लगा, आने के लिए शुक्रिया। अर्चित को एक ईमेल ज़रूर कीजिएगा। अपना ध्यान रखिए!", "Baat karke accha laga, aane ke liye shukriya. Archit ko ek email zaroor kijiyega. Apna dhyan rakhiye!"],
    wait: ["Of course, take your time. I’m listening.", "बिल्कुल, आराम से। मैं सुन रहा हूँ।", "Bilkul, aaram se. Main sun raha hoon."],
    praise: ["Aww, thank you! If I could blush, I would. What else would you like to know about Archit?", "अरे, शुक्रिया! शरमा सकता तो ज़रूर शरमाता। अर्चित के बारे में और क्या जानना चाहेंगे?", "Arre, shukriya! Sharma sakta toh zaroor sharmata. Archit ke baare mein aur kya jaanna chahenge?"],
    other: ["Of course. What else would you like to know about Archit?", "ठीक है। अर्चित के बारे में और क्या जानना चाहेंगे?", "Theek hai. Archit ke baare mein aur kya jaanna chahenge?"],
    me: ["I’m Arc. I’m not a person, just a small AI that lives in your browser, and Archit built me. My whole job is to talk about him, so I’m a little biased, but I stick to the facts.", "मैं आर्क हूँ। इंसान नहीं, आपके ब्राउज़र में रहने वाला एक छोटा सा एआई, और मुझे अर्चित ने बनाया है। मेरा काम उनके बारे में बताना है, तो थोड़ा उनकी तरफ़ हूँ, पर बात सच्ची ही करता हूँ।", "Main Arc hoon. Insaan nahi, aapke browser mein rehne wala ek chhota sa AI, aur mujhe Archit ne banaya hai. Mera kaam unke baare mein batana hai, toh thoda unki taraf hoon, par baat sacchi hi karta hoon."],
    faint: ["Sorry, I only caught part of that.", "माफ़ कीजिए, बात पूरी सुनाई नहीं दी।", "Maaf kijiye, baat poori sunai nahi di."],
    done: ["Of course. If anything comes to mind later, just ask.", "ठीक है। बाद में कुछ याद आए तो ज़रूर पूछिए।", "Theek hai. Baad mein kuch yaad aaye toh zaroor poochiye."]
  };
  // Other ways to say the same, for when it comes up again in one conversation.
  const MORE = {
    welcome: [["Hi there, and namaste! I’m Arc, and I help people get to know Archit. English, Hindi or Hinglish, whatever feels easy. So, where shall we start?", "नमस्ते जी! मैं आर्क हूँ, और अर्चित के बारे में बताता हूँ। हिंदी या English, जैसे आपको आसान लगे। तो, कहाँ से शुरू करें?", "Namaste ji! Main Arc hoon, aur Archit ke baare mein batata hoon. Hindi ya English, jaise aapko aasaan lage. Toh, kahan se shuru karein?"],
      ["Hello! Good to have you here. I’m Arc, Archit’s assistant. Ask me anything about his work, in English or Hindi.", "नमस्ते! अच्छा लगा कि आप आए। मैं आर्क हूँ, अर्चित का सहायक। उनके काम के बारे में कुछ भी पूछिए।", "Namaste! Accha laga ki aap aaye. Main Arc hoon, Archit ka assistant. Unke kaam ke baare mein kuch bhi poochiye."]],
    rephrase: [["Of course, here it is a little differently.", "बिल्कुल, थोड़ा अलग तरह से सुनिए।", "Bilkul, thoda alag tarah se suniye."], ["Happy to go over it again.", "हाँ, फिर से बता देता हूँ।", "Haan, phir se bata deta hoon."]],
    think: [["Okay, one moment.", "अच्छा, एक मिनट।", "Accha, ek minute."], ["Right, so.", "हाँ, तो।", "Haan, toh."]],
    hello: [["Hello again!", "जी, नमस्ते!", "Ji, namaste!"], ["Hi! Yes, I can hear you.", "हाँ जी, आपकी आवाज़ आ रही है।", "Haan ji, aapki aawaaz aa rahi hai."], ["Hey, I’m all ears.", "जी, बोलिए।", "Ji, boliye."]],
    how: [["Still great! Nobody has closed my tab yet.", "अब भी बढ़िया! अभी तक किसी ने मेरा टैब बंद नहीं किया।", "Ab bhi badhiya! Abhi tak kisi ne mera tab band nahi kiya."], ["All good here, thank you.", "सब बढ़िया है, धन्यवाद।", "Sab badhiya hai, shukriya."]],
    wish: [["And I hope you’re well too.", "और उम्मीद है आप भी अच्छे हैं।", "Aur umeed hai aap bhi acche hain."]],
    fine: [["That’s good to know.", "बढ़िया, अच्छी बात है।", "Badhiya, acchi baat hai."]],
    nice: [["Likewise!", "मुझे भी अच्छा लगा!", "Mujhe bhi accha laga!"]],
    arc: [["", "", ""]], // one introduction is enough
    ask: [["So, what can I tell you about Archit?", "तो बताइए, अर्चित के बारे में क्या बताऊँ?", "Toh bataiye, Archit ke baare mein kya bataun?"], ["What about Archit shall we talk about, his projects, or how soon he can join?", "अर्चित के बारे में क्या जानना है, उनके प्रोजेक्ट, या वे कब जुड़ सकते हैं?", "Archit ke baare mein kya jaanna hai, unke projects, ya woh kab join kar sakte hain?"], ["What would be most useful for you to know about Archit?", "अर्चित के बारे में क्या जानना आपके सबसे काम आएगा?", "Archit ke baare mein kya jaanna aapke sabse kaam aayega?"]],
    start: [["Where would you like to begin? His experience, or his projects?", "कहाँ से शुरू करें? उनके अनुभव से, या प्रोजेक्ट से?", "Kahan se shuru karein? Unke experience se, ya projects se?"]],
    there: [["Yes, loud and clear. What’s on your mind?", "जी हाँ, साफ़ सुनाई दे रहा है। पूछिए।", "Ji haan, saaf sunai de raha hai. Poochiye."], ["I can hear you just fine. Go ahead.", "आपकी आवाज़ ठीक आ रही है। बोलिए।", "Aapki aawaaz theek aa rahi hai. Boliye."]],
    again: [["Sorry about that. Could you ask me once more, maybe in a few words?", "माफ़ कीजिए। एक बार फिर, थोड़े शब्दों में पूछेंगे?", "Maaf kijiye. Ek baar phir, thode shabdon mein poochenge?"]],
    thanks: [["My pleasure! Anything else on your mind?", "कोई बात नहीं! कुछ और पूछना है?", "Koi baat nahi! Kuch aur poochna hai?"], ["Happy to help. I’m here if you need more.", "खुशी हुई। और कुछ हो तो मैं यहीं हूँ।", "Khushi hui. Aur kuch ho toh main yahin hoon."]],
    faint: [["Hmm, that got a bit lost on the way.", "हम्म, आवाज़ बीच में थोड़ी कट गई।", "Hmm, aawaaz beech mein thodi cut gayi."]],
    wait: [["Sure, no rush at all.", "हाँ हाँ, कोई जल्दी नहीं।", "Haan haan, koi jaldi nahi."]],
    praise: [["That’s nice to hear, thank you! What next?", "सुनकर अच्छा लगा, शुक्रिया! आगे क्या बताऊँ?", "Sunkar accha laga, shukriya! Aage kya bataun?"]],
    other: [["No problem. What would you rather hear about?", "कोई बात नहीं। आप क्या सुनना चाहेंगे?", "Koi baat nahi. Aap kya sunna chahenge?"]]
  };
  const SOCIAL = Object.keys(MORE).filter(k => k !== "welcome"), told = new Map();
  // Says a line differently each time it returns. forget() starts a new conversation.
  function fresh(text) {
    for (const key of SOCIAL) for (const i of [0, 1, 2]) {
      const base = LINES[key][i];
      if (!text.includes(base)) continue;
      const n = told.get(key) || 0, all = [base, ...MORE[key].map(x => x[i])];
      told.set(key, n + 1);
      // After the first round, the introduction isn't needed any more.
      text = text.replace(base, () => all[n < all.length || key === "ask" ? n % all.length : 1 + (n - 1) % (all.length - 1)]);
      break;
    }
    return text.replace(/ {2,}/g, " ").trim();
  }
  const forget = (...known) => { told.clear(); for (const k of known) told.set(k, 1); };
  const welcome = (lang, n) => { const i = lang === "hi" ? 1 : lang === "hinglish" ? 2 : 0, all = [LINES.welcome, ...MORE.welcome]; return all[n % all.length][i]; };
  const variants = lang => Object.values(MORE).flat().map(x => x[lang === "hi" ? 1 : lang === "hinglish" ? 2 : 0]).filter(Boolean);
  const line = (key, lang) => LINES[key][lang === "hi" ? 1 : lang === "hinglish" ? 2 : 0];
  // A few warm words before an answer in a spoken conversation, as a person would.
  const OPEN = { en: ["Sure!", "Oh, good one.", "Right, so.", "Of course.", "Glad you asked!"], hi: ["ज़रूर!", "अच्छा सवाल है।", "जी, बिल्कुल।", "हाँ, सुनिए।"], hinglish: ["Zaroor!", "Accha sawaal hai.", "Ji, bilkul.", "Haan, suniye."] };
  // Several questions at once are answered in the order they were asked, with a word in between.
  const LINKS = { en: ["Sure, let me take those one by one.", "Coming to your next question.", "And to your last question.", "And, about the other thing you asked."], hi: ["ज़रूर, एक-एक करके बताता हूँ।", "अब आपके अगले सवाल पर आते हैं।", "और आपका आखिरी सवाल।", "और, आपने जो दूसरी बात पूछी।"], hinglish: ["Zaroor, ek ek karke batata hoon.", "Ab aapke agle sawaal par aate hain.", "Aur aapka aakhri sawaal.", "Aur, aapne jo doosri baat poochhi."] };
  const links = lang => LINKS[lang] || LINKS.en;
  function inTurn(parts, lang) { const [first, next, last, other] = links(lang); if (parts.length === 2) return parts.join(" " + other + " "); return parts.map((p, i) => (i === 0 ? first : i === parts.length - 1 ? last : next) + " " + p).join(" "); }
  const openers = lang => OPEN[lang] || OPEN.en;
  // How Arc offers the next topic in a spoken conversation.
  const NEXT = {
    projects: ["the projects he has built", "उनके बनाए प्रोजेक्ट", "unke banaye projects"], experience: ["his work experience", "उनके अनुभव", "unke work experience"],
    msg: ["his current work at MSG Technologies", "MSG Technologies में उनके काम", "MSG Technologies mein unke kaam"], ppap: ["the PPAP platform he’s building", "उनके PPAP प्लेटफ़ॉर्म", "unke PPAP platform"],
    skills: ["his technical skills", "उनके तकनीकी कौशल", "unki technical skills"], availability: ["how soon he can join", "वे कब जुड़ सकते हैं, इस", "woh kab join kar sakte hain, is"],
    hire: ["what sets him apart", "उनकी खासियत", "unki khaasiyat"], challenge: ["a hard problem he solved", "एक मुश्किल समस्या जो उन्होंने सुलझाई, उस", "ek mushkil problem jo unhone solve ki, us"],
    shipped: ["a product he has shipped", "उनके लाइव प्रोडक्ट", "unke live product"], education: ["his education", "उनकी पढ़ाई", "unki padhai"], road: ["his road inspection project", "उनके सड़क निरीक्षण प्रोजेक्ट", "unke road inspection project"],
    exam: ["the assessment engine he built", "उनके असेसमेंट इंजन", "unke assessment engine"], intent: ["his University Living project", "उनके University Living प्रोजेक्ट", "unke University Living project"],
    goals: ["the role he’s looking for", "वे कैसी भूमिका चाहते हैं, इस", "woh kaisa role chahte hain, is"], teamwork: ["how he works in a team", "टीम में उनके काम करने के तरीके", "team mein unke kaam karne ke tareeke"]
  };
  function invite(id, lang) {
    const x = Object.hasOwn(NEXT, id) && NEXT[id];
    return !x ? "" : lang === "hi" ? `क्या आप ${x[1]} के बारे में सुनना चाहेंगे?` : lang === "hinglish" ? `Kya aap ${x[2]} ke baare mein sunna chahenge?` : `Would you like to hear about ${x[0]}?`;
  }
  const YES = ALL("(?:yes|yeah|yep|yup|yes please|sure|of course|certainly|please(?: do)?|go ahead|go on|ok|okay|absolutely|definitely|why not|haan?|ji haan?|ji|bilkul|zaroor|हाँ|हां|जी|जी हाँ|जी हां|बिल्कुल|ज़रूर|जरूर)(?:[ ,]+(?:yes|please|sure|okay|go ahead|tell me(?: more| about (?:it|that))?|i would(?: like that| love to)?|that would be (?:nice|great|good)|why not|ji|bataiye|batao|sunaiye|बताइए|बताओ))*");
  const NO = ALL("(?:no|nope|nah|not (?:now|really|right now)|nahin?|नहीं|जी नहीं)(?:[ ,]+(?:thanks|thank you|not now|it'?s (?:ok|okay|fine)|that'?s (?:ok|okay|fine)|rehne do|abhi nahin?|धन्यवाद))*");
  const agrees = s => YES.test(s.trim()) ? true : NO.test(s.trim()) ? false : null;
  const NOT_A_NAME = /^(?:what|not|the|a|an|is|hai|kya|archit|arc|क्या)$/i;
  // Reads the social part off the front and hands back the question that remains.
  function greet(text, lang = "en") {
    let rest = text.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
    const say = k => line(k, lang), lead = [], had = {}, thank = () => lang === "hi" ? "अर्चित में रुचि लेने के लिए धन्यवाद।" : lang === "hinglish" ? "Archit mein interest lene ke liye shukriya." : "Thank you for considering Archit.";
    const whole = rest.replace(/[.!?,।]+$/, "").trim();
    for (const [key, pattern] of [["there", THERE], ["again", AGAIN], ["help", HELP], ["thanks", THANKS], ["bye", BYE], ["wait", WAIT], ["done", NOTHING], ["praise", PRAISE]])
      if (pattern.test(whole)) return { only: key, text: say(key), rest: "", lead: "" };
    const take = (key, pattern, words) => {
      const m = !had[key] && rest.match(pattern);
      if (!m) return false;
      const words2 = words(m);
      if (words2 === false) return false;
      had[key] = m; if (words2) lead.push(words2);
      rest = rest.slice(m[0].length);
      const joined = rest.match(JOIN); if (joined) rest = rest.slice(joined[0].length);
      return true;
    };
    for (let more = true, n = 0; more && rest && n < 8; n++) {
      more = take("hello", HELLO, m => {
        const time = lang === "en" && m[1].match(/^good (morning|afternoon|evening)/i);
        return time ? `Good ${time[1].toLowerCase()}, and welcome!` : say("hello");
      }) || take("how", HOW, () => say("how")) || take("fine", FINE, () => say("fine")) ||
        take("name", NAME, m => NOT_A_NAME.test(m[1]) ? false : (lang === "hi" ? `आपसे मिलकर खुशी हुई, ${m[1]}।` : lang === "hinglish" ? `Aapse milkar khushi hui, ${cap(m[1])}.` : `It’s lovely to meet you, ${cap(m[1])}.`)) ||
        take("name", CALLED, m => COMMON.has(m[1].toLowerCase()) || re("^(?:" + ROLE + ")$").test(m[1]) || /ing$/i.test(m[1]) ? false : (had.called = true, lang === "hi" ? `आपसे मिलकर खुशी हुई, ${m[1]}।` : lang === "hinglish" ? `Aapse milkar khushi hui, ${cap(m[1])}.` : `It’s lovely to meet you, ${cap(m[1])}.`)) ||
        (had.name && !had.who && take("who", re("^(?:(?:and\\s+)?(?:i am|i'?m)\\s+)?(?:(?:a|an|the)\\s+)?(?:from\\s+)?(?:(?:senior|technical|tech|lead|it|campus)\\s+)?(" + ROLE + ")" + END + "(?:\\s+(?:in|at|from|of|with|for)\\s+(?!(?:and|to|looking|i|can)\\b)[\\p{L}\\d&.-]+)?" + END), m => HIRES.test(m[1]) ? thank() : "")) ||
        take("who", WHO, m => had.name && HIRES.test(m[1]) ? thank() : HIRES.test(m[1]) ? say("recruiter") : had.name ? "" : say("guest")) ||
        take("nice", NICE, () => say("nice")) ||
        (n > 0 && take("again", HELLO, () => ""));
    }
    if (!Object.keys(had).length) return { rest: text.trim(), lead: "" };
    const hiring = !!had.who && HIRES.test(had.who[1]);
    if (/\p{L}/u.test(rest)) return { rest: rest.trim(), lead: lead.join(" "), hiring };
    if (had.how) lead.push(say("wish"));
    if (had.hello && !had.how) lead.push(say("arc"));
    lead.push(say(hiring ? "start" : "ask"));
    return { only: "greeting", text: lead.join(" "), rest: "", lead: "", hiring };
  }
  const HIRES = /recruit|h ?r\b|talent|hiring|interviewer|manager|founder|ceo|cto|रिक्रूटर|एचआर/i;
  const cap = w => w[0].toUpperCase() + w.slice(1).toLowerCase();

  /* ---------------------------------------------------------------- several questions at once */
  const WISH = /^(?:(?:i|we)(?:'d| would| just| really)* ?(?:want|wanted|like|wish|need|am here|came|have)(?: to)? (?:to )?(?:know|ask|learn|understand|hear|find out|discuss)|(?:can|could|would) you (?:please )?(?:tell|explain to) (?:me|us)|(?:please )?(?:tell|let) (?:me|us)(?: know)?|(?:i|we) (?:have|had) (?:a|one|some|few|a few) questions?(?: about (?:him|archit))?)(?: something| anything| a bit| a little| more| in detail| details?| you)*\s+/i;
  const ASKS = "(?:also\\s+|usually\\s+)?(?:(?:in|at|on|for|from|with)\\s+(?=which|what|whom))?(?:what|what's|how|which|where|when|why|who|is|are|does|did|has|can|could|tell|kya|kaun\\S*|kab|kahan|kaise|kitn[aei]|क्या|कौन|कब|कहाँ|कैसे|कितने)(?=\\s)";
  const HINGLISH_ASKS = "(?:woh|wo|usne|unhone|sabse|unka|unke|unki|uska|uske|uski|वो|वे|उसने|उन्होंने|सबसे|उनका|उनकी|उनके|उसकी|उसका)\\s+(?=(?:mushkil|मुश्किल|kab|kahan|kaise|kaun\\S*|kitn[aei]|kya|notice|कब|कहाँ|कैसे|कितने|क्या)\\s)";
  // "aur uski sabse badi weakness kya hai"
  const HIS_NEXT = "(?:uski|uska|uske|unki|unka|unke|उसकी|उसका|उसके|उनकी|उनका|उनके)\\s+\\S+\\s+\\S+";
  const SPLIT = re(`,?\\s+(?:aur|और)\\s+(?=${HIS_NEXT})|,?\\s+(?:aur|और)\\s+(?=${HINGLISH_ASKS})|[?.!;।]+\\s+|,?\\s+(?:and|also|plus|aur|और)\\s+(?=${ASKS})|,\\s+(?=${ASKS})|\\s+(?=(?:usually|actually|basically)\\s+(?:what|how|where)\\s)`);
  // Speech has no punctuation: "where does he live what does he do" is two questions.
  const RUN_ON = /(?<=\S+ \S+ \S+)(?<!\b(?:know|me|us|ask|about|explain|see|idea|and|like|exactly|that|or))\s+(?=(?:what|where|why|how|when|which|who)\s+(?:is|are|was|were|does|did|do|has|have|should|can|one|kind|type)\s)(?!\S+ \S+ (?:that|it|this)\b)/i;
  // Notice periods and salaries are often asked for in one breath.
  const TWO_THINGS = /^(what(?:'s| is| are) (?:his |archit(?:'s|’s) ))([\w ]{3,24}?) and (?:his )?((?!(?:what|how|when|where|why|who|is|does|did|can)\b)[\w]+(?: \w+){0,2})$/i;
  // "about his education and his hackathons" is two questions as well.
  const PAIR = /^(.*?\babout (?:his |archit(?:'s|’s) )?)([\w ]{3,28}?) and (?:also )?(?:about )?(his [\w ]{3,28})$/i;
  function split(text) {
    const named = text.replace(/[.?!]+$/, "").match(/^(.*?)\babout (his .+)$/i), list = named?.[2].split(/,?\s+(?:and\s+|also\s+)*(?=his\s)/i);
    if (list?.length > 2) { const last = split(list.pop()); return [...list, ...last].slice(0, 5).map(x => /^his\s/i.test(x) ? "tell me about " + x : x); }
    const two = text.replace(/[.?!]+$/, "").match(PAIR);
    if (two) return [two[1] + two[2], "tell me about " + two[3]];
    text = text.replace(/^(.*?)( and (?:is|does|did|can|has|when|how|where|what|why)\b.*)?$/i, (all, head, tail = "") => { const m = head.match(TWO_THINGS); return m ? `${m[1]}${m[2]} and what is his ${m[3]}${tail}` : all; });
    if (text.split(/\s+/).length < 8) return [text];
    const parts = text.split(SPLIT).flatMap(s => s.split(RUN_ON)).map(s => s.replace(JOIN, "").trim()).filter(s => s.split(/\s+/).length >= 3);
    return parts.length > 1 ? parts.slice(0, 5) : [text];
  }
  // Everyday ways of asking that sound like something else.
  const SAME = [
    [/^(?:uska|unka|archit ka) (?:current )?role (?:kya|kaunsa) (?:hai|h)$/i, "archit msg mein kya kaam karta hai"],
    [/^.*\bgood (?:at|in|with) (?:machine learning|ml|ai|artificial intelligence|deep learning|computer vision)\b.*$/i, "what ai work has he done"],
    [/^.*\bdid (?:he|archit) (?:build|make|design|code) this (?:web ?site|site|portfolio)\b.*$/i, "who made this website"], [/^.*\buses? (?:chat ?gpt|claude|cursor|copilot|ai(?: tools)?) (?:for|to|while|in) (?:cod\w*|work|program\w*|develop\w*|writ\w*)\b.*$/i, "how does he use ai tools"],
    [/^(?!.*\b(?:msg|ppap|infosys|carbon ?x|this (?:site|website))\b).*\b(?:(?:difficult\w*|bugs?|problems?|challenges?|issues?|struggl\w*)\b.*\b(?:face\w*|solve\w*|fix\w*|overc[ao]me|encounter\w*|he have|he had)|(?:which|what)(?: \w+){0,4} (?:was|is|were) (?:the )?(?:hardest|toughest|most (?:difficult|challenging)))\b.*$/i, "tell me about a hard problem he solved"], [/^.*\bhow (?:did|does|has) (?:he|archit) (?:solve|fix|overcome|handle|resolve)d? (?:that|it|this|them|those)\b.*$/i, "tell me about a hard problem he solved"],
    [/^.*\b(?:sabse )?(?:mushkil|difficult|tough) (?:tha|thi|kaunsa|kya|project|problem|part)\b.*$|^.*\b(?:usne|unhone) (?:kaise|kese) (?:solve|fix|theek)\b.*$/i, "sabse mushkil problem kaunsi solve ki"], [/^.*सबसे (?:ज़्यादा |ज्यादा )?(?:मुश्किल|कठिन).*$/, "उन्होंने सबसे मुश्किल समस्या कौन सी सुलझाई"],
    [/^.*\b(?:real|actual|paying) (?:users|customers)\b.*$/i, "what product has he shipped"], [/^.*\b(?:team ?mates?|colleagues?|co-?workers?|friends?) (?:say|think|describe)\b.*$/i, "how does he work in a team"],
    [/^(?:(?:okay|ok|and|so|please|can you|could you) )*(?:tell|give) me (?:some )?more(?: (?:about|on) (?:it|that|this)| details)?[.?!]?$/i, "tell me more"]
  ];
  // A visitor may explain their situation before the question itself.
  const LATE = /^.{25,}?\b(?:i (?:wanted|want|would like|just wanted) to (?:know|ask)(?: if| whether)?|(?:so )?(?:can|could) you (?:please )?tell (?:me|us)(?: if| whether)?|my question is)\s+(?=(?:\S+ ){2,}\S+)/i;
  const core = s => { for (const [from, to] of SAME) if (from.test(s)) return to; return s.replace(LATE, ""); };
  // "I want to know more about Archit" asks the same as "tell me about Archit".
  const plain = s => { const m = s.match(WISH); if (!m) return s; const rest = s.slice(m[0].length); return /^about\s/i.test(rest) ? "tell me " + rest : rest || s; };

  /* ---------------------------------------------------------------- which language was spoken */
  // Chrome listens in English and Hindi at once. Spoken Hindi reaches the English side as Hindi in
  // Latin letters, so the words themselves tell which language it was.
  const SPOKEN_HINDI = new Set("vah woh wo yah yeh hai hain ho hoon hun tha thi ka ki ke ko ne se mein kya kyon kyun kyu kaise kaisa kaisi kab kahan kahaan kaun kaunsa kaunse kaunsi kis kisi kitna kitni kitne kar karo karke karna karne karta karti karte karen karein karega kiya kare lega legi sakta sakti sakte usne unhone uska uski uske usko use unka unki unke unko usse unse iska iski iske isko mujhe hamen humein main aap aapka aapki aapko batao bataiye bataen batana bata bare baare nahin nahi haan ji koi kuch aur ya bhi hui hua hue chahie chahiye chahta chahti dhanyvad dhanyavad shukriya theek thik accha achcha acha bahut shuru namaste wala wale wali vala vale vali bhej bhejo dikhao sunao abhi raha rahi rahe rahata rahta deta leta aata aati aate jata banaya banaye banae banai sabse kaam liye sath saath phir fir lekin agar".split(" "));
  const BOTH = new Set("use main are the to ho se ya ne ko ji bare hue fir".split(" ")); // also English words
  // How Google spells Hindi, and how Arc's example questions do.
  // Short forms people type: "age kya h uski", "kab join kr skta h".
  const CHAT = { h: "hai", hn: "hain", hu: "hoon", m: "mein", k: "ke", kr: "kar", krta: "karta", krte: "karte", krti: "karti", krna: "karna", krega: "karega", krke: "karke", skta: "sakta", skte: "sakte", skti: "sakti", btao: "batao", bta: "batao", btaiye: "bataiye", bnaya: "banaya", bnaye: "banaye", nhi: "nahi", kb: "kab", kse: "kaise", rha: "raha", rhe: "rahe", rhi: "rahi", thk: "theek", bht: "bahut", bhut: "bahut", kuchh: "kuch", mje: "mujhe", mjhe: "mujhe" };
  const SPELL = { ...CHAT, vah: "woh", yah: "yeh", kam: "kaam", kyon: "kyun", bare: "baare", sath: "saath", chahie: "chahiye", karen: "karein", achcha: "accha", naukari: "naukri", dusre: "doosre", bataen: "batao", bata: "batao", dhanyvad: "dhanyavaad", banae: "banaye", banai: "banaye", vala: "wala", vale: "wale", vali: "wali", rahata: "rehta", rahta: "rehta", kahaan: "kahan",
    sampark: "contact", samasya: "problem", dabav: "pressure", dabaav: "pressure", takat: "strength", taakat: "strength", shauk: "hobbies", kamjori: "weakness", kamzori: "weakness", shahar: "city", sheher: "city", sadak: "road", vetan: "salary", anubhav: "experience", kaushal: "skills", uplabdh: "available", bhashaen: "languages", bhasha: "language" };
  const latin = s => s.toLowerCase().match(/[a-z']+/g) || [];
  // hi: 0 for English, otherwise how much of the sentence is Hindi.
  function hindiShare(text) {
    const list = latin(text); if (!list.length) return 0;
    const sure = list.filter(w => (SPOKEN_HINDI.has(w) && !BOTH.has(w)) || (w.length > 1 && Object.hasOwn(CHAT, w))).length, maybe = list.filter(w => (BOTH.has(w) || /^[hmk]$/.test(w)) && w !== "the" && w !== "are" && w !== "to").length;
    return sure >= 2 || (sure && sure / list.length >= .2) ? (sure + (sure ? maybe : 0)) / list.length : 0;
  }
  // English words that sound like Hindi ones: "age" and "aage", "role" and "rule", "goal" and "gol", "job" and "jab".
  const HIS = "(?:uska|uski|unka|unki|iska|iski|archit k[ai])";
  const hinglish = text => text.replace(/\b(?:hook ?up|who cup|vo cup|wo cup)(?= (?:join|free|start|aa|available|mil)\w*)/gi, "woh kab").replace(new RegExp(`\\baage (?=(?:kya|kitni) (?:hai|h|hogi) ${HIS})|(?<=\\b${HIS} )aage(?= (?:kya|kitni|batao))`, "gi"), m => /\s$/.test(m) ? "age " : "age").replace(/\bage (?=kya (?:kar|banna|plan))/gi, "aage ")
    .replace(new RegExp(`(?<=\\b${HIS} )(rul|rule|rool|roll|gol|gole|jaap|jaab|jab|jap)(?= (?:kya|kaun|kaisa|kaisi)\\b)`, "gi"), w => /^r/i.test(w) ? "role" : /^g/i.test(w) ? "goal" : "job").replace(/\b(?:husky|asli|asali|hansi)(?= (?:\w+ )?(?:weakness|strength|skills?|technical|experience|salary|education|projects?|team)\b)/gi, "uski").replace(/\b(?:asco|isko|usko)\b/gi, "usko").replace(/\b(?:asali|asli|asni|isne) (?=(?:cons|kaun|koi|kya|kaise|kitn))/gi, "usne ").replace(/\bcons(?:e)?\b/gi, "kaunse")
    .replace(/\bheadphones? (?=mein|me|main)/gi, "hackathon ").replace(/\blife (?=product|project)/gi, "live ").replace(/\b(?:pepper|paper|pipe|people|pay ?pal|p ?pap) project/gi, "PPAP project").replace(/\bhigher\b/gi, "hire")
    .replace(/[A-Za-z]+/g, w => Object.hasOwn(SPELL, w.toLowerCase()) ? SPELL[w.toLowerCase()] : SPOKEN_HINDI.has(w.toLowerCase()) ? w.toLowerCase() : w);
  const DEVA = [[/(?:हुकअप|हुक अप|हुकप)(?= (?:ज्वाइन|जॉइन|फ्री|स्टार्ट|आ|मिल))/g, "वह कब"], [/(?:आगे|एज) (?=(?:क्या|कितनी) (?:है|होगी) (?:उसकी|उनकी|इसकी|अर्चित की))/g, "उम्र "], [/(?<=(?:उसकी|उनकी|इसकी|अर्चित की) )(?:आगे|एज)(?= (?:क्या|कितनी|बताओ|बताइए))/g, "उम्र"], [/(?<=(?:उसका|उनका|अर्चित का) )रूल(?= क्या)/g, "रोल"], [/(?<=(?:उसकी|उनकी|अर्चित की) )जब(?= क्या)/g, "जॉब"], [/हीरे (?=क्यों|कर)/g, "हायर "], [/(?:एस्को|अस्को)/g, "उसको"], [/(?:पेपर|पेप्पर|पीपल) प्रोजेक्ट/g, "PPAP प्रोजेक्ट"], [/हेडफ़?ोन(?= में)/g, "हैकथॉन"], [/लाइफ (?=प्रोडक्ट|प्रोजेक्ट)/g, "लाइव "], [/(?:हंसी|एसी|हँसी) (?=\S*(?:स्किल|वीकनेस|टेक्निकल|कमज))/g, "उसकी "], [/असली (?=कंस|कौन|कोई)/g, "उसने "], [/कंस /g, "कौन से "]];
  const hindi = text => DEVA.reduce((s, [a, b]) => s.replace(a, b), text);
  const ENGLISH_WORDS = new Set(ENGLISH), HINDI_TOO = new Set("log man men din are bad kal ham hum sab jab tab pass par kam hal bat pal dal dam ram sun kit pure sang the hue hello please sorry thanks thank dost bas mat jo tak din raat baat son gaya mil mile fir hindi english hinglish archit arc".split(" "));
  // Words that only a Hindi speaker says. English in Devanagari ("व्हाट इज हिज") has none of them.
  const ONLY_HINDI = new Set("क्या कौन कौनसा कौनसे कब कैसे कैसा कैसी कितना कितने कितनी कहाँ कहां क्यों मुझे मुझको हमें उसका उसकी उसके उसने उसको उनका उनकी उनके उन्होंने इसका इसकी इसके बताओ बताइए बताइये बताएं बताना बारे नहीं करता करते करती करना करो काम हूँ हूं मैं अभी और भाई नमस्ते नमस्कार चाहिए सकता सकते सकती रहा रहे रही सबसे कुछ वह वो यह ये बात हैं आपका आपकी आपके अच्छा ठीक थोड़ा किया किए बनाया बनाए बनाई पढ़ाई जानना चाहता चाहते सुनो दिखाओ".split(" "));
  const hindiOnly = text => { const list = text.match(/[\u0900-\u097f]+/g) || [], sure = list.filter(w => ONLY_HINDI.has(w)).length; return sure >= 2 || sure / Math.max(1, list.length) >= .33; };
  // Trained on real transcripts, so it decides whenever it has loaded. The word lists are the fallback.
  const ears = () => typeof module !== "undefined" && module.exports ? require("./arc-ears.js") : window.ArcEars;
  // Takes both transcripts and returns the one that was really spoken, with the other as a second chance.
  function spoken({ en = "", hi = "" }, { setting = "en-IN", before = "en" } = {}) {
    const j = en ? ears()?.judge({ en, hi }) : null;
    if (j) {
      if (j.lang.en >= .5) return { text: en, lang: "en", kind: j.kind };
      const roman = hinglish(en), deva = hindi(hi);
      return hi && j.lang.hi > j.lang.hinglish && (before !== "hinglish" || setting === "hi-IN")
        ? { text: deva, alt: roman, lang: "hi", kind: j.kind } : { text: roman, alt: deva, lang: "hinglish", kind: j.kind };
    }
    const share = hindiShare(en);
    if (!en) return { text: hindi(hi), lang: hi ? "hi" : "en" };
    // The English ear made nonsense of it, but the Hindi one heard a proper sentence.
    if (!share && hindiOnly(hi)) return { text: hindi(hi), lang: before === "hinglish" && setting !== "hi-IN" ? "hinglish" : "hi" };
    if (!share) return { text: en, lang: "en" };
    const roman = hinglish(en), mixed = [...latin(en), ...(roman.match(/\b(?:age|role|goal|job)\b/g) || [])].some(w => w.length > 2 && !SPOKEN_HINDI.has(w) && !SPELL[w] && !HINDI_TOO.has(w) && (ENGLISH_TALK.test(w) || ENGLISH_WORDS.has(w)));
    // The Hindi ear bends English words into Hindi ones, so a mixed sentence is read from the English side.
    const lang = mixed || (setting !== "hi-IN" && (before === "hinglish" || !hi)) ? "hinglish" : "hi";
    return lang === "hinglish" || !hi ? { text: roman, alt: hi ? hindi(hi) : "", lang } : { text: hindi(hi), alt: roman, lang };
  }
  const ENGLISH_TALK = /^(?:project|experience|skill|interview|join|notice|period|salary|resume|cv|hire|office|remote|team|product|live|life|work|education|college|degree|cgpa|weakness|strength|technical|language|programming|contact|email|number|hackathon|testing|test|explain|schedule|expectation|company|job|role|internship|github|linkedin|website|portfolio|backend|frontend|machine|learning|coding|code|app|built|build|database|python|java|react|problem|pressure|deadline|bug|time|start|available|availability|location|relocate|background|detail|difficult|solve|kind|type|achievement|certificate|award|startup|goal|future|carbon|software|engineer|developer|data|model|profile|call|meeting|current)/i;

  /* ---------------------------------------------------------------- "speak in Hindi" */
  const TONGUE = "(hinglish|hin glish|hing lish|hindi|english|angre[jz]i|हिंग्लिश|हिंगलिश|हिंग्लिस|हिंदी|हिन्दी|हिंदि|इंग्लिश|इंगलिश|अंग्रेज़ी|अंग्रेजी)";
  const tongue = w => /^hin.?g|^हिंग/i.test(w) ? "hinglish" : /^hin|^हि/i.test(w) ? "hi" : "en";
  // "in Hindi", "Hindi mein", "to Hindi". A bare "Hindi" counts only if nothing else is asked.
  const NAMED = new RegExp("(?<![\\p{L}\\p{M}])(?:(in|into|to|इन|टू) )?" + TONGUE + "(?: (?:language|bhasha|भाषा))?(?: (mein|me|main|mai|mey|में|मे|मैं))?(?![\\p{L}\\p{M}])", "giu");
  const MANNER = new Set(("mein me main in to में मे don't dont can't cannot please pls plz can could would will you we i i'd i'm am me us let let's lets want wanna to like speak talk speaking talking chat chatting continue switch change reply answer respond converse conversation communicate with now back again from on onwards ok okay hey arc so then just only it is do know understand prefer comfortable more my language start in the your be yes and but not instead rather if possible sir voice " +
    "kya aap tum hum mujhse mujhe mere mera saath se baat baatein karo kar kare karein karte karna kariye kijiye karenge karoge sakte sakta sakti ho hain hai hoon bolo boliye bol bolna bolte jawab jawaab do dijiye dena ab abhi zara yaar bhai toh to na chahta chahte chahiye aati aata ata samajh samajhte haan ji aur nahi nahin hi bhi thoda accha acha theek " +
    "प्लीज़ प्लीज कृपया क्या आप तुम हम मुझसे मुझे मेरे साथ से बात बातें करो कर करें करते करना करिए कीजिए करेंगे सकते सकता सकती हो हैं है हूँ हूं बोलो बोलिए बोल बोलना बोलते जवाब दो दीजिए देना अब अभी ज़रा यार भाई तो ना चाहता चाहते आती आता समझ समझते हाँ हां जी और नहीं ही भी थोड़ा अच्छा ठीक स्पीक टॉक कैन यू लेट्स").split(" "));
  const RETELL = new Set("say that this tell explain repeat once same thing one last translate batao bataiye bata batana samjhao samjhaiye samjha phir dobara wahi yeh ye isko ise ek baar बताओ बताइए बता बताना समझाओ समझाइए समझा फिर दोबारा वही यह ये इसको इसे एक बार".split(" "));
  const HIS_SPEECH = /\b(?:speaks?|talks?|fluent|good|weak|comfortable|bolt[aei]|bol|aati|likht[aei]|writes?|reads?|marks|score|work)\b|बोलत|आती|आता/i;
  // { lang, rest, retell }: the language asked for, the question that remains, and whether to say the last answer again.
  function wants(text) {
    const s = text.replace(/[’‘]/g, "'").replace(/[.,!?।]+/g, " ").replace(/\s+/g, " ").trim(), found = [...s.matchAll(NAMED)];
    if (!found.length || found.length > 3) return null;
    const refused = m => /(?:\bnot|\bno|\bfrom|n't(?: \w+)?)$/i.test(s.slice(0, m.index).trim()) || /^(?:nahin?|नहीं|mat|से|se)(?!\S)/i.test(s.slice(m.index + m[0].length).trim());
    const left = found.filter(m => !refused(m)), kinds = [...new Set(left.map(m => tongue(m[2])))];
    if (!left.length) return null;
    const mixed = kinds.length === 2 && !kinds.includes("hinglish");
    if (mixed && /\b(?:or|ya)\b|(?:^| )या /i.test(s)) return null;
    const lang = mixed ? "hinglish" : kinds.at(-1), placed = left.some(m => m[1] || m[3]);
    let rest = s; for (const m of found) rest = rest.replace(m[0], " ");
    rest = rest.replace(/\b(?:mix(?:ed)?|dono|both)\b|दोनों|मिक्स/gi, " ").replace(/\s+/g, " ").trim();
    let words = rest ? rest.split(" ") : [];
    const manner = w => MANNER.has(w.toLowerCase()), retell = w => RETELL.has(w.toLowerCase());
    if (words.every(w => manner(w) || retell(w))) return { lang, rest: "", retell: words.some(retell) };
    if (!placed || (ABOUT_HIM.test(rest) && HIS_SPEECH.test(rest) && !/\b(?:and|aur)\b|(?:^| )और /i.test(s))) return null;
    // "Speak in Hindi and tell me about his projects" leaves the question.
    const joint = words.findIndex(w => /^(?:and|aur|और)$/i.test(w));
    if (joint > 0 && words.slice(0, joint).every(manner)) words = words.slice(joint + 1);
    else if (joint > 0 && words.slice(joint).every(w => manner(w) || retell(w))) words = words.slice(0, joint);
    return { lang, rest: words.join(" "), retell: false };
  }

  /* ---------------------------------------------------------------- putting it together */
  const ABOUT_HIM = /\b(he|his|him|archit|you|your|uska|uske|uski|unka|unke|unki|usne|unhone)\b/i;
  // Hindi speech has two transcripts. The second one is used when the first makes no sense.
  async function either(text, alt, options) {
    const first = await understand(text, { ...options, other: alt }), good = u => u.r.id ? (u.r.via === "semantic" ? u.r.confidence : 100) : u.r.kind === "small" || firm(u.r) ? 95 : u.r.kind === "clarify" ? 12 : 5;
    if (!alt || good(first) >= 60) return first;
    const second = await understand(alt, options);
    return good(second) > good(first) + 5 ? second : first;
  }
  const OWN = /^(?:(?:i|we)(?:['’](?:m|re|ve|d|ll))?|our|my|hum|hamari|hamare|hamara|main|mera|meri|हम|हमारी|हमारे|हमारा|मैं|मेरा|मेरी)(?=\s)(?!.*\?)/i;
  const strong = r => !!r.id && (r.via !== "semantic" || r.confidence >= 25);
  const firm = r => ["guard", "privacy", "meta", "lesson"].includes(r.kind);
  const sure = r => firm(r) || (!!r.id && (r.via !== "semantic" || r.confidence >= 45));
  // "Uski padhai kahan hui aur aage kya karna hai": the model decides whether both sides of an "and"
  // are questions of their own. "React and Node" is one question, because both sides ask the same thing.
  const AND = /[\s,]+(?:(?:and|also|plus|then|aur|or|phir|और|फिर|तथा)\s+)+/giu;
  const KIN = [["skills", "ml", "backend", "stackpref", "coding"], ["experience", "msg", "infosys"], ["hobbies", "interests"], ["challenge", "failure", "deadlines"], ["workflow", "testing", "tradeoffs"], ["hire", "strengths", "compare", "proof"], ["personality", "teamwork", "culture"], ["intro", "msg"]];
  const related = (a, b) => a === b || KIN.some(g => g.includes(a) && g.includes(b));
  async function halves(text, route) {
    let best = null;
    for (const m of [...text.matchAll(AND)].slice(0, 4)) {
      const sides = [text.slice(0, m.index), text.slice(m.index + m[0].length)].map(s => s.replace(JOIN, "").trim());
      if (sides.some(s => !s) || /\bbetween\b/i.test(sides[0])) continue;
      const got = [];
      for (const s of sides) {
        const r = await route(core(plain(s)), "");
        const enough = s.split(/\s+/).length < 3 ? 70 : 50;
        if (!r.id || r.confidence < enough) break;
        got.push(r);
      }
      if (got.length < 2 || related(got[0].id, got[1].id)) continue;
      const least = Math.min(got[0].confidence, got[1].confidence);
      if (!best || least > best.least) best = { least, sides };
    }
    return best ? best.sides : [text];
  }
  // Returns { r, lead, extra, fixed }: the main route, an opening courtesy, a second route and the corrected words.
  async function understand(text, { route, previous = "", lang = "en", words, other = "" }) {
    // Corrections come first, so a greeting with a slip in it still counts as one.
    let heard = greet(text, lang), fixed = "";
    const mended = repair(text, words, lang);
    if (!heard.only && mended !== text) {
      const again = greet(mended, lang);
      if (again.only || (again.lead && !heard.lead)) heard = again;
    }
    if (heard.only) return { r: { kind: "small", social: heard.only, text: heard.text, lang, via: "guard", suggest: heard.hiring ? ["experience", "projects", "availability"] : ["intro", "projects", "availability"] }, hiring: heard.hiring };
    const one = async (q, before = previous, twin = "") => {
      q = core(q);
      const first = await route(q, before, undefined, undefined, twin);
      const better = repair(q, words, lang);
      if (better.toLowerCase() === q.toLowerCase() || firm(first)) return first;
      if (first.id && first.via !== "semantic") return first; // a follow-up or an exact rule needs no second guess
      // A question that isn't about him and still has unknown words really is about something else.
      const strange = !first.id && !ABOUT_HIM.test(better) && (better.toLowerCase().match(/[a-z]{4,}/g) || []).some(w => !words.has(w) && !COMMON.has(w));
      if (strange) return first;
      const second = await route(better, before, undefined, undefined, twin);
      const take = firm(second) || (sure(second) && !(first.id === second.id)) || (!first.id && (second.id || second.kind === "small")) || (second.confidence || 0) > (first.confidence || 0);
      if (take) fixed = better;
      return take ? second : first;
    };
    let parts = split(heard.rest);
    if (parts.length === 1) parts = await halves(heard.rest, route);
    if (parts.length === 1) return { r: await one(heard.rest, previous, heard.lead ? "" : other), lead: heard.lead, fixed, hiring: heard.hiring };
    const found = [];
    let detour = null;
    // "We are hiring for our AI team. What is he good at?" opens with the visitor's own situation.
    // "We do three office days. Would that work for him?" needs both.
    const asking = parts.filter(p => !OWN.test(plain(p).trim())), leans = asking.length < parts.length && /\b(?:that|this|it|there|yeh|ye|usse|isse)\b|\bयह|ये|इससे|उससे/i.test(asking[0] || "");
    for (const part of asking.length && !leans ? asking : parts) {
      // "What did he learn from it" belongs to the story just told.
      const lesson = found.length && /\b(?:learn\w*|seekha|सीखा)\b.*\b(?:from|usse|isse)?\b ?(?:it|that|this|them|usse|isse)\b/i.test(part);
      const r = await one(lesson ? "what did he learn from that" : plain(part), found.at(-1)?.id);
      if (lesson) { if (r.kind === "lesson") found.push({ ...r, id: "" }); continue; }
      if (firm(r)) return { r, lead: heard.lead, hiring: heard.hiring }; // privacy and safety answers stand alone
      if (r.kind === "offtopic") detour = r;
      if (strong(r) && !found.some(x => x.id === r.id)) found.push({ ...r, q: part });
    }
    fixed = "";
    // "Odd one before I go. Who will win the cup?": the aside hints at a topic, the question is clear.
    if (detour && found.every(x => x.via === "semantic" && x.confidence < 60)) return { r: detour, lead: heard.lead, hiring: heard.hiring };
    if (!found.length) return { r: await one(heard.rest), lead: heard.lead, fixed, hiring: heard.hiring };
    // The introduction already covers his current work, so give the other part of the question its turn.
    const rest = found.slice(1), fresh = rest.filter(x => found[0].id !== "intro" || !["msg", "experience"].includes(x.id));
    const extras = (fresh.length ? fresh : rest).slice(0, 3);
    return { r: found[0], extra: extras[0], extras, lead: heard.lead, hiring: heard.hiring };
  }

  const api = { english: ENGLISH, settle: { en: hinglish, hi: hindi }, understand, either, spoken, wants, invite, agrees, greet, split, plain, fresh, forget, welcome, variants, repair, vocabulary, openers, links, inTurn, line, keys: Object.keys(LINES) };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.ArcConverse = api;
})();
