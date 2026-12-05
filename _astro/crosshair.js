(() => {
  const canvas = document.querySelector("[data-canvas]");
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 641px)");
  if (!canvas) return;
  const ease = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.18;

  const style = document.createElement("style");
  style.textContent = `
    .xh { position: fixed; top: 0; left: 0; z-index: 40; pointer-events: none; opacity: 0; transition: opacity 0.3s ease-in-out; }
    .xh.on { opacity: 1; }
    .xh-v { width: 1px; height: 100vh; background: var(--accent); }
    .xh-h { height: 1px; width: 100vw; background: var(--accent); }
    .xh-tag { padding: 0.2rem 0.4rem; border-radius: 3px; background: var(--accent); color: var(--on-accent); font: 10px/1.2 var(--mono); white-space: nowrap; }
  `;
  document.head.append(style);

  const [v, h, tag] = ["xh xh-v", "xh xh-h", "xh xh-tag"].map((name) => {
    const el = document.createElement("div");
    el.className = name;
    el.setAttribute("aria-hidden", "true");
    document.body.append(el);
    return el;
  });

  const interactive = "a, button, [role=button], input, textarea, select, label, summary, dialog, img, .cover, .art, .photo-box";

  let tx = 0, ty = 0, x = 0, y = 0, shown = false, frame = 0;

  function draw() {
    x += (tx - x) * ease;
    y += (ty - y) * ease;
    v.style.transform = `translateX(${x}px)`;
    h.style.transform = `translateY(${y}px)`;
    tag.style.transform = `translate(${x + 10}px, ${y + 10}px)`;
    const box = canvas.getBoundingClientRect();
    tag.textContent = `x ${Math.max(0, Math.round(x - box.left - 22))} · y ${Math.max(0, Math.round(y - box.top - 22))}`;
    frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(draw) : 0;
  }
  const run = () => { if (!frame) frame = requestAnimationFrame(draw); };
  function show(on) {
    shown = on;
    [v, h, tag].forEach((el) => el.classList.toggle("on", on));
  }

  window.addEventListener("pointermove", (e) => {
    if (!mouse.matches || e.pointerType === "touch") return show(false);
    if (e.target.closest?.(".photo-box, footer") || (e.buttons === 0 && e.target.closest?.(interactive))) return show(false);
    tx = e.clientX;
    ty = e.clientY;
    if (!shown) { x = tx; y = ty; show(true); }
    run();
  });
  window.addEventListener("scroll", () => {
    if (!shown) return;
    if (document.elementFromPoint(tx, ty)?.closest(`${interactive}, footer`)) show(false);
    else run();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => show(false));
})();
