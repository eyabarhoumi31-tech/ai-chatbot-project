/* =====================================================
   sidebar.js – Sidebar mobile
   ===================================================== */
import { els } from "./dom.js";

export const toggleSidebar = (open) => {
  els.sidebar.classList.toggle("open", open);
  els.overlay.classList.toggle("show", open);
};

export function initSidebar() {
  els.openSidebar.addEventListener("click", () => toggleSidebar(true));
  els.closeSidebar.addEventListener("click", () => toggleSidebar(false));
  els.overlay.addEventListener("click", () => toggleSidebar(false));
}
