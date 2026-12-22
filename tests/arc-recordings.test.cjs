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
assert.deepEqual(missing, [], "texts without a recording"); assert.deepEqual(small, [], "recordings that look cut off");
assert.equal(steady("It’s lovely to meet you, Priya."), "It’s lovely to meet you."); assert.equal(steady("Archit has solved 312+ LeetCode problems."), "Archit has solved hundreds of LeetCode problems.");
assert.equal(clipKey("Archit has solved 312 LeetCode problems."), clipKey("Archit has solved 271 LeetCode problems."), "live numbers keep their recording");
console.log(`Passed: ${count} recordings, ${(bytes / 1e6).toFixed(1)} MB.`);
