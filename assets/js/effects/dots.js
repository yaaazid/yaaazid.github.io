(() => {
  // The dotted page background, drawn on a canvas so the dots can react to the cursor / finger:
  // near it they push outwards, grow and turn blue. (The selection box lives in selbox.js.)
  const page = document.querySelector(".canvas");
  if (!page) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STEP = 24, REACH = 84, PUSH = 11;

  const hide = document.createElement("style");
  hide.textContent = `.canvas::before, .hero::before, .page-head::before { background-image: none !important; }
    .canvas main > section:not(.hero), .canvas > footer { background-image: none !important; }`;
  document.head.append(hide);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:-1;pointer-events:none";
  page.prepend(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#0f1420";
  const root = document.documentElement;
  let W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    last.key = ""; // force a repaint
    need();
  }

  const pointer = { x: -999, y: -999, tx: -999, ty: -999, vx: 0, vy: 0, k: 0, goal: 0 };
  const last = { key: "" };
  let lastT = 0, raf = 0, idle = 0;
  const need = () => { if (!raf) raf = requestAnimationFrame(draw); };

  function draw() {
    raf = 0;
    // The glow trails the pointer on a spring (a little lag and overshoot), like the dock's glass bubble.
    const now = performance.now();
    const dt = Math.min((now - (lastT || now - 16)) / 1000, 0.05);
    lastT = now;
    for (let left = dt; left > 0; left -= 0.004) {
      const h = Math.min(left, 0.004);
      pointer.vx += ((pointer.tx - pointer.x) * 210 - pointer.vx * 19) * h;
      pointer.vy += ((pointer.ty - pointer.y) * 210 - pointer.vy * 19) * h;
      pointer.x += pointer.vx * h;
      pointer.y += pointer.vy * h;
    }
    pointer.k += (pointer.goal - pointer.k) * 0.14;
    const r = page.getBoundingClientRect();
    const shift = parseFloat(root.style.getPropertyValue("--dot-shift")) || 0; // set inline by flags.js; no style recalc here
    const ox = ((r.left % STEP) + STEP) % STEP + 1, oy = ((r.top + shift) % STEP + STEP) % STEP + 1;
    const live = pointer.k > 0.01;
    // Nothing moved since the last paint (idle, or a scroll that did not shift the grid): skip the work.
    const key = `${ox.toFixed(2)}|${oy.toFixed(2)}|${live ? pointer.x.toFixed(1) + "," + pointer.y.toFixed(1) + "," + pointer.k.toFixed(3) : "-"}`;
    if (key !== last.key) {
      last.key = key;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // All resting dots go into one path and one fill; only the few dots near the pointer are drawn one by one.
      const near = [];
      ctx.globalAlpha = 0.17; ctx.fillStyle = ink;
      ctx.beginPath();
      for (let gx = ox - STEP; gx < W + STEP; gx += STEP) {
        for (let gy = oy - STEP; gy < H + STEP; gy += STEP) {
          if (live) {
            const dx = gx - pointer.x, dy = gy - pointer.y;
            if (dx * dx + dy * dy < REACH * REACH) { near.push(gx, gy); continue; }
          }
          ctx.moveTo(gx + 1.15, gy); ctx.arc(gx, gy, 1.15, 0, 6.2832);
        }
      }
      ctx.fill();
      if (near.length) {
        ctx.fillStyle = "#2556e0";
        for (let i = 0; i < near.length; i += 2) {
          const gx = near[i], gy = near[i + 1], dx = gx - pointer.x, dy = gy - pointer.y, d = Math.hypot(dx, dy) || 0.01;
          const t = (1 - d / REACH) ** 2 * pointer.k;
          ctx.globalAlpha = 0.17 + t * 0.6;
          ctx.beginPath(); ctx.arc(gx + (dx / d) * t * PUSH, gy + (dy / d) * t * PUSH, 1.15 + t * 1.6, 0, 6.2832); ctx.fill();
        }
      }
    }
    if (Math.abs(pointer.goal - pointer.k) > 0.002 || Math.abs(pointer.tx - pointer.x) > 0.3 || Math.abs(pointer.ty - pointer.y) > 0.3 || Math.hypot(pointer.vx, pointer.vy) > 8) need();
    else lastT = 0;
  }

  function aim(e) {
    if (reduce) return;
    if (pointer.k < 0.02) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.vx = pointer.vy = 0; }
    pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.goal = 1;
    clearTimeout(idle);
    if (e.pointerType !== "mouse") idle = setTimeout(() => { pointer.goal = 0; need(); }, 700);
    need();
  }
  addEventListener("pointermove", aim, { passive: true });
  addEventListener("pointerdown", aim, { passive: true });
  root.addEventListener("pointerleave", () => { pointer.goal = 0; need(); });
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") { clearTimeout(idle); idle = setTimeout(() => { pointer.goal = 0; need(); }, 450); } }, { passive: true });
  addEventListener("scroll", need, { passive: true });
  addEventListener("resize", size);
  new ResizeObserver(need).observe(page);
  size();
})();
