(() => {
  // Selection box: on links, buttons, images, cards and form fields it starts small at the pointer and springs open onto the element.
  // Mouse only; off under reduced motion. The dock (own magnifier), the business card (own box) and the portrait are skipped.
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const css = document.createElement("style");
  css.textContent = `.sel-box { position: fixed; z-index: 2147483000; left: 0; top: 0; width: 0; height: 0; box-sizing: border-box; pointer-events: none; opacity: 0;
      border: 1.5px solid #2556e0; background: rgb(37 86 224 / 7%); transition: opacity .25s ease .06s, background .2s ease; will-change: transform; }
    .sel-box.down { background: rgb(37 86 224 / 18%); }
    .sel-box i { position: absolute; width: 9px; height: 9px; box-sizing: border-box; background: #fff; border: 1.5px solid #2556e0; }
    .sel-box i:nth-of-type(1) { left: -6px; top: -6px; } .sel-box i:nth-of-type(2) { right: -6px; top: -6px; }
    .sel-box i:nth-of-type(3) { left: -6px; bottom: -6px; } .sel-box i:nth-of-type(4) { right: -6px; bottom: -6px; }
    .sel-box b { position: absolute; left: 50%; top: calc(100% + 10px); transform: translateX(-50%); background: #dcff5c; color: #111; font: 700 11px/1 system-ui, sans-serif;
      padding: 5px 8px; border-radius: 6px; white-space: nowrap; }
    .sel-box.on { opacity: 1; }`;
  document.head.append(css);

  const el = document.createElement("div");
  el.className = "sel-box"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = "<i></i><i></i><i></i><i></i><b></b>";
  const badge = el.querySelector("b");
  document.body.append(el);

  const SNAP = "a, button, img, input, textarea, select, summary, [role=button], .card";
  const SKIP = ".dock, .hc, .portrait, .pal, .sel-box";
  const box = { cx: -999, cy: -999, w: 14, h: 10, v: { cx: 0, cy: 0, w: 0, h: 0 }, label: "" };
  let snap = null, last = null, raf = 0, prev = 0;

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - (prev || now)) / 1000); prev = now;
    let t = null;
    if (snap && snap.classList.contains("pb") && !snap.classList.contains("show")) { snap = null; el.classList.remove("on"); } // promo bubble faded out under a still pointer
    if (snap && snap.isConnected) {
      const q = snap.getBoundingClientRect();
      t = { cx: q.left + q.width / 2, cy: q.top + q.height / 2, w: q.width + 8, h: q.height + 8 };
      for (let left = dt; left > 0; left -= 0.004) {
        const h = Math.min(left, 0.004);
        for (const k of ["cx", "cy", "w", "h"]) {
          box.v[k] += ((t[k] - box[k]) * 150 - box.v[k] * 13) * h;
          box[k] += box.v[k] * h;
        }
      }
      const w = Math.max(8, box.w), h = Math.max(8, box.h);
      el.style.width = w + "px"; el.style.height = h + "px";
      el.style.transform = `translate(${box.cx - w / 2}px, ${box.cy - h / 2}px)`;
      const label = `${Math.round(w)} × ${Math.round(h)}`;
      if (label !== box.label) { box.label = label; badge.textContent = label; }
    }
    const settled = t && Math.abs(t.cx - box.cx) + Math.abs(t.cy - box.cy) + Math.abs(t.w - box.w) + Math.abs(t.h - box.h) < 0.4 && Math.abs(box.v.cx) + Math.abs(box.v.cy) + Math.abs(box.v.w) + Math.abs(box.v.h) < 4;
    if (snap && (!settled || snap.classList.contains("pb"))) raf = requestAnimationFrame(frame); else prev = 0; // stops when the box has landed; scroll, resize and pointer moves wake it again
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const pick = (target) => {
    const was = snap;
    snap = null;
    const n = target instanceof Element ? target : null;
    let t = n && !n.closest(SKIP) ? n.closest(SNAP) : null;
    if (t && getComputedStyle(t).display === "contents") t = n.closest(".pb, .promo-av, .promo-go, .promo-tx"); // the promo link has no box of its own
    if (t) {
      const q = t.getBoundingClientRect();
      if (q.width > 8 && q.width <= 700 && q.height <= 420) snap = t;
    }
    if (snap) {
      if (!was && !el.classList.contains("on") && last) { // first contact: start small at the pointer
        Object.assign(box, { cx: last.clientX, cy: last.clientY, w: 14, h: 10 });
        Object.assign(box.v, { cx: 0, cy: 0, w: 0, h: 0 });
      }
      el.classList.add("on"); go();
    } else el.classList.remove("on");
  };

  addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; last = e; pick(e.target); }, { passive: true });
  addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") el.classList.add("down"); }, { passive: true });
  addEventListener("pointerup", () => el.classList.remove("down"), { passive: true });
  addEventListener("resize", go, { passive: true });
  addEventListener("transitionend", () => { if (snap) go(); }, true); // an element that animates under the box (hover growth) wakes it
  addEventListener("scroll", () => { if (last) pick(document.elementFromPoint(last.clientX, last.clientY)); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { snap = null; el.classList.remove("on"); });
})();
