"use strict";
// Résumé picker: every "resume.pdf" link opens a dialog with four role-specific
// résumés. Without JavaScript the link still opens the general PDF.
(() => {
  const box = document.getElementById("resumes");
  if (!box) return;
  const ROLES = {
    ai: /\b(ai engineer|fde|forward[- ]deployed|llm|genai|generative|applied ai|ai)\b/i,
    sde: /\b(sde|software|backend|back[- ]end|full[- ]?stack|developer|swe|web)\b/i,
    product: /\b(product|apm|pm|product manager|product intern)\b/i,
    ml: /\b(ml|machine learning|data scien\w*|computer vision|cv engineer|deep learning|data)\b/i,
  };
  // Order matters: "AI product" is a product role and "ML engineer" an ML role, before the generic "ai".
  const pick = (text = "") => ["product", "ml", "sde", "ai"].find((k) => ROLES[k].test(text)) || null;
  const pdfFor = (role) => box.querySelector(`[data-role="${role}"] a`).getAttribute("href");
  function open(role) {
    for (const li of box.querySelectorAll("li")) li.classList.toggle("is-match", li.dataset.role === role);
    if (!box.open) box.showModal();
    (box.querySelector(".is-match a") || box.querySelector(".rp-list a")).focus();
  }
  window.openResumes = open;
  window.resumeFor = (text) => { const r = pick(text); return r ? { role: r, href: pdfFor(r), name: box.querySelector(`[data-role="${r}"] h3`).textContent } : null; };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="resume.pdf"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    document.querySelector("dialog[open]:not(#resumes)")?.close();
    open(null);
  });
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
})();
