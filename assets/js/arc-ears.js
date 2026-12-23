"use strict";
// Decides which language was spoken and what kind of question it was. Trained by training/train_ears.py on
// what Chrome's English and Hindi speech recognition really wrote for the same sentence.
(() => {
  let model = null, english = new Set();
  const clean = (s) => s.normalize("NFC").toLowerCase().match(/[a-z0-9]+|[\u0900-\u0963\u0966-\u097f]+/g) || [];
  // Whole words, pairs of words and the letters inside them, marked with the ear that heard them.
  function features(en, hi) {
    const out = new Set(), said = clean(en || "");
    if (said.length) { // how much of it is English
      const n = said.filter((w) => english.has(w) || (w.length > 5 && english.has(w.replace(/(?:s|es|ed|ing|ly|er)$/, "")))).length;
      out.add("#" + Math.min(n, 4)); out.add("%" + Math.floor(4 * n / said.length + .5));
    }
    for (const [ear, text] of [["e", en], ["h", hi]]) {
      const words = clean(text || "");
      if (!words.length) { out.add(ear + "0"); continue; }
      words.forEach((w, i) => {
        out.add(ear + "=" + w); out.add(ear + "+" + (words[i - 1] || "^") + " " + w);
        const s = "^" + w + "$";
        for (let n = 2; n <= 4; n++) for (let k = 0; k + n <= s.length; k++) out.add(ear + s.slice(k, k + n));
      });
      out.add(ear + "+" + words.at(-1) + " $");
    }
    return out;
  }
  function load(x) {
    const bytes = Uint8Array.from(atob(x.weights), (c) => c.charCodeAt(0)), w = new Int8Array(bytes.buffer), n = x.lang.length + x.kind.length;
    english = new Set(x.english.split(" "));
    model = { ...x, n, w, at: new Map(x.features.map((f, i) => [f, i])) };
  }
  const soft = (a) => { const m = Math.max(...a), e = a.map((v) => Math.exp(v - m)), t = e.reduce((p, c) => p + c, 0); return e.map((v) => v / t); };
  // { lang: { en, hinglish, hi }, kind, sure }: how likely each language is, and the kind of question.
  function judge({ en = "", hi = "" }) {
    if (!model) return null;
    const { n, w, at, bias, scale, lang, kind } = model, sum = Array(n).fill(0), found = [];
    for (const f of features(en, hi)) { const i = at.get(f); if (i !== undefined) found.push(i); }
    for (const i of found) for (let c = 0; c < n; c++) sum[c] += w[i * n + c];
    const norm = Math.sqrt(found.length || 1), score = sum.map((v, c) => v * scale / norm + bias[c]);
    const p = soft(score.slice(0, lang.length)), q = soft(score.slice(lang.length)), best = q.indexOf(Math.max(...q));
    return { lang: Object.fromEntries(lang.map((l, i) => [l, p[i]])), kind: kind[best], sure: q[best] };
  }
  const api = { load, judge, features, get ready() { return !!model; } };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else window.ArcEars = api;
})();
