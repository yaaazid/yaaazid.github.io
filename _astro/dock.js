(() => {
  // Bottom dock as "liquid glass": icons over labels, and a capsule that turns into a lens while it moves.
  const dock = document.querySelector("nav.dock");
  if (!dock) return;
  const list = dock.querySelector("ul");
  const links = [...list.querySelectorAll("a")];
  const current = links.find((a) => a.getAttribute("aria-current") === "page");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches; // phones: skip the expensive blur-lens and bar swell

  const icons = {
    H: '<path d="M3 11 12 3.5 21 11M5.5 9.5V20h5v-5.5h3V20h5V9.5"/>',
    W: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M8.5 7.5V5.8A1.8 1.8 0 0 1 10.3 4h3.4a1.8 1.8 0 0 1 1.8 1.8v1.7M3 13h18"/>',
    A: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>',
    E: '<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
    C: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>',
  };
  links.forEach((a) => {
    const paths = icons[a.dataset.key];
    if (paths) a.insertAdjacentHTML("afterbegin", `<svg class="dock-icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`);
  });

  const style = document.createElement("style");
  style.textContent = `
    nav.dock[data-astro-cid-4pg35wjo] { padding: 0.3rem; touch-action: none; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none;
      background: linear-gradient(180deg, rgb(28 35 52 / 76%), rgb(6 8 15 / 83%));
      box-shadow: 0 18px 40px -12px rgb(15 20 32 / 55%), inset 0 0 0 1px rgb(255 255 255 / 14%),
        inset 1px 1px 1px rgb(255 255 255 / 40%), inset -1px -1px 1px rgb(255 255 255 / 28%), inset 0 0 0 100px rgb(255 255 255 / 0%);
      transition: scale 0.35s cubic-bezier(0.34, 1.6, 0.5, 1), translate 0.35s cubic-bezier(0.34, 1.6, 0.5, 1), box-shadow 0.3s ease; }
    /* the whole bar swells and lightens while it is being used (translate keeps it centred) */
    nav.dock.engaged[data-astro-cid-4pg35wjo] { scale: 1.04; translate: 2% 0;
      box-shadow: 0 22px 46px -12px rgb(15 20 32 / 60%), inset 0 0 0 1px rgb(255 255 255 / 22%),
        inset 1px 1px 1px rgb(255 255 255 / 48%), inset -1px -1px 1px rgb(255 255 255 / 34%), inset 0 0 0 100px rgb(255 255 255 / 11%); }
    nav.dock ul { position: relative; gap: 0; }
    nav.dock .dock-meter { display: none; }
    nav.dock ul li a[href], nav.dock ul li a[href]:hover { position: relative; flex-direction: column; justify-content: center; gap: 0.2rem;
      height: 3.5rem; min-width: 4.8rem; padding: 0 0.8rem; background: transparent; color: #fff; font-size: 0.7rem; line-height: 1;
      -webkit-user-drag: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; will-change: transform; transition: none; }
    nav.dock ul li a kbd[data-astro-cid-4pg35wjo] { display: none; }
    nav.dock .dock-icon { width: 1.45rem; height: 1.45rem; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    nav.dock .dock-pill { position: absolute; left: 0; top: 0; z-index: 2; will-change: transform, width, height; border-radius: 999px; pointer-events: none; opacity: 0;
      background: rgb(255 255 255 / 14%); transition: background-color 0.25s, box-shadow 0.25s, opacity 0.25s; }
    nav.dock .dock-pill::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 3px; opacity: 0; transition: opacity 0.25s;
      background: conic-gradient(from 0deg, rgb(255 255 255 / 20%), rgb(110 190 255 / 95%) 35deg, rgb(180 130 255 / 80%) 60deg,
        transparent 95deg, rgb(255 255 255 / 55%) 130deg, rgb(255 190 90 / 90%) 160deg, transparent 195deg,
        rgb(90 255 210 / 60%) 235deg, transparent 265deg, rgb(255 110 170 / 85%) 300deg, rgb(255 225 120 / 80%) 320deg, rgb(255 255 255 / 20%));
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); filter: blur(0.7px); }
    nav.dock.lifted .dock-pill { background: rgb(255 255 255 / 7%);
      box-shadow: 0 10px 28px rgb(0 0 0 / 42%), inset 0 0 0 1px rgb(255 255 255 / 45%), inset 0 2px 4px rgb(255 255 255 / 60%),
        inset 0 -4px 9px rgb(255 255 255 / 28%), inset 7px 0 12px -5px rgb(120 190 255 / 75%), inset -7px 0 12px -5px rgb(255 140 200 / 65%); }
    nav.dock.lifted .dock-pill::before { opacity: 1; }
    @media (max-width: 480px) {
      /* the bar fills the width of the phone and the five items share it evenly (only very narrow phones give the long label extra) */
      nav.dock[data-astro-cid-4pg35wjo] { width: calc(100vw - 1.5rem); max-width: 25rem; box-sizing: border-box; }
      nav.dock ul { width: 100%; display: flex; }
      nav.dock ul li { flex: 1 1 0; min-width: 0; }
      nav.dock ul li a[href], nav.dock ul li a[href]:hover { width: 100%; min-width: 0; padding: 0 0.1rem; font-size: 0.66rem; letter-spacing: -0.01em; white-space: nowrap; box-sizing: border-box; }
    }
    @media (max-width: 360px) {
      nav.dock ul li:nth-child(4) { flex-grow: 1.25; }
      nav.dock ul li a[href], nav.dock ul li a[href]:hover { font-size: 0.62rem; }
    }
    @media (prefers-reduced-motion: reduce) { nav.dock[data-astro-cid-4pg35wjo] { transition: none; } }
  `;
  document.head.append(style);

  const pill = document.createElement("li");
  pill.className = "dock-pill";
  pill.setAttribute("aria-hidden", "true");
  list.append(pill);

  // Edge refraction with a slight colour split. Only Chromium bends a backdrop through an SVG
  // filter; other browsers keep the clear glass capsule and the enlarged icon.
  const bends = !coarse && /Chrome\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#dock-lens)");
  let map = null;
  if (bends) {
    const channel = (name, scale, row) =>
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
       <feColorMatrix type="matrix" values="${row}" result="${name}"/>`;
    // Phones get a single displacement (one pass instead of three), so the bubble can follow a finger at full speed.
    const light = matchMedia("(pointer: coarse)").matches;
    document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="dock-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage result="map" x="0" y="0" preserveAspectRatio="none"/>
        ${light ? `<feDisplacementMap in="SourceGraphic" in2="map" scale="20" xChannelSelector="R" yChannelSelector="G"/>` : `
        ${channel("r", 22, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0")}
        ${channel("g", 20, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0")}
        ${channel("b", 18, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0")}
        <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>
        <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1"/>`}
      </filter></svg>`);
    map = document.querySelector("#dock-lens feImage");
  }
  // Red and green of the map say how far to pull each edge pixel towards the middle.
  const maps = new Map();
  function lensMap(w, h) {
    const key = `${w}x${h}`;
    if (!maps.has(key)) {
      const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
      const context = canvas.getContext("2d");
      const image = context.createImageData(w, h);
      const radius = h / 2, rim = Math.min(15, radius);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x + 0.5 - Math.min(Math.max(x + 0.5, radius), w - radius);
          const dy = y + 0.5 - radius;
          const length = Math.hypot(dx, dy) || 1;
          const bend = Math.max(0, 1 - Math.max(0, radius - length) / rim) ** 2;
          const i = (y * w + x) * 4;
          image.data[i] = 128 - (dx / length) * bend * 127;
          image.data[i + 1] = 128 - (dy / length) * bend * 45; // gentle top and bottom, or the bar edge shows as a blotch
          image.data[i + 2] = 128;
          image.data[i + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);
      maps.set(key, canvas.toDataURL());
    }
    return maps.get(key);
  }

  // The bubble is driven frame by frame: springs for position, width and lift, and a looser one for the
  // jelly stretch, which grows with speed.
  let active = current, lifted = false, dragging = false, leaving = false, timer = 0, frame = 0, last = 0;
  const spot = { x: 0, w: 0, t: 0, s: 0 }, speed = { x: 0, w: 0, t: 0, s: 0 };
  let goal = 0; // where the middle of the bubble is heading
  // offsets ignore the zoom and entrance transforms
  // Measured once (and again on resize), so nothing has to be read from the layout while the bubble moves.
  const layout = new Map();
  function measure() {
    links.forEach((a) => layout.set(a, { x: a.parentElement.offsetLeft, y: a.parentElement.offsetTop, w: a.offsetWidth, h: a.offsetHeight }));
  }
  const box = (link) => { if (!layout.size) measure(); return layout.get(link); };
  const middle = (link) => { const b = box(link); return b.x + b.w / 2; };

  function spring(key, to, stiffness, damping, dt) {
    speed[key] += ((to - spot[key]) * stiffness - speed[key] * damping) * dt;
    spot[key] += speed[key] * dt;
  }
  function paint() {
    pill.style.opacity = active ? "1" : "0";
    if (!active) return;
    const b = box(active);
    const stretch = Math.max(-0.12, spot.s);
    const w = (spot.w + 18 * spot.t) * (1 + stretch);
    const h = (b.h + 30 * spot.t) * (1 - stretch * 0.4);
    pill.style.width = `${w}px`;
    pill.style.height = `${h}px`;
    pill.style.transform = `translate(${spot.x - w / 2}px, ${b.y - (h - b.h) / 2}px)`;
    // icons grow as the bubble passes over them
    links.forEach((a) => {
      const near = Math.max(0, 1 - Math.abs(middle(a) - spot.x) / box(a).w);
      const scale = 1 + 0.24 * Math.max(0, spot.t) * near;
      a.style.transform = scale > 1.002 ? `scale(${scale})` : "";
    });
  }
  function tick(now) {
    const passed = Math.min((now - last) / 1000, 0.05);
    last = now;
    const width = box(active).w, up = lifted ? 1 : 0;
    for (let left = passed; left > 0; left -= 0.004) {
      const dt = Math.min(left, 0.004);
      spring("x", goal, 380, 31, dt);
      spring("w", width, 380, 36, dt);
      spring("t", up, 420, 27, dt);
      spring("s", lifted ? Math.min(Math.abs(speed.x) / 1700, 0.42) : 0, 520, 19, dt);
    }
    const still = Math.abs(goal - spot.x) < 0.2 && Math.abs(speed.x) < 4 && Math.abs(width - spot.w) < 0.2
      && Math.abs(up - spot.t) < 0.003 && Math.abs(speed.t) < 0.03 && Math.abs(spot.s) < 0.003 && Math.abs(speed.s) < 0.03;
    if (still) Object.assign(spot, { x: goal, w: width, t: up, s: 0 });
    paint();
    frame = still ? 0 : requestAnimationFrame(tick);
  }
  function run() {
    if (!active) return paint();
    if (reduced) {
      Object.assign(spot, { x: goal, w: box(active).w, t: 0, s: 0 });
      return paint();
    }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function jump() { // place without animating
    if (active) Object.assign(spot, { x: goal || middle(active), w: box(active).w });
    paint();
  }
  function lift(on) {
    on = on && !reduced;
    if (on === lifted) return;
    lifted = on;
    dock.classList.toggle("lifted", on);
    if (!bends) return;
    if (on && active) {
      const b = box(active);
      map.setAttribute("href", lensMap(b.w + 18, b.h + 30));
    }
    pill.style.backdropFilter = on ? "url(#dock-lens)" : "none";
  }
  // Head for a point (default: the middle of the link), as a lens or as the resting capsule.
  function go(link, x, glass) {
    if (!link) { active = null; lift(false); return paint(); }
    const hidden = !active;
    active = link;
    goal = x === undefined ? middle(link) : x;
    if (hidden) Object.assign(spot, { x: goal, w: box(link).w });
    lift(glass);
    run();
  }
  function engage(on) { dock.classList.toggle("engaged", on && !reduced && !coarse); }
  function rest() {
    clearTimeout(timer);
    engage(false);
    go(current, undefined, false);
  }

  // Pointer position in the list's own pixels (the bar is scaled while engaged).
  const pointerX = (e) => {
    const r = list.getBoundingClientRect();
    return (e.clientX - r.left) * (list.offsetWidth / r.width);
  };
  const nearest = (x) => links.reduce((best, a) => (Math.abs(middle(a) - x) < Math.abs(middle(best) - x) ? a : best));
  function follow(e) {
    clearTimeout(timer);
    const x = pointerX(e);
    const link = nearest(x);
    const half = link.offsetWidth / 2;
    engage(true);
    go(link, Math.min(list.offsetWidth - half, Math.max(half, x)), true);
  }

  // Mouse: the bubble follows the cursor. Mouse or finger: press and drag, let go to open that page.
  let press = null;
  dock.addEventListener("pointerdown", (e) => {
    if (e.button || leaving) return;
    press = { id: e.pointerId, x: e.clientX };
    follow(e);
  });
  dock.addEventListener("pointermove", (e) => {
    if (leaving) return;
    if (press && e.pointerId === press.id) {
      if (!dragging && Math.abs(e.clientX - press.x) >= 6) {
        dragging = true;
        dock.setPointerCapture(e.pointerId);
      }
      if (dragging) follow(e);
    } else if (!press && e.pointerType === "mouse") follow(e);
  });
  dock.addEventListener("pointerleave", (e) => {
    if (leaving || dragging) return;
    press = null;
    if (e.pointerType === "mouse") rest();
  });
  function release(e, cancelled) {
    if (!press || e.pointerId !== press.id) return;
    const dragged = dragging;
    press = null;
    dragging = false;
    if (!dragged) {
      // a plain tap or click: the link opens by itself
      if (e.pointerType !== "mouse" || cancelled) timer = setTimeout(rest, 260);
      return;
    }
    const r = dock.getBoundingClientRect();
    const away = e.clientY < r.top - 80 || e.clientY > r.bottom + 80;
    if (cancelled || away) return rest();
    const chosen = nearest(pointerX(e));
    engage(false);
    go(chosen, undefined, false);
    if (chosen === current) return;
    leaving = true;
    timer = setTimeout(() => chosen.click(), 220);
  }
  // Holding a finger on the dock must not open the browser's link menu
  dock.addEventListener("contextmenu", (e) => e.preventDefault());
  dock.addEventListener("pointerup", (e) => release(e, false));
  dock.addEventListener("pointercancel", (e) => release(e, true));

  links.forEach((a) => {
    a.draggable = false;
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { clearTimeout(timer); engage(true); go(a, undefined, true); } });
    a.addEventListener("click", () => remember(a));
  });
  list.addEventListener("focusout", (e) => { if (!list.contains(e.relatedTarget)) rest(); });

  // On the next page the bubble glides over from where you came (not needed after a drag, it is there already).
  function remember(link) {
    if (leaving) return;
    try { sessionStorage.setItem("dock-from", current ? current.dataset.key : link.dataset.key); } catch {}
  }
  let from = null;
  try {
    from = links.find((a) => a.dataset.key === sessionStorage.getItem("dock-from"));
    sessionStorage.removeItem("dock-from");
  } catch {}

  const gliding = from && current && from !== current && !reduced;
  if (gliding) active = from;
  measure();
  jump();
  if (gliding) requestAnimationFrame(() => requestAnimationFrame(() => {
    go(current, undefined, true);
    timer = setTimeout(rest, 480);
  }));
  else if (current) goal = spot.x;
  window.addEventListener("load", () => { measure(); jump(); });
  new ResizeObserver(() => {
    measure();
    if (!active) return;
    goal = middle(active);
    jump();
  }).observe(list);
  window.addEventListener("pageshow", (e) => { if (e.persisted) { leaving = false; press = null; dragging = false; rest(); } });
})();
