(() => {
  // The About photo can be resized by dragging its corner handles. Double-click a handle to reset.
  const figure = document.querySelector("main .story-portrait .portrait");
  if (!figure) return;
  const frame = figure.querySelector(".frame");
  const handles = [...frame.querySelectorAll(".h")];

  const style = document.createElement("style");
  style.textContent = `
    /* a wide photo floats over the text instead of stretching the page grid */
    .story-portrait { min-width: 0; position: relative; z-index: 3; }
    .portrait { position: relative; }
    .portrait .frame img { -webkit-user-drag: none; user-select: none; }
    .portrait .frame .h { touch-action: none; z-index: 2; }
    /* a bigger invisible target around each small square */
    .portrait .frame .h::before { content: ""; position: absolute; inset: -14px; }
    .portrait .tl, .portrait .br { cursor: nwse-resize; }
    .portrait .tr, .portrait .bl { cursor: nesw-resize; }
    .portrait-size { position: absolute; left: 50%; bottom: -22px; transform: translateX(-50%); z-index: 1; white-space: nowrap;
      background: #dcff5c; color: #111; font: 700 0.8rem/1.2 system-ui, sans-serif; padding: 0.3rem 0.7rem; border-radius: 7px;
      pointer-events: none; opacity: 0; transition: opacity 0.2s; }
    .portrait:hover .portrait-size, .portrait.resizing .portrait-size { opacity: 1; }
    @media (hover: none) { .portrait-size { opacity: 1; } }
    .portrait figcaption { margin-top: 2.2rem; }
  `;
  document.head.append(style);

  const badge = document.createElement("span");
  badge.className = "portrait-size";
  badge.setAttribute("aria-hidden", "true");
  frame.append(badge);
  new ResizeObserver(() => (badge.textContent = `${frame.offsetWidth} × ${frame.offsetHeight}`)).observe(frame);

  const MIN = 140;
  let x = 0, y = 0, drag = null;
  function apply(w, h) {
    figure.style.width = `${w}px`;
    frame.style.aspectRatio = "auto";
    frame.style.height = `${h}px`;
    figure.style.translate = `${x}px ${y}px`;
  }
  function reset() {
    x = y = 0;
    figure.style.width = figure.style.translate = frame.style.height = frame.style.aspectRatio = "";
  }
  handles.forEach((handle) => {
    handle.title = "Drag to resize, double-click to reset";
    const left = handle.matches(".tl, .bl"), upper = handle.matches(".tl, .tr");
    handle.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      const r = frame.getBoundingClientRect();
      drag = { px: e.pageX, py: e.pageY, w: frame.offsetWidth, h: frame.offsetHeight, x, y, left: r.left };
      figure.classList.add("resizing");
    });
    handle.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.pageX - drag.px, dy = e.pageY - drag.py;
      // Stay inside the screen sideways so the page never scrolls horizontally.
      const room = left ? drag.left + drag.w - 28 : document.documentElement.clientWidth - drag.left - 32;
      const w = Math.round(Math.min(Math.max(MIN, room), Math.max(MIN, drag.w + (left ? -dx : dx))));
      const h = Math.round(Math.min(900, Math.max(MIN, drag.h + (upper ? -dy : dy))));
      // The corner opposite the one being dragged stays put.
      x = left ? drag.x + drag.w - w : drag.x;
      y = upper ? drag.y + drag.h - h : drag.y;
      apply(w, h);
    });
    const stop = () => {
      drag = null;
      figure.classList.remove("resizing");
    };
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
    handle.addEventListener("dblclick", reset);
  });
  // A rotated phone or resized window gets the normal size back.
  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth !== width) reset();
    width = window.innerWidth;
  });
})();
