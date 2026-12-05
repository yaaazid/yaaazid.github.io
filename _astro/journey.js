(() => {
  // Fill in: name, date, story, photo (e.g. "/media/trip-malaysia.jpg")
  // by: how you got there: "plane" (default), "bus", "train", "ship" or "car"
  // Icons are Noto Emoji (Apache 2.0, see /media/emoji-LICENSE.txt) so every device shows the same ones.
  const vehicles = ["plane", "bus", "train", "ship", "car"];
  const countries = [
    { name: "Malaysia", date: "", story: "", photo: "" },
    { name: "China", date: "", story: "", photo: "", by: "plane" },
    { name: "Egypt", date: "", story: "", photo: "", by: "plane" },
    { name: "Morocco", date: "", story: "", photo: "", by: "plane" },
    { name: "Netherlands", date: "", story: "", photo: "", by: "plane" },
    { name: "Belgium", date: "", story: "", photo: "", by: "bus" },
    { name: "Germany", date: "", story: "", photo: "", by: "bus" },
    { name: "Czech Republic", date: "", story: "", photo: "", by: "bus" },
    { name: "Austria", date: "", story: "", photo: "", by: "bus" },
    { name: "Slovakia", date: "", story: "", photo: "", by: "bus" },
    { name: "Hungary", date: "", story: "", photo: "", by: "bus" },
    { name: "Serbia", date: "", story: "", photo: "", by: "bus" },
    { name: "Bulgaria", date: "", story: "", photo: "", by: "bus" },
    { name: "Turkey", date: "", story: "", photo: "", by: "bus" },
    { name: "Saudi Arabia", date: "", story: "", photo: "", by: "plane" },
    { name: "Nepal", date: "", story: "", photo: "", by: "plane" },
    { name: "Thailand", date: "", story: "", photo: "", by: "plane" },
    { name: "Laos", date: "", story: "", photo: "", by: "train" },
    { name: "Vietnam", date: "", story: "", photo: "", by: "bus" },
    { name: "Hong Kong", date: "", story: "", photo: "", by: "plane" },
    { name: "Macau", date: "", story: "", photo: "", by: "plane" },
  ];
  const heading = [...document.querySelectorAll("main h2")].find((h) => h.textContent.trim() === "IT Training");
  if (!heading) return;

  const style = document.createElement("style");
  style.textContent = `
    .journey { margin-top: 2.5rem; }
    .journey > h2 { margin: 0.5rem 0 3.5rem; font-size: clamp(2.2rem, 5vw, 3.8rem); }
    .journey-map { position: relative; display: grid; gap: 5rem; max-width: 680px; margin: 0 auto; }
    .journey-map svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
    .journey-stop { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem; align-items: center; }
    .journey-stop:nth-of-type(even) .journey-photo { order: 2; }
    .journey-photo { position: relative; aspect-ratio: 4 / 3; border-radius: 12px; overflow: hidden; background: var(--paper-2, #e2e6ec); border: 1px solid var(--line); display: grid; place-items: center; }
    .journey-photo img { width: 100%; height: 100%; object-fit: cover; }
    .journey-text h3 { margin: 0.4rem 0; font-size: clamp(1.6rem, 3vw, 2.2rem); }
    .journey-text p { margin: 0; max-width: 34ch; }
    .journey-stop[hidden] { display: none; }
    .journey-more { display: block; margin: 3.5rem auto 0; padding: 0.8rem 1.4rem; border: 1px solid var(--line); border-radius: 999px; background: var(--paper-2, #e2e6ec); color: inherit; font: inherit; cursor: pointer; }
    .journey-more:hover { border-color: var(--accent); }
    @media (max-width: 640px) {
      .journey-stop { grid-template-columns: minmax(0, 240px); justify-content: center; justify-items: stretch; gap: 0.8rem; text-align: center; }
      .journey-stop:nth-of-type(even) .journey-photo { order: 0; }
      .journey-map { gap: 4rem; }
    }
  `;
  document.head.append(style);

  const section = document.createElement("section");
  section.className = "journey";
  section.innerHTML = `
    <p class="label">Backpacking</p>
    <h2 class="serif">Places I've been</h2>
    <div class="journey-map">
      <svg aria-hidden="true">
        <path class="todo" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity="0.6"></path>
        <g class="done" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"></g>
        <image class="arrow" x="-16" y="-16" width="32" height="32"></image>
      </svg>
      ${countries.map((c, i) => `
        <article class="journey-stop">
          <div class="journey-photo">${c.photo ? `<img src="${c.photo}" alt="${c.name}">` : `<span class="mono muted">photo</span>`}</div>
          <div class="journey-text">
            <p class="mono muted">${String(i + 1).padStart(2, "0")}${c.date ? ` · ${c.date}` : ""}</p>
            <h3 class="serif">${c.name}</h3>
            ${c.story ? `<p>${c.story}</p>` : ""}
          </div>
        </article>`).join("")}
    </div>
    <button type="button" class="journey-more" aria-expanded="false"></button>`;
  heading.before(section);

  // Only the first few show until asked, so the sections below stay reachable.
  const FIRST = 4;
  const stops = [...section.querySelectorAll(".journey-stop")];
  const more = section.querySelector(".journey-more");
  let open = false;
  function toggle() {
    stops.forEach((el, i) => (el.hidden = !open && i >= FIRST));
    more.textContent = open ? "Show less" : `Show all ${countries.length} countries`;
    more.setAttribute("aria-expanded", String(open));
  }
  more.hidden = countries.length <= FIRST;
  more.addEventListener("click", () => {
    const before = more.getBoundingClientRect().top;
    open = !open;
    toggle();
    // Closing removes a lot of height above the button, so keep it where it was.
    if (!open) window.scrollBy({ top: more.getBoundingClientRect().top - before, behavior: "instant" });
  });
  toggle();

  const map = section.querySelector(".journey-map");
  const [todo, done, arrow] = [".todo", ".done", ".arrow"].map((s) => map.querySelector(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let legs = [], total = 0, target = 0, current = 0, frame = 0;

  // Route runs from the bottom of each photo to the top of the next one.
  function build() {
    const base = map.getBoundingClientRect();
    const boxes = [...map.querySelectorAll(".journey-stop:not([hidden]) .journey-photo")].map((el) => {
      const r = el.getBoundingClientRect();
      // On narrow screens the text sits under the photo, so leave from below the text.
      const end = window.innerWidth <= 640 ? el.parentElement.getBoundingClientRect().bottom : r.bottom;
      return { x: r.left - base.left + r.width / 2, top: r.top - base.top, bottom: end - base.top };
    });
    let d = "";
    const parts = [];
    for (let i = 0; i < boxes.length - 1; i++) {
      const a = boxes[i], b = boxes[i + 1];
      const y1 = a.bottom + 10, y2 = b.top - 20, mid = (y1 + y2) / 2;
      parts.push(`M ${a.x} ${y1} C ${a.x} ${mid + (y2 - y1) * 0.4}, ${b.x} ${mid - (y2 - y1) * 0.4}, ${b.x} ${y2}`);
      d += parts[i] + " ";
    }
    todo.setAttribute("d", d);
    let start = 0;
    done.replaceChildren();
    legs = parts.map((part) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", part);
      done.append(path);
      const leg = { path, start, length: path.getTotalLength() };
      path.style.strokeDasharray = `${leg.length} ${leg.length}`;
      start += leg.length;
      return leg;
    });
    total = todo.getTotalLength();
    current = Math.min(current, total);
    update();
  }

  // The arrow stays level with the middle of the screen.
  function update() {
    const y = window.innerHeight * 0.55 - map.getBoundingClientRect().top;
    let lo = 0, hi = total;
    for (let i = 0; i < 18; i++) {
      const m = (lo + hi) / 2;
      if (todo.getPointAtLength(m).y < y) lo = m;
      else hi = m;
    }
    target = lo;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function draw() {
    current += (target - current) * (reduced ? 1 : 0.14);
    const p = todo.getPointAtLength(current);
    const q = todo.getPointAtLength(Math.min(total, current + 4));
    const o = todo.getPointAtLength(Math.max(0, current - 4));
    // The leg under the marker decides the vehicle, named on the country it leads to.
    const leg = legs.findIndex((l) => current <= l.start + l.length);
    const by = countries[(leg < 0 ? legs.length - 1 : leg) + 1]?.by || "plane";
    const icon = `/media/emoji-${vehicles.includes(by) ? by : "plane"}.svg`;
    if (arrow.getAttribute("href") !== icon) arrow.setAttribute("href", icon);
    const angle = (Math.atan2(q.y - o.y, q.x - o.x) * 180) / Math.PI;
    arrow.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${by === "plane" ? angle + 45 : 0})`);
    for (const leg of legs) {
      const shown = Math.min(leg.length, Math.max(0, current - leg.start));
      leg.path.style.strokeDashoffset = leg.length - shown;
      leg.path.style.visibility = shown ? "visible" : "hidden";
    }
    frame = Math.abs(target - current) > 0.5 ? requestAnimationFrame(draw) : 0;
  }

  new ResizeObserver(build).observe(map);
  window.addEventListener("scroll", update, { passive: true });
})();
