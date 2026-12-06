(() => {
  // A "Zed · Dev" cursor with a chat bubble on the portrait: it pops up for a few seconds, goes away, and comes back with a new line.
  const frame = document.querySelector("main .portrait .frame");
  if (!frame) return;
  const lines = ["Hi, I'm Zed 👋", "Need a website or an app?", "Let's build something together.", "Say hi at the Contact page!"];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const style = document.createElement("style");
  style.textContent = `
    .chat-cursor { position: absolute; z-index: 3; left: 60%; top: 70%; width: 0; height: 0; pointer-events: none; opacity: 0;
      transition: opacity 0.25s ease, transform 0.6s cubic-bezier(0.34, 1.5, 0.5, 1); transform: translate(0, 14px); }
    .chat-cursor.on { opacity: 1; transform: translate(0, 0); }
    .chat-cursor .tag { position: absolute; left: -14px; top: 6px; white-space: nowrap; background: var(--accent, #2455e6); color: #fff;
      font: 600 0.78rem/1 system-ui, sans-serif; padding: 0.38rem 0.65rem; border-radius: 999px; box-shadow: 0 6px 14px rgb(36 85 230 / 35%); }
    .chat-cursor.flip .tag { left: auto; right: -2px; }
    .chat-cursor .tag b { font-weight: 400; opacity: 0.7; margin: 0 0.15rem; }
    .chat-cursor .bubble { position: absolute; right: -2px; bottom: 14px; width: max-content; max-width: min(15rem, 62vw); background: #fff; color: var(--ink, #0f1420);
      font: 500 0.88rem/1.35 system-ui, sans-serif; padding: 0.6rem 0.85rem; border-radius: 16px 16px 4px 16px; border: 1px solid var(--line, #d3d8e1);
      box-shadow: 0 10px 26px rgb(15 20 32 / 18%); transform-origin: 100% 100%; transform: scale(0.3); opacity: 0;
      transition: transform 0.45s cubic-bezier(0.34, 1.7, 0.5, 1), opacity 0.2s ease; }
    .chat-cursor.say .bubble { transform: scale(1); opacity: 1; }
    .chat-cursor .dots { display: inline-flex; gap: 4px; padding: 0.3rem 0; }
    .chat-cursor .dots i { width: 6px; height: 6px; border-radius: 50%; background: #9aa3b5; animation: chat-dot 1s infinite ease-in-out; }
    .chat-cursor .dots i:nth-child(2) { animation-delay: 0.15s; }
    .chat-cursor .dots i:nth-child(3) { animation-delay: 0.3s; }
    @keyframes chat-dot { 0%, 70%, 100% { transform: translateY(0); opacity: 0.5; } 35% { transform: translateY(-4px); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .chat-cursor, .chat-cursor .bubble { transition: opacity 0.2s; transform: none; } .chat-cursor .dots i { animation: none; } }
  `;
  document.head.append(style);

  const cursor = document.createElement("div");
  cursor.className = "chat-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = `<span class="tag">Zed<b>·</b>Dev</span><div class="bubble"></div>`;
  frame.append(cursor);
  const bubble = cursor.querySelector(".bubble");

  let n = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  (async function loop() {
    await wait(1800);
    for (;;) {
      // pick a new random spot that keeps the tag and the bubble inside the photo
      const line = lines[n++ % lines.length];
      bubble.textContent = line;
      const tag = cursor.querySelector(".tag"), pad = 10;
      const tw = tag.offsetWidth, th = tag.offsetHeight;
      bubble.style.maxWidth = `${Math.min(240, frame.clientWidth - 2 * pad - 4)}px`;
      const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
      let loX = bw - 2 + pad, hiX = frame.clientWidth - (tw - 14) - pad;
      const flip = loX >= hiX; // too narrow for the tag on the right: hang it to the left instead
      cursor.classList.toggle("flip", flip);
      if (flip) { loX = Math.max(bw, tw) - 2 + pad; hiX = frame.clientWidth - 2 - pad; }
      const loY = 14 + bh + pad, hiY = frame.clientHeight - (6 + th) - pad;
      const x = loX < hiX ? loX + Math.random() * (hiX - loX) : loX;
      const y = loY < hiY ? loY + Math.random() * (hiY - loY) : loY;
      cursor.style.left = `${x}px`;
      cursor.style.top = `${y}px`;
      cursor.classList.add("on");
      await wait(600);
      bubble.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
      cursor.classList.add("say");
      await wait(reduced ? 300 : 900);
      bubble.textContent = line;
      await wait(3800);
      cursor.classList.remove("say");
      await wait(350);
      cursor.classList.remove("on");
      await wait(2600);
    }
  })();
})();
