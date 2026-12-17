// About: certificates as a 3D coverflow. The active card faces front; the others fan out to the sides.
// Drag / swipe, arrow keys, click a side card or a dot. Without JS the cards stay a plain horizontal scroller.
(() => {
  const root = document.querySelector("[data-certs]");
  if (!root) return;
  const stage = root.querySelector("[data-certs-stage]");
  const nav = root.querySelector("[data-certs-nav]");
  const cards = [...stage.querySelectorAll(".cert")];
  if (!cards.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let active = Math.min(3, cards.length - 1), step = 220, drag = null, size = { w: 300, h: 420 };

  cards.forEach((c, i) => c.addEventListener("click", () => { if (!moved) go(i); }));
  stage.querySelectorAll(".cert-like").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); }));
  const arrow = (dir) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "certs-arrow"; b.setAttribute("aria-label", dir < 0 ? "Previous certificate" : "Next certificate");
    b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dir < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg>`;
    b.addEventListener("click", () => go(active + dir));
    return b;
  };
  const prev = arrow(-1), next = arrow(1), track = document.createElement("div");
  track.className = "certs-dots";
  const dots = cards.map((c, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", `Certificate ${i + 1} of ${cards.length}`);
    b.addEventListener("click", () => go(i));
    track.append(b); return b;
  });
  nav.append(prev, track, next);

  function measure() {
    stage.classList.remove("flow");
    cards.forEach((c) => { c.style.transform = ""; });
    const r = cards[0].getBoundingClientRect();
    size = { w: r.width || 300, h: Math.max(...cards.map((c) => c.getBoundingClientRect().height)) || 420 };
    stage.style.setProperty("--h", size.h + "px");
    stage.classList.add("flow");
    step = Math.min(size.w * 0.72, (stage.clientWidth - size.w) / 2.2);
    layout();
  }

  function layout(frac = 0) {
    cards.forEach((c, i) => {
      const d = i - active + frac, a = Math.abs(d), s = Math.sign(d);
      const show = a <= 2.6;
      const x = s * (a <= 1 ? a * step : step + (a - 1) * step * 0.55);
      const ry = reduce ? 0 : -s * Math.min(a, 1.6) * 34;
      const z = -Math.min(a, 2.5) * 90;
      const sc = 1 - Math.min(a, 2.5) * 0.08;
      c.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${ry}deg) scale(${sc})`;
      c.style.opacity = show ? (a > 1.6 ? 0.55 : 1) : 0;
      c.style.zIndex = String(100 - Math.round(a * 10));
      c.style.pointerEvents = show ? "" : "none";
      c.style.filter = a < 0.5 ? "" : `brightness(${1 - Math.min(a, 2) * 0.05})`;
      c.dataset.d = String(Math.round(d));
      c.setAttribute("aria-hidden", a < 0.5 ? "false" : "true");
    });
    dots.forEach((b, i) => b.toggleAttribute("aria-current", false) || (i === active && b.setAttribute("aria-current", "true")));
    prev.disabled = active <= 0; next.disabled = active >= cards.length - 1;
  }

  function go(i) { active = Math.max(0, Math.min(cards.length - 1, i)); layout(); }

  let moved = false;
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, base: active, id: e.pointerId, live: false }; moved = false;
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.live) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; }
      drag.live = true; moved = true; stage.classList.add("drag");
      try { stage.setPointerCapture(drag.id); } catch {}
    }
    const f = -dx / step;
    const target = Math.max(0, Math.min(cards.length - 1, drag.base + f));
    const base = Math.round(target); active = base; layout(target - base);
  });
  const end = (e) => {
    if (!drag) return;
    const was = drag.live; drag = null; stage.classList.remove("drag");
    if (was) { layout(); setTimeout(() => { moved = false; }, 0); }
  };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { go(active + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { go(active - 1); e.preventDefault(); }
    else if (e.key === "Home") go(0); else if (e.key === "End") go(cards.length - 1);
  });

  let t = 0;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(measure, 120); }).observe(stage);
  measure();
})();
