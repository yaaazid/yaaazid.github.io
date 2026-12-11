// Small floating promo card at the bottom: animated avatar + "Start a project". Sits beside the dock
// (above it on narrow screens). Dismissing hides it for this visit only; it comes back next time.
(() => {
  if (window.top !== window) return;
  const path = location.pathname.replace(/\/+$/, "") || "/";
  if (["/contact", "/project-request", "/thank-you", "/404.html"].includes(path)) return;
  const KEY = "promo-hide-until", HIDE = "promo-hidden", SEEN = "promo-seen";
  try { localStorage.removeItem(KEY); } catch {} // older versions remembered the dismissal for a day
  try { if (sessionStorage.getItem(HIDE) === "1") return; } catch {}
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN) === "1"; } catch {}

  const css = document.createElement("style");
  css.textContent = `
    .promo { position: fixed; z-index: 55; right: max(1.2rem, env(safe-area-inset-right)); bottom: max(1rem, env(safe-area-inset-bottom));
      display: flex; align-items: center; gap: .75rem; width: min(380px, calc(100vw - 2rem)); padding: .5rem .55rem .5rem .5rem; box-sizing: border-box;
      border-radius: 999px; color: #0f1420; text-decoration: none;
      opacity: 0; transform: translateY(18px) scale(.97); pointer-events: none; isolation: isolate; }
    /* Same glass as the floating top navbar */
    .promo-glass { position: absolute; inset: 0; z-index: 0; border-radius: 999px; pointer-events: none;
      border: 1px solid rgb(255 255 255 / 65%);
      background: linear-gradient(135deg, rgb(255 255 255 / 58%), rgb(255 255 255 / 42%) 50%, rgb(255 255 255 / 50%));
      -webkit-backdrop-filter: blur(14px) saturate(1.9); backdrop-filter: blur(14px) saturate(1.9);
      box-shadow: 0 12px 32px rgb(15 20 32 / 16%), 0 0 0 1px rgb(15 20 32 / 6%), inset 0 1px 1px rgb(255 255 255 / 90%), inset 6px 0 8px -5px rgb(40 140 255), inset -6px 0 8px -5px rgb(255 60 170), inset 0 2px 3px -2px rgb(40 230 170 / 90%), inset 0 -2px 3px -2px rgb(255 170 30 / 90%); }
    .promo-glass::after { content: ""; position: absolute; inset: 0; border-radius: inherit;
      background: linear-gradient(110deg, transparent 38%, rgb(255 255 255 / 85%) 50%, transparent 62%) no-repeat;
      background-size: 250% 100%; background-position: 130% 0; opacity: 0; }
    @media (hover: hover) {
      .promo-glass { transition: transform .45s ease-in-out, box-shadow .45s ease-in-out; }
      .promo-glass::after { transition: opacity .45s ease-in-out, background-position .9s ease-in-out; }
      .promo:hover .promo-glass { transform: scale(1.012, 1.07);
        box-shadow: 0 18px 40px rgb(15 20 32 / 22%), 0 0 0 1px rgb(15 20 32 / 8%), inset 0 2px 2px #fff, inset 6px 0 8px -5px rgb(40 140 255), inset -6px 0 8px -5px rgb(255 60 170), inset 0 2px 3px -2px rgb(40 230 170 / 90%), inset 0 -2px 3px -2px rgb(255 170 30 / 90%); }
      .promo:hover .promo-glass::after { background-position: -30% 0; opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) { .promo-glass, .promo-glass::after { transition: none !important; } }
    .promo-av, .promo-tx, .promo-go { position: relative; z-index: 1; }
    .promo.on { opacity: 1; transform: translateZ(0); pointer-events: auto; }
    .promo.in { transition: opacity .45s ease, transform .6s cubic-bezier(.2,1.25,.4,1); }
    .promo.off { opacity: 0; transform: translateY(14px) scale(.97); pointer-events: none; transition: opacity .25s, transform .25s; }
    .promo-av { flex: none; width: 58px; height: 58px; border-radius: 50%; overflow: hidden; background: #fff; position: relative; box-shadow: 0 4px 10px -4px rgb(15 20 32 / 35%), inset 0 0 0 1px rgb(255 255 255 / 80%); }
    .promo-av video, .promo-av img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
    .promo-tx { min-width: 0; flex: 1; line-height: 1.2; }
    .promo-tx b { display: block; font-size: .9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 600; }
    .promo-tx span { display: flex; white-space: nowrap; align-items: center; gap: .4rem; margin-top: .2rem; font-size: .8rem; color: #2f3747; }
    .promo-tx i { width: .45rem; height: .45rem; border-radius: 50%; background: #34d36b; flex: none; box-shadow: 0 0 0 3px rgb(52 211 107 / 22%); }
    .promo-go { flex: none; display: inline-flex; align-items: center; gap: .3rem; padding: .55rem .85rem; border-radius: 99px; background: linear-gradient(180deg, rgb(40 48 68 / 88%), rgb(8 11 20 / 92%)); color: #fff; font-size: .82rem; font-weight: 500; white-space: nowrap; box-shadow: inset 0 1px 1px rgb(255 255 255 / 40%), inset 0 0 0 1px rgb(255 255 255 / 10%), 0 6px 12px -6px rgb(15 20 32 / 60%); position: relative; overflow: hidden; }
    .promo-go::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(180deg, #4a74f0, #1f48c9); opacity: 0; transition: opacity .2s; }
    .promo-go > * { position: relative; z-index: 1; }
    .promo:hover .promo-go::after { opacity: 1; }
    .promo-x { position: absolute; top: -9px; right: -7px; width: 24px; height: 24px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: rgb(15 20 32 / 82%); color: #fff; z-index: 2; font-size: 14px; line-height: 1; cursor: pointer; box-shadow: inset 0 1px 1px rgb(255 255 255 / 45%), 0 4px 10px rgb(15 20 32 / 30%); }
    .promo-x:hover { background: #b3122a; }
    @media (max-width: 1100px) { .promo { bottom: calc(max(1rem, env(safe-area-inset-bottom)) + 4.6rem); } }
    @media (max-width: 420px) { .promo-av { width: 50px; height: 50px; } .promo-tx span { display: none; } }
    @media (prefers-reduced-motion: reduce) { .promo.in, .promo.off { transition: none; } }
    .pb { display: none; }
    @media all {
      .promo { width: auto; padding: 0; gap: 0; border-radius: 50%; }
      .promo-glass, .promo-tx, .promo-go { display: none; }
      .promo-av { width: 58px; height: 58px; box-shadow: 0 8px 20px -6px rgb(15 20 32 / 45%), 0 0 0 2px #fff; }
      .pb { display: block; position: absolute; z-index: 1; right: calc(100% - 4px); bottom: calc(100% + 6px); transform-origin: 100% 100%;
        opacity: 0; transform: scale(.4); pointer-events: none; transition: opacity .25s ease, transform .4s cubic-bezier(.2,1.4,.4,1); }
      .pb.show { opacity: 1; transform: none; } .pb-say2.show { pointer-events: auto; cursor: pointer; }
      .pb-typing { display: flex; gap: 5px; padding: 13px 15px; border-radius: 18px 18px 4px 18px;
        border: 1px solid rgb(255 255 255 / 65%);
        background: linear-gradient(135deg, rgb(255 255 255 / 80%), rgb(255 255 255 / 66%) 50%, rgb(255 255 255 / 74%));
        -webkit-backdrop-filter: blur(26px) saturate(2.2) brightness(1.05); backdrop-filter: blur(26px) saturate(2.2) brightness(1.05);
        box-shadow: 0 14px 34px rgb(15 20 32 / 18%), 0 0 0 1px rgb(15 20 32 / 7%), inset 0 1.5px 1px rgb(255 255 255 / 95%), inset 0 -1.5px 2px rgb(255 255 255 / 55%), inset 0 0 16px rgb(255 255 255 / 40%); }
      .pb-typing i { width: 7px; height: 7px; border-radius: 50%; background: #0f1420; opacity: .35; animation: pb-dot 1s infinite; }
      @media (hover: hover) { .promo-av { transition: transform .3s cubic-bezier(.2,1.4,.4,1); } .promo:hover .promo-av { transform: scale(1.07); } }
    .pb-typing i:nth-child(2) { animation-delay: .15s; } .pb-typing i:nth-child(3) { animation-delay: .3s; }
      .pb-say { white-space: nowrap; padding: .62rem 1rem; border-radius: 18px 18px 4px 18px; font-weight: 600; font-size: .92rem; color: #0f1420;
        border: 1px solid rgb(255 255 255 / 65%);
        background: linear-gradient(135deg, rgb(255 255 255 / 80%), rgb(255 255 255 / 66%) 50%, rgb(255 255 255 / 74%));
        -webkit-backdrop-filter: blur(26px) saturate(2.2) brightness(1.05); backdrop-filter: blur(26px) saturate(2.2) brightness(1.05);
        box-shadow: 0 14px 34px rgb(15 20 32 / 18%), 0 0 0 1px rgb(15 20 32 / 7%), inset 0 1.5px 1px rgb(255 255 255 / 95%), inset 0 -1.5px 2px rgb(255 255 255 / 55%), inset 0 0 16px rgb(255 255 255 / 40%); }
      .pb-typing, .pb-say { overflow: hidden; }
      .pb-typing::before, .pb-say::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: -1;
        background: linear-gradient(180deg, rgb(255 255 255 / 55%), rgb(255 255 255 / 0%) 55%); }
      .pb-say2 { overflow: visible; color: #1f48c9; text-decoration: underline; text-decoration-style: dotted; text-underline-offset: 4px; }
      .pb-say2 svg { position: absolute; z-index: 2; right: -10px; bottom: -13px; width: 23px; height: 24px; filter: drop-shadow(0 2px 3px rgb(15 20 32 / 35%)); animation: pb-tap 1.2s ease-in-out infinite; }
      .pb-say2::after { content: ""; position: absolute; inset: -1px; border-radius: inherit; pointer-events: none; border: 2px solid rgb(31 72 201 / 55%); animation: pb-ring 1.4s ease-out infinite; }
    }
    @keyframes pb-tap { 0%, 55%, 100% { transform: translate(0, 0) scale(1); } 70% { transform: translate(-3px, -3px) scale(.82); } }
    @keyframes pb-ring { 0%, 55% { transform: scale(1); opacity: 0; } 62% { opacity: 1; } 100% { transform: scale(1.22, 1.5); opacity: 0; } }
    @keyframes pb-dot { 0%, 60%, 100% { opacity: .35; transform: none; } 30% { opacity: 1; transform: translateY(-3px); } }
    @media (prefers-reduced-motion: reduce) { .pb-say2 svg, .pb-say2::after { animation: none; } }
    @media print { .promo { display: none; } }
  `;
  document.head.append(css);

  const a = document.createElement("div");
  a.className = "promo";
  a.setAttribute("role", "complementary");
  a.setAttribute("aria-label", "Start a project");
  a.innerHTML = `
    <span class="promo-glass"></span>
    <a class="promo-link" href="/project-request/" style="display:contents;color:inherit;text-decoration:none">
      <span class="promo-av"><img src="/media/promo-avatar.webp" alt="" width="58" height="58"></span>
      <span class="promo-tx"><b>Got a project?</b><span><i></i>Open for projects</span></span>
      <span class="promo-go"><span>Start a project</span></span>
      <span class="pb pb-typing" aria-hidden="true"><i></i><i></i><i></i></span><span class="pb pb-say">Got a project?</span><span class="pb pb-say pb-say2">Open this link<svg viewBox="4 2 16 17" width="15" height="16" aria-hidden="true"><path d="M5 3l14 7-6 2-2 6z" fill="currentColor" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg></span>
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
    // The frosted glass re-blurs whatever is behind it. A video playing on top while the page scrolls makes
    // that redraw every frame and can flicker, so the avatar holds still while scrolling and resumes after.
    let idle = 0;
    addEventListener("scroll", () => {
      if (!v.paused) v.pause();
      clearTimeout(idle);
      idle = setTimeout(() => { if (!document.hidden && a.isConnected) v.play().catch(() => {}); }, 260);
    }, { passive: true });
    a.addEventListener("promo-close", () => v.pause());
  }

  a.querySelector(".promo-x").addEventListener("click", () => {
    a.classList.remove("on"); a.classList.add("off");
    try { sessionStorage.setItem(HIDE, "1"); } catch {}
    a.dispatchEvent(new Event("promo-close"));
    setTimeout(() => a.remove(), 300);
  });

  // Every screen: only the avatar shows. It "types" (three dots), then says "Got a project?", then rests, and repeats.
  const mq = matchMedia("all");
  const T = a.querySelector(".pb-typing"), S = a.querySelector(".pb-say"), S2 = a.querySelector(".pb-say2");
  const all = [T, S, S2], only = (el) => all.forEach((x) => x.classList.toggle("show", x === el));
  let loop = 0, step = 0;
  // rest, dots, "Got a project?", dots, "Open this link", then around again
  const seq = [
    [() => only(null), 1300],
    [() => only(T), 1700],
    [() => only(S), 3000],
    [() => only(T), 1700],
    [() => only(S2), 3600],
    [() => only(null), 1000],
  ];
  const tick = () => { const [fn, wait] = seq[step]; fn(); step = (step + 1) % seq.length; loop = setTimeout(tick, wait); };
  const sync = () => {
    clearTimeout(loop); step = 0;
    only(null);
    if (!mq.matches) return;
    if (reduce) only(S); else tick();
  };
  mq.addEventListener("change", sync);
  a.addEventListener("promo-close", () => clearTimeout(loop));

  const show = () => {
    if (!seen) a.classList.add("in");
    requestAnimationFrame(() => requestAnimationFrame(() => a.classList.add("on")));
    setTimeout(() => a.classList.remove("in"), 900); // no transitions left running while the page scrolls
    try { sessionStorage.setItem(SEEN, "1"); } catch {}
    addVideo();
    sync();
  };
  const start = () => setTimeout(show, seen ? 0 : 2200);
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
