(() => {
  // A "Zed · Dev" cursor with a chat bubble on the portrait: it pops up for a few seconds, goes away, and comes back with a new line.
  const frame = document.querySelector("main .portrait .frame");
  if (!frame) return;
  const lines = ["Hi, I'm Zed 👋", "Need a website or an app?", "Let's build something together.", "Say hi at the Contact page!"];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const style = document.createElement("style");
  style.textContent = `
    @font-face { font-family: "Inter Chat"; font-weight: 600; font-style: normal; font-display: swap; src: url(/assets/fonts/inter/inter-latin-600-normal.woff2) format("woff2"); }
    .chat-cursor { position: absolute; z-index: 3; left: 60%; top: 70%; width: 0; height: 0; pointer-events: none; opacity: 0;
      transition: opacity 0.25s ease, transform 0.6s cubic-bezier(0.34, 1.5, 0.5, 1); transform: translate(0, 14px); }
    .chat-cursor.on { opacity: 1; transform: translate(0, 0); }
    .chat-cursor .bubble { position: absolute; right: -2px; bottom: 14px; width: max-content; max-width: min(15rem, 62vw); color: #ecebe6;
      font: 600 0.92rem/1.35 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter Chat", system-ui, sans-serif; letter-spacing: -0.01em; padding: 0.6rem 0.85rem; border-radius: 16px 16px 4px 16px;
      background: linear-gradient(180deg, rgb(20 26 42 / 42%), rgb(8 10 18 / 52%)); -webkit-backdrop-filter: blur(6px) saturate(1.4); backdrop-filter: blur(6px) saturate(1.4);
      text-shadow: 0 1px 2px rgb(0 0 0 / 55%);
      box-shadow: 0 10px 26px rgb(0 0 0 / 35%), 0 0 0 1px rgb(255 255 255 / 38%), inset 0 1.5px 2px rgb(255 255 255 / 85%),
        inset 0 -2px 3px rgb(255 255 255 / 30%), inset 8px 0 10px -5px rgb(70 160 255 / 90%), inset -8px 0 10px -5px rgb(255 90 190 / 85%),
        inset 0 5px 6px -4px rgb(60 240 180 / 90%), inset 0 -5px 6px -4px rgb(255 180 40 / 90%);
      transform-origin: 100% 100%; transform: scale(0.3); opacity: 0;
      transition: transform 0.45s cubic-bezier(0.34, 1.7, 0.5, 1), opacity 0.2s ease; }
    .chat-cursor.say .bubble { transform: scale(1); opacity: 1; }
    .chat-cursor .dots { display: inline-flex; gap: 4px; padding: 0.3rem 0; }
    .chat-cursor .dots i { width: 6px; height: 6px; border-radius: 50%; background: rgb(255 255 255 / 80%); animation: chat-dot 1s infinite ease-in-out; }
    .chat-cursor .dots i:nth-child(2) { animation-delay: 0.15s; }
    .chat-cursor .dots i:nth-child(3) { animation-delay: 0.3s; }
    @keyframes chat-dot { 0%, 70%, 100% { transform: translateY(0); opacity: 0.5; } 35% { transform: translateY(-4px); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .chat-cursor, .chat-cursor .bubble { transition: opacity 0.2s; transform: none; } .chat-cursor .dots i { animation: none; } }
  `;
  document.head.append(style);

  const cursor = document.createElement("div");
  cursor.className = "chat-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = `<div class="bubble"></div>`;
  frame.append(cursor);
  const bubble = cursor.querySelector(".bubble");

  // Edge refraction like the top bar: only Chromium bends the photo behind the glass through an SVG filter;
  // other browsers keep the blurred glass.
  const bends = /Chrome\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#chat-lens)");
  let lens = null;
  if (bends) {
    document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="chat-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage result="map" x="0" y="0" preserveAspectRatio="none"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="soft"/>
        <feDisplacementMap in="soft" in2="map" scale="22" xChannelSelector="R" yChannelSelector="G"/>
      </filter></svg>`);
    lens = document.querySelector("#chat-lens feImage");
  }
  function lensMap(w, h) {
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const context = canvas.getContext("2d"), image = context.createImageData(w, h);
    const r = Math.min(16, h / 2), rim = 13;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
        const qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0), length = Math.hypot(ox, oy);
        const inside = -(length + Math.min(Math.max(qx, qy), 0) - r);
        let nx = 0, ny = 0;
        if (length > 0) { nx = (ox / length) * Math.sign(px); ny = (oy / length) * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
        const bend = Math.max(0, 1 - Math.max(0, inside) / rim) ** 2;
        const i = (y * w + x) * 4;
        image.data[i] = 128 - nx * bend * 127;
        image.data[i + 1] = 128 - ny * bend * 127;
        image.data[i + 2] = 128;
        image.data[i + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }

  let n = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  (async function loop() {
    await wait(1800);
    try { await document.fonts.load('600 14px "Inter Chat"'); } catch {}
    for (;;) {
      // pick a new random spot that keeps the bubble inside the photo
      const line = lines[n++ % lines.length];
      bubble.textContent = line;
      const pad = 10;
      bubble.style.maxWidth = `${Math.min(240, frame.clientWidth - 2 * pad - 4)}px`;
      const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
      const loX = bw - 2 + pad, hiX = frame.clientWidth - 2 - pad;
      const loY = 14 + bh + pad, hiY = frame.clientHeight + 14 - pad;
      const x = loX < hiX ? loX + Math.random() * (hiX - loX) : loX;
      const y = loY < hiY ? loY + Math.random() * (hiY - loY) : loY;
      if (lens) {
        lens.setAttribute("href", lensMap(bw, bh));
        lens.setAttribute("width", bw);
        lens.setAttribute("height", bh);
        bubble.style.backdropFilter = bubble.style.webkitBackdropFilter = "url(#chat-lens)";
      }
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
