(() => {
  const schools = {
    sman8: {
      title: "IT Trainer, SMAN 8 Jakarta",
      meta: "May 2025 · 5 days · 120+ students",
      text: "Led a five-day intensive web development course for 120+ high school students, covering web development fundamentals through hands-on sessions focused on building responsive user interfaces.",
      photos: ["/media/training/sman8-3.webp", "/media/training/sman8-1.webp", "/media/training/sman8-2.webp"],
    },
    qurrota: {
      title: "IT Trainer, Qurrota A’yun Boarding School",
      meta: "Feb 2025 · 3 days · 80+ students",
      text: "Delivered a three-day intensive web development training for 80+ vocational school students, guiding them through hands-on sessions to build responsive web projects using HTML, CSS, and JavaScript.",
      photos: [],
    },
    smkn10: {
      title: "IT Trainer, SMKN 10 Jakarta",
      meta: "Feb 2025 · 2 days · 50+ students",
      text: "Conducted a two-day web development training for 50+ vocational school students, teaching core web principles through hands-on responsive UI activities.",
      photos: [],
    },
    alanwar: {
      title: "IT Trainer, SMA Al Anwar Bina Mulia",
      meta: "Nov 2024 · 3 days · 40+ students",
      text: "Led a three-day web development training for 40+ high school students, introducing essential web technologies through hands-on sessions on responsive UI layouts.",
      photos: [],
    },
    smkn26: {
      title: "IT Trainer, SMKN 26 Jakarta",
      meta: "Sep 2024 · 4 days · 60+ students",
      text: "Facilitated a four-day intensive web development program for 60+ vocational school students, delivering core fundamentals and guiding hands-on practice in building responsive user interfaces.",
      photos: [],
    },
  };
  if (!window.HTMLDialogElement) return;

  const style = document.createElement("style");
  style.textContent = `
    .row.has-docs { cursor: zoom-in; }
    .docs-cursor { position: fixed; top: 0; left: 0; z-index: 60; pointer-events: none; padding: 0.7rem 1.2rem; border-radius: 999px; background: var(--ink); color: var(--paper); font: 12px/1 var(--mono); letter-spacing: 0.08em; text-transform: uppercase; box-shadow: 0 10px 24px rgb(15 20 32 / 25%); opacity: 0; scale: 0.5; transition: opacity 0.2s ease-in-out, scale 0.2s ease-in-out; }
    .docs-cursor.on { opacity: 1; scale: 1; }
    @media (hover: hover) and (pointer: fine) { .row.has-docs, .row.has-docs * { cursor: none; } }
    .docs { width: min(94vw, 980px); max-width: none; max-height: 92vh; margin: auto; padding: 0; border: 0; border-radius: 14px; background: var(--paper); color: var(--ink); overscroll-behavior: contain; }
    .docs[open] { animation: docs-in 0.35s ease-in-out; }
    .docs::backdrop { background: rgb(15 20 32 / 85%); }
    .docs-body { padding: 1.5rem; display: grid; gap: 1rem; }
    .docs h2 { margin: 0; font-size: clamp(1.6rem, 4vw, 2.4rem); }
    .docs p { margin: 0; }
    .docs-photos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
    .docs-photos img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 8px; }
    .docs-photos img[src$="sman8-3.webp"] { object-position: 50% 62%; }
    .docs button { justify-self: center; font: inherit; padding: 0.6rem 1.4rem; border: 0; border-radius: 999px; background: var(--ink); color: var(--paper); cursor: pointer; }
    @media (max-width: 520px) { .docs-photos { grid-template-columns: 1fr; } }
    @keyframes docs-in { from { opacity: 0; transform: scale(0.92); } }
    @media (prefers-reduced-motion: reduce) { .docs[open] { animation: none; } .docs-cursor { transition: none; } }
  `;
  document.head.append(style);

  const dialog = document.createElement("dialog");
  dialog.className = "docs";
  document.body.append(dialog);
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("button")) dialog.close();
  });

  const label = document.createElement("div");
  label.className = "docs-cursor";
  label.setAttribute("aria-hidden", "true");
  label.textContent = "Detail";
  document.body.append(label);
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  let mx = 0, my = 0;
  function follow(e) {
    mx = e.clientX;
    my = e.clientY;
    label.style.translate = `calc(${mx}px - 50%) calc(${my}px - 50%)`;
    label.classList.toggle("on", fine.matches && !dialog.open && !!e.target.closest?.(".row.has-docs"));
  }
  window.addEventListener("pointermove", follow);
  window.addEventListener("scroll", () => {
    if (!document.elementFromPoint(mx, my)?.closest(".row.has-docs")) label.classList.remove("on");
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => label.classList.remove("on"));

  function open(school) {
    dialog.setAttribute("aria-label", school.title);
    dialog.innerHTML = `
      <div class="docs-body">
        <p class="mono muted">${school.meta}</p>
        <h2 class="serif">${school.title}</h2>
        <p>${school.text}</p>
        ${school.photos.length ? `<div class="docs-photos">
          ${school.photos.map((src, i) => `<img src="${src}" alt="Training documentation ${i + 1}">`).join("")}
        </div>` : ""}
        <button type="button">Close</button>
      </div>`;
    label.classList.remove("on");
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  Object.entries(schools).forEach(([id, school]) => {
    const row = document.querySelector(`img[src="/media/logos/${id}.png"]`)?.closest(".row");
    if (!row) return;
    row.classList.add("has-docs");
    row.tabIndex = 0;
    row.setAttribute("role", "button");
    row.addEventListener("click", () => open(school));
    row.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      open(school);
    });
  });
})();
