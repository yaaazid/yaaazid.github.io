(() => {
  // The dotted page background, drawn on a canvas so the dots can react to the cursor / finger:
  // near it they push outwards, grow and turn blue. A selection box appears on links, buttons, images and cards.
  const page = document.querySelector(".canvas");
  if (!page) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const STEP = 24, REACH = 84, PUSH = 11;

  const hide = document.createElement("style");
  hide.textContent = `.canvas::before, .hero::before, .page-head::before { background-image: none !important; }
    .canvas main > section:not(.hero), .canvas > footer { background-image: none !important; }
    .dots-bead { position: fixed; z-index: 40; left: 0; top: 0; width: 0; height: 0; box-sizing: border-box; pointer-events: none; opacity: 0;
      border: 1.5px solid #2556e0; background: rgb(37 86 224 / 7%);
      transition: opacity .25s ease .06s, background .2s ease; will-change: transform; }
    .dots-bead.down { background: rgb(37 86 224 / 18%); }
    .dots-bead i { position: absolute; width: 9px; height: 9px; box-sizing: border-box; background: #fff; border: 1.5px solid #2556e0; }
    .dots-bead i:nth-of-type(1) { left: -6px; top: -6px; } .dots-bead i:nth-of-type(2) { right: -6px; top: -6px; }
    .dots-bead i:nth-of-type(3) { left: -6px; bottom: -6px; } .dots-bead i:nth-of-type(4) { right: -6px; bottom: -6px; }
    .dots-bead b { position: absolute; left: 50%; top: calc(100% + 10px); transform: translateX(-50%); background: #dcff5c; color: #111; font: 700 11px/1 system-ui, sans-serif;
      padding: 5px 8px; border-radius: 6px; white-space: nowrap; }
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

  const pointer = { x: -999, y: -999, tx: -999, ty: -999, vx: 0, vy: 0, k: 0, goal: 0, stretch: 0, angle: 0, lift: 0, down: 0 };
  let lastT = 0;
  let raf = 0, idle = 0;
  const need = () => { if (!raf) raf = requestAnimationFrame(draw); };

  function draw() {
    raf = 0;
    // The bead trails the pointer on a spring (a little lag and overshoot), like the dock's glass bubble.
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
    const speed = Math.hypot(pointer.vx, pointer.vy);
    pointer.stretch += (Math.min(speed / 2400, 0.5) - pointer.stretch) * 0.25;   // jelly stretch grows with speed
    if (speed > 60) pointer.angle = Math.atan2(pointer.vy, pointer.vx);
    pointer.lift += ((pointer.down ? 1 : 0) - pointer.lift) * 0.2;                  // swells while pressed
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
            rad = 1.15 + t * 1.6;
            ctx.fillStyle = "#2556e0"; ctx.globalAlpha = 0.17 + t * 0.6;
          }
        }
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
      }
    }
    if (bead) {
      // Selection box: springs towards the element under the mouse (or a small free box around the pointer).
      let t = box.t;
      if (snapEl && snapEl.isConnected) {
        const q = snapEl.getBoundingClientRect();
        t = { cx: q.left + q.width / 2, cy: q.top + q.height / 2, w: q.width + 8, h: q.height + 8 };
      }
      for (let left = dt; left > 0; left -= 0.004) {
        const h = Math.min(left, 0.004);
        for (const [k, to] of [["cx", t.cx], ["cy", t.cy], ["w", t.w], ["h", t.h]]) {
          box.v[k] += ((to - box[k]) * 150 - box.v[k] * 13) * h;
          box[k] += box.v[k] * h;
        }
      }
      box.t = t;
      const w = Math.max(8, box.w), hh = Math.max(8, box.h);
      bead.style.width = `${w}px`; bead.style.height = `${hh}px`;
      bead.style.transform = `translate(${box.cx - w / 2}px, ${box.cy - hh / 2}px)`;
      const label = `${Math.round(w)} × ${Math.round(hh)}`;
      if (label !== box.label) { box.label = label; badge.textContent = label; }
    }
    const boxBusy = bead && bead.classList.contains("on") && (Math.abs(box.t.cx - box.cx) + Math.abs(box.t.cy - box.cy) + Math.abs(box.t.w - box.w) + Math.abs(box.t.h - box.h) > 0.4 || Math.abs(box.v.cx) + Math.abs(box.v.cy) + Math.abs(box.v.w) + Math.abs(box.v.h) > 4 || snapEl);
    if (boxBusy || live || Math.abs(pointer.tx - pointer.x) > 0.3 || Math.abs(pointer.ty - pointer.y) > 0.3 || Math.hypot(pointer.vx, pointer.vy) > 8 || pointer.stretch > 0.004 || pointer.lift > 0.004 || (pointer.down === 0 && pointer.lift > 0)) need();
  }

  let bead = null, badge = null, snapEl = null, lastMouse = null;
  const box = { cx: -999, cy: -999, w: 60, h: 38, v: { cx: 0, cy: 0, w: 0, h: 0 }, t: { cx: 0, cy: 0, w: 60, h: 38 }, label: "" };
  if (false) { // the selection box now lives in selbox.js (all pages)
    bead = document.createElement("div"); bead.className = "dots-bead"; bead.setAttribute("aria-hidden", "true");
    bead.innerHTML = "<i></i><i></i><i></i><i></i><b></b>"; badge = bead.querySelector("b");
    document.body.append(bead);
  }
  const SNAP = "a, button, img, input, textarea, select, .card", SKIP = ".dock, .promo, .header, .dots-bead, .portrait";
  // The box only appears on links, buttons, images and cards; elsewhere only the dots react.
  function pick(e) {
    const was = snapEl;
    snapEl = null;
    const el = e.target instanceof Element ? e.target : null;
    const t = el && !el.closest(SKIP) ? el.closest(SNAP) : null;
    if (t) {
      const q = t.getBoundingClientRect();
      if (q.width > 8 && q.width <= 700 && q.height <= 420) snapEl = t;
    }
    if (!bead) return;
    if (snapEl) {
      if (!was && !bead.classList.contains("on")) {
        // first contact: the box starts small at the pointer and springs open onto the element
        Object.assign(box, { cx: e.clientX, cy: e.clientY, w: 14, h: 10 });
        Object.assign(box.v, { cx: 0, cy: 0, w: 0, h: 0 });
      }
      bead.classList.add("on");
    } else bead.classList.remove("on");
    need();
  }
  function aim(e) {
    if (reduce) return;
    if (pointer.k < 0.02) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.vx = pointer.vy = 0; }
    if (bead && e.pointerType === "mouse") { lastMouse = e; pick(e); }
    pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.goal = 1;
    clearTimeout(idle);
    if (e.pointerType !== "mouse") idle = setTimeout(() => { pointer.goal = 0; need(); }, 700);
    need();
  }
  addEventListener("pointermove", aim, { passive: true });
  addEventListener("pointerdown", (e) => { aim(e); if (e.pointerType === "mouse") { pointer.down = 1; if (bead) bead.classList.add("down"); need(); } }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer.goal = 0; snapEl = null; if (bead) bead.classList.remove("on"); need(); });
  addEventListener("pointerup", (e) => { if (pointer.down) { pointer.down = 0; if (bead) bead.classList.remove("down"); need(); } if (e.pointerType !== "mouse") { clearTimeout(idle); idle = setTimeout(() => { pointer.goal = 0; need(); }, 350); } });
  addEventListener("scroll", () => { if (bead && lastMouse) pick({ target: document.elementFromPoint(lastMouse.clientX, lastMouse.clientY) }); need(); }, { passive: true });
  addEventListener("resize", size);
  new ResizeObserver(need).observe(page);
  size();
})();
