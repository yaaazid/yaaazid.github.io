(() => {
  // "View my work" button: solid blue, and a ripple that spreads from the point you touch.
  const btn = [...document.querySelectorAll("main a.btn")].find((a) => /view my work/i.test(a.textContent));
  if (!btn) return;
  btn.classList.add("gb");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = document.createElement("style");
  css.textContent = `
    .btn.gb { --bg: var(--accent, #2556e0); overflow: hidden; color: #fff; border-color: transparent; background: var(--accent, #2556e0);
      -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 12px 30px -8px rgb(37 86 224 / 55%); }
    .btn.gb:hover { border-color: transparent; color: #fff; }
    .btn.gb::after { display: none; }
    .rp-ring { position: fixed; z-index: 60; width: 320px; height: 320px; margin: -160px 0 0 -160px; border-radius: 50%; pointer-events: none; transform: scale(.08); opacity: 0;
      border: 2px solid rgb(255 255 255 / 90%); background: radial-gradient(circle, rgb(255 255 255 / 0%) 58%, rgb(110 165 255 / 40%) 100%);
      box-shadow: 0 0 22px rgb(80 140 255 / 55%), inset 0 0 22px rgb(255 255 255 / 45%); animation: rp-go .95s cubic-bezier(.2, .7, .2, 1) forwards; }
    @keyframes rp-go { 0% { transform: scale(.08); opacity: 0; } 12% { opacity: 1; } 100% { transform: scale(1); opacity: 0; } }
  `;
  document.head.append(css);

  function ripple(x, y) {
    if (reduce) return;
    [0, 0.11, 0.22].forEach((delay, i) => {
      const ring = document.createElement("div");
      ring.className = "rp-ring";
      ring.style.cssText = `left:${x}px;top:${y}px;animation-delay:${delay}s;${i ? `width:${320 - i * 90}px;height:${320 - i * 90}px;margin:${-(160 - i * 45)}px 0 0 ${-(160 - i * 45)}px;` : ""}`;
      document.body.append(ring);
      ring.addEventListener("animationend", () => ring.remove());
    });
  }
  btn.addEventListener("pointerdown", (e) => { if (!e.button) ripple(e.clientX, e.clientY); });
  btn.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const r = btn.getBoundingClientRect();
    ripple(r.left + r.width / 2, r.top + r.height / 2);
  });
  // Let the ripple play before the next page opens (plain clicks only).
  btn.addEventListener("click", (e) => {
    if (reduce || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !btn.href) return;
    e.preventDefault();
    setTimeout(() => { location.href = btn.href; }, 380);
  });
})();
