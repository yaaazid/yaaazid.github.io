// Light / dark theme. Runs in <head> so the right theme is set before the first paint.
(() => {
  const root = document.documentElement;
  const KEY = "theme";
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const apply = (t) => {
    root.dataset.theme = t;
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "dark" ? "#0c0f16" : "#f7f8fa");
    document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", String(t === "dark"));
      b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    });
  };
  apply(saved() === "dark" ? "dark" : "light");
  window.toggleTheme = () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.classList.add("theme-anim");
    apply(next);
    try { localStorage.setItem(KEY, next); } catch {}
    clearTimeout(window.__themeT);
    window.__themeT = setTimeout(() => root.classList.remove("theme-anim"), 450);
    dispatchEvent(new CustomEvent("themechange", { detail: next }));
  };
  addEventListener("DOMContentLoaded", () => apply(root.dataset.theme));
  document.addEventListener("click", (e) => { if (e.target.closest("[data-theme-toggle]")) window.toggleTheme(); });
})();
