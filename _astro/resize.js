(() => {
  // Portrait photo (Home and About) as a selected layer: drag a handle to resize it inside its frame, let go and it springs back.
  const figure = document.querySelector("main .portrait");
  if (!figure) return;
  const frame = figure.querySelector(".frame");
  const art = frame.querySelector(".art");

  const style = document.createElement("style");
  style.textContent = `
    .portrait .frame { outline: none; background: rgb(15 20 32 / 7%); }
    .photo-box { position: absolute; inset: 0; }
    .photo-box .art { position: absolute; inset: 0; overflow: hidden; }
    .photo-box img { -webkit-user-drag: none; user-select: none; }
    .photo-box::after { content: ""; position: absolute; inset: 0; border: 2px solid var(--ink); pointer-events: none; }
    .photo-box i { position: absolute; z-index: 2; width: 13px; height: 13px; background: #fff; border: 2px solid var(--ink);
      transform: translate(-50%, -50%); touch-action: none; }
    .photo-box i::before { content: ""; position: absolute; inset: -12px; }
    .photo-box i.held { background: #dcff5c; }
    .photo-name, .photo-size { position: absolute; z-index: 1; white-space: nowrap; pointer-events: none; font: 500 0.85rem/1.2 system-ui, sans-serif; }
    .photo-name { left: 0; bottom: calc(100% + 9px); color: var(--ink); }
    .photo-name b { font-weight: 400; opacity: 0.45; margin-right: 0.35rem; }
    .photo-size { left: 50%; top: calc(100% + 11px); transform: translateX(-50%); background: #dcff5c; color: #111; font-weight: 700;
      padding: 0.3rem 0.7rem; border-radius: 7px; }
    .photo-box.back { transition: inset 0.7s cubic-bezier(0.34, 1.75, 0.5, 1); }
    .portrait .photo-hint { display: flex; align-items: center; justify-content: center; gap: 0.5rem; margin-top: 3.2rem; color: var(--muted, #646d7e);
      font: 500 0.72rem/1.2 "IBM Plex Mono", ui-monospace, monospace; letter-spacing: 0.06em; text-transform: uppercase; transition: opacity 0.4s; }
    .portrait .photo-hint svg { width: 1.1rem; height: 1.1rem; flex: none; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .portrait .photo-hint.done { opacity: 0; }
    .portrait figcaption { margin-top: 1.4rem; }
    @media (width <= 860px) { .about-portrait { margin-inline: auto; width: 100%; } }
    @media (prefers-reduced-motion: reduce) { .photo-box.back { transition: none; } }
  `;
  document.head.append(style);

  const box = document.createElement("div");
  box.className = "photo-box";
  frame.querySelectorAll(".h").forEach((el) => el.remove());
  frame.append(box);
  box.append(art);
  box.insertAdjacentHTML("beforeend", `<span class="photo-name" aria-hidden="true"><b>#</b>foto.jpg</span><span class="photo-size" aria-hidden="true"></span>`);
  const badge = box.querySelector(".photo-size");
  const hint = document.createElement("p");
  hint.className = "photo-hint";
  hint.setAttribute("aria-hidden", "true");
  hint.innerHTML = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>Drag the handles to resize';
  frame.after(hint);
  box.addEventListener("pointerdown", (e) => { if (e.target.closest("i")) hint.classList.add("done"); });
  new ResizeObserver(() => (badge.textContent = `${box.offsetWidth} × ${box.offsetHeight}`)).observe(box);

  // x and y say which edges a handle moves: 0 = left/top, 1 = right/bottom, 0.5 = neither
  const cursors = { "0,0": "nwse", "1,1": "nwse", "1,0": "nesw", "0,1": "nesw", "0.5,0": "ns", "0.5,1": "ns", "0,0.5": "ew", "1,0.5": "ew" };
  for (const [key, cursor] of Object.entries(cursors)) {
    const [x, y] = key.split(",").map(Number);
    const handle = document.createElement("i");
    handle.style.cssText = `left:${x * 100}%;top:${y * 100}%;cursor:${cursor}-resize`;
    box.append(handle);
    let drag = null;
    handle.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      // start from wherever it is, even mid-bounce
      const inset = { left: box.offsetLeft, top: box.offsetTop };
      inset.right = frame.clientWidth - inset.left - box.offsetWidth;
      inset.bottom = frame.clientHeight - inset.top - box.offsetHeight;
      drag = { px: e.pageX, py: e.pageY, ...inset };
      box.classList.remove("back");
      handle.classList.add("held");
    });
    handle.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.pageX - drag.px, dy = e.pageY - drag.py;
      // An edge can't leave the frame, and the photo never gets smaller than MIN.
      const MIN = 120;
      const clamp = (value, other, size) => Math.min(Math.max(0, value), size - other - MIN);
      const inset = { ...drag };
      if (x === 0) inset.left = clamp(drag.left + dx, drag.right, frame.clientWidth);
      if (x === 1) inset.right = clamp(drag.right - dx, drag.left, frame.clientWidth);
      if (y === 0) inset.top = clamp(drag.top + dy, drag.bottom, frame.clientHeight);
      if (y === 1) inset.bottom = clamp(drag.bottom - dy, drag.top, frame.clientHeight);
      box.style.inset = `${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px`;
    });
    const release = () => {
      if (!drag) return;
      drag = null;
      handle.classList.remove("held");
      box.classList.add("back");
      box.style.inset = "0px";
    };
    handle.addEventListener("pointerup", release);
    handle.addEventListener("pointercancel", release);
  }
})();
