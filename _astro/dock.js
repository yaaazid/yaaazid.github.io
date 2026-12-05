(() => {
  // One capsule in the bottom dock that slides to whatever is hovered, then back to the current page.
  const dock = document.querySelector("nav.dock");
  if (!dock) return;
  const list = dock.querySelector("ul");
  const links = [...list.querySelectorAll("a")];
  const current = links.find((a) => a.getAttribute("aria-current") === "page");

  const style = document.createElement("style");
  style.textContent = `
    nav.dock ul { position: relative; }
    nav.dock .dock-pill { position: absolute; left: 0; top: 0; border-radius: 999px; background: var(--paper); opacity: 0; pointer-events: none; }
    nav.dock .dock-pill.ready { transition: transform 0.45s cubic-bezier(0.34, 1.3, 0.5, 1), width 0.45s cubic-bezier(0.34, 1.3, 0.5, 1), opacity 0.25s; }
    nav.dock ul li a[href] { position: relative; z-index: 1; background: transparent; color: color-mix(in srgb, var(--paper) 72%, transparent); }
    nav.dock ul li a[href]:hover { background: transparent; color: var(--paper); }
    nav.dock ul li a[href].on { color: var(--ink); }
    @media (prefers-reduced-motion: reduce) { nav.dock .dock-pill.ready { transition: none; } }
  `;
  document.head.append(style);

  const pill = document.createElement("li");
  pill.className = "dock-pill";
  pill.setAttribute("aria-hidden", "true");
  list.append(pill);

  let active = current;
  function move(link) {
    active = link;
    links.forEach((a) => a.classList.toggle("on", a === link));
    pill.style.opacity = link ? "1" : "0";
    if (!link) return;
    // offsets ignore the press and entrance transforms
    const item = link.parentElement;
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.height = `${link.offsetHeight}px`;
    pill.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`;
  }
  links.forEach((a) => {
    a.addEventListener("pointerenter", () => move(a));
    a.addEventListener("focus", () => move(a));
  });
  list.addEventListener("pointerleave", () => move(current));
  list.addEventListener("focusout", (e) => {
    if (!list.contains(e.relatedTarget)) move(current);
  });

  move(current);
  // Animate only after the first placement, and follow size changes (fonts, rotation).
  requestAnimationFrame(() => requestAnimationFrame(() => pill.classList.add("ready")));
  new ResizeObserver(() => move(active)).observe(list);
})();
