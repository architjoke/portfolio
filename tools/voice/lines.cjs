// Lists everything Arc can say aloud. Answers stay whole, so they are spoken in one natural flow.
// Used by tools/voice/record.py to record them and by the tests to check none is missing.
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.join(__dirname, "..", "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const DEVANAGARI = /[\u0900-\u097f]/;

function lines() {
  const box = { console, setTimeout, clearTimeout, localStorage: { getItem: () => null, setItem() {} } };
  box.window = box.globalThis = box;
  vm.createContext(box);
  for (const f of ["knowledge", "arc-extra", "arc-hinglish", "arc-brain", "arc-voice", "arc-converse"]) vm.runInContext(read(`assets/js/${f}.js`), box, { filename: f });
  const topics = vm.runInContext("profileTopics", box);
  const { ArcBrain, ArcVoice, ArcConverse, ARC_HINGLISH, ARC_HL_UI, ARC_HL_TEXT, ARC_SASS, ARC_SASS_HI, ARC_SASS_HL } = box;
  const out = { en: new Set(), hi: new Set(), hinglish: new Set() };
  const add = (lang, text) => { if (text && !/\{x\}|\$\{/.test(text)) for (const p of passages(ArcVoice.pieces(text).map(ArcVoice.steady), lang === "en" ? 330 : 260)) out[lang].add(p); };
  // The voice handles about twenty seconds at a time. Longer answers are divided evenly between sentences.
  function passages(list, most) {
    const whole = list.join(" "), parts = Math.ceil(whole.length / most), out = [[]];
    for (const [i, p] of list.entries()) { out.at(-1).push(p); if (i < list.length - 1 && out.length < parts && /[.!?।]$/.test(p) && out.flat().join(" ").length >= whole.length * out.length / parts * .88) out.push([]); }
    return out.map((x) => x.join(" "));
  }
  const both = (en, hi) => { add("en", en); add("hi", hi); add("hinglish", ArcBrain.localize("hinglish", en, hi)); };

  const page = read("index.html"), count = (k) => page.match(new RegExp(`data-stat="${k}">([^<]+)`))[1];
  const fill = (s) => s.replace("{contributions}", count("contributions")).replace("{leetcode}", count("leetcode"));
  for (const [id, t] of Object.entries(topics)) {
    add("en", fill(t[3])); add("hi", fill(t[4]));
    add("hinglish", fill(ARC_HINGLISH[id] || ArcBrain.toRoman(t[4])));
    if (t[6]) for (const lang in out) add(lang, t[6][lang]);
    for (const lang in out) { add(lang, t[0].replace(/[^?!.]$/, "$&.")); add(lang, ArcConverse.invite(id, lang)); }
  }
  // Projects: what they were built with and where the code is.
  for (const [, id, body] of page.matchAll(/data-topic="([a-z]+)"[\s\S]*?<template>([\s\S]*?)<\/template>/g)) {
    const tools = body.match(/class="tools">([^<]+)/)?.[1].trim(), name = topics[id]?.[0];
    if (!tools || !name) continue;
    add("en", `${name} was built with ${tools}.`); add("en", `The source code for ${name} is public on GitHub.`);
    add("hi", `${name} में ${tools} का इस्तेमाल हुआ।`); add("hi", `${name} का कोड GitHub पर है।`);
    add("hinglish", ARC_HL_UI.stack(name, tools)); add("hinglish", ARC_HL_UI.repo(name));
  }
  for (const lang in out) for (const s of ArcConverse.openers(lang)) add(lang, s);
  for (const k of ArcConverse.keys) for (const lang in out) add(lang, ArcConverse.line(k, lang));
  for (const g of ["good morning", "good afternoon", "good evening", "my name is Rahul", "my name is Rahul and I am a recruiter", "good morning I am a recruiter at Google", "hello how are you", "hello I am a recruiter", "hi my name is Rahul and I am a recruiter", "good morning how are you"])
    for (const lang in out) {
      add(lang, ArcConverse.greet(g, lang).text);
      const lead = ArcConverse.greet(g + " what is his education", lang).lead; // the courtesy before an answer
      add(lang, lead); for (const s of ArcVoice.pieces(lead)) add(lang, s);
    }
  // Fixed replies are written in the code as an English string followed by its Hindi version.
  const code = read("assets/js/arc.js"), brain = read("assets/js/arc-brain.js");
  for (const [, en, hi] of (code + brain).matchAll(/"([^"\\\n]{4,})",\s*"([^"\\\n]+)"/g)) if (DEVANAGARI.test(hi) && !DEVANAGARI.test(en) && /[.?!]$/.test(en.trim())) both(en.trim(), hi.trim());
  for (const [, s] of code.matchAll(/\bsay\((?:[^"()]*\? )?"([^"\n]+)"/g)) add(DEVANAGARI.test(s) ? "hi" : "en", s);
  add("en", code.match(/: "(Hello, I’m Arc,[^"]+)"/)[1]);
  for (const s of Object.values(ARC_HL_UI)) if (typeof s === "string") add("hinglish", s);
  for (const [s, hl] of Object.entries(ARC_HL_TEXT)) { add("en", s); add("hinglish", hl); }
  for (const s of Object.values(ARC_SASS).flat()) add("en", s.replace(/\{x\}/g, "That person").replace("{contributions}", count("contributions")).replace(/(?<=[.!]) [^.!?]*\?$/, ""));
  for (const s of Object.values(ARC_SASS_HI)) add("hi", s);
  for (const s of Object.values(ARC_SASS_HL)) add("hinglish", s);
  // What Arc says about itself.
  const about = (s) => s.replace(/\$\{model\}/, "MiniLM L12 · 118 MB").replace(/\$\{[^}]+\}/g, "100");
  const meta = code.match(/const META_TEXT[\s\S]*?\n\};/)[0];
  for (const [, a, b] of meta.matchAll(/"([^"\n]+)"|`([^`]+)`/g)) {
    const s = about(a ?? b);
    if (s.length > 20) add(DEVANAGARI.test(s) ? "hi" : /\b(hoon|hai|mein)\b/i.test(s) ? "hinglish" : "en", s);
  }
  const resumes = read("index.html").match(/data-role="[^"]+"[\s\S]*?<h3>([^<]+)/g) || [];
  for (const r of resumes) { const n = r.match(/<h3>([^<]+)/)[1]; add("en", `For a ${n} role, this is the one to read: his ${n} résumé, one page and written for exactly that. The other three are a tap away if you need them.`); }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v]]));
}
module.exports = { lines };
if (require.main === module) {
  const { aloud } = require(path.join(root, "assets/js/arc-voice.js")), all = lines();
  // [what Arc shows, how it is read]
  process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(all).map(([lang, list]) => [lang, list.map((s) => [s, aloud(s, lang)])]))));
}
