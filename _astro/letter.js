// Contact form as a paper letter: drag it and flick to throw. It folds into a paper plane and flies off,
// then a panel offers WhatsApp / email with the message already filled in (the site is static, so the
// final tap is what actually delivers it).
(() => {
  const form = document.querySelector("[data-form]");
  if (!form) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touchy = matchMedia("(pointer: coarse)").matches;
  const el = (n) => form.elements.namedItem(n);
  const submitRow = form.querySelector(".submit-row");
  const sendBtn = form.querySelector("[data-submit]");
  const EMAIL = "yazid234g@gmail.com";
  const wa = document.querySelector('a[href*="wa.me/"]')?.getAttribute("href") || "https://wa.me/6285777610056";

  const paper = document.createElement("div");
  paper.className = "lt";
  paper.hidden = true;
  paper.setAttribute("aria-hidden", "true");
  paper.innerHTML = '<div class="lt-sheet"><p class="lt-to">DEAR ZED,</p><p class="lt-body"></p><p class="lt-from"></p><span class="lt-fold"></span></div><p class="mono muted lt-hint"></p>';
  submitRow.before(paper);
  const sheet = paper.querySelector(".lt-sheet");
  const bodyEl = paper.querySelector(".lt-body");
  const fromEl = paper.querySelector(".lt-from");
  paper.querySelector(".lt-hint").textContent = touchy ? "Drag the letter and flick it to send" : "Drag the letter and flick it to send, or press the button";

  const sync = () => {
    const m = el("message").value.trim();
    paper.hidden = !m;
    bodyEl.textContent = m;
    const n = el("name").value.trim();
    fromEl.textContent = n ? "— " + n : "";
  };
  ["message", "name"].forEach((k) => el(k).addEventListener("input", sync));
  sync();

  const rules = {
    name: (v) => v.trim().length > 0,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    message: (v) => v.trim().length >= 20,
  };
  const validate = () => {
    let ok = true, first = null;
    for (const k in rules) {
      const i = el(k), good = rules[k](i.value);
      i.closest(".field").classList.toggle("invalid", !good);
      i.setAttribute("aria-invalid", String(!good));
      if (!good) { ok = false; first = first || i; }
    }
    if (first) first.focus({ preventScroll: false });
    return ok;
  };

  const compose = () => {
    const name = el("name").value.trim(), company = el("company").value.trim();
    return `Hi Zed, I'm ${name}${company ? " from " + company : ""}.\n\n${el("message").value.trim()}\n\nTimeline: ${el("timeline").value}\nReply to: ${el("email").value.trim()}`;
  };

  const KEY = "e8a9a131-61dd-4a1b-b35e-00d084c3169d";
  const deliver = (text) => {
    const ctl = new AbortController();
    setTimeout(() => ctl.abort(), 15000);
    return fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      signal: ctl.signal,
      body: JSON.stringify({
        access_key: KEY,
        subject: "Portfolio enquiry from " + el("name").value.trim(),
        from_name: el("name").value.trim(),
        name: el("name").value.trim(),
        email: el("email").value.trim(),
        company: el("company").value.trim(),
        timeline: el("timeline").value,
        message: el("message").value.trim(),
        botcheck: "",
      }),
    }).then((r) => r.json()).then((j) => !!j.success).catch(() => false);
  };

  const PLANE = '<svg viewBox="0 0 24 24" width="64" height="64"><path d="M2 12 22 3l-5 18-5-7z" fill="#fff" stroke="#0f1420" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 14 22 3" stroke="#0f1420" stroke-width="1.1"/></svg>';

  const fly = (rect, vx, vy) => new Promise((resolve) => {
    const sx = rect.left + rect.width / 2, sy = rect.top + rect.height / 2;
    let dx = vx, dy = vy;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    if (dy > -0.15) { dx = 0.62; dy = -0.78; } // thrown sideways or down: send it up and to the right
    const L = Math.hypot(innerWidth, innerHeight) * 1.25;
    const ex = sx + dx * L, ey = sy + dy * L;
    const bend = L * 0.16 * (dx >= 0 ? -1 : 1);
    const cx = sx + dx * L * 0.45 - dy * bend, cy = sy + dy * L * 0.45 + dx * bend;
    const plane = document.createElement("div");
    plane.className = "lt-plane";
    plane.innerHTML = PLANE;
    plane.style.transform = `translate(${sx}px,${sy}px) scale(.3)`;
    document.body.append(plane);
    sheet.classList.add("lt-gone");
    const at = (t) => {
      const u = 1 - t;
      return [u * u * sx + 2 * u * t * cx + t * t * ex, u * u * sy + 2 * u * t * cy + t * t * ey];
    };
    const T0 = performance.now(), FOLD = 260, FLIGHT = 1250;
    let lastDot = 0;
    const frame = (now) => {
      const el_ = now - T0;
      if (el_ < FOLD) {
        const k = el_ / FOLD;
        plane.style.transform = `translate(${sx}px,${sy}px) scale(${0.3 + 0.7 * k}) rotate(${(1 - k) * -25}deg)`;
        requestAnimationFrame(frame);
        return;
      }
      const t = Math.min(1, (el_ - FOLD) / FLIGHT), te = Math.pow(t, 1.7);
      const [x, y] = at(te);
      const [x2, y2] = at(Math.min(1, te + 0.01));
      const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 45;
      plane.style.transform = `translate(${x}px,${y}px) rotate(${ang}deg) scale(${1 - te * 0.35})`;
      if (now - lastDot > 40 && t < 0.92) {
        lastDot = now;
        const d = document.createElement("i");
        d.className = "lt-dot";
        d.style.left = x + "px"; d.style.top = y + "px";
        document.body.append(d);
        d.animate([{ opacity: 0.8, transform: "scale(1)" }, { opacity: 0, transform: "scale(.2)" }], { duration: 650, easing: "ease-out" }).onfinish = () => d.remove();
      }
      if (t < 1) requestAnimationFrame(frame);
      else { plane.remove(); resolve(); }
    };
    requestAnimationFrame(frame);
  });

  const done = (text, ok) => {
    const name = el("name").value.trim().split(/\s+/)[0];
    const subject = "Project enquiry from " + el("name").value.trim();
    const panel = document.createElement("div");
    panel.className = "lt-done";
    panel.tabIndex = -1;
    panel.innerHTML = '<p class="mono muted"></p><h3></h3><p></p><div class="lt-btns"><a class="btn lt-wa" target="_blank" rel="noopener">Send via WhatsApp <span aria-hidden="true" class="arrow">→</span></a><a class="btn">Send via email <span aria-hidden="true" class="arrow">→</span></a><button class="btn btn--ghost" type="button">Copy message</button></div><button class="lt-again" type="button">Write another letter</button>';
    const [aWa, aMail] = panel.querySelectorAll("a");
    const [lab, , msg] = panel.querySelectorAll(".mono, h3, p:not(.mono)");
    lab.textContent = ok ? "DELIVERED ✓" : "NOT DELIVERED";
    panel.querySelector("h3").textContent = ok ? `Delivered to Zed's inbox, ${name}.` : `Your letter didn't arrive, ${name}.`;
    msg.textContent = ok ? "Zed will reply to your email. Want a faster answer? Ping on WhatsApp too." : "Couldn't reach the inbox. Send it via WhatsApp or email instead, your message is already filled in.";
    if (ok) panel.querySelector(".btn--ghost").remove(), aMail.remove();
    aWa.href = wa + "?text=" + encodeURIComponent(text);
    if (!ok) aMail.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    const copy = panel.querySelector(".btn--ghost");
    if (copy) copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = "Copied ✓"; } catch { copy.textContent = "Copy failed"; }
      setTimeout(() => (copy.textContent = "Copy message"), 1800);
    });
    panel.querySelector(".lt-again").addEventListener("click", () => {
      panel.remove();
      form.classList.remove("lt-sent");
      sheet.classList.remove("lt-gone");
      sheet.style.transform = "";
      busy = false;
      el("message").focus();
    });
    form.classList.add("lt-sent");
    form.append(panel);
    panel.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    panel.focus({ preventScroll: true });
  };

  let busy = false;
  const send = (vx = 0.5, vy = -0.9) => {
    if (busy) return false;
    if (form.querySelector(".hp input")?.value) return false; // honeypot
    if (!validate()) {
      sheet.classList.remove("lt-shake");
      void sheet.offsetWidth;
      sheet.classList.add("lt-shake");
      return false;
    }
    busy = true;
    const text = compose();
    const sent = deliver(text);
    if (reduced || paper.hidden) { sent.then((ok) => done(text, ok)); return true; }
    Promise.all([fly(sheet.getBoundingClientRect(), vx, vy), sent]).then(([, ok]) => done(text, ok));
    return true;
  };

  // The button and Enter still work: they throw the letter on its own.
  document.addEventListener("submit", (e) => {
    if (e.target !== form) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    send();
  }, true);

  // Drag + flick
  let drag = null;
  sheet.addEventListener("pointerdown", (e) => {
    if (busy) return;
    sheet.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, pts: [[performance.now(), e.clientX, e.clientY]] };
    sheet.classList.add("drag");
  });
  sheet.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now();
    sheet.style.transform = `translate(${dx}px,${dy}px) rotate(${-2.5 + dx * 0.05}deg)`;
    drag.pts.push([now, e.clientX, e.clientY]);
    while (drag.pts.length > 2 && now - drag.pts[0][0] > 100) drag.pts.shift();
  });
  const release = (e) => {
    if (!drag) return;
    const pts = drag.pts, a = pts[0], b = pts[pts.length - 1], dt = Math.max(1, b[0] - a[0]);
    const vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt, speed = Math.hypot(vx, vy);
    const moved = Math.hypot(b[1] - drag.x, b[2] - drag.y), up = b[2] - drag.y;
    drag = null;
    sheet.classList.remove("drag");
    const thrown = e.type === "pointerup" && ((speed > 0.9 && moved > 30) || up < -150);
    if (thrown && send(vx, vy)) return;
    sheet.style.transform = ""; // spring back
  };
  sheet.addEventListener("pointerup", release);
  sheet.addEventListener("pointercancel", release);
})();
