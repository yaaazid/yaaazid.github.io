(() => {
  // "View my work" button: blue liquid glass, and a ripple that spreads from the point you touch.
  const btn = [...document.querySelectorAll("main a.btn")].find((a) => /view my work/i.test(a.textContent));
  if (!btn) return;
  btn.classList.add("gb");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = document.createElement("style");
  css.textContent = `
    .btn.gb { --bg: transparent; overflow: hidden; color: #fff; border-color: rgb(255 255 255 / 55%);
      background: linear-gradient(135deg, rgb(64 114 246 / 92%), rgb(26 58 186 / 95%));
      -webkit-backdrop-filter: blur(10px) saturate(1.8); backdrop-filter: blur(10px) saturate(1.8);
      box-shadow: 0 12px 30px -8px rgb(37 86 224 / 60%), inset 0 1.5px 1px rgb(255 255 255 / 70%); }
    .btn.gb:hover { border-color: rgb(255 255 255 / 70%); color: #fff; }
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
