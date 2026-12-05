(() => {
  // Flag images are from flag-icons (MIT, see /media/flags/LICENSE.txt). Order follows the route.
  const flags = [
    ["my", "Malaysia"], ["cn", "China"], ["eg", "Egypt"], ["ma", "Morocco"], ["nl", "Netherlands"],
    ["be", "Belgium"], ["de", "Germany"], ["cz", "Czech Republic"], ["at", "Austria"], ["sk", "Slovakia"],
    ["hu", "Hungary"], ["rs", "Serbia"], ["bg", "Bulgaria"], ["tr", "Turkey"], ["sa", "Saudi Arabia"],
    ["np", "Nepal"], ["th", "Thailand"], ["la", "Laos"], ["vn", "Vietnam"], ["hk", "Hong Kong"], ["mo", "Macau"],
  ];
  const title = [...document.querySelectorAll("main .articles h3")].find((h) => h.textContent.startsWith("Backpacking across"));
  if (!title) return;
  const item = title.closest("li");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const style = document.createElement("style");
  style.textContent = `
    .flags-view { overflow: hidden; padding: 0.25rem 0 1.75rem; }
    .flags-track { display: flex; gap: 1.5rem; width: max-content; margin: 0; padding: 0; list-style: none; }
    .flags-track li { width: 140px; border: 0; padding: 0; }
    .flags-track img { display: block; width: 100%; aspect-ratio: 4 / 3; border-radius: 8px; border: 1px solid var(--line); }
    .flags-track span { display: block; margin-top: 0.5rem; }
    @media (max-width: 640px) { .flags-track { gap: 1rem; } .flags-track li { width: 112px; } }
  `;
  document.head.append(style);

  const view = document.createElement("div");
  view.className = "flags-view";
  view.innerHTML = `<ul class="flags-track" aria-label="Countries visited">${flags
    .map(([code, name]) => `<li><img src="/media/flags/${code}.svg" alt="" width="140" height="105"><span class="mono muted">${name}</span></li>`)
    .join("")}</ul>`;

  item.append(view);

  if (reduced) {
    view.style.overflowX = "auto";
    return;
  }

  // The list and everything after it stick together while page scrolling slides the
  // flags sideways. The browser holds them still itself (CSS sticky), so nothing shakes.
  const list = item.parentElement;
  const holder = document.createElement("div");
  const stage = document.createElement("div");
  list.before(holder);
  list.style.marginTop = "0";
  while (holder.nextSibling) stage.append(holder.nextSibling);
  // Room to stay stuck. A spacer lets the holder follow the stage's height on its own.
  const spacer = document.createElement("div");
  holder.append(stage, spacer);
  stage.style.display = "flow-root";
  stage.style.position = "sticky";

  const track = view.firstElementChild;
  let distance = 0, top = 0;
  function update() {
    const passed = top - holder.getBoundingClientRect().top;
    track.style.transform = `translateX(${-Math.min(distance, Math.max(0, passed))}px)`;
  }
  // Re-placed only when the window changes, so rows don't jump when hover text opens.
  function place() {
    // Below the navbar, or higher if needed to keep the flags above the dock.
    top = Math.min(90, window.innerHeight - list.offsetHeight - 90);
    stage.style.top = `${top}px`;
    build();
  }
  function build() {
    distance = Math.max(0, track.offsetWidth - view.clientWidth);
    spacer.style.height = `${distance}px`;
    update();
  }
  place();
  new ResizeObserver(build).observe(list);
  // Phone toolbars change only the height while scrolling; re-placing then would jump.
  let width = window.innerWidth, height = window.innerHeight;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 150) return;
    width = window.innerWidth;
    height = window.innerHeight;
    place();
  });
  window.addEventListener("load", place);
  document.fonts.ready.then(place);
  window.addEventListener("scroll", update, { passive: true });
})();
