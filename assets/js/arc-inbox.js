"use strict";
// Arc inbox: sends questions Arc couldn't answer, anonymously, to Archit's private Google Sheet.
// Paste the Apps Script web app URL below (tools/arc-inbox/README.md). Leave it empty to turn this off.
const ARC_INBOX_URL = "https://script.google.com/macros/s/AKfycbw1volrnk7gjEXt_bilrjtM6ns_OTTfORBgjWVRzO5T1skJ9-EoBwCaaEdjYqx8cY2P/exec";

(() => {
  const KEY = "arc-share", SENT = "arc-sent";
  // Nothing is sent without consent: either the visitor taps "Send" on that question,
  // or they switched on "always share" in settings (off by default).
  const allowed = () => !!ARC_INBOX_URL && navigator.doNotTrack !== "1";
  const enabled = () => allowed() && localStorage.getItem(KEY) === "on";
  // Remove anything that could identify someone before it leaves the browser.
  const redact = (s) => s
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/(\+?\d[\d\s().-]{6,}\d)/g, "[number]")
    .replace(/https?:\/\/\S+/g, "[link]")
    .replace(/\s+/g, " ").trim().slice(0, 200);
  window.arcInbox = {
    get available() { return allowed(); },
    get on() { return enabled(); },
    set on(v) { localStorage.setItem(KEY, v ? "on" : "off"); },
    send(question, { kind, guess = "", conf = 0, lang = "en", consent = false } = {}) {
      if (!allowed() || !(consent || enabled())) return false;
      const n = +sessionStorage.getItem(SENT) || 0;
      if (n >= 5) return false; // at most five per visit
      const q = redact(question);
      if (q.length < 3) return false;
      sessionStorage.setItem(SENT, n + 1);
      fetch(ARC_INBOX_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ q, kind, guess, conf, lang }) }).catch(() => {});
      return true;
    },
  };
})();
