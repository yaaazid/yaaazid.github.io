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
    @media (hover: none), (pointer: coarse) { .pal-trigger kbd, .pal-trigger .lb { display: none; } .pal-trigger { padding: .55rem; width: 2.5rem; height: 2.5rem; justify-content: center; } .pal-trigger svg { width: 18px; height: 18px; } }
    @media (hover: none), (pointer: coarse) { .pal-foot { display: none; } }
    @media (prefers-reduced-motion: reduce) { .pal-back, .pal-box, .pal-toast { transition: none; } }
  `;
  document.head.append(style);

  const here = location.pathname;
  const items = [
    { g: "Pages", ic: "⌂", t: "Home", k: "home", href: "/", key: "H" },
    { g: "Pages", ic: "◧", t: "Work", k: "work projects", href: "/work/", key: "W" },
    { g: "Pages", ic: "☺", t: "About", k: "about me", href: "/about/", key: "A" },
    { g: "Pages", ic: "✈", t: "Experiences", k: "experiences journal travel countries", href: "/journal/", key: "E" },
    { g: "Pages", ic: "✉", t: "Contact", k: "contact message hire", href: "/contact/", key: "C" },
    { g: "Projects", ic: "▸", t: "Escape Event Website", k: "escape event website project", href: "/work/escape/" },
    { g: "Projects", ic: "▸", t: "MAPEL Web Design", k: "mapel web design project", href: "/work/mapel/" },
    { g: "Actions", ic: "⧉", t: "Copy email", k: "copy email mail gmail", hint: EMAIL, run: copyEmail },
    ...(matchMedia("(hover: none), (pointer: coarse)").matches ? [] : [{ g: "Actions", ic: "▦", t: "Zoom out to canvas", k: "canvas overview all pages zoom", hint: "Z", run: () => dispatchEvent(new Event("open-canvas")) }]),
    { g: "Actions", ic: "⎙", t: "Open resume", k: "open resume cv pdf", hint: "R", run: openResume },
    ...[["LinkedIn", "linkedin.com"], ["GitHub", "github.com/yaaazid"], ["Instagram", "instagram.com"], ["WhatsApp", "wa.me"]].map(([t, m]) => ({
      g: "Links", ic: "↗", t, k: t.toLowerCase() + " social", ext: m,
    })),
  ].filter((i) => {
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
        <input class="pal-input" type="text" placeholder="Search pages, projects, actions…" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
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
      const hint = i.hint || (i.href === here ? "current" : i.key);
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
    if (i.href === here) { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); return; }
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
    end.append(b, resumeBtn);
  }
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      root.classList.contains("open") ? close() : open();
    }
  });
})();
