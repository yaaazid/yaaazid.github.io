(() => {
  const schools = {
    sman8: {
      title: "IT Trainer, SMAN 8 Jakarta",
      meta: "May 2025 · 5 days · 120+ students",
      text: "Led a five-day intensive web development course for 120+ high school students, covering web development fundamentals through hands-on sessions focused on building responsive user interfaces.",
      photos: ["/media/sman8-3.jpg", "/media/sman8-1.jpg", "/media/sman8-2.jpg"],
    },
  };
  if (!window.HTMLDialogElement) return;

  const style = document.createElement("style");
  style.textContent = `
    .row.has-docs { cursor: zoom-in; }
    .docs { width: min(94vw, 980px); max-width: none; max-height: 92vh; margin: auto; padding: 0; border: 0; border-radius: 14px; background: var(--paper); color: var(--ink); overscroll-behavior: contain; }
    .docs[open] { animation: docs-in 0.35s ease-in-out; }
    .docs::backdrop { background: rgb(28 27 24 / 85%); }
    .docs-body { padding: 1.5rem; display: grid; gap: 1rem; }
    .docs h2 { margin: 0; font-size: clamp(1.6rem, 4vw, 2.4rem); }
    .docs p { margin: 0; }
    .docs-photos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
    .docs-photos img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 8px; }
    .docs-photos img[src$="sman8-3.jpg"] { object-position: 50% 62%; }
    .docs button { justify-self: center; font: inherit; padding: 0.6rem 1.4rem; border: 0; border-radius: 999px; background: var(--ink); color: var(--paper); cursor: pointer; }
    @media (max-width: 520px) { .docs-photos { grid-template-columns: 1fr; } }
    @keyframes docs-in { from { opacity: 0; transform: scale(0.92); } }
    @media (prefers-reduced-motion: reduce) { .docs[open] { animation: none; } }
  `;
  document.head.append(style);

  const dialog = document.createElement("dialog");
  dialog.className = "docs";
  document.body.append(dialog);
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("button")) dialog.close();
  });

  function open(school) {
    dialog.setAttribute("aria-label", school.title);
    dialog.innerHTML = `
      <div class="docs-body">
        <p class="mono muted">${school.meta}</p>
        <h2 class="serif">${school.title}</h2>
        <p>${school.text}</p>
        <div class="docs-photos">
          ${school.photos.map((src, i) => `<img src="${src}" alt="Training documentation ${i + 1}">`).join("")}
        </div>
        <button type="button">Close</button>
      </div>`;
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  Object.entries(schools).forEach(([id, school]) => {
    const row = document.querySelector(`img[src="/media/logo-${id}.png"]`)?.closest(".row");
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
