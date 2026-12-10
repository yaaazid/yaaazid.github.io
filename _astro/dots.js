(() => {
  // The dotted page background, drawn on a canvas so the dots can react to the cursor / finger:
  // near it they push outwards, grow and turn blue. A small glass bead follows the mouse.
  const page = document.querySelector(".canvas");
  if (!page) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const STEP = 24, REACH = 150, PUSH = 26;

  const hide = document.createElement("style");
  hide.textContent = `.canvas::before, .hero::before, .page-head::before { background-image: none !important; }
    .canvas main > section:not(.hero), .canvas > footer { background-image: none !important; }
    .dots-bead { position: fixed; z-index: 40; left: 0; top: 0; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; pointer-events: none; opacity: 0;
      background: linear-gradient(135deg, rgb(255 255 255 / 55%), rgb(255 255 255 / 22%)); -webkit-backdrop-filter: blur(3px) saturate(1.6); backdrop-filter: blur(3px) saturate(1.6);
      box-shadow: 0 8px 20px rgb(15 20 32 / 18%), inset 0 1px 1px #fff, inset 4px 0 6px -3px rgb(40 140 255), inset -4px 0 6px -3px rgb(255 60 170); transition: opacity .25s; }
    .dots-bead.on { opacity: 1; }`;
  document.head.append(hide);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:-1;pointer-events:none";
  page.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#0f1420";
  let W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    need();
  }

  const pointer = { x: -999, y: -999, tx: -999, ty: -999, k: 0, goal: 0 };
  let raf = 0, idle = 0;
  const need = () => { if (!raf) raf = requestAnimationFrame(draw); };

  function draw() {
    raf = 0;
    pointer.x += (pointer.tx - pointer.x) * 0.28;
    pointer.y += (pointer.ty - pointer.y) * 0.28;
    pointer.k += (pointer.goal - pointer.k) * 0.14;
    const r = page.getBoundingClientRect();
    const shift = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dot-shift")) || 0;
    const ox = ((r.left % STEP) + STEP) % STEP + 1, oy = ((r.top + shift) % STEP + STEP) % STEP + 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const live = pointer.k > 0.01;
    for (let gx = ox - STEP; gx < W + STEP; gx += STEP) {
      for (let gy = oy - STEP; gy < H + STEP; gy += STEP) {
        let x = gx, y = gy, rad = 1.15;
        ctx.globalAlpha = 0.17; ctx.fillStyle = ink;
        if (live) {
          const dx = gx - pointer.x, dy = gy - pointer.y, d = Math.hypot(dx, dy);
          if (d < REACH && d > 0.01) {
            const t = (1 - d / REACH) ** 2 * pointer.k;
            x += (dx / d) * t * PUSH; y += (dy / d) * t * PUSH;
            rad = 1.15 + t * 3;
            ctx.fillStyle = "#2556e0"; ctx.globalAlpha = 0.17 + t * 0.6;
          }
        }
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
      }
    }
    if (bead) { bead.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`; }
    if (live || Math.abs(pointer.tx - pointer.x) > 0.5 || Math.abs(pointer.ty - pointer.y) > 0.5) need();
  }

  let bead = null;
  if (fine && !reduce) { bead = document.createElement("div"); bead.className = "dots-bead"; bead.setAttribute("aria-hidden", "true"); document.body.append(bead); }
  function aim(e) {
    if (reduce) return;
    if (pointer.k < 0.02) { pointer.x = e.clientX; pointer.y = e.clientY; }
    pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.goal = 1;
    if (bead && e.pointerType === "mouse") bead.classList.add("on");
    clearTimeout(idle);
    if (e.pointerType !== "mouse") idle = setTimeout(() => { pointer.goal = 0; need(); }, 700);
    need();
  }
  addEventListener("pointermove", aim, { passive: true });
  addEventListener("pointerdown", aim, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer.goal = 0; if (bead) bead.classList.remove("on"); need(); });
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") { clearTimeout(idle); idle = setTimeout(() => { pointer.goal = 0; need(); }, 350); } });
  addEventListener("scroll", need, { passive: true });
  addEventListener("resize", size);
  new ResizeObserver(need).observe(page);
  size();
})();
