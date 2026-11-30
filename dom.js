/* =====================================================
   dom.js – Références vers les éléments du DOM
   ===================================================== */

export const $ = (id) => document.getElementById(id);

export const els = {
  sidebar: $("sidebar"), overlay: $("overlay"), history: $("history"),
  chat: $("chat"), messages: $("messages"), welcome: $("welcome"),
  form: $("form"), input: $("input"), send: $("send"),
  newChat: $("newChat"), clearAll: $("clearAll"),
  themeToggle: $("themeToggle"), themeIcon: $("themeIcon"), themeLabel: $("themeLabel"),
  openSidebar: $("openSidebar"), closeSidebar: $("closeSidebar"),
};
