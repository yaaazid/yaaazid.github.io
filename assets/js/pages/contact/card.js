// Holographic business card on the Contact page: tilts with the cursor or the phone, flips to a contact QR.
(() => {
  const card = document.getElementById("hc");
  if (!card) return;
  const inner = card.querySelector(".hc-in");
  const hint = document.querySelector("[data-hc-hint]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touchy = matchMedia("(pointer: coarse)").matches;
  if (hint && touchy) hint.textContent = "Tilt your phone or drag · tap to flip";

  let flip = 0, tx = 0, ty = 0, cx = 0, cy = 0, mx = 0.5, my = 0.3, live = false, visible = true, last = 0, raf = 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const you = card.querySelector(".hc-you"), fr = card.querySelector(".hc-fr"), size = card.querySelector(".hc-size");
  let yx = 0.78, yy = 0.82, lastSize = "";
  const place = () => { // the pink "You" cursor trails the pointer inside the frame; the badge shows the frame's real size
    if (you) { you.style.left = (yx * 100).toFixed(2) + "%"; you.style.top = (yy * 100).toFixed(2) + "%"; }
  };
  const sizeBadge = () => {
    if (!fr || !size) return;
    const t = `W ${Math.round(fr.offsetWidth)} \u00d7 H ${Math.round(fr.offsetHeight)}`;
    if (t !== lastSize) { lastSize = t; size.textContent = t; }
  };

  const apply = () => {
    card.style.setProperty("--flip", flip);
    card.style.setProperty("--rx", cx.toFixed(2) + "deg");
    card.style.setProperty("--ry", cy.toFixed(2) + "deg");
    card.style.setProperty("--mx", mx.toFixed(3));
    card.style.setProperty("--my", my.toFixed(3));
  };

  const aim = (nx, ny) => { // nx, ny in 0..1 across the card
    ty = (nx - 0.5) * 26;
    tx = (0.5 - ny) * 20;
    mx = nx; my = ny;
  };

  const loop = (now) => {
    raf = 0;
    if (!visible) return;
    if (!live && !reduced) { // idle sway so the card looks alive before anyone touches it
      const t = now / 1000;
      aim(0.5 + Math.sin(t * 0.9) * 0.28, 0.4 + Math.cos(t * 0.7) * 0.2);
    }
    cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
    yx += (clamp(mx, 0.06, 0.94) - yx) * 0.07; yy += (clamp(my, 0.1, 0.9) - yy) * 0.07; place(); sizeBadge();
    apply();
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && !reduced) raf = requestAnimationFrame(loop); };

  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) start(); }, { threshold: 0.1 }).observe(card);

  const rel = (e) => {
    const r = card.getBoundingClientRect();
    aim(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1));
  };
  card.addEventListener("pointerenter", (e) => { live = true; card.classList.add("live"); rel(e); });
  card.addEventListener("pointermove", (e) => { if (!live) return; rel(e); });
  card.addEventListener("pointerleave", () => { live = false; card.classList.remove("live"); });
  card.addEventListener("pointercancel", () => { live = false; card.classList.remove("live"); });

  // phone: follow the tilt of the device (Android directly, iOS after the first tap)
  let tiltOn = false;
  const onTilt = (e) => {
    if (e.gamma == null || live) return;
    aim(clamp(0.5 + e.gamma / 60, 0, 1), clamp(0.5 + (e.beta - 45) / 60, 0, 1));
  };
  const enableTilt = () => {
    if (tiltOn || !touchy || reduced || !("DeviceOrientationEvent" in window)) return;
    const go = () => { tiltOn = true; addEventListener("deviceorientation", onTilt, { passive: true }); };
    if (typeof DeviceOrientationEvent.requestPermission === "function") DeviceOrientationEvent.requestPermission().then((s) => s === "granted" && go()).catch(() => {});
    else go();
  };
  if (touchy && typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission !== "function") enableTilt();

  const toggle = () => { flip = flip ? 0 : 1; enableTilt(); apply(); if (reduced) return; };
  card.addEventListener("click", (e) => { if (!e.target.closest("a")) toggle(); });
  card.addEventListener("keydown", (e) => { if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(); } });

  // selection box that springs onto the button or chip under the pointer (same idea as the box on the rest of the site)
  if (fr && !reduced && matchMedia("(hover: hover)").matches) {
    const sel = document.createElement("div");
    sel.className = "hc-sel";
    sel.setAttribute("aria-hidden", "true");
    sel.innerHTML = "<i></i><i></i><i></i><i></i><b></b>";
    fr.appendChild(sel);
    const badge = sel.querySelector("b");
    const posIn = (el) => { let x = 0, y = 0; for (let n = el; n && n !== fr; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y]; };
    let cur = null;
    const show = (el, e) => {
      const [x, y] = posIn(el), w = el.offsetWidth, h = el.offsetHeight, pad = 4;
      if (!cur) { // first contact: start tiny at the pointer, then spring open
        const r = fr.getBoundingClientRect(), k = fr.offsetWidth / (r.width || 1);
        sel.style.transition = "none";
        sel.style.cssText += `;left:${(e.clientX - r.left) * k - 7}px;top:${(e.clientY - r.top) * k - 5}px;width:14px;height:10px`;
        void sel.offsetWidth;
        sel.style.transition = "";
      }
      cur = el;
      sel.style.left = x - pad + "px"; sel.style.top = y - pad + "px";
      sel.style.width = w + pad * 2 + "px"; sel.style.height = h + pad * 2 + "px";
      badge.textContent = `W ${w} \u00d7 H ${h}`;
      sel.classList.add("on");
    };
    const hide = () => { cur = null; sel.classList.remove("on"); };
    card.addEventListener("pointermove", (e) => {
      const el = e.target.closest && e.target.closest(".hc-btn, .hc-chip");
      if (el && fr.contains(el)) { if (el !== cur) show(el, e); } else if (cur) hide();
    });
    card.addEventListener("pointerleave", hide);
    card.addEventListener("pointerdown", () => sel.classList.add("down"));
    addEventListener("pointerup", () => sel.classList.remove("down"));
  }

  apply(); place(); sizeBadge();
  addEventListener("resize", sizeBadge);
  start();
})();
