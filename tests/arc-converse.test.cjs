// Run with node tests/arc-converse.test.cjs
// Greetings, small talk, typing mistakes and questions with several parts.
const assert = require("node:assert/strict");
const { profileTopics, trainRouter } = require("../assets/js/knowledge.js");
const { ARC_EXTRA, ARC_OFFTOPIC } = require("../assets/js/arc-extra.js");
const B = require("../assets/js/arc-brain.js"), C = require("../assets/js/arc-converse.js");
const index = require("../assets/data/arc-index.json"), phrases = require("../assets/data/arc-phrases.json");
const words = C.vocabulary([...Object.values(profileTopics).flatMap(t => [t[0], t[2], t[3]]), ...Object.values(ARC_EXTRA).flat(), ...Object.values(ARC_OFFTOPIC).flat()], index.texts);
const brain = B.createBrain({ topics: profileTopics, legacy: trainRouter(profileTopics) });
// Before the language model arrives, Arc has the example questions but no meanings.
const early = B.createBrain({ topics: profileTopics, phrases, legacy: trainRouter(profileTopics) });
const ask = (text, previous = "") => C.understand(text, { route: brain.route, previous, lang: B.language(text), words });

(async () => {
  for (const [text, reply] of Object.entries({
    "Hi everyone how are you": /welcome.*doing very well.*Archit\?$/, "helo how r u": /doing very well/, "Hello": /I’m Arc/, "good evening": /^Good evening/,
    "what's up": /very well/, "I'm good, how about you?": /glad to hear/, "can you hear me?": /I’m here/, "what can you do": /projects.*interview/, "thanks a lot": /welcome/,
    "aap kaise hain": /accha hoon/, "नमस्ते, आप कैसे हैं?": /अच्छा हूँ/, "hi, I am a recruiter at Infosys": /considering Archit.*availability\?$/, "wait a minute": /take your time/, "bye": /Thank you for stopping by/
  })) { const { r } = await ask(text); assert.equal(r.kind, "small", text); assert.match(r.text, reply, text); }
  { // The greeting is answered and so is the question behind it.
    const long = await ask("Hi so I am the recruiter in the company and I want to know more about Archit usually what does he do and what type of projects Archit made and how many projects did he make");
    assert.match(long.lead, /welcome.*pleasure to meet you/); assert.equal(long.r.id, "intro"); assert.equal(long.extra.id, "projects"); assert.ok(long.hiring);
    const named = await ask("my name is priya and i am a recruiter, when can he join?"); assert.match(named.lead, /Priya/); assert.equal(named.r.id, "availability");
    assert.equal((await ask("hey, what is his notice period")).r.id, "availability");
  }
  // Privacy answers stand alone, even inside a longer question.
  assert.equal((await ask("hi what is his notice period and where does he live and what is his phone number")).r.kind, "privacy");
  assert.equal((await ask("how are you different from chatgpt")).lead, "");
  for (const [text, id] of Object.entries({
    "waht projcts has he bulit": "projects", "wat is his notce peroid": "availability", "can i dowload his resmue": "resume", "why shoud we hier him": "hire", "shcedule an intervew": "interview",
    "earthqake app detials": "quake", "tell me abuot his experince": "experience", "how to conatct him": "contact", "tel me abt archti": "intro", "wich colege does he go to": "education"
  })) { const { r } = await ask(text); assert.equal(r.id, id, text + " → " + (r.id || r.kind)); }
  assert.equal((await ask("wat is his phne numbr")).r.kind, "privacy", "a misspelling doesn't get round privacy");
  // Correct words, names and other topics are left alone.
  for (const text of ["who is elon musk", "does he know rust", "can he use flutter", "tell me about kubernetes", "my name is Rohit", "write a haiku about rain", "what is his CGPA", "mujhe uske projects ke baare mein batao", "अर्चित कौन है", "mail me at someone@exmaple.com"])
    assert.equal(C.repair(text, words, B.language(text)), text);
  assert.equal(C.agrees("yes please"), true); assert.equal(C.agrees("no thanks"), false); assert.equal(C.agrees("yesterday"), null);
  for (const lang of ["en", "hi", "hinglish"]) assert.match(C.invite("projects", lang), /\?$/);
  // Spoken the way people really talk.
  for (const [text, id, more] of [["hi I'm Rahul a recruiter from TCS can you tell me about his education and also when can he join", "education", "availability"], ["I want to know about his education and his hackathons", "education", "hackathons"]]) {
    const { r, extra } = await ask(text); assert.deepEqual([r.id, extra?.id], [id, more], text); }
  assert.match((await ask("hi I'm Rahul a recruiter from TCS what is his notice period")).lead, /lovely to meet you, Rahul/);
  assert.equal((await ask("I'm looking for his projects")).lead, "", "not every word after I'm is a name");
  for (const [text, kind] of [["hello hello can you hear me", "there"], ["sorry what", "again"], ["nice to meet you arc", "greeting"], ["my name is Sneha I'm from HR at Wipro", "greeting"]]) assert.equal((await ask(text)).r.social, kind, text);
  // Heard in English and Hindi at once: the words show which one was spoken. Transcripts are Chrome's own.
  for (const [en, hi, lang, id] of [["Archit ka notice period kitna hai", "अर्चित का नोटिस पीरियड कितना है", "hinglish", "availability"], ["uska CGPA kitna hai", "उसका सीजीपीए कितना है", "hinglish", "education"], ["sabse Mushkil samasya kaun si thi", "सबसे मुश्किल समस्या कौन सी थी", "hi", "challenge"], ["pepper project kya hai", "पेपर प्रोजेक्ट क्या है", "hinglish", "ppap"],
    ["what does he do at MSG", "व्हाट दोएस हे दो एट एमएसजी", "en", "msg"], ["can he work from the office", "कैन है वर्क फ्रॉम थे ऑफिस", "en", "workmode"], ["how can I contact him", "हाउ कैन आई कॉन्टैक्ट हिम", "en", "contact"]]) {
    const s = C.spoken({ en, hi }); assert.equal(s.lang, lang, en); const { r } = await C.either(s.text, s.alt, { route: early.route, lang, words }); assert.equal(r.id, id, en + " → " + (r.id || r.kind)); }
  for (const text of ["the main use of his projects", "does he use react", "to be honest I like him", "who are the clients"]) assert.equal(C.spoken({ en: text }).lang, "en", text);
  for (const key of ["topics", "count", "ids", "texts"]) assert.deepEqual(phrases[key], index[key], "arc-phrases.json is out of date: " + key);
  for (const [text, id, more] of [["usne kaun kaun se projects banaye", "projects"], ["aur uski sabse badi kamzori kya hai", "weakness"], ["wo kab join kar sakta hai", "availability"], ["उसने कौन से प्रोजेक्ट बनाए हैं", "projects"],
    ["accha theek hai aur hackathon mein kya kiya usne", "hackathons"], ["what is he bad at", "weakness"], ["अर्चित अभी कहां काम करता है और उसकी सबसे बड़ी कमजोरी क्या है", "msg", "weakness"], ["wo abhi kaha kaam karta hai aur uski sabse badi weakness kya hai", "msg", "weakness"]]) {
    const s = C.spoken({ en: text }), { r, extra } = await C.either(text, s.text === text ? "" : s.text, { route: early.route, previous: "", lang: B.language(text), words });
    assert.deepEqual([r.id, extra?.id], [id, more], text); }
  assert.equal((await early.route("mausam kaisa hai aaj")).id, undefined);
  // Asking Arc to speak another language, alone or together with a question.
  for (const [q, lang, rest = "", retell] of [["speak in Hindi","hi"],["can you speak in Hindi","hi"],["could you please talk in Hindi","hi"],["Hindi mein baat karo","hi"],["Hindi mein baat kar sakte ho kya","hi"],["kya aap Hindi mein baat kar sakte hain","hi"],["speak in Hinglish","hinglish"],["can you talk to me in Hinglish","hinglish"],["Hinglish mein baat karo","hinglish"],["mujhse Hindi mein baat karo","hi"],["let's talk in Hindi","hi"],["I want to talk in Hindi","hi"],["tell me about his projects in Hindi","hi","tell me about his projects"],["uske projects Hindi mein batao","hi","uske projects batao"],["do you know Hindi","hi"],["क्या आप हिंदी में बात कर सकते हैं","hi"],["हिंदी में बताओ","hi","",1],["English mein bolo please","en"],["please switch back to English","en"],["can we speak in English now","en"],
["say that in Hindi","hi","",1],["Hindi mein samjhao","hi","",1],["explain it in hinglish","hinglish","",1],["switch from English to Hindi","hi"],["English nahi Hindi mein bolo","hi"],["speak in Hindi and tell me about his skills","hi","tell me about his skills"],["Hindi aur English mix mein baat karo","hinglish"],["I don't understand English speak in Hindi","hi"],["Hindi","hi"],["अंग्रेजी में बोलो","en"],["हिंग्लिश में बात करो","hinglish"],["can you talk in Hindi please I am more comfortable in Hindi","hi"],["uska notice period kitna hai Hindi mein batao","hi","uska notice period kitna hai batao"],["what is his education please answer in English","en","what is his education please answer"],
["does he speak Hindi",null],["does Archit know English",null],["is he good in English",null],["can he talk in English",null],["kya wo Hindi bolta hai",null],["what languages does he speak",null],["does he speak Hindi or English",null],["what does he do at MSG",null],["does the prototype understand Hinglish",null],["should I speak in Hindi or English",null],["does his project work in Hindi",null]]) {
    const w = C.wants(q); assert.equal(w?.lang || null, lang, q); if (w) assert.deepEqual([w.rest, !!w.retell], [rest, !!retell], q); }
  // Hindi from the first words, even when the English ear hears nonsense or nothing. English stays English.
  for (const [en, hi, lang] of [["namaste", "नमस्ते", "hi"], ["Mujhe Archit ke bare mein batao", "मुझे अर्चित के बारे में बताओ", "hi"], ["hello kaise ho aap", "हेलो कैसे हो आप", "hi"], ["he is a cow hey", "अर्चित कौन है", "hi"], ["", "अर्चित क्या काम करता है", "hi"], ["Uske project batao", "उसके प्रोजेक्ट बताओ", "hinglish"],
    ["hello", "हेलो", "en"], ["who is he", "हू इज ही", "en"], ["tell me about him", "टेल मी अबाउट हिम", "en"], ["what does he do at MSG", "व्हाट दोएस हे दो एट एमएसजी", "en"], ["can he work from the office", "कैन है वर्क फ्रॉम थे ऑफिस", "en"], ["how can I contact him", "हाउ कैन आई कॉन्टैक्ट हिम", "en"]]) assert.equal(C.spoken({ en, hi }).lang, lang, hi);
  // Hinglish after Hindi: the Hindi ear bends "age" into "aage", "role" into "rule" and "goal" into "gol". Transcripts are Chrome's own.
  for (const setting of ["en-IN", "hi-IN"]) for (const [en, hi, lang, want] of [["age kya hai uski", "आगे क्या है उसकी", "hinglish", "privacy"], ["uski age kitni hai", "उसकी एज कितनी है", "hinglish", "privacy"], ["", "आगे क्या है उसकी", "hi", "privacy"], ["", "उसकी एज कितनी है", "hi", "privacy"], ["age kya h uski", "", "hinglish", "privacy"], ["uska Rul kya hai", "उसका रूल क्या है", "hinglish", "msg"], ["uska roll kya hai", "उसका रोल क्या है", "hinglish", "msg"],
    ["uska Gol kya hai", "उसका गोल क्या है", "hinglish", "goals"], ["uska college kaun sa hai", "उसका कॉलेज कौन सा है", "hinglish", "education"], ["uska phone number kya hai", "उसका फोन नंबर क्या है", "hinglish", "privacy"], ["kab join kr skta h", "", "hinglish", "availability"], ["uske project btao", "", "hinglish", "projects"], ["vah aage kya karna chahta hai", "वह आगे क्या करना चाहता है", "hi", "founder"], ["Archit kaun hai", "अर्चित कौन है", "hi", "intro"], ["HookUp join kar sakta hai", "हुकअप ज्वाइन कर सकता है", "hinglish", "availability"]]) {
    const s = C.spoken({ en, hi }, { setting, before: "hi" }), { r } = await C.either(s.text, s.alt, { route: early.route, previous: "projects", lang: s.lang, words }); assert.deepEqual([s.lang, r.id || r.kind], [lang, want], (en || hi) + " → " + s.text); }
  // Saying hello again gets a different reply each time, in every language, and Arc introduces itself once.
  for (const [hello, lang] of [["hello", "en"], ["नमस्ते", "hi"], ["namaste", "hinglish"]]) {
    C.forget("arc", "ask"); const said = [1, 2, 3, 4, 5, 6, 7, 8].map(() => C.fresh(C.greet(hello, lang).text));
    assert.equal(new Set(said).size, 8, said.join(" / ")); for (let i = 1; i < 8; i++) assert.notEqual(said[i], said[i - 1]); assert.ok(!said.some(s => s.includes(C.line("arc", lang)))); C.forget(); }
  assert.equal(new Set([0, 1, 2].map(n => C.welcome("en", n))).size, 3);
  console.log("Passed greetings, small talk, typing mistakes and long questions.");
})().catch(e => { console.error(e); process.exit(1); });
