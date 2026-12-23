// Run with node tests/arc-recordings.test.cjs
// Everything Arc can say has a recording. If this fails after editing an answer, run tools/voice/record.py.
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { lines } = require("../tools/voice/lines.cjs"), { clipKey, steady } = require("../assets/js/arc-voice.js");
const folder = path.join(__dirname, "../assets/audio/arc"), index = JSON.parse(fs.readFileSync(path.join(folder, "index.json"), "utf8"));
const missing = [], small = []; let bytes = 0, count = 0;
for (const [lang, list] of Object.entries(lines())) {
  const have = new Set(index[lang]);
  for (const text of list) {
    const key = clipKey(text), file = path.join(folder, lang, key + ".mp3");
    if (!have.has(key) || !fs.existsSync(file)) { missing.push(lang + ": " + text); continue; }
    const size = fs.statSync(file).size; bytes += size; count++;
    if (size < 1500 || size / text.length < 60) small.push(lang + ": " + text);
  }
  assert.ok(list.length > 100, lang + " sentences were found");
}
// Voice mode's own wording: every topic has it, Hindi shares the Hinglish recordings, and the facts match the written answers.
const { topics: spoken, shared } = require("../tools/voice/spoken.cjs"), voice = require("../assets/js/arc-voice.js"), { profileTopics } = require("../assets/js/knowledge.js");
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(__dirname, "../assets/data/arc-spoken.json"), "utf8")), spoken, "run tools/voice/spoken.cjs");
assert.deepEqual(Object.keys(spoken).sort(), Object.keys(profileTopics).sort());
for (const [hi, clip] of Object.entries(shared(voice))) { assert.equal(index.same[hi], clip); assert.ok(index.hinglish.includes(clip)); }
for (const [id, said] of Object.entries(spoken)) for (const text of said) {
  assert.ok(!/[()]/.test(text), id + " has no brackets to read out");
  const written = profileTopics[id].slice(0, 5).join(" ") + JSON.stringify(profileTopics[id][6] || "");
  for (const n of text.match(/\d[\d,.]*\d|\d/g) || []) assert.ok(written.includes(n), id + " mentions " + n + ", which the written answer doesn't");
}
assert.deepEqual(missing, [], "texts without a recording"); assert.deepEqual(small, [], "recordings that look cut off");
assert.equal(steady("It’s lovely to meet you, Priya."), "It’s lovely to meet you."); assert.equal(steady("Archit has solved 312+ LeetCode problems."), "Archit has solved hundreds of LeetCode problems.");
assert.equal(clipKey("Archit has solved 312 LeetCode problems."), clipKey("Archit has solved 271 LeetCode problems."), "live numbers keep their recording");
console.log(`Passed: ${count} recordings, ${(bytes / 1e6).toFixed(1)} MB.`);
