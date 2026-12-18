(() => {
  // Bottom dock as "liquid glass": icons over labels, and a capsule that turns into a lens while it moves.
  const dock = document.querySelector("nav.dock");
  if (!dock) return;
  const list = dock.querySelector("ul");
  const links = [...list.querySelectorAll("a")];
  const current = links.find((a) => a.getAttribute("aria-current") === "page");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches; // phones: lighter lens (one displacement pass) and no bar swell

  const icons = {
    H: '<path d="M3 11 12 3.5 21 11M5.5 9.5V20h5v-5.5h3V20h5V9.5"/>',
    W: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M8.5 7.5V5.8A1.8 1.8 0 0 1 10.3 4h3.4a1.8 1.8 0 0 1 1.8 1.8v1.7M3 13h18"/>',
    A: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>',
    E: '<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
    C: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>',
  };
  links.forEach((a) => {
    const paths = icons[a.dataset.key];
    if (paths && !a.querySelector(".dock-icon")) a.insertAdjacentHTML("afterbegin", `<svg class="dock-icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`);
  });


  const pill = document.createElement("li");
  pill.className = "dock-pill";
  pill.setAttribute("aria-hidden", "true");
  list.append(pill);
  // Hover extra: a sheen that follows the pointer along the chrome.
  const glare = Object.assign(document.createElement("li"), { className: "dock-glare" });
  glare.setAttribute("aria-hidden", "true");
  list.append(glare);

  // Edge refraction with a slight colour split. Only Chromium bends a backdrop through an SVG
  // filter; other browsers keep the clear glass capsule and the enlarged icon.
  const lite = () => document.documentElement.classList.contains("lite"); // weak device: no SVG lens (see perf.js)

  // Liquid icons: every icon gets its own ripple filter. Its strength follows how close the droplet is
  // and how fast it moves, so the icons wobble like they are under the surface of the same liquid.
  const ripples = [];
  if (!reduced && !lite()) {
    document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${links.map((a, i) =>
      `<filter id="dock-ripple-${i}" x="-35%" y="-35%" width="170%" height="170%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.05" numOctaves="2" seed="${i + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`).join("")}</svg>`);
    links.forEach((a, i) => ripples.push({ turb: document.querySelector(`#dock-ripple-${i} feTurbulence`), disp: document.querySelector(`#dock-ripple-${i} feDisplacementMap`), on: false }));
  }

  const bends = !lite() && /Chrome\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#dock-lens)");
  let map = null;
  if (bends) {
    const channel = (name, scale, row) =>
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
       <feColorMatrix type="matrix" values="${row}" result="${name}"/>`;
    // Phones get a single displacement (one pass instead of three), so the bubble can follow a finger at full speed.
    const light = false;
    document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="dock-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage result="map" x="0" y="0" preserveAspectRatio="none"/>
        ${light ? `<feDisplacementMap in="SourceGraphic" in2="map" scale="20" xChannelSelector="R" yChannelSelector="G"/>` : `
        ${channel("r", 22, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0")}
        ${channel("g", 20, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0")}
        ${channel("b", 18, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0")}
        <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>
        <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1"/>`}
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
      const radius = h / 2, rim = Math.min(15, radius);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x + 0.5 - Math.min(Math.max(x + 0.5, radius), w - radius);
          const dy = y + 0.5 - radius;
          const length = Math.hypot(dx, dy) || 1;
          const bend = Math.max(0, 1 - Math.max(0, radius - length) / rim) ** 2;
          const i = (y * w + x) * 4;
          image.data[i] = 128 - (dx / length) * bend * 127;
          image.data[i + 1] = 128 - (dy / length) * bend * 45; // gentle top and bottom, or the bar edge shows as a blotch
          image.data[i + 2] = 128;
          image.data[i + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);
      maps.set(key, canvas.toDataURL());
    }
    return maps.get(key);
  }

  // The bubble is driven frame by frame: springs for position, width and lift, and a looser one for the
  // jelly stretch, which grows with speed.
  let active = current, lifted = false, dragging = false, leaving = false, timer = 0, frame = 0, last = 0;
  const spot = { x: 0, w: 0, t: 0, s: 0 }, speed = { x: 0, w: 0, t: 0, s: 0 };
  let goal = 0; // where the middle of the bubble is heading
  // offsets ignore the zoom and entrance transforms
  // Measured once (and again on resize), so nothing has to be read from the layout while the bubble moves.
  const layout = new Map();
  function measure() {
    links.forEach((a) => layout.set(a, { x: a.parentElement.offsetLeft, y: a.parentElement.offsetTop, w: a.offsetWidth, h: a.offsetHeight }));
  }
  const box = (link) => { if (!layout.size) measure(); return layout.get(link); };
  const middle = (link) => { const b = box(link); return b.x + b.w / 2; };

  function spring(key, to, stiffness, damping, dt) {
    speed[key] += ((to - spot[key]) * stiffness - speed[key] * damping) * dt;
    spot[key] += speed[key] * dt;
  }
  function paint(now = performance.now()) {
    pill.style.opacity = active ? "1" : "0";
    if (!active) return;
    const b = box(active);
    const stretch = Math.max(-0.12, spot.s);
    const w = (spot.w + 18 * spot.t) * (1 + stretch);
    const h = (b.h + 30 * spot.t) * (1 - stretch * 0.4);
    if (coarse && !bends) {
      // Phones without the lens: the capsule keeps its resting size and only moves/scales (compositor work, no layout or repaint per frame).
      if (pill._w !== b.w || pill._h !== b.h) { pill.style.width = `${b.w}px`; pill.style.height = `${b.h}px`; pill._w = b.w; pill._h = b.h; }
      pill.style.transform = `translate(${spot.x - b.w / 2}px, ${b.y}px) scale(${w / b.w}, ${h / b.h})`;
    } else {
      pill.style.width = `${w}px`;
      pill.style.height = `${h}px`;
      pill.style.transform = `translate(${spot.x - w / 2}px, ${b.y - (h - b.h) / 2}px)`;
    }
    // fisheye: icons swell, lift and lean towards the droplet as it passes
    const t = now / 1000, pace = Math.min(1, Math.abs(speed.x) / 900);
    links.forEach((a, i) => {
      const ic = a._ic || (a._ic = a.querySelector(".dock-icon"));
      if (!ic) return;
      const bx = box(a), d = (spot.x - middle(a)) / bx.w;
      const near = Math.exp(-((d / 0.62) ** 2)) * Math.max(0, spot.t);
      // at rest the droplet still sits under its icon: that icon sways and breathes with it
      const base = Math.exp(-((d / 0.62) ** 2)), calm = (0.6 + 0.4 * base) * (1 - Math.min(1, Math.max(0, spot.t))), sway = Math.sin(t * 1.7 + i * 1.9);
      ic.style.transform = near > 0.01 || calm > 0.01
        ? `translate(${(-d * 5 * calm * base + sway * 2.4 * calm + Math.sin(t * 3.1 + i) * 0.9 * calm - d * 4 * near).toFixed(2)}px, ${(-9 * near - 3 * calm * (1 + Math.sin(t * 2.1 + i)) / 2).toFixed(2)}px) rotate(${(d * -14 * near + sway * 6 * calm).toFixed(2)}deg) scale(${(1 + 0.5 * near + 0.16 * calm * (1 + Math.sin(t * 1.3)) / 2).toFixed(3)})`
        : "";
      const r = ripples[i];
      if (!r) return;
      const amp = near * (7 + 15 * pace) + calm * (7 + 3 * Math.sin(t * 1.9 + i * 1.9) + 16 * pace);
      if (amp > 0.35) {
        r.turb.setAttribute("baseFrequency", `${(0.03 + 0.009 * Math.sin(t * 2.3 + i)).toFixed(4)} ${(0.045 + 0.01 * Math.cos(t * 1.8 + i)).toFixed(4)}`);
        r.disp.setAttribute("scale", amp.toFixed(2));
        if (!r.on) { ic.style.filter = `url(#dock-ripple-${i})`; r.on = true; }
      } else if (r.on) { ic.style.filter = ""; r.on = false; }
    });
    // sheen under the pointer
    glare.style.opacity = String(0.9 * Math.max(0, Math.min(1, spot.t)));
    glare.style.height = `${b.h + 14}px`;
    glare.style.transform = `translate(${spot.x - 80}px, ${b.y - 7}px)`;
  }
  function tick(now) {
    const passed = Math.min((now - last) / 1000, 0.05);
    last = now;
    const width = box(active).w, up = lifted ? 1 : 0;
    for (let left = passed; left > 0; left -= 0.004) {
      const dt = Math.min(left, 0.004);
      spring("x", goal, 380, 31, dt);
      spring("w", width, 380, 36, dt);
      spring("t", up, 420, 27, dt);
      spring("s", lifted ? Math.min(Math.abs(speed.x) / 1700, 0.42) : 0, 520, 19, dt);
    }
    const still = Math.abs(goal - spot.x) < 0.2 && Math.abs(speed.x) < 4 && Math.abs(width - spot.w) < 0.2
      && Math.abs(up - spot.t) < 0.003 && Math.abs(speed.t) < 0.03 && Math.abs(spot.s) < 0.003 && Math.abs(speed.s) < 0.03;
    if (still) Object.assign(spot, { x: goal, w: width, t: up, s: 0 });
    paint(now);
    frame = still && !(ripples.length && !document.hidden) ? 0 : requestAnimationFrame(tick);
  }
  function run() {
    if (!active) return paint();
    if (reduced) {
      Object.assign(spot, { x: goal, w: box(active).w, t: 0, s: 0 });
      return paint();
    }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function jump() { // place without animating
    if (active) Object.assign(spot, { x: goal || middle(active), w: box(active).w });
    paint();
  }
  function lift(on) {
    on = on && !reduced;
    if (on === lifted) return;
    lifted = on;
    dock.classList.toggle("lifted", on);
    if (!bends) return;
    if (on && active) {
      const b = box(active);
      map.setAttribute("href", lensMap(b.w + 18, b.h + 30));
    }
    pill.style.backdropFilter = on && !lite() ? "url(#dock-lens)" : "none";
  }
  // Head for a point (default: the middle of the link), as a lens or as the resting capsule.
  function go(link, x, glass) {
    if (!link) { active = null; lift(false); return paint(); }
    const hidden = !active;
    active = link;
    goal = x === undefined ? middle(link) : x;
    if (hidden) Object.assign(spot, { x: goal, w: box(link).w });
    lift(glass);
    run();
  }
  function engage(on) { dock.classList.toggle("engaged", on && !reduced); }
  function rest() {
    clearTimeout(timer);
    engage(false);
    go(current, undefined, false);
  }

  // Pointer position in the list's own pixels (the bar is scaled while engaged).
  const pointerX = (e) => {
    const r = list.getBoundingClientRect();
    return (e.clientX - r.left) * (list.offsetWidth / r.width);
  };
  const nearest = (x) => links.reduce((best, a) => (Math.abs(middle(a) - x) < Math.abs(middle(best) - x) ? a : best));
  function follow(e) {
    clearTimeout(timer);
    const x = pointerX(e);
    const link = nearest(x);
    const half = link.offsetWidth / 2;
    engage(true);
    go(link, Math.min(list.offsetWidth - half, Math.max(half, x)), true);
  }

  // Mouse: the bubble follows the cursor. Mouse or finger: press and drag, let go to open that page.
  let press = null;
  dock.addEventListener("pointerdown", (e) => {
    if (e.button || leaving) return;
    press = { id: e.pointerId, x: e.clientX };
    follow(e);
  });
  dock.addEventListener("pointermove", (e) => {
    if (leaving) return;
    if (press && e.pointerId === press.id) {
      if (!dragging && Math.abs(e.clientX - press.x) >= 6) {
        dragging = true;
        dock.setPointerCapture(e.pointerId);
      }
      if (dragging) follow(e);
    } else if (!press && e.pointerType === "mouse") follow(e);
  });
  dock.addEventListener("pointerleave", (e) => {
    if (leaving || dragging) return;
    press = null;
    if (e.pointerType === "mouse") rest();
  });
  function release(e, cancelled) {
    if (!press || e.pointerId !== press.id) return;
    const dragged = dragging;
    press = null;
    dragging = false;
    if (!dragged) {
      // a plain tap or click: the link opens by itself
      if (e.pointerType !== "mouse" || cancelled) timer = setTimeout(rest, 260);
      return;
    }
    const r = dock.getBoundingClientRect();
    const away = e.clientY < r.top - 80 || e.clientY > r.bottom + 80;
    if (cancelled || away) return rest();
    const chosen = nearest(pointerX(e));
    engage(false);
    go(chosen, undefined, false);
    if (chosen === current) return;
    leaving = true;
    timer = setTimeout(() => chosen.click(), 220);
  }
  // Holding a finger on the dock must not open the browser's link menu
  dock.addEventListener("contextmenu", (e) => e.preventDefault());
  dock.addEventListener("pointerup", (e) => release(e, false));
  dock.addEventListener("pointercancel", (e) => release(e, true));

  links.forEach((a) => {
    a.draggable = false;
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { clearTimeout(timer); engage(true); go(a, undefined, true); } });
    a.addEventListener("click", () => remember(a));
  });
  list.addEventListener("focusout", (e) => { if (!list.contains(e.relatedTarget)) rest(); });

  // On the next page the bubble glides over from where you came (not needed after a drag, it is there already).
  function remember(link) {
    if (leaving || active === link) return; // the bubble is already there (tap, hover): nothing to replay on the next page
    try { sessionStorage.setItem("dock-from", current ? current.dataset.key : link.dataset.key); } catch {}
  }
  let from = null;
  try {
    from = links.find((a) => a.dataset.key === sessionStorage.getItem("dock-from"));
    sessionStorage.removeItem("dock-from");
  } catch {}

  const gliding = from && current && from !== current && !reduced;
  if (gliding) active = from;
  measure();
  jump(); if (ripples.length) run();
  dock.classList.add("ready");
  if (gliding) requestAnimationFrame(() => requestAnimationFrame(() => {
    go(current, undefined, true);
    timer = setTimeout(rest, 480);
  }));
  else if (current) goal = spot.x;
  window.addEventListener("load", () => { measure(); jump(); });
  new ResizeObserver(() => {
    measure();
    if (!active) return;
    goal = middle(active);
    jump();
  }).observe(list);

  // Load the other pages in the background so a tap opens them straight away (Chromium only; harmless elsewhere).
  try {
    if (HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
      const urls = [...new Set(links.map((a) => a.getAttribute("href")))].filter((h) => h && new URL(h, location.href).pathname !== location.pathname);
      const rules = document.createElement("script");
      rules.type = "speculationrules";
      rules.textContent = JSON.stringify({ prefetch: [{ urls, eagerness: "eager" }] });
      document.head.append(rules);
    }
  } catch {}
  window.addEventListener("pageshow", (e) => { if (e.persisted) { leaving = false; press = null; dragging = false; rest(); } });
})();
