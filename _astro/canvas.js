(() => {
  if (window.top !== window) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = 1280, H = 800;
  const PAGES = [
    { t: "Home", img: "home", href: "/", x: 0, y: 0 },
    { t: "Work", img: "work", href: "/work/", x: 1440, y: 0 },
    { t: "About", img: "about", href: "/about/", x: 2880, y: 0 },
    { t: "Experiences", img: "journal", href: "/journal/", x: 720, y: 1000 },
    { t: "Contact", img: "contact", href: "/contact/", x: 2160, y: 1000 },
  ];
  const BX = 0, BY = -70, BW = 2880 + W, BH = 1000 + H + 70;

  const style = document.createElement("style");
  style.textContent = `
    .cv { position: fixed; inset: 0; z-index: 1900; display: none; overflow: hidden; background-color: #e9ecf2; background-image: radial-gradient(#c3c9d6 1.2px, transparent 1.3px); background-size: 28px 28px; cursor: grab; touch-action: none; opacity: 0; transition: opacity .25s; }
    .cv.open { display: block; }
    .cv.show { opacity: 1; }
    .cv.drag { cursor: grabbing; }
    .cv-world { position: absolute; left: 0; top: 0; transform-origin: 0 0; will-change: transform; }
    .cv-world.ease { transition: transform .4s cubic-bezier(.65, 0, .35, 1); }
    .cv-frame { position: absolute; width: ${W}px; height: ${H}px; border-radius: 18px; background: #f7f8fa; box-shadow: 0 30px 70px -20px rgb(15 20 32 / 35%), 0 0 0 1px rgb(15 20 32 / 8%); cursor: pointer; overflow: hidden; contain: strict; }
    .cv-frame img { width: ${W}px; height: ${H}px; display: block; pointer-events: none; user-select: none; -webkit-user-drag: none; }
    .cv-frame:hover { box-shadow: 0 30px 70px -20px rgb(15 20 32 / 35%), 0 0 0 6px #2455e6; }
    .cv-frame.cur { box-shadow: 0 30px 70px -20px rgb(15 20 32 / 35%), 0 0 0 4px #2455e6; }
    .cv-label { position: absolute; width: ${W}px; font: 500 38px/1 -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, system-ui, sans-serif; color: #4a5266; white-space: nowrap; }
    .cv-label.cur { color: #2455e6; }
    .cv-bar { position: fixed; left: 50%; bottom: 1.4rem; z-index: 1910; transform: translateX(-50%); display: none; align-items: center; gap: .3rem; padding: .35rem; border-radius: 999px; background: rgb(255 255 255 / 80%); backdrop-filter: blur(18px) saturate(1.5); -webkit-backdrop-filter: blur(18px) saturate(1.5); border: 1px solid rgb(255 255 255 / 70%); box-shadow: 0 14px 40px -10px rgb(15 20 32 / 35%), 0 0 0 1px rgb(15 20 32 / 8%); font-size: .9rem; color: #0f1420; }
    .cv-bar.open { display: flex; }
    .cv-bar button { font: inherit; color: inherit; background: transparent; border: 0; border-radius: 999px; padding: .5rem .9rem; cursor: pointer; }
    .cv-bar button:hover { background: rgb(15 20 32 / 8%); }
    .cv-bar .pct { min-width: 3.4rem; text-align: center; font: .8rem "IBM Plex Mono", ui-monospace, monospace; opacity: .75; }
    .cv-bar .sep { width: 1px; height: 1.2rem; background: #d3d8e1; margin: 0 .2rem; }
    .cv-trigger { display: inline-flex; align-items: center; justify-content: center; width: 2.2rem; height: 2.2rem; margin-right: .5rem; padding: 0; color: #0f1420; background: rgb(255 255 255 / 55%); border: 1px solid #d3d8e1; border-radius: 999px; cursor: pointer; }
    .cv-trigger:hover { border-color: #2455e6; }
    .cv-trigger svg { width: 16px; height: 16px; opacity: .7; }
    @media (hover: none), (pointer: coarse), (max-width: 800px) { .cv-trigger { display: none; } }
    @media (prefers-reduced-motion: reduce) { .cv, .cv-world.ease { transition: none; } }
  `;
  document.head.append(style);

  const root = document.createElement("div");
  root.className = "cv";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Site canvas: all pages");
  const world = document.createElement("div");
  world.className = "cv-world";
  root.append(world);
  const bar = document.createElement("div");
  bar.className = "cv-bar";
  bar.innerHTML = `<button type="button" data-a="out" aria-label="Zoom out">−</button><span class="pct" aria-live="polite"></span><button type="button" data-a="in" aria-label="Zoom in">+</button><span class="sep"></span><button type="button" data-a="fit">Fit</button><button type="button" data-a="close">Close · Esc</button>`;
  document.body.append(root, bar);
  const pct = bar.querySelector(".pct");

  let s = 1, x = 0, y = 0, prevFocus = null, busy = false;
  const apply = () => {
    world.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    pct.textContent = Math.round(s * 100) + "%";
  };
  const fitBox = (bx, by, bw, bh, pad) => {
    const vw = innerWidth, vh = innerHeight - 90;
    const k = Math.min((vw - pad * 2) / bw, (vh - pad * 2) / bh);
    return { s: k, x: (vw - bw * k) / 2 - bx * k, y: (vh - bh * k) / 2 - by * k + 10 };
  };
  const fit = () => { const f = fitBox(BX, BY, BW, BH, 40); s = f.s; x = f.x; y = f.y; apply(); };
  const zoomAt = (k, cx, cy) => {
    const n = Math.min(1.2, Math.max(0.12, s * k)); k = n / s;
    x = cx - (cx - x) * k; y = cy - (cy - y) * k; s = n; apply();
  };

  const here = location.pathname.replace(/index\.html$/, "");
  function open() {
    if (root.classList.contains("open")) return;
    prevFocus = document.activeElement;
    world.textContent = "";
    PAGES.forEach((p) => {
      const cur = p.href === here;
      const l = document.createElement("div");
      l.className = "cv-label" + (cur ? " cur" : "");
      l.style.cssText = `left:${p.x}px;top:${p.y - 56}px`;
      l.textContent = p.t;
      const f = document.createElement("div");
      f.className = "cv-frame" + (cur ? " cur" : "");
      f.style.cssText = `left:${p.x}px;top:${p.y}px`;
      f.dataset.href = p.href;
      f.setAttribute("role", "link");
      f.setAttribute("aria-label", p.t);
      f.tabIndex = 0;
      const im = document.createElement("img");
      im.src = `/media/canvas/${p.img}.webp`; im.alt = ""; im.width = W; im.height = H; im.draggable = false; im.decoding = "async";
      f.append(im);
      world.append(l, f);
    });
    root.classList.add("open");
    bar.classList.add("open");
    fit();
    // start slightly zoomed in, then settle to fit
    const end = { s, x, y };
    if (!reduce) {
      world.classList.remove("ease");
      s = end.s * 1.25; x = innerWidth / 2 - (innerWidth / 2 - end.x) * 1.25; y = innerHeight / 2 - (innerHeight / 2 - end.y) * 1.25; apply();
      requestAnimationFrame(() => requestAnimationFrame(() => { world.classList.add("ease"); s = end.s; x = end.x; y = end.y; apply(); setTimeout(() => world.classList.remove("ease"), 450); }));
    }
    requestAnimationFrame(() => root.classList.add("show"));
    root.tabIndex = -1; root.focus({ preventScroll: true });
  }
  function close(restore = true) {
    if (!root.classList.contains("open")) return;
    root.classList.remove("show");
    bar.classList.remove("open");
    setTimeout(() => { root.classList.remove("open"); world.textContent = ""; }, reduce ? 0 : 260);
    if (restore && prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
  }
  function go(frame) {
    const href = frame.dataset.href;
    if (busy) return;
    if (href === here) { close(); return; }
    busy = true;
    const p = PAGES.find((q) => q.href === href);
    const f = fitBox(p.x, p.y, W, H, 0);
    world.classList.add("ease");
    s = f.s; x = f.x; y = f.y; apply();
    bar.classList.remove("open");
    setTimeout(() => {
      busy = false; close(false);
      const dock = document.querySelector(`nav.dock a[href="${href}"]`);
      if (dock) dock.click(); else location.href = href;
    }, reduce ? 0 : 380);
  }

  // pan + click
  let down = null;
  root.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    down = { px: e.clientX, py: e.clientY, x, y, moved: false, target: e.target.closest(".cv-frame") };
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - down.px, dy = e.clientY - down.py;
    if (!down.moved && Math.hypot(dx, dy) > 5) { down.moved = true; root.classList.add("drag"); world.classList.remove("ease"); }
    if (down.moved) { x = down.x + dx; y = down.y + dy; apply(); }
  });
  const up = () => {
    if (!down) return;
    const d = down; down = null; root.classList.remove("drag");
    if (!d.moved && d.target) go(d.target);
  };
  root.addEventListener("pointerup", up);
  root.addEventListener("pointercancel", () => { down = null; root.classList.remove("drag"); });
  root.addEventListener("wheel", (e) => {
    e.preventDefault();
    world.classList.remove("ease");
    zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  }, { passive: false });
  root.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("cv-frame")) { e.preventDefault(); go(e.target); }
  });
  bar.addEventListener("click", (e) => {
    const a = e.target.closest("button")?.dataset.a;
    if (!a) return;
    world.classList.add("ease"); setTimeout(() => world.classList.remove("ease"), 450);
    const cx = innerWidth / 2, cy = (innerHeight - 90) / 2;
    if (a === "in") zoomAt(1.3, cx, cy);
    else if (a === "out") zoomAt(1 / 1.3, cx, cy);
    else if (a === "fit") fit();
    else if (a === "close") close();
  });
  addEventListener("resize", () => { if (root.classList.contains("open") && !busy) fit(); });
  addEventListener("keydown", (e) => {
    const open_ = root.classList.contains("open");
    if (open_ && e.key === "Escape") { e.preventDefault(); close(); return; }
    if (open_ && (e.key === "+" || e.key === "=")) bar.querySelector('[data-a="in"]').click();
    if (open_ && e.key === "-") bar.querySelector('[data-a="out"]').click();
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key.toLowerCase() === "z") { e.preventDefault(); open_ ? close() : open(); }
  });
  addEventListener("open-canvas", open);

  const mount = () => {
    const h = document.querySelector(".pal-end");
    const anchor = h && h.querySelector(".pal-trigger");
    if (!h || !anchor) return false;
    const b = document.createElement("button");
    b.type = "button"; b.className = "cv-trigger"; b.setAttribute("aria-label", "Zoom out to canvas (Z)"); b.title = "Canvas view (Z)";
    b.innerHTML = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="2.5" width="6" height="6" rx="1.3"/><rect x="11.5" y="2.5" width="6" height="6" rx="1.3"/><rect x="2.5" y="11.5" width="6" height="6" rx="1.3"/><rect x="11.5" y="11.5" width="6" height="6" rx="1.3"/></svg>`;
    b.addEventListener("click", open);
    h.insertBefore(b, anchor);
    return true;
  };
  if (!mount()) addEventListener("load", mount);
})();
