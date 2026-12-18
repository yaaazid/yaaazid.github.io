(() => {
  if (window.top !== window) return;
  const EMAIL = "yazid234g@gmail.com";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const style = document.createElement("style");
  style.textContent = `
    .pal { position: fixed; inset: 0; z-index: 2000; display: none; align-items: flex-start; justify-content: center; padding: 14vh 1rem 1rem; }
    .pal.open { display: flex; }
    .pal-back { position: absolute; inset: 0; background: rgb(15 20 32 / 38%); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); opacity: 0; transition: opacity .2s; }
    .pal.show .pal-back { opacity: 1; }
    .pal-box { position: relative; width: min(560px, 100%); max-height: 70vh; display: flex; flex-direction: column; border-radius: 18px; overflow: hidden;
      background: rgb(255 255 255 / 82%); backdrop-filter: blur(22px) saturate(1.6); -webkit-backdrop-filter: blur(22px) saturate(1.6);
      border: 1px solid rgb(255 255 255 / 70%); box-shadow: 0 24px 60px -12px rgb(15 20 32 / 45%), 0 0 0 1px rgb(15 20 32 / 8%);
      opacity: 0; transform: translateY(-8px) scale(.98); transition: opacity .18s, transform .18s; color: #0f1420; }
    .pal.show .pal-box { opacity: 1; transform: none; }
    .pal-head { display: flex; align-items: center; gap: .7rem; padding: .95rem 1.1rem; border-bottom: 1px solid #d3d8e1; }
    .pal-head svg { flex: none; width: 18px; height: 18px; opacity: .55; }
    .pal-input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 1.05rem; color: inherit; caret-color: #2455e6; }
    .pal-input::placeholder { color: #6b7385; }
    .pal-list { list-style: none; margin: 0; padding: .4rem; overflow-y: auto; overscroll-behavior: contain; }
    .pal-group { padding: .6rem .7rem .25rem; font: 500 .75rem/1 "IBM Plex Mono", ui-monospace, monospace; letter-spacing: .06em; text-transform: uppercase; color: #6b7385; }
    .pal-item { display: flex; align-items: center; gap: .75rem; padding: .65rem .7rem; border-radius: 10px; cursor: pointer; }
    .pal-item[aria-selected="true"] { background: #2455e6; color: #fff; }
    .pal-item .ic { flex: none; width: 1.3rem; text-align: center; opacity: .8; }
    .pal-item .tx { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pal-item .hint { flex: none; font: .75rem "IBM Plex Mono", ui-monospace, monospace; opacity: .6; }
    .pal-empty { padding: 1.4rem; text-align: center; color: #6b7385; }
    .pal-foot { display: flex; gap: 1.1rem; padding: .65rem 1.1rem; border-top: 1px solid #d3d8e1; font: .75rem "IBM Plex Mono", ui-monospace, monospace; color: #6b7385; }
    .pal-foot kbd { font: inherit; padding: .1rem .35rem; border: 1px solid #c3c9d4; border-radius: 5px; background: rgb(255 255 255 / 70%); }
    .pal-toast { position: fixed; left: 50%; bottom: 6rem; z-index: 2100; transform: translateX(-50%); padding: .6rem 1.1rem; border-radius: 999px; background: #0f1420; color: #f1f0eb; font-size: .9rem; opacity: 0; transition: opacity .2s; pointer-events: none; }
    .pal-toast.on { opacity: 1; }
    .pal-end { display: flex; align-items: center; justify-self: end; }
    .pal-trigger { display: inline-flex; align-items: center; gap: .55rem; margin-right: .6rem; padding: .38rem .6rem .38rem .7rem; font: inherit; font-size: .85rem; color: #0f1420; background: rgb(255 255 255 / 55%); border: 1px solid #d3d8e1; border-radius: 999px; cursor: pointer; }
    .pal-trigger:hover { border-color: #2455e6; }
    .pal-trigger svg { width: 15px; height: 15px; opacity: .65; }
    .pal-trigger kbd { font: .72rem "IBM Plex Mono", ui-monospace, monospace; padding: .12rem .4rem; border: 1px solid #c3c9d4; border-radius: 5px; opacity: .75; }
    .pal-trigger + .btn { margin-left: 0; }
    .theme-toggle { position: relative; flex: none; width: 66px; height: 34px; margin-right: .6rem; padding: 0; border: 0; border-radius: 99px; overflow: hidden; cursor: pointer; isolation: isolate; background: linear-gradient(180deg, #5db4ff 0%, #b6e0ff 100%); box-shadow: inset 0 2px 5px rgb(10 40 90 / 35%), inset 0 -1px 0 rgb(255 255 255 / 45%), 0 0 0 1px rgb(15 20 32 / 14%); transition: box-shadow .4s; -webkit-tap-highlight-color: transparent; }
    .theme-toggle::before { content: ""; position: absolute; inset: 0; z-index: 0; background: linear-gradient(180deg, #0a1030 0%, #1f2f6b 100%); opacity: 0; transition: opacity .55s; }
    .theme-toggle:focus-visible { outline: 2px solid #2455e6; outline-offset: 3px; }
    .theme-toggle .tt-stars { position: absolute; z-index: 1; left: 10px; top: 8px; width: 2px; height: 2px; border-radius: 50%; background: #fff; opacity: 0; transform: translateX(14px) scale(.4); transition: opacity .5s .1s, transform .6s .05s cubic-bezier(.2,.8,.2,1); box-shadow: 9px 6px 0 #fff, 19px -1px 0 1px #fff, 24px 11px 0 #fff, 4px 14px 0 -.4px #cfd8ff, 31px 4px 0 -.3px #cfd8ff, 14px 17px 0 #fff; animation: tt-twinkle 2.6s ease-in-out infinite; }
    .theme-toggle .tt-cloud { position: absolute; z-index: 1; right: 7px; bottom: 5px; width: 24px; height: 9px; border-radius: 9px; background: #fff; box-shadow: -5px -4px 0 -1px #fff, 5px -5px 0 0 #fff, -14px 2px 0 -2px rgb(255 255 255 / 85%); opacity: .95; transition: transform .6s cubic-bezier(.5,0,.3,1), opacity .4s; }
    .theme-toggle .tt-knob { position: absolute; z-index: 2; top: 3px; left: 3px; width: 28px; height: 28px; border-radius: 50%; background: radial-gradient(circle at 34% 30%, #fffbd6 0 14%, #ffd23f 48%, #ff9f1c 100%); box-shadow: 0 0 0 5px rgb(255 214 90 / 32%), 0 0 0 10px rgb(255 214 90 / 14%), 0 3px 7px rgb(80 40 0 / 35%); transition: transform .7s cubic-bezier(.34,1.56,.55,1), width .25s, background .5s, box-shadow .5s; }
    .theme-toggle .tt-knob::before, .theme-toggle .tt-knob::after { content: ""; position: absolute; border-radius: 50%; background: rgb(120 130 160 / 45%); box-shadow: inset 1px 1px 2px rgb(60 70 100 / 45%); opacity: 0; transition: opacity .4s .2s; }
    .theme-toggle .tt-knob::before { width: 7px; height: 7px; left: 14px; top: 6px; }
    .theme-toggle .tt-knob::after { width: 5px; height: 5px; left: 7px; top: 16px; }
    .theme-toggle:active .tt-knob { width: 34px; }
    html[data-theme="dark"] .theme-toggle { box-shadow: inset 0 2px 6px rgb(0 0 0 / 55%), 0 0 0 1px rgb(255 255 255 / 14%); }
    html[data-theme="dark"] .theme-toggle::before { opacity: 1; }
    html[data-theme="dark"] .theme-toggle .tt-stars { opacity: 1; transform: none; }
    html[data-theme="dark"] .theme-toggle .tt-cloud { opacity: 0; transform: translateY(18px); }
    html[data-theme="dark"] .theme-toggle .tt-knob { transform: translateX(32px); background: radial-gradient(circle at 34% 30%, #fff 0 12%, #e4e8f4 45%, #aeb7cf 100%); box-shadow: 0 0 0 5px rgb(190 205 255 / 20%), 0 0 0 10px rgb(190 205 255 / 8%), 0 3px 7px rgb(0 0 0 / 50%); }
    html[data-theme="dark"] .theme-toggle:active .tt-knob { transform: translateX(26px); }
    html[data-theme="dark"] .theme-toggle .tt-knob::before, html[data-theme="dark"] .theme-toggle .tt-knob::after { opacity: 1; }
    @keyframes tt-twinkle { 50% { filter: brightness(.55); } }
    @media (max-width: 767px), (pointer: coarse) and (max-width: 1024px) { .theme-toggle { display: none !important; } }
    @media (pointer: coarse) { .theme-toggle { height: 36px; width: 68px; } .theme-toggle .tt-knob { width: 30px; height: 30px; } html[data-theme="dark"] .theme-toggle .tt-knob { transform: translateX(32px); } }
    @media (prefers-reduced-motion: reduce) { .theme-toggle *, .theme-toggle::before { transition-duration: .01s !important; animation: none !important; } }
    @media (hover: none), (pointer: coarse), (max-width: 640px) { .pal-trigger kbd, .pal-trigger .lb { display: none; } .pal-trigger { padding: .55rem; width: 2.5rem; height: 2.5rem; justify-content: center; } .pal-trigger svg { width: 18px; height: 18px; } }
    @media (hover: none), (pointer: coarse) { .pal-foot { display: none; } }
    @media (prefers-reduced-motion: reduce) { .pal-back, .pal-box, .pal-toast { transition: none; } }
  `;
  document.head.append(style);

  const here = location.pathname;
  const F = (path, text) => path + "#find=" + encodeURIComponent(text);
  const countries = ["Malaysia", "China", "Egypt", "Morocco", "Netherlands", "Belgium", "Germany", "Czech Republic", "Austria", "Slovakia", "Hungary", "Serbia", "Bulgaria", "Turkey", "Saudi Arabia", "Nepal", "Thailand", "Laos", "Vietnam", "Hong Kong", "Macau"];
  const skills = [["Laravel", "php backend"], ["React", "frontend"], ["Next.js", "nextjs react"], ["PHP", "backend"], ["JavaScript", "js"], ["Tailwind CSS", "tailwind css"], ["Bootstrap", "css"], ["Flutter", "mobile dart"], ["Dart", "flutter"], ["Firebase", "database mobile"], ["Node.js", "nodejs backend"], ["MySQL", "database sql"]];
  const items = [
    { g: "Actions", ic: "◐", t: "Toggle dark / light mode", k: "theme dark light mode night", run: () => window.toggleTheme && window.toggleTheme(), phoneHide: true },
    { g: "Pages", ic: "⌂", t: "Home", k: "home", href: "/", key: "H" },
    { g: "Pages", ic: "◧", t: "Work", k: "work projects portfolio", href: "/work/", key: "W" },
    { g: "Pages", ic: "☺", t: "About", k: "about me bio bekasi indonesia developer", href: "/about/", key: "A" },
    { g: "Pages", ic: "✈", t: "Experiences", k: "experiences journal travel countries", href: "/journal/", key: "E" },
    { g: "Pages", ic: "✉", t: "Contact", k: "contact message hire form", href: "/contact/", key: "C" },
    { g: "Pages", ic: "✎", t: "Project request", k: "project request start a project hire brief", href: "/project-request/" },
    { g: "Pages", ic: "§", t: "Privacy", k: "privacy policy data", href: "/privacy/" },
    { g: "Pages", ic: "§", t: "Terms", k: "terms conditions", href: "/terms/" },
    { g: "Projects", ic: "▸", t: "Escape Event Website", k: "escape event website project podcast tickets merchandise next.js supabase typescript tailwind raymond chin felix siauw", href: "/work/escape/" },
    { g: "Projects", ic: "▸", t: "MAPEL Web Design", k: "mapel web design project redesign figma html css", href: "/work/mapel/" },
    { g: "Experience", ic: "✦", t: "IT Intern, BPK RI", k: "internship intern bpk ri audit board information technology bureau", hint: "Jul – Nov 2026", href: F("/journal/", "IT Intern, BPK RI") },
    { g: "Experience", ic: "✦", t: "Industry visit, Cedar Gate Technologies", k: "visit nepal healthcare company cedar gate", hint: "Jan 2026", href: F("/journal/", "Cedar Gate") },
    { g: "Experience", ic: "✦", t: "Backpacking across 20 countries", k: "backpacking travel idn backpacker school journey exploration", hint: "2025 – 2026", href: F("/journal/", "Backpacking across") },
    { g: "Experience", ic: "✦", t: "IT Trainer, SMAN 8 Jakarta", k: "training trainer teaching school sman 8 high school web development", hint: "May 2025", href: F("/journal/", "SMAN 8 Jakarta") },
    { g: "Experience", ic: "✦", t: "IT Trainer, Qurrota A’yun Boarding School", k: "training trainer teaching school qurrota ayun boarding html css javascript", hint: "Feb 2025", href: F("/journal/", "Qurrota") },
    { g: "Experience", ic: "✦", t: "IT Trainer, SMKN 10 Jakarta", k: "training trainer teaching school smkn 10 vocational", hint: "Feb 2025", href: F("/journal/", "SMKN 10 Jakarta") },
    { g: "Experience", ic: "✦", t: "IT Trainer, SMA Al Anwar Bina Mulia", k: "training trainer teaching school al anwar bina mulia responsive", hint: "Nov 2024", href: F("/journal/", "Al Anwar") },
    { g: "Experience", ic: "✦", t: "IT Trainer, SMKN 26 Jakarta", k: "training trainer teaching school smkn 26 vocational", hint: "Sep 2024", href: F("/journal/", "SMKN 26 Jakarta") },
    ...countries.map((c) => ({ g: "Countries", ic: "⚑", t: c, k: c.toLowerCase() + " country trip travel backpacking visited", hint: "Journey", href: F("/journal/", c) })),
    { g: "Services", ic: "◈", t: "Web Development", k: "services web development websites web apps", href: F("/", "Web Development") },
    { g: "Services", ic: "◈", t: "Mobile Development", k: "services mobile development apps flutter", href: F("/", "Mobile Development") },
    ...skills.map(([t, k]) => ({ g: "Skills", ic: "◆", t, k: k + " skill stack tech", hint: "Stack", href: F(t === "MySQL" ? "/about/" : "/", t) })),
    { g: "Skills", ic: "◆", t: "Figma", k: "figma design tools ui", hint: "Tool", href: F("/work/mapel/", "Figma") },
    { g: "Skills", ic: "◆", t: "Supabase", k: "supabase database backend", hint: "Stack", href: F("/work/escape/", "Supabase") },
    { g: "Skills", ic: "◆", t: "TypeScript", k: "typescript ts", hint: "Stack", href: F("/work/escape/", "TypeScript") },
    { g: "On this site", ic: "¶", t: "Things I’ve built so far", k: "featured work selected projects", href: F("/", "Things I’ve built so far") },
    { g: "On this site", ic: "¶", t: "What I can help you with", k: "services offer help", href: F("/", "What I can help you with") },
    { g: "On this site", ic: "¶", t: "Clarity over cleverness", k: "principles how i work philosophy", href: F("/", "Clarity over cleverness") },
    { g: "On this site", ic: "¶", t: "Design the states, not the screens", k: "principles how i work philosophy empty loading error", href: F("/", "Design the states") },
    { g: "On this site", ic: "¶", t: "Small teams, short loops", k: "principles how i work philosophy weekly reviews", href: F("/", "Small teams") },
    { g: "On this site", ic: "¶", t: "Business card (QR contact)", k: "business card qr vcard save contact holographic", href: F("/contact/", "Have a project") },
    { g: "On this site", ic: "¶", t: "Send a letter", k: "send message letter form paper plane enquiry", href: F("/contact/", "About the project") },
    { g: "On this site", ic: "¶", t: "Studio time (Bekasi)", k: "time clock timezone availability location bekasi", href: F("/contact/", "Studio time") },
    { g: "Actions", ic: "⧉", t: "Copy email", k: "copy email mail gmail", hint: EMAIL, run: copyEmail },
    { g: "Actions", ic: "⎙", t: "Open CV", k: "open cv resume pdf", hint: "R", run: openResume },
    { g: "Actions", ic: "✎", t: "Start a project", k: "start a project hire request brief", href: "/project-request/" },
    ...[["LinkedIn", "linkedin.com"], ["GitHub", "github.com/yaaazid"], ["Instagram", "instagram.com"], ["WhatsApp", "wa.me"]].map(([t, m]) => ({
      g: "Links", ic: "↗", t, k: t.toLowerCase() + " social", ext: m,
    })),
  ].filter((i) => {
    if (i.phoneHide && matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 1024px)").matches) return false;
    if (!i.ext) return true;
    const a = [...document.querySelectorAll("footer a[href]")].find((x) => x.href.includes(i.ext));
    if (!a) return false;
    i.href = a.href;
    i.blank = true;
    return true;
  });

  function toast(msg) {
    let el = document.querySelector(".pal-toast");
    if (!el) { el = document.createElement("div"); el.className = "pal-toast"; el.setAttribute("role", "status"); document.body.append(el); }
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add("on"));
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("on"), 1800);
  }
  function copyEmail() {
    const done = () => toast("Email copied");
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(EMAIL).then(done, fallback);
    else fallback();
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = EMAIL; ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch { toast(EMAIL); }
      ta.remove();
    }
  }
  function openResume() {
    const a = document.querySelector("a[data-resume]");
    if (a) a.click(); else location.href = "/";
  }

  const root = document.createElement("div");
  root.className = "pal";
  root.innerHTML = `
    <div class="pal-back"></div>
    <div class="pal-box" role="dialog" aria-modal="true" aria-label="Command palette">
      <div class="pal-head">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="m14 14 4 4"/></svg>
        <input class="pal-input" type="text" placeholder="Search anything on this site…" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
      </div>
      <ul class="pal-list" id="pal-list" role="listbox"></ul>
      <div class="pal-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>Esc</kbd> close</span></div>
    </div>`;
  document.body.append(root);
  const input = root.querySelector("input");
  const list = root.querySelector("ul");
  let shown = [], sel = 0, prevFocus = null;

  const match = (q, i) => {
    if (!q) return true;
    const hay = (i.t + " " + i.k).toLowerCase();
    return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
  };

  function render() {
    shown = items.filter((i) => match(input.value.trim(), i));
    sel = Math.min(sel, Math.max(shown.length - 1, 0));
    list.textContent = "";
    if (!shown.length) {
      const li = document.createElement("li");
      li.className = "pal-empty"; li.textContent = "No results";
      list.append(li);
      input.removeAttribute("aria-activedescendant");
      return;
    }
    let g = "";
    shown.forEach((i, n) => {
      if (i.g !== g) {
        g = i.g;
        const h = document.createElement("li");
        h.className = "pal-group"; h.setAttribute("role", "presentation"); h.textContent = g;
        list.append(h);
      }
      const li = document.createElement("li");
      li.className = "pal-item"; li.id = "pal-" + n; li.setAttribute("role", "option");
      li.setAttribute("aria-selected", n === sel);
      const ic = document.createElement("span"); ic.className = "ic"; ic.textContent = i.ic;
      const tx = document.createElement("span"); tx.className = "tx"; tx.textContent = i.t;
      li.append(ic, tx);
      const hint = i.hint || (i.href && i.href.split("#")[0] === here && !i.href.includes("#") ? "current" : i.key);
      if (hint) { const h = document.createElement("span"); h.className = "hint"; h.textContent = hint; li.append(h); }
      li.addEventListener("pointermove", () => { if (sel !== n) { sel = n; mark(false); } });
      li.addEventListener("click", () => run(i));
      list.append(li);
    });
    mark(true);
  }
  function mark(scroll) {
    list.querySelectorAll(".pal-item").forEach((li, n) => li.setAttribute("aria-selected", n === sel));
    const cur = list.querySelector(`#pal-${sel}`);
    if (cur) { input.setAttribute("aria-activedescendant", cur.id); if (scroll) cur.scrollIntoView({ block: "nearest" }); }
  }

  function open() {
    if (root.classList.contains("open")) return;
    prevFocus = document.activeElement;
    input.value = ""; sel = 0; render();
    root.classList.add("open");
    requestAnimationFrame(() => root.classList.add("show"));
    input.focus();
  }
  function close(restore = true) {
    if (!root.classList.contains("open")) return;
    root.classList.remove("show");
    const end = () => root.classList.remove("open");
    reduce ? end() : setTimeout(end, 180);
    if (restore && prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
  }
  function run(i) {
    close(false);
    if (i.run) { setTimeout(i.run, 60); return; }
    if (i.blank) { window.open(i.href, "_blank", "noopener"); return; }
    const [path, frag] = i.href.split("#");
    if (path === here) {
      if (frag) { history.replaceState(null, "", i.href); jumpTo(); }
      else scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      return;
    }
    if (frag) { location.href = i.href; return; }
    const dock = document.querySelector(`nav.dock a[href="${i.href}"]`);
    if (dock) dock.click(); else location.href = i.href;
  }

  root.querySelector(".pal-back").addEventListener("click", () => close());
  input.addEventListener("input", () => { sel = 0; render(); });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); if (shown.length) { sel = (sel + 1) % shown.length; mark(true); } }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (shown.length) { sel = (sel - 1 + shown.length) % shown.length; mark(true); } }
    else if (e.key === "Enter") { e.preventDefault(); if (shown[sel]) run(shown[sel]); }
    else if (e.key === "Tab") { e.preventDefault(); input.focus(); }
  });
  // #find=<text>: scroll to that text on the page and flash it
  function jumpTo() {
    const m = /^#find=(.+)$/.exec(location.hash);
    if (!m) return;
    let q; try { q = decodeURIComponent(m[1]).toLowerCase(); } catch { return; }
    let tries = 0;
    const go = () => {
      const scope = document.querySelector("main") || document.body;
      let best = null;
      for (const el of scope.querySelectorAll("h1,h2,h3,h4,p,li,span,a,label,strong,em,dt,dd,figcaption,.journey-pill")) {
        if (el.closest(".pal, .pal-box")) continue;
        const tx = (el.textContent || "").toLowerCase();
        if (!tx.includes(q) || tx.length > 160) continue;
        if ([...el.children].some((c) => (c.textContent || "").toLowerCase().includes(q))) continue;
        best = el; break;
      }
      if (!best) { if (++tries < 12) setTimeout(go, 150); return; }
      best.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      const prev = best.style.cssText;
      best.style.transition = "background-color .5s, box-shadow .5s";
      best.style.backgroundColor = "rgb(255 214 64 / 55%)";
      best.style.boxShadow = "0 0 0 6px rgb(255 214 64 / 55%)";
      best.style.borderRadius = "4px";
      setTimeout(() => { best.style.backgroundColor = ""; best.style.boxShadow = ""; setTimeout(() => { best.style.cssText = prev; }, 600); }, 1800);
    };
    setTimeout(go, 350);
  }
  addEventListener("hashchange", jumpTo);
  if (document.readyState === "complete") jumpTo(); else addEventListener("load", jumpTo);

  const hdr = document.querySelector(".header-inner");
  const resumeBtn = hdr && hdr.querySelector("a[data-resume]");
  if (hdr && resumeBtn) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "pal-trigger"; b.setAttribute("aria-label", "Search (command palette)");
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    b.innerHTML = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="m14 14 4 4"/></svg><span class="lb">Search</span><kbd>${mac ? "⌘" : "Ctrl"} K</kbd>`;
    b.addEventListener("click", open);
    const end = document.createElement("div");
    end.className = "pal-end";
    hdr.insertBefore(end, resumeBtn);
    const t = document.createElement("button");
    t.type = "button"; t.className = "theme-toggle"; t.setAttribute("data-theme-toggle", "");
    t.innerHTML = '<span class="tt-stars"></span><span class="tt-cloud"></span><span class="tt-knob"></span>';
    const dark = document.documentElement.dataset.theme === "dark";
    t.setAttribute("aria-pressed", String(dark)); t.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    end.append(t, b, resumeBtn);
  }
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      root.classList.contains("open") ? close() : open();
    }
  });
})();
