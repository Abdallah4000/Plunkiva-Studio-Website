/* ==========================================================================
   Plunkiva Studio — site script
   Builds header/footer, renders games from data/games.js, page logic.
   ========================================================================== */
(function () {
  "use strict";

  const STUDIO = window.STUDIO || {};
  const GAMES = (window.GAMES || []).slice().sort((a, b) => (b.number || 0) - (a.number || 0));
  const page = document.body.dataset.page || "";

  /* ---------- Helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");

  const STATUS = {
    "released": "Out now",
    "in-development": "In development",
    "coming-soon": "Coming soon"
  };

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const n = parseInt(v, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(hex, other, t) {
    const a = hexToRgb(hex), b = hexToRgb(other);
    return "#" + a.map((c, i) => Math.round(c + (b[i] - c) * t).toString(16).padStart(2, "0")).join("");
  }
  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
  }
  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso + "T00:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  }

  /* ---------- Icons ---------- */
  const I = {
    sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18.5h2"/></svg>',
    controller: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8h10a5 5 0 0 1 4.9 6l-.6 3a2.5 2.5 0 0 1-4.3 1.2L15 16H9l-2 2.2A2.5 2.5 0 0 1 2.7 17l-.6-3A5 5 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.4C.9 8 3.1 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.9 0 6.1 4 4.6 7.6C19.5 16.4 12 21 12 21z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c.5 4.5 2.5 6.5 7 7-4.5.5-6.5 2.5-7 7-.5-4.5-2.5-6.5-7-7 4.5-.5 6.5-2.5 7-7zM19 15c.25 2 1 2.75 3 3-2 .25-2.75 1-3 3-.25-2-1-2.75-3-3 2-.25 2.75-1 3-3z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'
  };
  window.PLUNKIVA_ICONS = I;

  /* ---------- Brand assets (from the official logo pack) ---------- */
  const BRAND = "assets/img/brand/";
  const LOGO_ON_INK = `<img src="${BRAND}header-logo-dark.svg" alt="${esc(STUDIO.name || "Plunkiva Studio")}" width="389" height="140">`;
  const ICON_COLOR = `${BRAND}plunkiva-app-icon-rounded.svg`;
  const ICON_WHITE = `${BRAND}plunkiva-icon-white.svg`;

  /* ---------- Fallback cover art (used until a game has real artwork) ----------
     Ink background tinted with the game's two colours, the game title, and the studio mark. */
  function coverArt(game, opts = {}) {
    const [c1, c2] = game.colors && game.colors.length >= 2 ? game.colors : ["#FF6B4A", "#2A3063"];
    const rnd = seeded(game.id || game.title || "x");
    const id = "ga-" + (game.id || "x") + (opts.suffix || "");
    const square = !!opts.square;
    const W = square ? 500 : 800, H = 500;
    let grid = "";
    for (let x = 40; x < W; x += 40) for (let y = 40; y < H; y += 40) {
      if (rnd() > .55) grid += `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff" opacity=".12"/>`;
    }
    const title = square
      ? `<text x="${W / 2}" y="${H / 2 + 40}" text-anchor="middle" font-family="Outfit, sans-serif" font-weight="800" font-size="200" fill="#fff">${esc((game.title || "?").charAt(0))}</text>`
      : `<text x="48" y="${H - 64}" font-family="Outfit, sans-serif" font-weight="800" font-size="64" letter-spacing="-2" fill="#fff">${esc(game.title)}</text>` +
        (game.subtitle ? `<text x="50" y="${H - 30}" font-family="Outfit, sans-serif" font-weight="500" font-size="22" letter-spacing="3" fill="#fff" opacity=".7">${esc(game.subtitle.toUpperCase())}</text>` : "");
    const mark = square ? "" : `<image href="${ICON_WHITE}" x="${W - 112}" y="36" width="72" height="72" opacity=".9"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(game.title)} artwork">
      <defs>
        <radialGradient id="${id}-a" cx=".85" cy=".1" r=".9"><stop offset="0" stop-color="${c1}" stop-opacity=".85"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-b" cx=".05" cy="1" r=".8"><stop offset="0" stop-color="${c2}" stop-opacity=".7"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="#161A3A"/>
      <rect width="${W}" height="${H}" fill="url(#${id}-a)"/>
      <rect width="${W}" height="${H}" fill="url(#${id}-b)"/>
      ${grid}${mark}${title}</svg>`;
  }
  function coverHTML(game, opts) {
    return game.cover
      ? `<img src="${esc(game.cover)}" alt="${esc(game.title)} cover art" loading="lazy">`
      : coverArt(game, opts);
  }
  function iconHTML(game) {
    return game.icon
      ? `<img src="${esc(game.icon)}" alt="${esc(game.title)} icon">`
      : coverArt(game, { square: true, suffix: "-icon" });
  }

  /* ---------- Cards ---------- */
  function statusBadge(game, extra = "") {
    const s = STATUS[game.status] ? game.status : "coming-soon";
    return `<span class="badge status status-${s} ${extra}">${STATUS[s]}</span>`;
  }
  function gameCard(game, i = 0) {
    const plats = (game.platforms || []).map((p) => `<span class="badge">${esc(p)}</span>`).join("");
    return `<article class="game-card reveal reveal-delay-${i % 3 + 1}">
      <div class="cover">${coverHTML(game)}</div>
      ${statusBadge(game)}
      ${game.number ? `<span class="num">#${pad(game.number)}</span>` : ""}
      <div class="body">
        <h3><a class="stretched" href="game.html?id=${encodeURIComponent(game.id)}">${esc(game.title)}${game.subtitle ? `<small>${esc(game.subtitle)}</small>` : ""}</a></h3>
        <p>${esc(game.tagline)}</p>
        <div class="meta">${game.genre ? `<span class="badge">${esc(game.genre)}</span>` : ""}${plats}</div>
      </div>
    </article>`;
  }
  function placeholderCard(i = 0) {
    return `<div class="game-card placeholder reveal reveal-delay-${i % 3 + 1}">
      <div><img class="mark" src="${ICON_COLOR}" alt=""><h3>${GAMES.length ? "More in development" : "First titles in development"}</h3>
      <p>New games are announced here first. Follow the studio to hear when they launch.</p></div></div>`;
  }

  /* ---------- Theme ---------- */
  function currentTheme() {
    const set = document.documentElement.dataset.theme;
    if (set) return set;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function toggleTheme() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("plunkiva-theme", next); } catch (e) { /* storage unavailable */ }
  }

  /* ---------- Header & footer ---------- */
  function renderHeader() {
    const el = $("#site-header");
    if (!el) return;
    const links = [
      ["index.html#games", "Games", "games"],
      ["index.html#studio", "Studio", "studio"],
      ["press.html", "Press", "press"],
      ["index.html#contact", "Contact", "contact"]
    ];
    el.className = "site-header";
    el.innerHTML = `<div class="container header-inner">
      <a class="logo" href="index.html" aria-label="${esc(STUDIO.name)} home">${LOGO_ON_INK}</a>
      <nav class="nav" id="nav" aria-label="Main">${links.map(([h, t, k]) => `<a href="${h}"${page === k || (page === "game" && k === "games") ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
      <div class="header-actions">
        <button class="icon-btn theme-toggle" type="button" aria-label="Toggle dark mode">${I.sun}${I.moon}</button>
        <a class="btn btn-primary btn-sm header-cta" href="index.html#games">Our games</a>
        <button class="icon-btn menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav">${I.menu}</button>
      </div></div>`;

    $(".theme-toggle", el).addEventListener("click", toggleTheme);
    const menuBtn = $(".menu-toggle", el);
    menuBtn.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    $$(".nav a", el).forEach((a) => a.addEventListener("click", () => {
      document.body.classList.remove("menu-open");
      menuBtn.setAttribute("aria-expanded", "false");
    }));
    const onScroll = () => el.classList.toggle("scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function socialLinks(cls = "btn btn-ghost btn-sm") {
    return (STUDIO.socials || []).filter((s) => s.url)
      .map((s) => `<a class="${cls}" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join("");
  }

  function renderFooter() {
    const el = $("#site-footer");
    if (!el) return;
    const year = new Date().getFullYear();
    const since = STUDIO.founded && STUDIO.founded < year ? `${STUDIO.founded}–${year}` : year;
    const gameLinks = GAMES.slice(0, 5).map((g) => `<li><a href="game.html?id=${encodeURIComponent(g.id)}">${esc(g.title)}</a></li>`).join("") || '<li><a href="games.html">Coming soon</a></li>';
    const socials = (STUDIO.socials || []).filter((s) => s.url).map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join("");
    const mail = STUDIO.email || {};
    el.className = "site-footer";
    el.innerHTML = `<div class="container">
      <div class="footer-grid">
        <div class="footer-brand"><a class="logo" href="index.html" aria-label="${esc(STUDIO.name)} home">${LOGO_ON_INK}</a>
          <p>${esc(STUDIO.intro || "")}</p></div>
        <div><h4>Games</h4><ul>${gameLinks}${GAMES.length > 1 ? '<li><a href="games.html">All games</a></li>' : ""}</ul></div>
        <div><h4>Studio</h4><ul>
          <li><a href="index.html#studio">About</a></li>
          <li><a href="press.html">Press kit</a></li>
          <li><a href="legal/">Game policies</a></li></ul></div>
        <div><h4>Connect</h4><ul>
          ${mail.hello ? `<li><a href="mailto:${esc(mail.hello)}">${esc(mail.hello)}</a></li>` : ""}
          ${socials}</ul></div>
      </div>
      <div class="footer-bottom"><span>© ${since} ${esc(STUDIO.name)}. All rights reserved.</span>
        <span><a href="privacy.html">Privacy policy</a></span></div>
    </div>`;
  }

  /* ---------- Reveal on scroll ---------- */
  let observer;
  function observeReveals(root = document) {
    const items = $$(".reveal:not(.in)", root);
    if (!("IntersectionObserver" in window)) { items.forEach((e) => e.classList.add("in")); return; }
    observer = observer || new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); observer.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach((e) => observer.observe(e));
  }

  /* ---------- Pages ---------- */
  /* Trailer window, before/after picture and moving background: used by the home page and the game pages */
  function wireShow(root = document) {
    const film = $(".film", root);
    if (film && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { film.autoplay = false; film.pause(); }
    $$(".compare", root).forEach((c) => {
      const input = $("input", c);
      input.addEventListener("input", () => c.style.setProperty("--x", input.value + "%"));
    });
    const openers = $$("[data-trailer]", root);
    if (!openers.length) return;
    const box = document.createElement("dialog");
    box.className = "trailer";
    box.setAttribute("aria-label", "Trailer");
    box.innerHTML = '<button type="button" aria-label="Close">&times;</button><video controls playsinline preload="none"></video>';
    document.body.append(box);
    const video = $("video", box);
    openers.forEach((b) => b.addEventListener("click", () => {
      if (!video.src) video.src = b.dataset.trailer;
      box.showModal(); video.play().catch(() => {});
    }));
    box.addEventListener("close", () => video.pause());
    box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("button")) box.close(); });
  }

  function pageHome() {
    // the first game of the list has its own stage in index.html; the others show as cards under it
    const others = GAMES.slice(1).filter((g) => g.featured), grid = $("#featured-games");
    if (grid && others.length) { grid.hidden = false; grid.innerHTML = others.map(gameCard).join(""); }
    const soc = $("#socials");
    if (soc) soc.innerHTML = socialLinks();
    wireShow();
  }

  function pageGames() {
    const grid = $("#all-games");
    const chips = $("#filters");
    const input = $("#search");
    if (!grid) return;
    let filter = "all", q = "";
    const counts = { all: GAMES.length };
    GAMES.forEach((g) => { counts[g.status] = (counts[g.status] || 0) + 1; });
    const opts = [["all", "All"], ["released", "Out now"], ["in-development", "In development"], ["coming-soon", "Coming soon"]]
      .filter(([k]) => k === "all" || counts[k]);
    chips.innerHTML = opts.map(([k, t]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${k === "all"}">${t}<span class="count">${counts[k] || 0}</span></button>`).join("");

    function draw() {
      const list = GAMES.filter((g) => (filter === "all" || g.status === filter) &&
        (!q || [g.title, g.subtitle, g.tagline, g.genre].join(" ").toLowerCase().includes(q)));
      grid.innerHTML = list.length
        ? list.map(gameCard).join("") + (filter === "all" && !q ? placeholderCard(list.length) : "")
        : (GAMES.length ? '<p class="empty">No games match that. Try another search.</p>' : placeholderCard(0));
      observeReveals(grid);
    }
    chips.addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      filter = b.dataset.f;
      $$(".chip", chips).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      draw();
    });
    input.addEventListener("input", () => { q = input.value.trim().toLowerCase(); draw(); });
    draw();
  }

  function storeButton(url, label, small, icon) {
    return url
      ? `<a class="store-btn" href="${esc(url)}" target="_blank" rel="noopener">${icon}<span><small>${small}</small>${label}</span></a>`
      : `<span class="store-btn soon">${icon}<span><small>Coming soon</small>${label}</span></span>`;
  }

  function pageGame() {
    const id = new URLSearchParams(location.search).get("id");
    const game = GAMES.find((g) => g.id === id);
    const root = $("#game-root");
    if (!game) {
      root.innerHTML = `<section class="not-found"><div><img class="mark" src="${ICON_COLOR}" alt="">
        <h1 class="h-lg">Game not found</h1><p class="lead">This title isn't available yet, or the link has changed.</p>
        <a class="btn btn-primary" href="games.html">Browse all games</a></div></section>`;
      return;
    }
    document.title = `${game.title}${game.subtitle ? ": " + game.subtitle : ""} — ${STUDIO.name}`;
    const meta = $('meta[name="description"]'); if (meta) meta.setAttribute("content", game.tagline || "");
    const [c1, c2] = game.colors || ["#FF6B4A", "#2A3063"];
    root.style.setProperty("--g1", c1);
    root.style.setProperty("--g2", c2);

    const L = game.links || {};
    const web = (game.platforms || []).some((p) => /web/i.test(p)); // a phone game shows no browser stores
    const stores = [
      L.itch || web ? storeButton(L.itch, "itch.io", "Play on", I.globe) : "",
      L.crazygames || web ? storeButton(L.crazygames, "CrazyGames", "Play on", I.controller) : "",
      storeButton(L.googleplay, "Google Play", "Get it on", I.phone),
      L.appstore ? storeButton(L.appstore, "App Store", "Download on the", I.phone) : ""
    ].join("");

    const desc = (Array.isArray(game.description) ? game.description : [game.description || ""]).map((p) => `<p>${esc(p)}</p>`).join("");
    const features = (game.features || []).length ? `<h2>Features</h2><ul class="feature-list">${game.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : "";
    const trailer = game.film ? "" : game.video ? `<h2 id="trailer">Trailer</h2><div class="video"><video controls playsinline preload="none" poster="${esc(game.poster || game.cover)}" src="${esc(game.video)}"></video></div>` : game.trailer ? `<h2>Trailer</h2><div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(game.trailer)}" title="${esc(game.title)} trailer" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>` : "";
    const shots = (game.screenshots || []).length ? `<h2>Screenshots</h2><div class="shots">${game.screenshots.map((s, i) => `<button type="button" data-src="${esc(s)}" aria-label="Open screenshot ${i + 1}"><img src="${esc(s)}" alt="${esc(game.title)} screenshot ${i + 1}" loading="lazy"></button>`).join("")}</div>` : "";
    const play = game.playUrl ? `<section class="section" id="play" style="padding-bottom:0"><div class="container">
        <div class="section-head"><span class="eyebrow">Play now</span><h2 class="h-lg">Play in your browser</h2></div>
        <div class="play-frame"><button class="launch" type="button" data-url="${esc(game.playUrl)}"><span class="btn btn-primary">${I.play}Play ${esc(game.title)}</span></button></div>
      </div></section>` : "";
    const facts = [
      ["Status", STATUS[game.status] || "Coming soon"],
      ["Genre", game.genre],
      ["Platforms", (game.platforms || []).join(", ")],
      ["Release", game.releaseDate ? formatDate(game.releaseDate) : (game.status === "released" ? "" : "TBA")],
      ["Developer", STUDIO.name]
    ].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    const others = GAMES.filter((g) => g.id !== game.id).slice(0, 3);

    const pic = (p, alt = "") => `<img src="${esc(p)}" alt="${esc(alt)}" loading="lazy">`;
    const copy = (o, extra = "") => `<div class="play-copy reveal"><h2 class="h-lg">${esc(o.title)}</h2><p class="lead">${esc(o.text)}</p>${extra}</div>`;
    const C = game.compare, P = game.phones, T = game.places;
    const show = [
      C ? `<section class="section"><div class="container play-row">${copy(C, `<p class="hint">${esc(C.hint)}</p>`)}
        <div class="compare reveal" style="--x:50%">${pic(C.after, C.afterAlt)}${pic(C.before, C.beforeAlt).replace("<img", '<img class="before"')}
          <span class="handle" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></span>
          <input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div></div></section>` : "",
      P ? `<section class="section section-alt clip"><div class="container play-row flip"><div class="phones reveal" aria-hidden="true">${P.images.map((p) => pic(p)).join("")}</div>${copy(P)}</div></section>` : "",
      T ? `<section class="section"><div class="container"><div class="section-head reveal"><h2 class="h-lg">${esc(T.title)}</h2><p class="lead" style="margin:0">${esc(T.text)}</p></div>
        <div class="towns reveal">${T.items.map(([p, name, alt], i) => `<figure${i ? "" : ' class="big"'}>${pic(p, alt)}<figcaption>${esc(name)}</figcaption></figure>`).join("")}</div></div></section>` : ""
    ].join("");
    const hero = game.film ? `<section class="film-hero"><video class="film" autoplay muted loop playsinline preload="auto" poster="${esc(game.filmPoster)}" aria-hidden="true"><source src="${esc(game.film)}" type="video/mp4"></video>
        <div class="container film-copy"><h1><img class="film-logo" src="${esc(game.logo)}" alt="${esc(game.title)}: ${esc(game.subtitle)}"></h1><p class="lead">${esc(game.tagline)}</p>
          <div class="hero-actions">${game.video ? `<button class="btn btn-primary" type="button" data-trailer="${esc(game.video)}">${I.play}Watch the trailer</button>` : ""}
            ${L.googleplay ? `<a class="btn btn-light" href="${esc(L.googleplay)}" target="_blank" rel="noopener">Get it on Google Play</a>` : '<span class="soon-pill">Coming soon to Google Play</span>'}</div></div></section>` : "";

    root.innerHTML = `
      ${hero || `<section class="game-hero"><div class="container game-hero-grid">
        <div class="reveal">
          <div class="icon">${iconHTML(game)}</div>
          <div class="tags">${statusBadge(game)}${game.genre ? `<span class="badge">${esc(game.genre)}</span>` : ""}</div>
          <h1 class="h-xl">${esc(game.title)}${game.subtitle ? `<small>${esc(game.subtitle)}</small>` : ""}</h1>
          <p class="lead">${esc(game.tagline)}</p>
          ${game.playUrl ? `<a class="btn btn-primary" href="#play">${I.play}Play in browser</a>` : ""}
          <div class="store-buttons">${stores}</div>
        </div>
        <div class="cover reveal reveal-delay-2">${coverHTML(game, { suffix: "-hero" })}</div>
      </div></section>`}
      ${play}${show}
      <section class="section${show ? " section-alt" : ""}"><div class="container game-layout">
        <div class="prose reveal">${trailer}<h2>About the game</h2>${desc}${features}${shots}</div>
        <aside class="facts reveal reveal-delay-2"><h3>Fact sheet</h3><dl>${facts}</dl>
          <a class="btn btn-ghost btn-sm" style="margin-top:20px;width:100%" href="press.html">Press kit</a>
          ${game.legal ? `<p style="margin:16px 0 0;font-size:.9rem"><a href="${esc(game.legal)}/privacy-policy/">Privacy Policy</a> · <a href="${esc(game.legal)}/terms-of-service/">Terms of Service</a></p>` : ""}</aside>
      </div></section>
      ${others.length ? `<section class="section section-alt"><div class="container">
        <div class="section-head"><span class="eyebrow">More games</span><h2 class="h-lg">More from the studio</h2></div>
        <div class="games-grid">${others.map(gameCard).join("")}</div></div></section>` : ""}
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="Screenshot"><button type="button" aria-label="Close">×</button><img alt=""></div>`;

    if (game.film) document.body.classList.add("has-film");
    wireShow(root);
    const launch = $(".launch", root);
    if (launch) launch.addEventListener("click", () => {
      launch.outerHTML = `<iframe src="${esc(launch.dataset.url)}" title="${esc(game.title)}" allow="autoplay; fullscreen; gamepad" allowfullscreen></iframe>`;
    });
    const lb = $(".lightbox", root);
    root.addEventListener("click", (e) => {
      const b = e.target.closest(".shots button");
      if (b) { $("img", lb).src = b.dataset.src; lb.classList.add("open"); }
      else if (e.target === lb || e.target.closest(".lightbox button")) lb.classList.remove("open");
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.classList.remove("open"); });
  }

  function pagePress() {
    const m = STUDIO.email || {};
    const facts = $("#press-facts");
    if (facts) {
      const rows = [
        ["Studio", STUDIO.name],
        ["Founded", STUDIO.founded],
        ["Based in", STUDIO.location],
        ["Games", GAMES.length ? GAMES.map((g) => g.title).join(", ") : "First titles in development"],
        ["Platforms", (STUDIO.platforms || []).join(", ")],
        ["Press contact", m.press],
        ["Business contact", m.hello]
      ].filter(([, v]) => v);
      facts.innerHTML = rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${/@/.test(String(v)) ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : esc(v)}</td></tr>`).join("");
    }
    const list = $("#press-games");
    if (list) list.innerHTML = GAMES.map((g) => `<li><a href="game.html?id=${encodeURIComponent(g.id)}">${esc(g.title)}${g.subtitle ? ": " + esc(g.subtitle) : ""}</a> — ${esc(g.tagline)}</li>`).join("") || "<li>Our first titles are in development. Press materials for each game will appear here at announcement.</li>";
  }

  /* ---------- Shared fills ---------- */
  function fillShared() {
    $$("[data-studio]").forEach((el) => { const v = STUDIO[el.dataset.studio]; if (v) el.textContent = v; });
    $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
    const m = STUDIO.email || {};
    $$("[data-email]").forEach((el) => { const v = m[el.dataset.email]; if (v) el.textContent = v; });
    $$("[data-email-href]").forEach((el) => { const v = m[el.dataset.emailHref]; if (v) el.href = "mailto:" + v; });
  }

  /* ---------- Boot ---------- */
  renderHeader();
  renderFooter();
  fillShared();
  if (page === "home") pageHome();
  if (page === "games") pageGames();
  if (page === "game") pageGame();
  if (page === "press") pagePress();
  observeReveals();

  window.Plunkiva = { coverArt, mix };
})();
