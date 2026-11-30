/* =====================================================
   state.js – État de l'application + localStorage
   ===================================================== */

export function loadJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

// Objet partagé entre tous les modules
export const state = {
  chats: loadJSON("unibot_chats", []),
  currentId: null,
  isLoading: false,
};

export function saveChats() {
  localStorage.setItem("unibot_chats", JSON.stringify(state.chats));
}

export const currentChat = () => state.chats.find((c) => c.id === state.currentId);
