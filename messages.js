/* =====================================================
   messages.js – Affichage des messages dans le chat
   ===================================================== */
import { $, els } from "./dom.js";
import { escapeHtml, renderMarkdown } from "./markdown.js";

export function scrollToBottom() { els.chat.scrollTop = els.chat.scrollHeight; }

export function addMessage(role, content, opts = {}) {
  els.welcome.style.display = "none";
  const wrap = document.createElement("div");
  wrap.className = `msg ${role === "user" ? "user" : "bot"}${opts.error ? " error" : ""}`;

  if (role === "user") {
    wrap.innerHTML = `<div class="bubble"></div>`;
    wrap.querySelector(".bubble").textContent = content;
  } else {
    wrap.innerHTML = `
      <div class="avatar">🎓</div>
      <div class="bubble">
        <div class="md">${opts.error ? escapeHtml(content) : renderMarkdown(content)}</div>
        ${opts.error ? "" : `<div class="actions"><button class="action-btn copy-all" type="button">📋 Copier</button></div>`}
      </div>`;
    wrap.dataset.raw = content;
  }
  els.messages.appendChild(wrap);
  scrollToBottom();
  return wrap;
}

export function showTyping() {
  const el = document.createElement("div");
  el.className = "msg bot";
  el.id = "typing";
  el.innerHTML = `<div class="avatar">🎓</div><div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
  els.messages.appendChild(el);
  scrollToBottom();
}

export const hideTyping = () => $("typing")?.remove();

// Boutons "Copier" (délégation d'événements)
export function initCopyButtons() {
  els.messages.addEventListener("click", async (e) => {
    const codeBtn = e.target.closest(".code-copy");
    const allBtn = e.target.closest(".copy-all");
    let text, btn;
    if (codeBtn) { text = codeBtn.closest(".code-block").querySelector("code").textContent; btn = codeBtn; }
    else if (allBtn) { text = allBtn.closest(".msg").dataset.raw; btn = allBtn; }
    else return;

    try {
      await navigator.clipboard.writeText(text);
      const old = btn.textContent;
      btn.textContent = "✓ Copié";
      setTimeout(() => (btn.textContent = old), 1500);
    } catch { /* ignoré */ }
  });
}
