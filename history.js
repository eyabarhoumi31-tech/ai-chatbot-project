/* =====================================================
   history.js – Historique des conversations (sidebar)
   ===================================================== */
import { els } from "./dom.js";
import { state, saveChats, currentChat } from "./state.js";
import { addMessage, scrollToBottom } from "./messages.js";
import { toggleSidebar } from "./sidebar.js";

export function renderHistory() {
  els.history.innerHTML = "";
  if (!state.chats.length) {
    els.history.innerHTML = `<div class="history-empty">Aucune conversation</div>`;
    return;
  }
  [...state.chats].reverse().forEach((c) => {
    const item = document.createElement("div");
    item.className = "history-item" + (c.id === state.currentId ? " active" : "");
    item.innerHTML = `<span class="title"></span><button class="del" title="Supprimer" aria-label="Supprimer">✕</button>`;
    item.querySelector(".title").textContent = c.title;
    item.addEventListener("click", (e) => {
      if (e.target.closest(".del")) { deleteChat(c.id); return; }
      openChat(c.id);
      toggleSidebar(false);
    });
    els.history.appendChild(item);
  });
}

export function openChat(id) {
  state.currentId = id;
  els.messages.querySelectorAll(".msg").forEach((m) => m.remove());
  const chat = currentChat();
  if (!chat || !chat.messages.length) { els.welcome.style.display = ""; }
  else {
    els.welcome.style.display = "none";
    chat.messages.forEach((m) => addMessage(m.role, m.content));
  }
  renderHistory();
  scrollToBottom();
}

export function startNewChat() {
  state.currentId = null;
  els.messages.querySelectorAll(".msg").forEach((m) => m.remove());
  els.welcome.style.display = "";
  renderHistory();
  els.input.focus();
}

export function deleteChat(id) {
  state.chats = state.chats.filter((c) => c.id !== id);
  saveChats();
  if (state.currentId === id) startNewChat(); else renderHistory();
}

export function initHistoryButtons() {
  els.newChat.addEventListener("click", () => { startNewChat(); toggleSidebar(false); });
  els.clearAll.addEventListener("click", () => {
    if (state.chats.length && confirm("Supprimer toutes les conversations ?")) {
      state.chats = []; saveChats(); startNewChat();
    }
  });
}
