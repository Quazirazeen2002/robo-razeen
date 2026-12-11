/**
 * Vercel Geist Dark / Light Theme Switcher
 * Persists user preference in localStorage and syncs all [data-theme-toggle] buttons.
 */

const THEME_KEY = "educa_vercel_theme";

function getPreferredTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function applyTheme(theme) {
  const safe = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", safe);
  localStorage.setItem(THEME_KEY, safe);
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.textContent = safe === "dark" ? "☀ Light" : "☾ Dark";
  });
}

applyTheme(getPreferredTheme());

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(getPreferredTheme());
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  });
});
