(() => {
  // Design-tool style selection frame on the project cards, for mouse and keyboard.
  const cards = document.querySelectorAll('a.card[href="/work/escape/"], a.card[href="/work/mapel/"]');
  if (!cards.length) return;

  const style = document.createElement("style");
  style.textContent = `
    .pick { position: absolute; inset: 0; z-index: 2; border: 2px solid var(--ink); pointer-events: none; opacity: 0; transition: opacity 0.2s; }
    .pick i { position: absolute; width: 11px; height: 11px; background: #fff; border: 2px solid var(--ink); transform: translate(-50%, -50%); }
    .pick-name, .pick-size { position: absolute; white-space: nowrap; font: 500 0.85rem/1.2 system-ui, sans-serif; color: var(--ink); }
    .pick-name { left: 0; bottom: calc(100% + 8px); }
    .pick-name b { font-weight: 400; opacity: 0.45; margin-right: 0.35rem; }
    .pick-size { left: 50%; top: calc(100% + 10px); transform: translateX(-50%); background: #dcff5c; color: #111; font-weight: 700; padding: 0.3rem 0.7rem; border-radius: 7px; z-index: 1; }
    a.card:focus-visible .pick { opacity: 1; }
    a.card:focus-visible h3 { text-decoration: underline; text-underline-offset: 0.18em; }
    /* Touch screens have no hover: the card in the middle of the screen (or being pressed) gets the frame */
    a.card.picked .pick, a.card:active .pick { opacity: 1; }
    a.card.picked h3, a.card:active h3 { text-decoration: underline; text-underline-offset: 0.18em; }
    @media (hover: hover) {
      a.card:hover .pick { opacity: 1; }
      a.card:hover h3 { text-decoration: underline; text-underline-offset: 0.18em; }
    }
  `;
  document.head.append(style);

  // corners, then the middle of each side
  const points = [[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]];
  cards.forEach((card) => {
    const media = card.querySelector(".card-media");
    const frame = document.createElement("span");
    frame.className = "pick";
    frame.setAttribute("aria-hidden", "true");
    frame.innerHTML =
      points.map(([x, y]) => `<i style="left:calc(${x}% + ${x / 50 - 1}px * -1);top:calc(${y}% + ${y / 50 - 1}px * -1)"></i>`).join("") +
      `<span class="pick-name"><b>#</b>Project / Cover</span><span class="pick-size"></span>`;
    media.append(frame);
    const size = frame.querySelector(".pick-size");
    new ResizeObserver(() => (size.textContent = `${media.offsetWidth} × ${media.offsetHeight}`)).observe(media);
  });

  if (!matchMedia("(hover: none)").matches || !("IntersectionObserver" in window)) return;
  const watcher = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle("picked", e.isIntersecting)),
    { rootMargin: "-38% 0px -38% 0px" },
  );
  cards.forEach((card) => watcher.observe(card));
})();
