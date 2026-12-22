// Run with node tests/arc-converse.test.cjs
// Greetings, small talk, typing mistakes and questions with several parts.
const assert = require("node:assert/strict");
const { profileTopics, trainRouter } = require("../assets/js/knowledge.js");
const { ARC_EXTRA, ARC_OFFTOPIC } = require("../assets/js/arc-extra.js");
const B = require("../assets/js/arc-brain.js"), C = require("../assets/js/arc-converse.js");
const index = require("../assets/data/arc-index.json");
const words = C.vocabulary([...Object.values(profileTopics).flatMap(t => [t[0], t[2], t[3]]), ...Object.values(ARC_EXTRA).flat(), ...Object.values(ARC_OFFTOPIC).flat()], index.texts);
const brain = B.createBrain({ topics: profileTopics, legacy: trainRouter(profileTopics) });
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
  console.log("Passed greetings, small talk, typing mistakes and long questions.");
})().catch(e => { console.error(e); process.exit(1); });
