// Run with node tests/arc-direct.test.cjs
// "How many", "when" and "is there any" get the number, the date or the yes first, and only true ones.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const E = require("../assets/js/arc-ears.js"), D = require("../assets/js/arc-direct.js"), { profileTopics } = require("../assets/js/knowledge.js");
E.load(JSON.parse(fs.readFileSync(path.join(__dirname, "../assets/data/arc-ears.json"), "utf8")));
const first = (id, q, lang = "en", aloud = false) => D.lead(id, E.judge(/[\u0900-\u097f]/.test(q) ? { hi: q } : { en: q }).kind, q, lang, aloud);
const cases = [
  ["experience", "how many internships did he do", /^Three/], ["experience", "how many companies has he worked for", /^Three/],
  ["experience", "how many years of experience does he have", /^It’s all internships/], ["experience", "has he done any internships", /^Yes, three/],
  ["experience", "kitni internship ki hai usne", /^Ab tak teen/, "hinglish"], ["experience", "usne kitni internships ki hain", /^Ab tak teen/, "hinglish"], ["experience", "उसने कितनी इंटर्नशिप की है", /^अब तक तीन/, "hi"],
  ["hackathons", "how many hackathons has he attended", /^Five/], ["awards", "how many certificates does he have", /^More than 20/],
  ["education", "when will he graduate", /2027/], ["infosys", "when did he work at infosys", /September to November 2025/], ["msg", "since when is he at msg", /^Since August 2026/],
  ["skills", "how many programming languages does he know", /^Five/], ["speech", "how many languages does he speak", /^Two/]
];
for (const [id, q, want, lang] of cases) assert.match(first(id, q, lang), want, q);
// No number when the question isn't about that number, and nothing added to ordinary questions.
for (const [id, q] of [["experience", "what is his work experience"], ["experience", "tell me about his internships"], ["experience", "how many people work with him"], ["awards", "how many trophies does he have"], ["projects", "what projects has he built"], ["education", "tell me about his education"], ["hackathons", "tell me about his hackathons"], ["skills", "how many bugs has he fixed"]]) assert.equal(first(id, q), "", q);
// Every number said first is in the approved answer for that topic, and the counts match the page.
const words = { Three: 3, three: 3, Five: 5, five: 5, Six: 6, Two: 2, Four: 4 };
for (const f of D.FACTS) {
  const t = profileTopics[f.id]; assert.ok(t, f.id);
  const said = f.id === "msg" ? profileTopics.experience : f.id === "infosys" ? profileTopics.experience : t;
  for (const n of f.en.match(/\d[\d.,]*\d|\d/g) || []) assert.ok((said[3] + said[4]).includes(n), f.id + ": " + n);
  for (const l of ["en", "hi", "hinglish"]) assert.ok(f[l].length > 1);
}
assert.equal(["MSG Technologies", "Jaypee", "Infosys"].filter((x) => profileTopics.experience[3].includes(x)).length, words.Three);
assert.equal(["2024", "2025", "Unstoppable", "Amazon ML Challenge", "IIT Madras"].filter((x) => profileTopics.hackathons[3].includes(x)).length, words.Five);
assert.match(profileTopics.projects[3], /^Six/); assert.match(profileTopics.resume[3], /four/);
console.log(`Passed: ${cases.length} direct answers, ${D.FACTS.length} facts checked against the page.`);
