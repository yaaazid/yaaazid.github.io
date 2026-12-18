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
  // Phones: always light, no toggle (the saved choice is kept for desktop).
  const phone = matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 1024px)");
  const want = () => (!phone.matches && saved() === "dark" ? "dark" : "light");
  apply(want());
  phone.addEventListener?.("change", () => apply(want()));
  window.toggleTheme = () => {
    if (phone.matches) return;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const done = () => {
      try { localStorage.setItem(KEY, next); } catch {}
      dispatchEvent(new CustomEvent("themechange", { detail: next }));
    };
    const btn = document.querySelector("[data-theme-toggle]");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && btn && !calm) {
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(() => apply(next));
      vt.ready.then(() => root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(.5,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
      )).catch(() => {});
      vt.finished.finally(done);
      return;
    }
    root.classList.add("theme-anim");
    apply(next);
    done();
    clearTimeout(window.__themeT);
    window.__themeT = setTimeout(() => root.classList.remove("theme-anim"), 450);
  };
  addEventListener("DOMContentLoaded", () => apply(want()));
  document.addEventListener("click", (e) => { if (e.target.closest("[data-theme-toggle]")) window.toggleTheme(); });
})();
