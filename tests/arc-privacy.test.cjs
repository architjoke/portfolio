// No real network, storage, microphone or browser APIs are used.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const read = file => readFileSync(join(__dirname, "../assets/js", file), "utf8");
const ui = read("arc.js");
const inbox = read("arc-inbox.js");
function storage() {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}
const sent = [];
const context = vm.createContext({
  navigator: {}, localStorage: storage(), sessionStorage: storage(),
  fetch: async (_url, init) => sent.push(JSON.parse(init.body))
});
context.window = context;
vm.runInContext(inbox, context);
vm.runInContext(ui.slice(ui.indexOf("function shareQuestion("), ui.indexOf("let offerShare")), context);
const { arcInbox, shareQuestion, navigator } = context;
assert.equal(arcInbox.on, false);
assert.equal(shareQuestion("test question", {}), false);
assert.equal(sent.length, 0);
const payload = "check test@example.org www.example.org https://example.com 42 १२ " + "q".repeat(240);
assert.equal(shareQuestion(payload, {consent:true}), true);
assert.equal(sent[0].q.length, 200);
assert.doesNotMatch(sent[0].q, /example|@|\p{N}/u);
assert.equal(arcInbox.on, false);
arcInbox.on = true;
navigator.doNotTrack = "1";
assert.equal(arcInbox.available, false);
assert.equal(shareQuestion("DNT test", {consent:true}), false);
assert.equal(shareQuestion("DNT automatic", {}), false);
navigator.doNotTrack = "0";
for (let i = 0; i < 4; i++) assert.equal(shareQuestion("another question", {}), true);
assert.equal(shareQuestion("one too many", {consent:true}), false);
assert.equal(sent.length, 5);
const blocked = { getItem() { throw Error("blocked"); }, setItem() { throw Error("blocked"); } };
context.localStorage = context.sessionStorage = blocked;
arcInbox.on = true;
assert.equal(arcInbox.on, false);
assert.equal(shareQuestion("private browsing", {consent:true}), false);
assert.equal(sent.length, 5);

async function checkLoading(connection) {
  const requests = [];
  const ctx = vm.createContext({
    navigator: {connection}, activity: {}, profileTopics: {}, trainRouter: () => () => {},
    ArcBrain: require("../assets/js/arc-brain.js"), ArcConverse: require("../assets/js/arc-converse.js"), window: {}, embed: () => {}, setStatus() {},
    getEars: () => { requests.push("assets/data/arc-ears.json"); },
    SITE: p => p, fetch: async url => { requests.push(url); return {ok:false}; },
    loadModel: async () => { requests.push("model"); }
  });
  vm.runInContext("let brain,brainPromise,spelling;\n" +
    ui.slice(ui.indexOf("let quickPromise"),ui.indexOf("/* ---------------------------------------------------------------- rendering")), ctx);
  assert.equal(requests.length, 0);
  ctx.warm();
  await ctx.getBrain();
  // Only the small list of example questions and the small language detector. Never the model or its index.
  assert.deepEqual(requests.map(url => url.split("?")[0]).sort(), ["assets/data/arc-ears.json", "assets/data/arc-phrases.json"]);
}
(async () => {
  for (const effectiveType of ["slow-2g", "2g", "3g"]) await checkLoading({effectiveType});
  await checkLoading({effectiveType:"4g", saveData:true});
  assert.doesNotMatch(ui, /pointerenter.*warm/);
  const { gzipSync } = require("node:zlib");
  assert.ok(gzipSync(readFileSync(join(__dirname, "../assets/data/arc-phrases.json"))).length < 85000, "the Light mode download stays small");
  assert.ok(gzipSync(readFileSync(join(__dirname, "../assets/data/arc-ears.json"))).length < 130000, "the language detector stays small");
  console.log("Passed consent, redaction, Do Not Track, visit cap and Light mode checks.");
})().catch(e => { console.error(e); process.exitCode = 1; });
