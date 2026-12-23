// Turns spoken.txt into assets/data/arc-spoken.json. Hindi is the Hinglish wording in Devanagari,
// with the English words people really use left in English. Both share one recording.
const fs = require("node:fs"), path = require("node:path");
const root = path.join(__dirname, "..", "..");
const table = Object.fromEntries(fs.readFileSync(path.join(__dirname, "hinglish.txt"), "utf8").split("\n").filter(Boolean).map((l) => { const i = l.indexOf(" "); return [l.slice(0, i), l.slice(i + 1).trim()]; }));
// "use" is an English word only in front of "karna".
// "ki" is "that" after a verb or a comma, and "of" after a noun.
const THAT = /(^|[,?.] |\b(?:hai|hain|ho|tha|the|seekha|kehna|poochte|kiya|hoon|chale|lagta|laga|yeh|kahoon|rahi ho|jaaye|karo|aaya) )ki\b/gi;
const toHindi = (s) => s.replace(THAT, "$1कि").replace(/\b[Uu]se (?!kar|kiy|ki |hu|ho)/g, "उसे ").replace(/[A-Za-z]+/g, (w) => table[w.toLowerCase()] || w).replace(/\.(?=\s|$)/g, "।");
const topics = {};
for (const block of fs.readFileSync(path.join(__dirname, "spoken.txt"), "utf8").replace(/^#.*\n/gm, "").split(/\n\s*\n/)) {
  const [id, en, hinglish] = block.trim().split("\n");
  if (!id) continue;
  if (!en || !hinglish) throw Error("Two versions needed: " + id);
  const tidy = (s) => s.trim().replace(/'/g, "’");
  topics[id] = [tidy(en), toHindi(tidy(hinglish)), tidy(hinglish)];
}
// Hindi passages and the Hinglish recording each one shares.
function shared({ passages, clipKey }) {
  return Object.fromEntries(Object.values(topics).flatMap(([, , s]) => passages(s, "hinglish").map((p) => [clipKey(toHindi(p)), clipKey(p)])));
}
module.exports = { toHindi, topics, shared };
if (require.main === module) {
  fs.writeFileSync(path.join(root, "assets/data/arc-spoken.json"), JSON.stringify(topics));
  const left = new Map(); for (const [, hi] of Object.values(topics)) for (const w of hi.match(/\b[a-z]+\b/g) || []) left.set(w, (left.get(w) || 0) + 1);
  console.log(Object.keys(topics).length, "topics. Left in English:", [...left.keys()].sort().join(" "));
}
