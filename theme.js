/* =====================================================
   theme.js – Mode clair / sombre
   ===================================================== */
import { els } from "./dom.js";

export function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  els.themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  els.themeLabel.textContent = theme === "dark" ? "Mode clair" : "Mode sombre";
  localStorage.setItem("unibot_theme", theme);
}

export function initTheme() {
  applyTheme(localStorage.getItem("unibot_theme") || "dark");
  els.themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });
}
