(() => {
  const hero = document.querySelector("section.hero");
  const foot = hero && hero.querySelector(".hero-foot");
  if (!hero || !foot) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MIN_W = 900;
  const NAMES = ["Laravel", "React", "Next.js", "Flutter", "Firebase", "PHP", "MySQL", "Node.js", "Bootstrap", "JavaScript"];

  const style = document.createElement("style");
  style.textContent = `
    .chips { position: absolute; inset: 0; z-index: 3; pointer-events: none; display: none; }
    .chips.on { display: block; }
    .chip { position: absolute; left: 0; top: 0; padding: .6rem 1.05rem; border-radius: 999px; color: #0f1420;
      background: linear-gradient(180deg, rgb(255 255 255 / 14%), rgb(255 255 255 / 3%) 55%, rgb(120 150 220 / 8%));
      -webkit-backdrop-filter: blur(1.5px) saturate(1.8); backdrop-filter: blur(1.5px) saturate(1.8);
      font: 500 .9rem/1 "IBM Plex Mono", ui-monospace, monospace; white-space: nowrap; cursor: grab; pointer-events: auto;
      box-shadow: 0 8px 18px -6px rgb(15 20 32 / 28%), 0 0 0 1px rgb(15 20 32 / 16%), 0 0 0 2px rgb(255 255 255 / 45%),
        inset 0 1.5px 1px rgb(255 255 255 / 100%), inset 0 -1.5px 2px rgb(255 255 255 / 55%), inset 0 0 0 1px rgb(255 255 255 / 35%), inset 0 -8px 12px -8px rgb(15 20 32 / 14%),
        inset 5px 0 7px -4px rgb(40 140 255 / 75%), inset -5px 0 7px -4px rgb(255 60 170 / 70%),
        inset 0 3px 4px -3px rgb(40 230 170 / 80%), inset 0 -3px 4px -3px rgb(255 170 30 / 80%);
      touch-action: none; user-select: none; -webkit-user-select: none; will-change: transform; transition: background-color .2s; }
    .chip.grab { cursor: grabbing; z-index: 2;
      box-shadow: 0 16px 26px -8px rgb(15 20 32 / 38%), 0 0 0 1px rgb(15 20 32 / 22%), 0 0 0 2px rgb(255 255 255 / 55%),
        inset 0 1.5px 1px rgb(255 255 255 / 100%), inset 0 -1.5px 2px rgb(255 255 255 / 55%), inset 0 0 0 1px rgb(255 255 255 / 35%), inset 0 -8px 12px -8px rgb(15 20 32 / 14%),
        inset 5px 0 7px -4px rgb(40 140 255 / 75%), inset -5px 0 7px -4px rgb(255 60 170 / 70%),
        inset 0 3px 4px -3px rgb(40 230 170 / 80%), inset 0 -3px 4px -3px rgb(255 170 30 / 80%); }
    .chips-hint { position: absolute; font: 500 .75rem/1 "IBM Plex Mono", ui-monospace, monospace; letter-spacing: .06em; text-transform: uppercase; color: #646d7e; pointer-events: none; transition: opacity .4s; }
    .chips-hint.done { opacity: 0; }
  `;
  document.head.append(style);

  const box = document.createElement("div");
  box.className = "chips";
  box.setAttribute("aria-hidden", "true");
  const hint = document.createElement("div");
  hint.className = "chips-hint";
  hint.textContent = "Drag & throw the chips";
  box.append(hint);
  hero.append(box);

  const items = NAMES.map((n) => {
    const el = document.createElement("div");
    el.className = "chip";
    el.textContent = n;
    box.append(el);
    return { el, x: 0, y: 0, vx: 0, vy: 0, a: 0, base: (Math.random() - 0.5) * 12, w: 0, h: 0, r: 0 };
  });

  // Edge refraction like the dock: Chromium bends what is behind each capsule through an SVG filter;
  // other browsers keep the blurred glass.
  const bends = /Chrome\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#chip-lens-0)");
  let lensSvg = null;
  function lensMap(w, h) {
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const ctx = canvas.getContext("2d"), img = ctx.createImageData(w, h);
    const r = h / 2, rim = 17;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
      const qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
      const inside = -(len + Math.min(Math.max(qx, qy), 0) - r);
      let nx = 0, ny = 0;
      if (len > 0) { nx = (ox / len) * Math.sign(px); ny = (oy / len) * Math.sign(py); }
      else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      const bend = Math.max(0, 1 - Math.max(0, inside) / rim) ** 2;
      const i = (y * w + x) * 4;
      img.data[i] = 128 - nx * bend * 127; img.data[i + 1] = 128 - ny * bend * 127; img.data[i + 2] = 128; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL();
  }
  function buildLens() {
    if (!bends || !active) return;
    if (!lensSvg) {
      lensSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      lensSvg.setAttribute("width", "0"); lensSvg.setAttribute("height", "0");
      lensSvg.style.cssText = "position:absolute"; lensSvg.setAttribute("aria-hidden", "true");
      document.body.append(lensSvg);
    }
    lensSvg.innerHTML = items.map((c, i) => `<filter id="chip-lens-${i}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage result="map" x="0" y="0" width="${c.w}" height="${c.h}" preserveAspectRatio="none" href="${lensMap(c.w, c.h)}"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="1" result="soft"/>
      <feDisplacementMap in="soft" in2="map" scale="30" xChannelSelector="R" yChannelSelector="G"/></filter>`).join("");
    items.forEach((c, i) => { c.el.style.backdropFilter = c.el.style.webkitBackdropFilter = `url(#chip-lens-${i}) saturate(1.8)`; });
  }

  let zone = { x0: 0, y0: 0, x1: 0, y1: 0 };
  let active = false, raf = 0, last = 0, still = 0, drag = null;

  function measure() {
    const hr = hero.getBoundingClientRect();
    const fr = foot.getBoundingClientRect();
    active = innerWidth >= MIN_W;
    box.classList.toggle("on", active);
    if (!active) return;
    zone = { x0: hr.width * 0.6, y0: 110, x1: hr.width - 24, y1: Math.max(260, fr.top - hr.top - 22) };
    items.forEach((c) => {
      c.w = c.el.offsetWidth; c.h = c.el.offsetHeight; c.r = c.w * 0.42;
      clampTo(c);
    });
    buildLens();
    hint.style.left = zone.x0 + "px";
    hint.style.top = zone.y0 - 34 + "px";
  }
  function clampTo(c) {
    c.x = Math.min(zone.x1 - c.w / 2, Math.max(zone.x0 + c.w / 2, c.x));
    c.y = Math.min(zone.y1 - c.h / 2, Math.max(zone.y0 + c.h / 2, c.y));
  }
  function draw(c) {
    c.el.style.transform = `translate3d(${(c.x - c.w / 2).toFixed(1)}px,${(c.y - c.h / 2).toFixed(1)}px,0) rotate(${c.a.toFixed(1)}deg)`;
  }

  function seed() {
    measure();
    if (!active) return;
    const zw = zone.x1 - zone.x0, zh = zone.y1 - zone.y0;
    items.forEach((c, i) => {
      c.x = zone.x0 + c.w / 2 + Math.random() * (zw - c.w);
      c.y = zone.y0 + c.h / 2 + Math.random() * zh * 0.35;
      c.vx = (Math.random() - 0.5) * 300; c.vy = 0;
      c.a = c.base;
      draw(c);
    });
    if (reduce) { // lay them out at rest
      items.forEach((c) => { c.y = zone.y1 - c.h / 2 - Math.random() * zh * 0.4; clampTo(c); c.vx = c.vy = 0; draw(c); });
      return;
    }
    wake();
  }

  function wake() { still = 0; if (!raf && active) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  function tick(now) {
    raf = 0;
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now;
    const G = 1500;
    let maxV = 0;
    for (const c of items) {
      if (c === drag?.c) continue;
      c.vy += G * dt;
      c.x += c.vx * dt; c.y += c.vy * dt;
      const lx = zone.x0 + c.w / 2, rx = zone.x1 - c.w / 2, ty = zone.y0 + c.h / 2, by = zone.y1 - c.h / 2;
      if (c.x < lx) { c.x = lx; c.vx = Math.abs(c.vx) * 0.55; }
      if (c.x > rx) { c.x = rx; c.vx = -Math.abs(c.vx) * 0.55; }
      if (c.y < ty) { c.y = ty; c.vy = Math.abs(c.vy) * 0.55; }
      if (c.y > by) {
        c.y = by; c.vy = -Math.abs(c.vy) * 0.42;
        if (Math.abs(c.vy) < 60) c.vy = 0;
        c.vx *= 1 - Math.min(1, 7 * dt);
      }
      c.vx *= 1 - Math.min(1, 0.4 * dt);
    }
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          const sx = (a.h + b.h) / (a.w + b.w);
          let dx = (b.x - a.x) * sx, dy = b.y - a.y, d = Math.hypot(dx, dy);
          const min = ((a.h + b.h) / 2) * 1.02;
          if (d >= min) continue;
          if (d < 0.01) { dx = 1; dy = 0; d = 1; }
          const nx = dx / d, ny = dy / d, push = min - d;
          const ad = drag?.c === a, bd = drag?.c === b;
          const wa = ad ? 0 : bd ? 1 : 0.5, wb = bd ? 0 : ad ? 1 : 0.5;
          a.x -= (nx * push * wa) / sx; a.y -= ny * push * wa;
          b.x += (nx * push * wb) / sx; b.y += ny * push * wb;
          const rv = (b.vx - a.vx) * sx * nx + (b.vy - a.vy) * ny;
          if (rv < 0) {
            const imp = -rv * 0.6;
            if (!ad) { a.vx -= (nx * imp * (bd ? 2 : 1)) / sx; a.vy -= ny * imp * (bd ? 2 : 1); }
            if (!bd) { b.vx += (nx * imp * (ad ? 2 : 1)) / sx; b.vy += ny * imp * (ad ? 2 : 1); }
          }
        }
      }
      items.forEach((c) => { if (c !== drag?.c) clampTo(c); });
    }
    for (const c of items) {
      const target = c === drag?.c ? 0 : c.base + Math.max(-24, Math.min(24, c.vx / 45));
      c.a += (target - c.a) * Math.min(1, 10 * dt);
      draw(c);
      if (c !== drag?.c) maxV = Math.max(maxV, Math.abs(c.vx) + Math.abs(c.vy), Math.abs(c.a - c.base) * 20);
    }
    still = maxV < 14 && !drag ? still + dt : 0;
    if (still < 0.6) raf = requestAnimationFrame(tick);
  }

  box.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".chip");
    if (!el || e.button !== 0) return;
    const c = items.find((i) => i.el === el);
    el.setPointerCapture(e.pointerId);
    e.preventDefault();
    const hr = hero.getBoundingClientRect();
    drag = { c, id: e.pointerId, ox: e.clientX - hr.left - c.x, oy: e.clientY - hr.top - c.y, trail: [{ t: performance.now(), x: c.x, y: c.y }] };
    c.vx = c.vy = 0;
    el.classList.add("grab");
    hint.classList.add("done");
    wake();
  });
  box.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const hr = hero.getBoundingClientRect();
    const c = drag.c;
    c.x = e.clientX - hr.left - drag.ox; c.y = e.clientY - hr.top - drag.oy;
    clampTo(c);
    const now = performance.now();
    drag.trail.push({ t: now, x: c.x, y: c.y });
    while (drag.trail.length > 2 && now - drag.trail[0].t > 90) drag.trail.shift();
    if (reduce) draw(c);
  });
  const release = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const c = drag.c, tr = drag.trail, now = performance.now();
    c.el.classList.remove("grab");
    const f = tr[0], l = tr[tr.length - 1];
    const dt = Math.max(0.016, (l.t - f.t) / 1000);
    const fresh = now - l.t < 80;
    c.vx = fresh ? Math.max(-2600, Math.min(2600, (l.x - f.x) / dt)) : 0;
    c.vy = fresh ? Math.max(-2600, Math.min(2600, (l.y - f.y) / dt)) : 0;
    drag = null;
    if (reduce) { c.vx = c.vy = 0; return; }
    wake();
  };
  box.addEventListener("pointerup", release);
  box.addEventListener("pointercancel", release);
  box.addEventListener("lostpointercapture", () => release());

  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { measure(); wake(); }, 120); });
  const start = () => setTimeout(() => (document.fonts?.ready || Promise.resolve()).then(seed), 700);
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
