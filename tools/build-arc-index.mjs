// Build from the training split only. Both the site and Node use the same
// input normalization, quantized encoder, mean pooling and L2 normalization.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import brain from "../assets/js/arc-brain.js";

const site = fileURLToPath(new URL("../", import.meta.url));
const assets = process.env.ARC_ASSETS || join(site, "assets");
const folder = join(site, "training");
const read = name => readFileSync(join(folder, "data", name), "utf8");
const valid = new Set(JSON.parse(read("validation.json")));
const rows = read("arc_intents.jsonl").trim().split(/\r?\n/).map(s => JSON.parse(s));
const train = rows.filter(x => !valid.has(x.text));
const calibration = rows.filter(x => valid.has(x.text));
const { pipeline, env } = await import(process.env.TRANSFORMERS_PATH || "@huggingface/transformers");
env.localModelPath = join(assets, "models/");
env.allowRemoteModels = false;
const model = "arc-multilingual";
const encoder = await pipeline("feature-extraction", model, { dtype: "q8", session_options: { intraOpNumThreads: 4 } });
const topics = [...new Set(train.map(x => x.intent))].sort();
const items = train.concat(calibration);
const texts = items.map(x => brain.forEmbed(x.text));
const dim = 384;
const vectors = new Float32Array(dim * items.length);
for (let i = 0; i < texts.length; i += 32) {
  const out = await encoder(texts.slice(i, i+32), { pooling: "mean", normalize: true });
  vectors.set(out.data, i * dim);
}
const count = train.length;
const bytes = Int8Array.from(vectors.subarray(0, dim * count), x => Math.round(x * 127));
const index = { model, dim, count, topics, ids: train.map(x => topics.indexOf(x.intent)),
  texts: texts.slice(0, count), vectors: Buffer.from(bytes.buffer).toString("base64") };
mkdirSync(join(assets, "data"), { recursive: true });
writeFileSync(join(assets, "data/arc-index.json"), JSON.stringify(index));
writeFileSync(join(assets, "data/arc-phrases.json"), JSON.stringify({ topics, count, ids: index.ids, texts: index.texts })); // for Light mode, without the model
mkdirSync(join(folder, ".work"), { recursive: true });
writeFileSync(join(folder, ".work/features.bin"), Buffer.from(vectors.buffer));
console.log(`Indexed ${count} examples, ${topics.length} labels. Reserved ${calibration.length} for calibration.`);
