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
      background: radial-gradient(circle at 50% 38%, rgb(255 255 255 / 10%), rgb(255 255 255 / 26%) 70%, rgb(255 255 255 / 44%));
      -webkit-backdrop-filter: blur(2px) saturate(2); backdrop-filter: blur(2px) saturate(2);
      box-shadow: 0 10px 22px -4px rgb(15 20 32 / 30%), 0 0 0 1px rgb(255 255 255 / 70%), inset 0 2px 2px rgb(255 255 255 / 95%), inset 0 -2px 4px rgb(255 255 255 / 60%),
        inset 0 0 10px rgb(255 255 255 / 45%), inset 7px 0 9px -4px rgb(40 140 255), inset -7px 0 9px -4px rgb(255 60 170), inset 0 5px 7px -3px rgb(40 230 170 / 90%), inset 0 -5px 7px -3px rgb(255 170 30 / 90%);
      transition: opacity .3s ease .08s; will-change: transform; }
    .dots-bead::before { content: ""; position: absolute; left: 16%; top: 8%; width: 58%; height: 34%; border-radius: 50%; background: linear-gradient(180deg, rgb(255 255 255 / 90%), rgb(255 255 255 / 0%)); }
    .dots-bead::after { content: ""; position: absolute; right: 14%; bottom: 8%; width: 40%; height: 16%; border-radius: 50%; background: linear-gradient(0deg, rgb(255 255 255 / 70%), rgb(255 255 255 / 0%)); }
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
            rad = 1.15 + t * 3;
            ctx.fillStyle = "#2556e0"; ctx.globalAlpha = 0.17 + t * 0.6;
          }
        }
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
      }
    }
    if (bead) {
      const grow = 1 + 0.45 * pointer.lift + 0.12 * pointer.stretch, st = pointer.stretch;
      bead.style.transform = `translate(${pointer.x}px, ${pointer.y}px) rotate(${pointer.angle}rad) scale(${(1 + st * 1.2) * grow}, ${(1 - st * 0.45) * grow}) rotate(${-pointer.angle}rad)`;
    }
    if (live || Math.abs(pointer.tx - pointer.x) > 0.3 || Math.abs(pointer.ty - pointer.y) > 0.3 || Math.hypot(pointer.vx, pointer.vy) > 8 || pointer.stretch > 0.004 || pointer.lift > 0.004 || (pointer.down === 0 && pointer.lift > 0)) need();
  }

  let bead = null;
  if (fine && !reduce) {
    bead = document.createElement("div"); bead.className = "dots-bead"; bead.setAttribute("aria-hidden", "true"); document.body.append(bead);
    // Chromium can bend what is behind the glass through an SVG filter (thick-lens look); other browsers keep the blur.
    if (/Chrome\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#bead-lens)")) {
      const N = 34, c = document.createElement("canvas"); c.width = c.height = N;
      const g = c.getContext("2d"), im = g.createImageData(N, N), rad = N / 2, rim = 14;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const dx = x + 0.5 - rad, dy = y + 0.5 - rad, len = Math.hypot(dx, dy) || 1;
        const bend = Math.max(0, 1 - Math.max(0, rad - len) / rim) ** 2, i = (y * N + x) * 4;
        im.data[i] = 128 - (dx / len) * bend * 127; im.data[i + 1] = 128 - (dy / len) * bend * 127; im.data[i + 2] = 128; im.data[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      const ch = (name, scale, row) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix type="matrix" values="${row}" result="${name}"/>`;
      document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="bead-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage result="map" x="0" y="0" width="${N}" height="${N}" preserveAspectRatio="none" href="${c.toDataURL()}"/>
        ${ch("r", 22, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0")}${ch("g", 19, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0")}${ch("b", 16, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0")}
        <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1"/></filter></svg>`);
      bead.style.backdropFilter = "blur(1.5px) url(#bead-lens) saturate(2)";
    }
  }
  function aim(e) {
    if (reduce) return;
    if (pointer.k < 0.02) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.vx = pointer.vy = 0; }
    pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.goal = 1;
    if (bead && e.pointerType === "mouse") bead.classList.add("on");
    clearTimeout(idle);
    if (e.pointerType !== "mouse") idle = setTimeout(() => { pointer.goal = 0; need(); }, 700);
    need();
  }
  addEventListener("pointermove", aim, { passive: true });
  addEventListener("pointerdown", (e) => { aim(e); if (e.pointerType === "mouse") { pointer.down = 1; need(); } }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer.goal = 0; if (bead) bead.classList.remove("on"); need(); });
  addEventListener("pointerup", (e) => { if (pointer.down) { pointer.down = 0; need(); } if (e.pointerType !== "mouse") { clearTimeout(idle); idle = setTimeout(() => { pointer.goal = 0; need(); }, 350); } });
  addEventListener("scroll", need, { passive: true });
  addEventListener("resize", size);
  new ResizeObserver(need).observe(page);
  size();
})();
