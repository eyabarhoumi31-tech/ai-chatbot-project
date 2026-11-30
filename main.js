/* =====================================================
   main.js – Point d'entrée : relie tous les modules
   Chargé dans index.html avec :
   <script type="module" src="main.js"></script>
   ===================================================== */
import { els } from "./dom.js";
import { state, saveChats, currentChat } from "./state.js";
import { initTheme } from "./theme.js";
import { initSidebar } from "./sidebar.js";
import { addMessage, showTyping, hideTyping, initCopyButtons } from "./messages.js";
import { renderHistory, openChat, initHistoryButtons } from "./history.js";
import { askGemini } from "./gemini.js";

/* ---------- Saisie ---------- */
function autoResize() {
  els.input.style.height = "auto";
  els.input.style.height = Math.min(els.input.scrollHeight, 180) + "px";
}

function updateSendState() {
  els.send.disabled = state.isLoading || !els.input.value.trim();
}

/* ---------- Envoi d'un message ---------- */
async function sendMessage(text) {
  text = text.trim();
  if (!text || state.isLoading) return;

  // Créer la conversation si besoin
  if (!state.currentId) {
    const chat = {
      id: Date.now().toString(),
      title: text.slice(0, 40) + (text.length > 40 ? "…" : ""),
      messages: [],
    };
    state.chats.push(chat);
    state.currentId = chat.id;
  }
  const chat = currentChat();

  chat.messages.push({ role: "user", content: text });
  addMessage("user", text);
  saveChats();
  renderHistory();

  els.input.value = "";
  autoResize();
  state.isLoading = true;
  updateSendState();
  showTyping();

  try {
    const answer = await askGemini(chat.messages);
    hideTyping();
    chat.messages.push({ role: "model", content: answer });
    addMessage("model", answer);
    saveChats();
  } catch (err) {
    hideTyping();
    chat.messages.pop();                 // on retire la question pour permettre de réessayer
    saveChats();
    addMessage("model", "⚠️ " + (err.message || "Une erreur est survenue."), { error: true });
    els.input.value = text;              // on restaure la saisie
    autoResize();
  } finally {
    state.isLoading = false;
    updateSendState();
    els.input.focus();
  }
}

/* ---------- Événements ---------- */
els.input.addEventListener("input", () => { autoResize(); updateSendState(); });
els.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    sendMessage(els.input.value);
  }
});
els.form.addEventListener("submit", (e) => { e.preventDefault(); sendMessage(els.input.value); });

// Cartes de suggestion
document.querySelectorAll(".card").forEach((card) =>
  card.addEventListener("click", () => sendMessage(card.dataset.prompt))
);

// Boutons de révision : pré-remplissent la saisie
document.querySelectorAll(".chip").forEach((chip) =>
  chip.addEventListener("click", () => {
    els.input.value = chip.dataset.template;
    autoResize(); updateSendState();
    els.input.focus();
    els.input.setSelectionRange(els.input.value.length, els.input.value.length);
  })
);

/* ---------- Initialisation ---------- */
initTheme();
initSidebar();
initCopyButtons();
initHistoryButtons();
renderHistory();
if (state.chats.length) openChat(state.chats[state.chats.length - 1].id);
els.input.focus();
