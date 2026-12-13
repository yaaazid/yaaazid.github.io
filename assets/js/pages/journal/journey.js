(() => {
  // Fill in: name, date, story, photo (e.g. "/media/trip/malaysia.webp")
  // by: how you got there: "plane" (default), "bus", "train", "ship" or "car"
  // Icons are Noto Emoji (Apache 2.0, see /media/emoji/LICENSE.txt) so every device shows the same ones.
  // Add time: "6 h" to a country to show how long it took to get there. The distance is worked out from the places.
  const places = { Malaysia: [101.7, 3.1], China: [104, 35], Egypt: [30.5, 28.5], Morocco: [-6.5, 32], Netherlands: [5, 52.2], Belgium: [4.6, 50.6], Germany: [10.4, 51], "Czech Republic": [15.5, 49.8], Austria: [14.5, 47.5], Slovakia: [19.5, 48.7], Hungary: [19.3, 47.2], Serbia: [20.8, 44], Bulgaria: [25, 42.7], Turkey: [34, 39], "Saudi Arabia": [44, 24], Nepal: [84, 28.3], Thailand: [101, 15.5], Laos: [103.8, 18.5], Vietnam: [106.2, 16.5], "Hong Kong": [114.2, 22.3], Macau: [113.5, 22.1] };
  const km = (a, b) => {
    if (!a || !b) return 0;
    const r = (d) => (d * Math.PI) / 180, [x1, y1] = a, [x2, y2] = b;
    const h = Math.sin(r(y2 - y1) / 2) ** 2 + Math.cos(r(y1)) * Math.cos(r(y2)) * Math.sin(r(x2 - x1) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  };
  const vehicles = ["plane", "bus", "train", "ship", "car"];
  const countries = [
    { name: "Malaysia", date: "", story: "", photo: "/media/trip/malaysia.webp" },
    { name: "China", date: "", story: "", photo: "", by: "plane" },
    { name: "Egypt", date: "", story: "", photo: "/media/trip/egypt.webp", by: "plane" },
    { name: "Morocco", date: "", story: "", photo: "/media/trip/morocco.webp", by: "plane" },
    { name: "Netherlands", date: "", story: "", photo: "/media/trip/netherlands.webp", by: "plane" },
    { name: "Belgium", date: "", story: "", photo: "/media/trip/belgium.webp", by: "bus" },
    { name: "Germany", date: "", story: "", photo: "/media/trip/germany.webp", by: "bus" },
    { name: "Czech Republic", date: "", story: "", photo: "/media/trip/czech-republic.webp", by: "bus" },
    { name: "Austria", date: "", story: "", photo: "/media/trip/austria.webp", by: "bus" },
    { name: "Slovakia", date: "", story: "", photo: "/media/trip/slovakia.webp", by: "bus" },
    { name: "Hungary", date: "", story: "", photo: "/media/trip/hungary.webp", by: "bus" },
    { name: "Serbia", date: "", story: "", photo: "/media/trip/serbia.webp", by: "bus" },
    { name: "Bulgaria", date: "", story: "", photo: "/media/trip/bulgaria.webp", by: "bus" },
    { name: "Turkey", date: "", story: "", photo: "/media/trip/turkey.webp", by: "bus" },
    { name: "Saudi Arabia", date: "", story: "", photo: "/media/trip/saudi-arabia.webp", by: "plane" },
    { name: "Nepal", date: "", story: "", photo: "/media/trip/nepal.webp", by: "plane" },
    { name: "Thailand", date: "", story: "", photo: "/media/trip/thailand.webp", by: "plane" },
    { name: "Laos", date: "", story: "", photo: "/media/trip/laos.webp", by: "train" },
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
    .journey-map { position: relative; display: grid; gap: 7rem; }
    .journey-map svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
    /* cards zig-zag: left, right, left ... like screens on a prototype canvas */
    .journey-stop { display: grid; grid-template-columns: minmax(0, 1fr) 240px; width: min(480px, 64%); background: #fff; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }
    .journey-stop:nth-of-type(odd) { justify-self: start; }
    .journey-stop:nth-of-type(even) { justify-self: end; }
    .journey-photo { position: relative; order: 2; aspect-ratio: 4 / 3; background: var(--paper-2, #e2e6ec); display: grid; place-items: center; }
    .journey-photo img { width: 100%; height: 100%; object-fit: cover; }
    .journey-photo:has(img[alt="Austria"]), .journey-photo:has(img[alt="Slovakia"]) { overflow: hidden; }
    .journey-photo img[alt="Austria"], .journey-photo img[alt="Slovakia"] { position: absolute; left: 0; top: 0; height: 136%; object-position: 50% 0; }
    .journey-text { display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; padding: 1.1rem 1.3rem; }
    .journey-text h3 { margin: 0; font-size: clamp(1.6rem, 3vw, 2.2rem); }
    .journey-text p { margin: 0.5rem 0 0; max-width: 34ch; }
    .journey-text p.mono { margin: 0; }
    .journey-stop[hidden] { display: none; }
    .journey-pill { position: absolute; z-index: 2; display: inline-flex; align-items: center; gap: .5rem; padding: .4rem .85rem; transform: translate(-50%, -50%); white-space: nowrap; pointer-events: none;
      background: #fff; border: 1px solid var(--line); border-radius: 999px; box-shadow: 0 12px 26px -10px rgb(15 20 32 / 30%); font-size: .9rem; line-height: 1; }
    .journey-pill img { width: 1.15rem; height: 1.15rem; }
    .journey-pill b { font-weight: 600; }
    .journey-pill .mono { font-size: .75rem; }
    .journey-more { display: block; margin: 3.5rem auto 0; padding: 0.8rem 1.4rem; border: 1px solid var(--line); border-radius: 999px; background: var(--paper-2, #e2e6ec); color: inherit; font: inherit; cursor: pointer; }
    .journey-more:hover { border-color: var(--accent); }
    @media (max-width: 640px) {
      .journey-stop { grid-template-columns: minmax(0, 1fr); width: 84%; }
      .journey-photo { aspect-ratio: 4 / 3; }
      .journey-photo { order: 0; }
      .journey-map { gap: 5rem; }
      .journey-map .arrow { display: none; }
      .journey-map .todo { opacity: .35; }
      .journey-pill { gap: .35rem; padding: .28rem .65rem; font-size: .76rem; box-shadow: 0 6px 14px -8px rgb(15 20 32 / 30%); }
      .journey-pill img { width: .9rem; height: .9rem; }
      .journey-pill .mono { display: none; }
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
        <g class="dots" fill="var(--paper, #f7f8fa)" stroke="var(--accent)" stroke-width="2"></g>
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
  const [todo, done, arrow, dots] = [".todo", ".done", ".arrow", ".dots"].map((s) => map.querySelector(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let legs = [], total = 0, target = 0, current = 0, frame = 0;

  // Desktop: the route leaves the side of a card, runs across and drops onto the top of the next card.
  // Narrow screens: it leaves the bottom of a card and swings down to the next.
  function build() {
    const base = map.getBoundingClientRect();
    const narrow = window.innerWidth <= 640;
    const boxes = [...map.querySelectorAll(".journey-stop:not([hidden])")].map((el, i) => {
      const r = el.getBoundingClientRect();
      return { left: r.left - base.left, right: r.right - base.left, top: r.top - base.top, bottom: r.bottom - base.top, side: i % 2 ? "right" : "left" };
    });
    const parts = [], starts = [], mids = [];
    for (let i = 0; i < boxes.length - 1; i++) {
      const a = boxes[i], b = boxes[i + 1];
      const ex = (b.left + b.right) / 2, ey = b.top - 14;
      if (narrow) {
        const sx = (a.left + a.right) / 2, sy = a.bottom + 10, mid = (sy + ey) / 2, k = (ey - sy) * 0.4;
        parts.push(`M ${sx} ${sy} C ${sx} ${mid + k}, ${ex} ${mid - k}, ${ex} ${ey}`);
        starts.push([sx, sy]);
        mids.push([(sx + ex) / 2, (sy + ey) / 2]);
        continue;
      }
      const sx = a.side === "left" ? a.right + 1 : a.left - 1, sy = (a.top + a.bottom) / 2;
      const dir = ex >= sx ? 1 : -1, r = Math.max(0, Math.min(90, Math.abs(ex - sx) / 2, (ey - sy) / 2));
      parts.push(`M ${sx} ${sy} L ${ex - dir * r} ${sy} Q ${ex} ${sy} ${ex} ${sy + r} L ${ex} ${ey}`);
      starts.push([sx, sy]);
      mids.push([(sx + ex) / 2, sy]);
    }
    map.querySelectorAll(".journey-pill").forEach((p) => p.remove());
    const shown = [...map.querySelectorAll(".journey-stop:not([hidden])")].map((el) => countries.findIndex((c) => c.name === el.querySelector("h3").textContent));
    mids.forEach(([x, y], i) => {
      const a = countries[shown[i]], b = countries[shown[i + 1]];
      if (!a || !b) return;
      const d = Math.round(km(places[a.name], places[b.name]) / 10) * 10;
      const by = vehicles.includes(b.by) ? b.by : "plane";
      const pill = document.createElement("div");
      pill.className = "journey-pill";
      pill.style.left = x + "px"; pill.style.top = y + "px";
      pill.innerHTML = `<img src="/media/emoji/${by}.svg" alt=""><b>${d ? d.toLocaleString("en-US") + " km" : by}</b>${b.time ? `<span class="mono muted">· ${b.time}</span>` : ""}`;
      map.append(pill);
    });
    todo.setAttribute("d", parts.join(" "));
    dots.replaceChildren(...starts.map(([x, y]) => {
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 5);
      return c;
    }));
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
    const icon = `/media/emoji/${vehicles.includes(by) ? by : "plane"}.svg`;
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
