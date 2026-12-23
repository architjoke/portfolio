"use strict";
// The direct answer to "how many", "when", "how long" and "is there any", said before the details.
// Each fact is already in the approved answer for its topic. Without a matching fact Arc adds nothing.
(() => {
  // topic, kind of question, what it must be about, English, Hindi, Hinglish.
  // "chat: false" marks answers that already open with the fact in writing, "voice: false" aloud.
  const INTERN = "intern|इंटर्न|compan|कंपनी|कम्पनी|\\bjobs?\\b|जॉब|जगह|jagah|placement|naukri|नौकरी|employer|organi[sz]ation";
  const PROJECT = "project|प्रोजेक्ट|app|चीज़|चीज|cheez|built|build|bana|बना";
  const FACTS = [
    ["experience", "count", "years?\\b|months?\\b|saal|mahin|साल|महीन|वर्ष", "It’s all internships so far, three of them.", "अब तक सब इंटर्नशिप ही हैं, कुल तीन।", "Ab tak sab internships hi hain, kul teen."],
    ["experience", "count", INTERN, "Three so far, counting the current one.", "अब तक तीन, अभी वाली मिलाकर।", "Ab tak teen, abhi wali milakar."],
    ["experience", "long", "", "It’s all internships so far, three of them.", "अब तक सब इंटर्नशिप ही हैं, कुल तीन।", "Ab tak sab internships hi hain, kul teen."],
    ["experience", "any", INTERN, "Yes, three so far.", "जी हाँ, अब तक तीन।", "Ji haan, ab tak teen."],
    ["infosys", "when", "", "From September to November 2025.", "सितंबर से नवंबर 2025 तक।", "September se November 2025 tak."],
    ["infosys", "long", "", "About three months, from September to November 2025.", "लगभग तीन महीने, सितंबर से नवंबर 2025 तक।", "Lagbhag teen mahine, September se November 2025 tak."],
    ["msg", "when", "", "Since August 2026.", "अगस्त 2026 से।", "August 2026 se."],
    ["msg", "long", "", "Since August 2026.", "अगस्त 2026 से।", "August 2026 se."],
    ["education", "when", "", "He’ll graduate in 2027.", "वे 2027 में ग्रेजुएट होंगे।", "Woh 2027 mein graduate honge."],
    ["education", "count", "cgpa|gpa|सीजीपीए|जीपीए|marks|मार्क्स|percent|परसेंट|प्रतिशत|score|grade|अंक|number|नंबर", "It’s 8.8 out of 10.", "10 में से 8.8।", "10 mein se 8.8."],
    ["availability", "when", "", "Within 7 to 14 days of accepting the offer.", "ऑफ़र मिलने के 7 से 14 दिन में।", "Offer accept karne ke 7 se 14 din mein.", { chat: false }],
    ["availability", "count", "notice|नोटिस|days?\\b|din|दिन|time|टाइम|weeks?\\b|haft|हफ्त|समय", "Within 7 to 14 days of accepting the offer.", "ऑफ़र मिलने के 7 से 14 दिन में।", "Offer accept karne ke 7 se 14 din mein.", { chat: false }],
    ["availability", "long", "", "Within 7 to 14 days of accepting the offer.", "ऑफ़र मिलने के 7 से 14 दिन में।", "Offer accept karne ke 7 se 14 din mein.", { chat: false }],
    ["projects", "count", PROJECT, "Six main ones.", "छह खास प्रोजेक्ट।", "Chhe khaas projects.", { chat: false, voice: false }],
    ["hackathons", "count", "hack|हैक|हेक|competition|कॉम्पिटिशन|baar|बार|times?\\b", "Five of them.", "कुल पाँच।", "Kul paanch."],
    ["hackathons", "any", "hack|हैक|हेक|competition|कॉम्पिटिशन", "Yes, five of them.", "जी हाँ, कुल पाँच।", "Ji haan, kul paanch."],
    ["awards", "count", "certif|सर्टिफ|course|कोर्स", "More than 20 AI certifications.", "20 से ज़्यादा एआई सर्टिफिकेट।", "20 se zyada AI certifications."],
    ["skills", "count", "language|लैंग्वेज|लैंग्वेजेज|भाषा|bhasha", "Five main languages.", "पाँच मुख्य लैंग्वेज।", "Paanch main languages."],
    ["speech", "count", "", "Two.", "दो।", "Do."],
    ["coding", "count", "", "Hundreds of them on LeetCode.", "LeetCode पर सैकड़ों।", "LeetCode par sainkdon.", { chat: false }],
    ["resume", "count", "", "Four.", "चार।", "Chaar.", { chat: false, voice: false }],
    ["ppap", "count", "module|मॉड्यूल", "More than 15 modules.", "15 से ज़्यादा मॉड्यूल।", "15 se zyada modules."],
    ["workflow", "count", "test|टेस्ट", "More than 400 automated tests in University Living.", "University Living में 400 से ज़्यादा ऑटोमेटेड टेस्ट।", "University Living mein 400 se zyada automated tests."],
    ["carbon", "count", "team|टीम", "More than 2,600 teams.", "2,600 से ज़्यादा टीमें।", "2,600 se zyada teams."],
    ["carbon", "long", "", "Just 24 hours.", "सिर्फ़ 24 घंटे।", "Sirf 24 ghante."]
  ].map(([id, kind, about, en, hi, hinglish, where = {}]) => ({ id, kind, about: about && new RegExp(about, "i"), en, hi, hinglish, chat: true, voice: true, ...where }));
  const LANG = ["en", "hi", "hinglish"];
  // kind: "count", "when", "where", "long", "any" or "other", from ArcEars.
  function lead(id, kind, text, lang, aloud) {
    const f = FACTS.find((f) => f.id === id && f.kind === kind && (!f.about || f.about.test(text)));
    return f && f[aloud ? "voice" : "chat"] ? f[LANG.includes(lang) ? lang : "en"] : "";
  }
  const all = (lang) => FACTS.map((f) => f[lang]);
  const api = { lead, all, FACTS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else window.ArcDirect = api;
})();
