// Builds assets/data/arc-index.json: int8-quantised sentence embeddings of every
// example phrasing in knowledge.js + arc-extra.js, using the same on-device model
// the site runs (all-MiniLM-L6-v2). Run after editing Arc's knowledge:
//   npm i @huggingface/transformers@3   (once, anywhere on NODE_PATH)
//   node tools/build-arc-index.mjs
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "..");
const require = createRequire(import.meta.url);
const { profileTopics } = require(join(site, "assets/js/knowledge.js"));
const { ARC_EXTRA, ARC_OFFTOPIC } = require(join(site, "assets/js/arc-extra.js"));
const { forEmbed } = require(join(site, "assets/js/arc-brain.js"));
const { pipeline, env } = await import(process.env.TRANSFORMERS_PATH || "@huggingface/transformers");

env.localModelPath = join(site, "assets/models/");
env.allowRemoteModels = false;
const embed = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

const items = [];
const seen = new Set();
const add = (topic, text) => {
  if (/[\u0900-\u097f]/.test(text)) return; // Hindi is handled by the rule router
  const t = forEmbed(text);
  if (!t || t.length < 3 || seen.has(topic + "|" + t)) return; // Hindi is handled by the rule router
  seen.add(topic + "|" + t);
  items.push({ topic, text: t });
};
for (const [id, topic] of Object.entries(profileTopics)) {
  add(id, topic[0]);
  topic[2].split("|").forEach((p) => add(id, p));
  add(id, topic[3].split(/(?<=[.!?])\s/)[0]);           // first sentence of the answer
  (ARC_EXTRA[id] || []).forEach((p) => add(id, p));
}
for (const [kind, list] of Object.entries(ARC_OFFTOPIC)) list.forEach((p) => add("_off:" + kind, p));

const topics = [...new Set(items.map((i) => i.topic))];
const dim = 384;
const bytes = new Int8Array(items.length * dim);
for (let i = 0; i < items.length; i += 64) {
  const batch = items.slice(i, i + 64);
  const out = await embed(batch.map((b) => b.text), { pooling: "mean", normalize: true });
  const data = out.data;
  for (let k = 0; k < batch.length; k++)
    for (let d = 0; d < dim; d++) bytes[(i + k) * dim + d] = Math.max(-127, Math.min(127, Math.round(data[k * dim + d] * 127)));
}
const index = {
  model: "Xenova/all-MiniLM-L6-v2", dim, count: items.length, topics,
  ids: items.map((i) => topics.indexOf(i.topic)),
  vectors: Buffer.from(bytes.buffer).toString("base64"),
};
mkdirSync(join(site, "assets/data"), { recursive: true });
writeFileSync(join(site, "assets/data/arc-index.json"), JSON.stringify(index));
console.log(`arc-index: ${items.length} phrasings, ${topics.length - 1} topics + off-topic anchors, ${(bytes.length / 1024).toFixed(0)} KB of vectors`);
