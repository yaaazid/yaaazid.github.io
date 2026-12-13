(() => {
  // Adds the class "lite" to <html> on weak or data-saving devices (and, on touch screens, when the page measurably stutters).
  // CSS and the dock/navbar lens scripts use it to drop their most expensive effects (backdrop blur, SVG lens) and keep scrolling smooth.
  const root = document.documentElement;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const c = navigator.connection || {};
  const weak = (coarse && ((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)))
    || c.saveData || /(^|-)2g$|^3g$/.test(c.effectiveType || "");
  const lite = () => { if (!root.classList.contains("lite")) { root.classList.add("lite"); dispatchEvent(new Event("lite")); } };
  if (weak) return lite();
  if (!coarse || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Frame meter: while the person scrolls in the first seconds, count how many frames take longer than 34 ms.
  let frames = 0, slow = 0, prev = 0, until = 0, running = false;
  const tick = (t) => {
    if (prev) { frames++; if (t - prev > 34) slow++; }
    prev = t;
    if (t < until && !document.hidden) return requestAnimationFrame(tick);
    running = false; prev = 0;
    if (frames >= 40 && slow / frames > 0.3) lite();
    frames = slow = 0;
  };
  let measured = 0;
  addEventListener("scroll", () => {
    if (running || measured >= 3 || root.classList.contains("lite")) return;
    measured++; running = true; until = performance.now() + 1800;
    requestAnimationFrame(tick);
  }, { passive: true });
})();
