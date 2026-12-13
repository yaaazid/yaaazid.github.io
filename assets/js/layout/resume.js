(() => {
  const trigger = document.querySelector("a[data-resume]");
  if (!trigger || !window.HTMLDialogElement) return;

  const style = document.createElement("style");
  style.textContent = `
    .resume { width: min(94vw, calc((94vh - 4rem) * 0.76)); min-width: min(94vw, 340px); max-width: none; height: 94vh; max-height: none; margin: auto; padding: 0; border: 0; background: transparent; }
    .resume[open] { display: flex; flex-direction: column; gap: 1rem; animation: resume-in 0.35s ease-in-out; }
    .resume::backdrop { background: rgb(15 20 32 / 85%); }
    .resume-pages { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; border-radius: 12px; background: #fff; }
    .resume-pages img { display: block; width: 100%; height: auto; }
    .resume-pages img + img { border-top: 8px solid #d3d8e1; }
    .resume-bar { display: flex; justify-content: center; flex-wrap: wrap; gap: 0.75rem; }
    .resume-bar > * { font: inherit; padding: 0.6rem 1.2rem; border: 0; border-radius: 999px; background: #f7f8fa; color: #0f1420; cursor: pointer; text-decoration: none; }
    @keyframes resume-in { from { opacity: 0; transform: scale(0.92); } }
    @media (prefers-reduced-motion: reduce) { .resume[open] { animation: none; } }
  `;
  document.head.append(style);

  const dialog = document.createElement("dialog");
  dialog.className = "resume";
  dialog.setAttribute("aria-label", "Resume preview");
  dialog.innerHTML = `
    <div class="resume-pages" tabindex="0">
      ${[1, 2, 3].map((n) => `<img src="/media/resume/page-${n}.webp" alt="Resume page ${n}" width="1406" height="1988" loading="lazy">`).join("")}
    </div>
    <div class="resume-bar">
      <a href="/media/resume.pdf" download="Yazid Denny Troya CV.pdf">Download PDF</a>
      <button type="button">Close</button>
    </div>
  `;
  document.body.append(dialog);

  trigger.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    dialog.showModal();
    dialog.querySelector(".resume-pages").scrollTop = 0;
  });
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
})();
