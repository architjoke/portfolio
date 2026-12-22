"use strict";
// Arc inbox: sends questions Arc couldn't answer, anonymously, to Archit's private Google Sheet.
// Paste the Apps Script web app URL below (tools/arc-inbox/README.md). Leave it empty to turn this off.
const ARC_INBOX_URL = "https://script.google.com/macros/s/AKfycbw1volrnk7gjEXt_bilrjtM6ns_OTTfORBgjWVRzO5T1skJ9-EoBwCaaEdjYqx8cY2P/exec";

(() => {
  const KEY = "arc-share", SENT = "arc-sent";
  // Nothing is sent without consent: either the visitor taps "Send" on that question,
  // or they switched on "always share" in settings (off by default).
  const allowed = () => !!ARC_INBOX_URL && navigator.doNotTrack !== "1";
  let override;
  function enabled() {
    if (!allowed()) return false;
    if (override !== undefined) return override;
    try { return localStorage.getItem(KEY) === "on"; }
    catch { return false; }
  }
  // Remove anything that could identify someone before it leaves the browser.
  const redact = text => text.replace(/\S+@\S+/gu, "[email]")
    .replace(/(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}(?:\/\S*)?/giu, "[link]")
    .replace(/[\p{N}]+(?:[\s().+-]*\p{N}+)*/gu, "[number]")
    .replace(/\s+/g, " ").trim().slice(0, 200);
  window.arcInbox = {
    get available() { return allowed(); },
    get on() { return enabled(); },
    set on(v) {
      if (!allowed()) return;
      try { localStorage.setItem(KEY, v ? "on" : "off"); override = undefined; }
      catch { override = false; }
    },
    send(question, { kind, guess = "", conf = 0, lang = "en", consent = false, onResult } = {}) {
      if (!allowed() || !(consent || enabled())) return false;
      const q = redact(question);
      if (q.length < 3) return false;
      try {
        const n = Number(sessionStorage.getItem(SENT));
        if (!Number.isInteger(n) || n < 0 || n >= 5) return false;
        sessionStorage.setItem(SENT, n + 1);
      } catch { return false; } // Without the visit counter, keep the question local.
      fetch(ARC_INBOX_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ q, kind, guess, conf, lang }) }).then(() => onResult?.(true), () => onResult?.(false));
      return true;
    },
  };
})();
