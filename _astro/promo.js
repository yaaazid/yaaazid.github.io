// Small floating promo card at the bottom: animated avatar + "Start a project". Sits beside the dock
// (above it on narrow screens), can be dismissed, and stays dismissed for a day.
(() => {
  if (window.top !== window) return;
  const path = location.pathname.replace(/\/+$/, "") || "/";
  if (["/contact", "/project-request", "/thank-you", "/404.html"].includes(path)) return;
  const KEY = "promo-hide-until", SEEN = "promo-seen";
  try { if (Number(localStorage.getItem(KEY)) > Date.now()) return; } catch {}
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN) === "1"; } catch {}

  const css = document.createElement("style");
  css.textContent = `
    .promo { position: fixed; z-index: 55; left: max(1.2rem, env(safe-area-inset-left)); bottom: max(1rem, env(safe-area-inset-bottom));
      display: flex; align-items: center; gap: .75rem; width: min(380px, calc(100vw - 2rem)); padding: .5rem .6rem .5rem .5rem; box-sizing: border-box;
      border-radius: 22px; color: #0f1420; text-decoration: none;
      background: linear-gradient(180deg, rgb(255 255 255 / 88%), rgb(244 246 251 / 82%));
      -webkit-backdrop-filter: blur(16px) saturate(170%); backdrop-filter: blur(16px) saturate(170%);
      box-shadow: 0 18px 40px -14px rgb(15 20 32 / 45%), 0 0 0 1px rgb(15 20 32 / 8%), inset 0 1px 1px rgb(255 255 255 / 90%);
      opacity: 0; transform: translateY(18px) scale(.97); pointer-events: none; }
    .promo.on { opacity: 1; transform: none; pointer-events: auto; transition: opacity .45s ease, transform .6s cubic-bezier(.2,1.25,.4,1); }
    .promo.instant.on { transition: none; }
    .promo.off { opacity: 0; transform: translateY(14px) scale(.97); pointer-events: none; transition: opacity .25s, transform .25s; }
    .promo-av { flex: none; width: 58px; height: 58px; border-radius: 50%; overflow: hidden; background: #fff; box-shadow: 0 0 0 2px #fff, 0 0 0 3px rgb(36 85 230 / 35%); position: relative; }
    .promo-av video, .promo-av img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
    .promo-tx { min-width: 0; flex: 1; line-height: 1.2; }
    .promo-tx b { display: block; font-size: .9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 600; }
    .promo-tx span { display: flex; white-space: nowrap; align-items: center; gap: .4rem; margin-top: .2rem; font-size: .8rem; color: #4b5563; }
    .promo-tx i { width: .45rem; height: .45rem; border-radius: 50%; background: #34d36b; flex: none; box-shadow: 0 0 0 3px rgb(52 211 107 / 22%); }
    .promo-go { flex: none; display: inline-flex; align-items: center; gap: .3rem; padding: .55rem .85rem; border-radius: 99px; background: #0f1420; color: #fff; font-size: .82rem; font-weight: 500; white-space: nowrap; transition: background .2s; }
    .promo:hover .promo-go { background: #2455e6; }
    .promo-x { position: absolute; top: -9px; right: -7px; width: 24px; height: 24px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: #0f1420; color: #fff; font-size: 14px; line-height: 1; cursor: pointer; box-shadow: 0 4px 10px rgb(15 20 32 / 35%); }
    .promo-x:hover { background: #b3122a; }
    @media (max-width: 1100px) { .promo { left: 50%; right: auto; bottom: calc(max(1rem, env(safe-area-inset-bottom)) + 4.6rem); margin-left: calc(min(380px, calc(100vw - 2rem)) / -2); } }
    @media (max-width: 420px) { .promo-av { width: 50px; height: 50px; } .promo-tx span { display: none; } }
    @media (prefers-reduced-motion: reduce) { .promo.on, .promo.off { transition: none; } }
    @media print { .promo { display: none; } }
  `;
  document.head.append(css);

  const a = document.createElement("div");
  a.className = "promo";
  a.setAttribute("role", "complementary");
  a.setAttribute("aria-label", "Start a project");
  a.innerHTML = `
    <a class="promo-link" href="/project-request/" style="display:contents;color:inherit;text-decoration:none">
      <span class="promo-av"><img src="/media/promo-avatar.webp" alt="" width="58" height="58"></span>
      <span class="promo-tx"><b>Got a project?</b><span><i></i>Open for projects</span></span>
      <span class="promo-go">Start a project <span aria-hidden="true">→</span></span>
    </a>
    <button class="promo-x" type="button" aria-label="Dismiss">×</button>`;
  document.body.append(a);

  const av = a.querySelector(".promo-av");
  function addVideo() {
    if (reduce || saveData) return;
    const v = document.createElement("video");
    v.src = v.canPlayType('video/mp4; codecs="avc1.42E01E"') ? "/media/promo-avatar.mp4" : "/media/promo-avatar.webm";
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.addEventListener("playing", () => { v.style.opacity = 1; }, { once: true });
    v.style.opacity = 0;
    av.append(v);
    v.play().catch(() => v.remove());
    // Save battery: pause while the tab is hidden or the card is gone.
    document.addEventListener("visibilitychange", () => { document.hidden ? v.pause() : v.play().catch(() => {}); });
    a.addEventListener("promo-close", () => v.pause());
  }

  a.querySelector(".promo-x").addEventListener("click", () => {
    a.classList.remove("on"); a.classList.add("off");
    try { localStorage.setItem(KEY, String(Date.now() + 24 * 3600 * 1000)); } catch {}
    a.dispatchEvent(new Event("promo-close"));
    setTimeout(() => a.remove(), 300);
  });

  const show = () => {
    if (seen) a.classList.add("instant");
    requestAnimationFrame(() => requestAnimationFrame(() => a.classList.add("on")));
    try { sessionStorage.setItem(SEEN, "1"); } catch {}
    addVideo();
  };
  const start = () => setTimeout(show, seen ? 0 : 2200);
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
