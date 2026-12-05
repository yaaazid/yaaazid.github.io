(() => {
  // Bottom dock as "liquid glass": icons over labels, and a capsule that turns into a lens while it moves.
  const dock = document.querySelector("nav.dock");
  if (!dock) return;
  const list = dock.querySelector("ul");
  const links = [...list.querySelectorAll("a")];
  const current = links.find((a) => a.getAttribute("aria-current") === "page");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    nav.dock[data-astro-cid-4pg35wjo] { padding: 0.3rem; touch-action: none;
      background: linear-gradient(180deg, rgb(28 35 52 / 76%), rgb(6 8 15 / 83%));
      box-shadow: 0 18px 40px -12px rgb(15 20 32 / 55%), inset 0 0 0 1px rgb(255 255 255 / 14%),
        inset 1px 1px 1px rgb(255 255 255 / 40%), inset -1px -1px 1px rgb(255 255 255 / 28%); }
    nav.dock ul { position: relative; gap: 0; }
    nav.dock .dock-meter { display: none; }
    nav.dock ul li a[href], nav.dock ul li a[href]:hover { position: relative; flex-direction: column; justify-content: center; gap: 0.2rem;
      height: 3.5rem; min-width: 4.8rem; padding: 0 0.8rem; background: transparent; color: #fff; font-size: 0.7rem; line-height: 1;
      -webkit-user-drag: none; user-select: none; -webkit-touch-callout: none; transition: transform 0.3s ease; }
    nav.dock ul li a kbd[data-astro-cid-4pg35wjo] { display: none; }
    nav.dock .dock-icon { width: 1.45rem; height: 1.45rem; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    nav.dock.lifted ul li a[href].on { transform: scale(1.14); }
    nav.dock .dock-pill { position: absolute; left: 0; top: 0; z-index: 2; border-radius: 999px; pointer-events: none; opacity: 0;
      background: rgb(255 255 255 / 14%); }
    nav.dock .dock-pill.ready { transition: transform 0.42s cubic-bezier(0.34, 1.35, 0.5, 1), width 0.42s cubic-bezier(0.34, 1.35, 0.5, 1),
      height 0.3s ease, background-color 0.3s, box-shadow 0.3s, opacity 0.25s; }
    nav.dock.dragging .dock-pill.ready { transition: height 0.3s ease, width 0.2s ease, background-color 0.3s, box-shadow 0.3s; }
    nav.dock.lifted .dock-pill { background: rgb(255 255 255 / 5%);
      box-shadow: 0 8px 24px rgb(0 0 0 / 35%), inset 0 0 0 1px rgb(255 255 255 / 35%), inset 0 2px 3px rgb(255 255 255 / 55%),
        inset 0 -3px 6px rgb(255 255 255 / 25%), inset 5px 0 10px -4px rgb(120 190 255 / 55%), inset -5px 0 10px -4px rgb(255 140 200 / 45%); }
    @media (max-width: 480px) {
      nav.dock ul li a[href], nav.dock ul li a[href]:hover { min-width: 3.6rem; padding: 0 0.3rem; font-size: 0.64rem; }
    }
    @media (prefers-reduced-motion: reduce) { nav.dock .dock-pill.ready { transition: none; } }
  `;
  document.head.append(style);

  const pill = document.createElement("li");
  pill.className = "dock-pill";
  pill.setAttribute("aria-hidden", "true");
  list.append(pill);

  // Edge refraction with a slight colour split. Only Chromium bends a backdrop through an SVG
  // filter; other browsers keep the clear glass capsule and the enlarged icon.
  const bends = /Chrome\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#dock-lens)");
  let map = null;
  if (bends) {
    const channel = (name, scale, row) =>
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
       <feColorMatrix type="matrix" values="${row}" result="${name}"/>`;
    document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="dock-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage result="map" x="0" y="0" preserveAspectRatio="none"/>
        ${channel("r", 18, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0")}
        ${channel("g", 15, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0")}
        ${channel("b", 12, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0")}
        <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>
        <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1"/>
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
      const radius = h / 2, rim = Math.min(14, radius);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x + 0.5 - Math.min(Math.max(x + 0.5, radius), w - radius);
          const dy = y + 0.5 - radius;
          const length = Math.hypot(dx, dy) || 1;
          const bend = Math.max(0, 1 - Math.max(0, radius - length) / rim) ** 2;
          const i = (y * w + x) * 4;
          image.data[i] = 128 - (dx / length) * bend * 127;
          image.data[i + 1] = 128 - (dy / length) * bend * 127;
          image.data[i + 2] = 128;
          image.data[i + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);
      maps.set(key, canvas.toDataURL());
    }
    return maps.get(key);
  }

  let active = current, lifted = false, dragging = false, timer = 0;
  // offsets ignore the press, zoom and entrance transforms
  const box = (link) => ({ x: link.parentElement.offsetLeft, y: link.parentElement.offsetTop, w: link.offsetWidth, h: link.offsetHeight });
  function draw(x) {
    links.forEach((a) => a.classList.toggle("on", a === active));
    pill.style.opacity = active ? "1" : "0";
    if (!active) return;
    const b = box(active);
    const w = b.w + (lifted ? 14 : 0), h = b.h + (lifted ? 22 : 0);
    const left = (x === undefined ? b.x + b.w / 2 : x) - w / 2;
    pill.style.width = `${w}px`;
    pill.style.height = `${h}px`;
    pill.style.transform = `translate(${left}px, ${b.y - (h - b.h) / 2}px)`;
    if (map && lifted) {
      map.setAttribute("href", lensMap(w, h));
      map.setAttribute("width", w);
      map.setAttribute("height", h);
    }
  }
  function lift(on) {
    lifted = on && !reduced;
    dock.classList.toggle("lifted", lifted);
    if (bends) pill.style.backdropFilter = lifted ? "url(#dock-lens)" : "none";
  }
  // Lift into a lens and travel. It stays a lens over other pages and settles only on the current one.
  function move(link) {
    if (link === active) return;
    active = link;
    clearTimeout(timer);
    lift(!!link);
    draw();
    if (link === current) timer = setTimeout(() => { lift(false); draw(); }, 480);
  }

  links.forEach((a) => {
    a.draggable = false;
    a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") move(a); });
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) move(a); });
    a.addEventListener("click", () => remember(a));
  });
  list.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") move(current); });
  list.addEventListener("focusout", (e) => { if (!list.contains(e.relatedTarget)) move(current); });

  // Touch: slide a finger along the dock to carry the lens, let go to open that page.
  let startX = null;
  const linkAt = (x) => links.reduce((best, a) => {
    const d = (el) => { const r = el.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - x); };
    return d(a) < d(best) ? a : best;
  });
  list.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") startX = e.clientX; });
  list.addEventListener("pointermove", (e) => {
    if (startX === null || (!dragging && Math.abs(e.clientX - startX) < 8)) return;
    if (!dragging) {
      dragging = true;
      clearTimeout(timer);
      list.setPointerCapture(e.pointerId);
      dock.classList.add("dragging");
      lift(true);
    }
    active = linkAt(e.clientX);
    const r = list.getBoundingClientRect();
    const half = active.offsetWidth / 2;
    draw(Math.min(list.offsetWidth - half, Math.max(half, e.clientX - r.left)));
  });
  function release(open) {
    startX = null;
    if (!dragging) return;
    dragging = false;
    dock.classList.remove("dragging");
    lift(false);
    const chosen = active;
    if (!open) active = current;
    draw();
    if (open && chosen !== current) chosen.click();
  }
  list.addEventListener("pointerup", () => release(true));
  list.addEventListener("pointercancel", () => release(false));

  // On the next page the lens glides over from where you came.
  function remember(link) {
    try { sessionStorage.setItem("dock-from", current ? current.dataset.key : link.dataset.key); } catch {}
  }
  let from = null;
  try {
    from = links.find((a) => a.dataset.key === sessionStorage.getItem("dock-from"));
    sessionStorage.removeItem("dock-from");
  } catch {}

  if (from && current && from !== current) active = from;
  draw();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    pill.classList.add("ready");
    if (active !== current) move(current);
  }));
  new ResizeObserver(() => draw()).observe(list);
})();
