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

  // The row and flags stick to the screen while page scrolling slides the flags sideways.
  const pin = document.createElement("div");
  pin.append(...item.childNodes, view);
  item.append(pin);
  // A very tall item would never pass the fade-in threshold.
  item.classList.remove("reveal");

  if (reduced) {
    view.style.overflowX = "auto";
    return;
  }

  const track = view.firstElementChild;
  let distance = 0, top = 0;
  function update() {
    const passed = top - item.getBoundingClientRect().top;
    track.style.transform = `translateX(${-Math.min(distance, Math.max(0, passed))}px)`;
  }
  // Re-centre only when the window changes, so the row doesn't jump when its hover text opens.
  function place() {
    top = Math.max(90, Math.round((window.innerHeight - pin.offsetHeight) / 2));
    pin.style.top = `${top}px`;
    build();
  }
  function build() {
    distance = Math.max(0, track.offsetWidth - view.clientWidth);
    item.style.height = `${pin.offsetHeight + distance}px`;
    update();
  }
  pin.style.position = "sticky";
  place();
  new ResizeObserver(build).observe(pin);
  window.addEventListener("resize", place);
  document.fonts.ready.then(place);
  window.addEventListener("scroll", update, { passive: true });
})();
