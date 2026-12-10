(() => {
  // Home headline: the blue italic word "obvious" erases itself and is typed out again, over and over.
  const word = document.querySelector("#hero-title em.accent");
  if (!word || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const text = word.textContent;
  word.setAttribute("aria-label", text);
  word.textContent = "";
  const letters = [...text].map((ch) => {
    const s = document.createElement("span");
    s.className = "ob-l";
    s.setAttribute("aria-hidden", "true");
    s.textContent = ch;
    word.append(s);
    return s;
  });
  const css = document.createElement("style");
  css.textContent = `
    .ob-l { display: inline-block; transition: opacity .28s ease, transform .38s cubic-bezier(.2,1.5,.4,1), filter .3s ease; }
    .ob-l.gone { opacity: 0; transform: translateY(.22em) scale(.9); filter: blur(5px); }
    .ob-l.cur::after { content: ""; display: inline-block; width: .055em; height: .82em; margin-left: .03em; vertical-align: -.06em; background: currentColor; border-radius: 2px; animation: ob-caret .7s steps(1) infinite; }
    .ob-l.cur { margin-right: -.09em; }
    @keyframes ob-caret { 50% { opacity: 0; } }
  `;
  document.head.append(css);

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const caret = (i) => letters.forEach((l, k) => l.classList.toggle("cur", k === i));
  (async function loop() {
    await wait(4500);
    for (;;) {
      if (document.hidden) { await wait(800); continue; }
      for (let i = letters.length - 1; i >= 0; i--) { letters[i].classList.add("gone"); await wait(55); }
      await wait(450);
      for (let i = 0; i < letters.length; i++) { caret(i); letters[i].classList.remove("gone"); await wait(95); }
      await wait(1300);
      caret(-1);
      await wait(5200);
    }
  })();
})();
