(() => {
  // Glass edge for the floating top bar: bends what is behind it and adds a faint rainbow rim.
  const inner = document.querySelector(".header .header-inner");
  if (!inner) return;
  const glass = "html body .header.scrolled .header-inner[data-astro-cid-nen7h5rs]";
  const rim = "inset 6px 0 8px -5px rgb(40 140 255), inset -6px 0 8px -5px rgb(255 60 170), inset 0 2px 3px -2px rgb(40 230 170 / 90%), inset 0 -2px 3px -2px rgb(255 170 30 / 90%)";
  const style = document.createElement("style");
  style.textContent = `
    ${glass}::before {
      background: linear-gradient(135deg, rgb(255 255 255 / 58%), rgb(255 255 255 / 42%) 50%, rgb(255 255 255 / 50%));
      box-shadow: 0 12px 32px rgb(15 20 32 / 16%), 0 0 0 1px rgb(15 20 32 / 6%), inset 0 1px 1px rgb(255 255 255 / 90%), ${rim};
    }
    @media (hover: hover) {
      ${glass}:hover::before {
        box-shadow: 0 18px 40px rgb(15 20 32 / 22%), 0 0 0 1px rgb(15 20 32 / 8%), inset 0 2px 2px #fff, ${rim};
      }
    }
  `;
  document.head.append(style);

  // Only Chromium can bend a backdrop through an SVG filter; other browsers keep the rim.
  if (document.documentElement.classList.contains("lite") || !/Chrome\//.test(navigator.userAgent) || !CSS.supports("backdrop-filter", "url(#nav-lens)")) return;
  const channel = (name, scale, row) =>
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
     <feColorMatrix type="matrix" values="${row}" result="${name}"/>`;
  // How far the red, green and blue copies are pulled apart at the rim (the rainbow edge). Phones get a thinner one.
  const fringe = matchMedia("(pointer: coarse)").matches ? [47, 42, 37] : [56, 42, 28];
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <filter id="nav-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage result="map" x="0" y="0" preserveAspectRatio="none"/>
      ${channel("r", fringe[0], "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0")}
      ${channel("g", fringe[1], "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0")}
      ${channel("b", fringe[2], "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0")}
      <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>
      <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1"/>
    </filter></svg>`);
  const map = document.querySelector("#nav-lens feImage");
  style.textContent += `
    ${glass}::before { -webkit-backdrop-filter: blur(3px) url(#nav-lens) saturate(1.9); backdrop-filter: blur(3px) url(#nav-lens) saturate(1.9); }
  `;

  // Red and green of the map say how far to pull each edge pixel towards the middle.
  function draw() {
    const glassStyle = getComputedStyle(inner, "::before");
    const w = Math.round(parseFloat(glassStyle.width)), h = Math.round(parseFloat(glassStyle.height));
    if (!w || !h) return;
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const context = canvas.getContext("2d");
    const image = context.createImageData(w, h);
    const radius = h / 2, depth = Math.min(28, radius);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x + 0.5 - Math.min(Math.max(x + 0.5, radius), w - radius);
        const dy = y + 0.5 - radius;
        const length = Math.hypot(dx, dy) || 1;
        const bend = Math.max(0, 1 - Math.max(0, radius - length) / depth) ** 2;
        const i = (y * w + x) * 4;
        image.data[i] = 128 - (dx / length) * bend * 127;
        image.data[i + 1] = 128 - (dy / length) * bend * 127;
        image.data[i + 2] = 128;
        image.data[i + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    map.setAttribute("href", canvas.toDataURL());
    map.setAttribute("width", w);
    map.setAttribute("height", h);
  }
  // The bar animates its width when it starts floating, so redraw once it settles.
  let timer = 0;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(draw, 150);
  }).observe(inner);
  draw();
})();
