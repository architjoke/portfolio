// Build from the training split only. Both the site and Node use the same
// input normalization, quantized encoder, mean pooling and L2 normalization.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import brain from "../assets/js/arc-brain.js";

const site = fileURLToPath(new URL("../", import.meta.url));
const assets = process.env.ARC_ASSETS || join(site, "assets");
const folder = join(site, "training");
const [train, calibration] = JSON.parse(execFileSync(process.env.PYTHON || "python", [join(folder, "common.py")], { encoding: "utf8", maxBuffer: 1e8 }));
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
// Only new examples need the encoder. The rest come from the last build with the same encoder.
const work = join(folder, ".work"), stamp = createHash("md5").update(readFileSync(join(assets, "models", model, "onnx/model_quantized.onnx"))).digest("hex");
mkdirSync(work, { recursive: true });
const cache = join(work, "vectors-" + stamp + ".bin"), names = join(work, "vectors-" + stamp + ".json");
const known = new Map(), old = existsSync(names) && existsSync(cache) ? JSON.parse(readFileSync(names, "utf8")) : [];
if (old.length) { const b = readFileSync(cache), v = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); old.forEach((t, i) => known.set(t, v.subarray(i * dim, i * dim + dim))); }
// One at a time, as in the browser. In a batch, padding shifts the quantized numbers slightly.
for (const t of new Set(texts)) if (!known.has(t)) known.set(t, Float32Array.from((await encoder(t, { pooling: "mean", normalize: true })).data));
texts.forEach((t, i) => vectors.set(known.get(t), i * dim));
const all = [...known.keys()], store = new Float32Array(all.length * dim);
all.forEach((t, i) => store.set(known.get(t), i * dim));
writeFileSync(names, JSON.stringify(all)); writeFileSync(cache, Buffer.from(store.buffer));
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
