import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import brain from "../assets/js/arc-brain.js";
import knowledge from "../assets/js/knowledge.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const assets = process.env.ARC_ASSETS || join(root, "assets");
const json = path => JSON.parse(readFileSync(path, "utf8"));
const index = json(join(assets,"data/arc-index.json"));
const head = json(join(assets,"data/arc-head.json"));
const { pipeline, env } = await import(process.env.TRANSFORMERS_PATH || "@huggingface/transformers");
env.localModelPath = join(assets,"models/");
env.allowRemoteModels = false;
const fe = await pipeline("feature-extraction", index.model, { dtype: "q8", session_options: {intraOpNumThreads: 4} });
let elapsed = 0, count = 0;
const embed = async t => {
  const start = performance.now();
  const out = await fe(t, { pooling: "mean", normalize: true });
  elapsed += performance.now()-start;
  count++;
  return out.data;
};
const topics = knowledge.profileTopics;
const arc = brain.createBrain({ topics, index, head, embed, legacy: knowledge.trainRouter(topics) });
if (!arc.ready) throw Error("Incompatible head");
await fe("warm up");
const results = [];
const start = performance.now();
for (const [language, cases] of Object.entries(json(join(root,"training/data/eval_holdout.json")))) {
  for (const [q, target] of Object.entries(cases)) {
    const r = await arc.route(q);
    const expected = [].concat(target);
    const actual = r.id || (r.kind === "offtopic" ? "off:" + r.sass : r.kind);
    const score = expected.includes(actual) ? 1 : actual === "clarify" && r.options.some(x => expected.includes(x)) ? .5 : 0;
    results.push({language,q,expected,actual,score,topic:!!r.id,lang:r.lang,via:r.via,
      top:r.trace?.top.map(x=>[x.id,+x.s.toFixed(3)]),off:r.trace?.off});
  }
}
console.log(JSON.stringify({results, count, embedding:elapsed/count, average:(performance.now()-start)/results.length}));
