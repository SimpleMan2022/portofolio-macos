/* ==========================================================================
   Portofolio macOS — standalone app (desktop, jendela, aplikasi publik)
   Data dibaca live dari Supabase kalau js/config.js sudah diisi anon key;
   kalau belum, memakai snapshot di js/fallback-data.js.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------- Util ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const fmtDate = (d) => {
    if (!d) return "";
    try { return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); }
    catch (e) { return String(d); }
  };
  const fmtPeriod = (s, e, cur) => {
    const f = (d) => { try { return new Date(d).toLocaleDateString("id-ID", { month: "short", year: "numeric" }); } catch (err) { return d || ""; } };
    return f(s) + " – " + (cur ? "Sekarang" : f(e));
  };
  function toast(msg, ms) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), ms || 3200);
  }

  /* ---------------- State ---------------- */
  const DATA = { current: window.FALLBACK_DATA, live: false };
  let sb = null; // supabase client (null kalau belum dikonfigurasi)

  function supabaseConfigured() {
    const c = window.SUPABASE_CONFIG || {};
    return !!(c.url && c.anonKey && c.anonKey !== "PASTE_ANON_KEY_HERE" && !c.anonKey.includes("PASTE"));
  }
  function initSupabase() {
    if (!supabaseConfigured()) return null;
    try {
      if (typeof window.supabase === "undefined") return null;
      return window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey);
    } catch (e) { console.warn("Supabase init gagal:", e); return null; }
  }

  /* ---------------- Data loading ---------------- */
  async function fetchTable(client, table, orderCol) {
    const q = client.from(table).select("*");
    if (orderCol) q.order(orderCol, { ascending: true });
    const { data, error } = await q;
    if (error) throw error;
    return data || [];
  }

  async function loadLiveData(client) {
    const [profiles, settings, projects, articles, photos, cats, skills, socials, exps] =
      await Promise.all([
        fetchTable(client, "profiles"),
        fetchTable(client, "site_settings"),
        fetchTable(client, "projects", "sort_order"),
        fetchTable(client, "articles", "sort_order"),
        fetchTable(client, "photos", "sort_order"),
        fetchTable(client, "skill_categories", "sort_order"),
        fetchTable(client, "skills", "sort_order"),
        fetchTable(client, "social_links", "sort_order"),
        fetchTable(client, "experiences", "sort_order")
      ]);
    // Galeri pendukung: tabel project_images (opsional — migrasinya mungkin
    // belum dijalankan; kalau 404, galeri diambil dari snapshot).
    let gallery = {};
    try {
      const imgs = await fetchTable(client, "project_images", "sort_order");
      imgs.forEach((im) => { (gallery[im.project_id] = gallery[im.project_id] || []).push(im.image_url); });
    } catch (e) { console.warn("project_images tidak tersedia, pakai galeri snapshot:", e.message); }

    const profile = profiles[0] || {};
    const site = settings[0] || {};
    const fb = window.FALLBACK_DATA;
    const fbProj = {}; fb.projects.forEach((p) => { fbProj[p.id] = p; });

    const normProjects = projects.filter((p) => p.is_published !== false).map((p) => {
      const extra = gallery[p.id] || (fbProj[p.id] ? fbProj[p.id].images.slice(1) : []);
      const images = [p.image_url].concat(extra).filter(Boolean);
      return {
        id: p.id, slug: p.slug, title: p.title, subtitle: p.subtitle || "",
        description: p.description || "", tech_stack: p.tech_stack || [],
        image_url: p.image_url, images: images,
        project_url: p.project_url || "", repo_url: p.repo_url || "",
        featured: !!p.featured, is_published: p.is_published !== false,
        sort_order: p.sort_order || 0, year: p.year || ""
      };
    });

    return {
      profile: {
        full_name: profile.full_name || fb.profile.full_name,
        hero_greeting: profile.hero_greeting || fb.profile.hero_greeting,
        headline: profile.headline || fb.profile.headline,
        availability: profile.availability || fb.profile.availability,
        bio: profile.bio || fb.profile.bio,
        location: profile.location || fb.profile.location,
        email: profile.email || fb.profile.email,
        phone: profile.phone || fb.profile.phone,
        avatar_url: profile.avatar_url || fb.profile.avatar_url,
        resume_url: profile.resume_url || fb.profile.resume_url,
        github: fb.profile.github, instagram: fb.profile.instagram,
        linkedin: fb.profile.linkedin, twitter: fb.profile.twitter, website: fb.profile.website
      },
      siteSettings: {
        site_title: site.site_title || fb.siteSettings.site_title,
        site_subtitle: site.site_subtitle || fb.siteSettings.site_subtitle,
        wallpaper_url: site.wallpaper_url || null,
        accent_color: site.accent_color || fb.siteSettings.accent_color,
        footer_text: site.footer_text || ""
      },
      projects: normProjects,
      articles: articles.filter((a) => a.is_published !== false).map((a) => ({
        id: a.id, slug: a.slug, title: a.title, excerpt: a.excerpt || "",
        cover_image_url: a.cover_image_url || "", external_url: a.external_url || a.url || "",
        tags: a.tags || [], published_at: a.published_at, is_published: true, sort_order: a.sort_order || 0
      })),
      photos: photos.filter((p) => p.is_published !== false).map((p) => ({
        id: p.id, title: p.title, caption: p.caption || "", image_url: p.image_url,
        alt_text: p.alt_text || "", is_published: true, sort_order: p.sort_order || 0
      })),
      experiences: exps.filter((e) => e.is_published !== false).map((e) => ({
        id: e.id, kind: e.kind, title: e.title, organization: e.organization,
        location: e.location || "", description: e.description || "",
        start_date: e.start_date, end_date: e.end_date, is_current: !!e.is_current,
        is_published: true, sort_order: e.sort_order || 0
      })),
      skillCategories: cats.map((c) => ({
        id: c.id, name: c.name, sort_order: c.sort_order || 0,
        skills: skills.filter((s) => s.category_id === c.id).map((s) => ({
          id: s.id, name: s.name, level: s.level || 0, sort_order: s.sort_order || 0
        }))
      })),
      socialLinks: socials.filter((s) => s.is_visible !== false).map((s) => ({
        id: s.id, platform: s.platform, label: s.label, url: s.url,
        is_visible: true, sort_order: s.sort_order || 0
      })),
      spotifyArtists: fb.spotifyArtists,
      readmeText: fb.readmeText
    };
  }

  async function loadData() {
    sb = initSupabase();
    if (sb) {
      try {
        DATA.current = await loadLiveData(sb);
        DATA.live = true;
      } catch (e) {
        console.warn("Gagal baca Supabase, pakai snapshot:", e);
        DATA.current = window.FALLBACK_DATA; DATA.live = false;
      }
    } else {
      DATA.current = window.FALLBACK_DATA; DATA.live = false;
    }
    const badge = $("#data-source");
    DATA.sourceLabel = DATA.live ? "Supabase live" : "Snapshot lokal";
    if (badge) {
      badge.textContent = DATA.sourceLabel;
      badge.classList.toggle("off", !DATA.live);
      badge.title = DATA.live
        ? "Data dibaca langsung dari Supabase"
        : "Isi anon key di js/config.js untuk membaca data live dari Supabase";
    }
    renderHero();
    renderDesktopIcons();
  }

  /* ---------------- Menu bar clock ---------------- */
  function tickClock() {
    const el = $("#mb-clock");
    if (!el) return;
    const now = new Date();
    const date = now.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
    const time = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }).replace(":", ".");
    el.textContent = date + "  " + time;
  }

  /* ---------------- Hero + desktop icons ---------------- */
  function renderHero() {
    const p = DATA.current.profile;
    $("#hero-greeting").textContent = p.hero_greeting || "Hey, I'm Adit Nugroho";
    $("#hero-pill").textContent = (p.headline || "Backend Developer") + " · " + (p.availability || "Terbuka untuk proyek");
    document.title = "Portfolio — Adit Nugroho";
  }

  // Dock persis seperti artifact: 9 ikon — Finder, Safari, Snake,
  // Tic Tac Toe, Gallery, Contact, Terminal, Spotify, lalu Trash.
  const DOCK_APPS = [
    { id: "finder",   name: "Finder",      icon: "&#9786;", cls: "app-finder" },
    { id: "safari",   name: "Safari",      icon: "&#129517;", cls: "app-safari" },
    { id: "snake",    name: "Snake",       icon: "&#128013;", cls: "app-snake" },
    { id: "tictactoe",name: "Tic Tac Toe", icon: "X&nbsp;O<br>O&nbsp;X", cls: "app-tictactoe" },
    { id: "gallery",  name: "Gallery",     icon: "&#127800;", cls: "app-gallery" },
    { id: "contact",  name: "Contact",     icon: "&#128100;", cls: "app-contact" },
    { id: "terminal", name: "Terminal",    icon: "&gt;_", cls: "app-terminal" },
    { id: "spotify",  name: "Spotify",     icon: "&#9835;", cls: "app-spotify" }
  ];
  // Ikon desktop di kanan: README.md, About Me, Projects, Blog, Gallery,
  // Contact, Resume.pdf, Spotify — sama seperti artifact.
  const DESK_FOLDERS = [
    { id: "readme",   name: "README.md", icon: '<span class="di di-doc">&#128196;</span>', app: "readme" },
    { id: "about",    name: "About Me",  icon: '<span class="di di-folder">&#128193;</span>', app: "about" },
    { id: "projects", name: "Projects",  icon: '<span class="di di-folder">&#128193;</span>', app: "projects" },
    { id: "safari",   name: "Blog",      icon: "&#129517;", app: "safari" },
    { id: "gallery",  name: "Gallery",   icon: "&#127800;", app: "gallery" },
    { id: "contact",  name: "Contact",   icon: '<span class="di di-mail">&#9993;</span>', app: "contact" },
    { id: "resume",   name: "Resume.pdf", icon: '<span class="di di-pdf">&#128196;</span>', app: "resume" },
    { id: "spotify",  name: "Spotify",   icon: '<span class="di di-spotify">&#9835;</span>', app: "spotify" }
  ];

  function renderDesktopIcons() {
    const wrap = $("#desktop-icons");
    wrap.innerHTML = DESK_FOLDERS.map((f) =>
      '<div class="desk-icon" data-open-app="' + f.app + '" title="' + esc(f.name) + '">' +
      '<div class="glyph">' + f.icon + "</div>" +
      '<div class="label">' + esc(f.name) + "</div></div>").join("");
  }
  function renderDock() {
    const dock = $("#dock");
    dock.innerHTML = DOCK_APPS.map((a) =>
      '<div class="dock-item ' + (a.cls || "") + '" data-dock="' + a.id + '" title="' + esc(a.name) + '">' +
      '<span class="app-glyph">' + a.icon + '</span><span class="run-dot"></span>' +
      '<span class="dock-tip">' + esc(a.name) + "</span></div>").join("") +
      '<div class="dock-sep"></div>' +
      '<div class="dock-item app-trash" data-dock="trash" title="Trash"><span class="app-glyph">\uD83D\uDDD1\uFE0F</span><span class="dock-tip">Trash</span></div>';
  }
  function markRunning(appId, on) {
    const el = document.querySelector('[data-dock="' + appId + '"]');
    if (el) el.classList.toggle("running", !!on);
  }

  /* ---------------- Window manager ---------------- */
  let zTop = 100, winSeq = 0;
  const openWins = {}; // key -> element

  function createWindow(opts) {
    const key = opts.key || opts.appId + "-" + (++winSeq);
    if (openWins[key]) { focusWindow(openWins[key]); return openWins[key]; }
    const w = Math.min(opts.width || 720, window.innerWidth - 24);
    const h = Math.min(opts.height || 520, window.innerHeight - 60);
    let x, y;
    if (opts.x != null || opts.y != null) {
      x = Math.max(12, Math.min(window.innerWidth - w - 12, opts.x != null ? opts.x : 60));
      y = Math.max(42, Math.min(window.innerHeight - h - 90, opts.y != null ? opts.y : 48));
    } else if (opts.center) {
      x = Math.max(12, Math.round((window.innerWidth - w) / 2));
      y = Math.max(42, Math.round((window.innerHeight - h) / 2));
    } else {
      x = Math.max(12, Math.min(window.innerWidth - w - 12, 60 + (winSeq * 34) % 220));
      y = Math.max(42, Math.min(window.innerHeight - h - 90, 48 + (winSeq * 26) % 120));
    }
    const el = document.createElement("section");
    el.className = "window"; el.dataset.key = key; el.dataset.app = opts.appId || "";
    el.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px;";
    el.innerHTML =
      '<div class="titlebar"><div class="traffic">' +
      '<span class="close" title="Tutup"></span>' +
      '<span class="min" title="Minimize"></span>' +
      '<span class="max" title="Maximize"></span></div>' +
      '<div class="win-title">' + esc(opts.title) +
      (opts.subtitle ? '<span class="sub">' + esc(opts.subtitle) + "</span>" : "") +
      '</div></div>' +
      '<div class="window-body' + (opts.noPad ? " no-pad" : "") + '">' + (opts.html || "") + "</div>";
    $("#windows").appendChild(el);
    openWins[key] = el;
    // traffic lights: plain circles, no icons inside
    $(".close", el).addEventListener("click", (e) => { e.stopPropagation(); closeWindow(key); });
    $(".min", el).addEventListener("click", (e) => { e.stopPropagation(); el.style.display = "none"; syncRunning(); });
    $(".max", el).addEventListener("click", (e) => { e.stopPropagation(); toggleMax(el); });
    // drag
    const bar = $(".titlebar", el);
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".traffic")) return;
      focusWindow(el);
      const r = el.getBoundingClientRect();
      const dx = e.clientX - r.left, dy = e.clientY - r.top;
      const move = (ev) => {
        el.style.left = Math.max(-r.width + 120, Math.min(window.innerWidth - 60, ev.clientX - dx)) + "px";
        el.style.top = Math.max(30, Math.min(window.innerHeight - 60, ev.clientY - dy)) + "px";
      };
      const up = () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); };
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
    });
    el.addEventListener("pointerdown", () => focusWindow(el));
    focusWindow(el);
    markRunning(opts.appId, true);
    if (opts.onOpen) opts.onOpen($(".window-body", el), el);
    return el;
  }
  function focusWindow(el) {
    $$(".window").forEach((w) => w.classList.remove("focused"));
    el.classList.add("focused");
    el.style.zIndex = ++zTop;
  }
  function toggleMax(el) {
    if (el.classList.contains("maximized")) {
      el.classList.remove("maximized");
      const p = el._prev; if (p) el.style.cssText = p;
    } else {
      el._prev = el.style.cssText;
      el.classList.add("maximized");
      el.style.cssText = "left:0;top:30px;width:100vw;height:calc(100vh - 30px);";
    }
  }
  function closeWindow(key) {
    const el = openWins[key]; if (!el) return;
    if (el._cleanup) { try { el._cleanup(); } catch (e) {} }
    el.remove(); delete openWins[key];
    syncRunning();
  }
  function syncRunning() {
    const running = new Set(Object.values(openWins).filter((w) => w.style.display !== "none").map((w) => w.dataset.app));
    DOCK_APPS.forEach((a) => markRunning(a.id, running.has(a.id)));
  }
  function showWindow(key) {
    const el = openWins[key]; if (!el) return false;
    el.style.display = "flex"; focusWindow(el); syncRunning(); return true;
  }
  function openAppWindow(appId, param) {
    // kalau sudah terbuka, tampilkan lagi
    for (const k in openWins) {
      const w = openWins[k];
      if (w.dataset.app === appId && (!param || k.indexOf(param) !== -1)) {
        if (showWindow(k)) return w;
      }
    }
    const app = APPS[appId];
    if (!app) return null;
    return app.open(param);
  }

  /* ---------------- Lightbox ---------------- */
  let lbList = [], lbIdx = 0;
  function openLightbox(list, idx) {
    lbList = list.filter(Boolean); lbIdx = Math.max(0, idx || 0);
    updateLightbox();
    $("#lightbox").classList.add("open");
  }
  function updateLightbox() {
    if (!lbList.length) return;
    $("#lb-img").src = lbList[lbIdx];
    $("#lb-counter").textContent = (lbIdx + 1) + " / " + lbList.length;
  }
  function closeLightbox() { $("#lightbox").classList.remove("open"); lbList = []; }

  /* ---------------- Expose shared API untuk admin.js ---------------- */
  window.PM = {
    get data() { return DATA.current; },
    get live() { return DATA.live; },
    get sourceLabel() { return DATA.sourceLabel || "Snapshot lokal"; },
    get client() { return sb; },
    configured: supabaseConfigured,
    esc: esc, toast: toast, fmtDate: fmtDate, fmtPeriod: fmtPeriod,
    openApp: openAppWindow,
    reload: async function () { await loadData(); }
  };

  /* ---------------- App registry (diisi bagian 2) ---------------- */
  const APPS = {};

  /* ---------------- Init ---------------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open-app]");
    if (t) { openAppWindow(t.dataset.openApp); return; }
    const d = e.target.closest("[data-dock]");
    if (d) {
      if (d.dataset.dock === "trash") { toast("Trash kosong. Tidak ada file yang dihapus."); return; }
      openAppWindow(d.dataset.dock);
    }
  });
  $("#lb-close").addEventListener("click", closeLightbox);
  $("#lb-prev").addEventListener("click", () => { lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; updateLightbox(); });
  $("#lb-next").addEventListener("click", () => { lbIdx = (lbIdx + 1) % lbList.length; updateLightbox(); });
  $("#lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
    if ($("#lightbox").classList.contains("open")) {
      if (e.key === "ArrowLeft") $("#lb-prev").click();
      if (e.key === "ArrowRight") $("#lb-next").click();
    }
  });

  renderDock();
  tickClock(); setInterval(tickClock, 1000);
  loadData().then(() => {
    // README.md auto-open saat pertama kali membuka situs.
    if (!localStorage.getItem("pm_readme_seen")) {
      localStorage.setItem("pm_readme_seen", "1");
      setTimeout(() => openAppWindow("readme"), 500);
    }
  });

  // expose registry untuk bagian 2 (disatukan di bawah via window.__PM_APPS)
  window.__PM_APPS = APPS;
  window.__PM_WIN = { createWindow: createWindow, openLightbox: openLightbox, closeWindow: closeWindow };
})();

/* ==========================================================================
   Bagian 2 — definisi aplikasi desktop (mengisi window.__PM_APPS).
   ========================================================================== */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const PM = window.PM;
  const esc = PM.esc;
  const CW = window.__PM_WIN.createWindow;
  const APPS = window.__PM_APPS;

  function glyphFor(appId) {
    return { finder: "\uD83D\uDCC1", safari: "\uD83E\uDDED", projects: "\uD83D\uDCC2",
      gallery: "\uD83D\uDDBC\uFE0F", about: "\uD83D\uDC64", contact: "\u2709\uFE0F",
      resume: "\uD83D\uDCC4", spotify: "\uD83C\uDFB5", terminal: "\uD83D\uDCBB",
      snake: "\uD83D\uDC0D", tictactoe: "\u274C", readme: "\uD83D\uDCC4" }[appId] || "\uD83D\uDCC1";
  }

  /* ---------------- README ---------------- */
  APPS.readme = {
    open: function () {
      const d = PM.data, p = d.profile;
      const stack = (d.skillCategories || []).map((c) =>
        '<p><b>' + esc(c.name) + ":</b> " + esc(c.skills.map((s) => s.name).join(" · ")) + "</p>").join("");
      const exps = (d.experiences || []).map((e) =>
        '<div class="exp-line"><b>' + esc(e.title) + "</b> — " + esc(e.organization) +
        " (" + esc(PM.fmtPeriod(e.start_date, e.end_date, e.is_current)) + ")</div>").join("");
      return CW({ appId: "readme", key: "readme", title: "README.md",
        width: 560, height: 600, x: 40, y: 100,
        html: '<div class="readme-head">' +
          (p.avatar_url ? '<img class="avatar" src="' + esc(p.avatar_url) + '" alt="Foto Adit Nugroho" onerror="this.style.display=\'none\'">' : "") +
          "<div><h2>" + esc(p.hero_greeting || "Hey, I'm Adit Nugroho") + "</h2>" +
          '<div class="role">' + esc(p.headline || "Backend Developer") + "</div>" +
          '<div class="avail">' + esc(p.availability || "Terbuka untuk proyek") + "</div></div></div>" +
          '<p class="readme-bio">' + esc(p.bio || "") + "</p>" +
          '<div class="readme-meta"><div>\uD83D\uDCCD ' + esc(p.location || "") + "</div>" +
          '<div><a class="mail" href="mailto:' + esc(p.email || "") + '">' + esc(p.email || "") + "</a></div></div>" +
          '<div class="readme-sec"><h3>## Tech Stack</h3>' + (stack || '<p class="muted">Belum ada skill.</p>') + "</div>" +
          '<div class="readme-sec"><h3>## Pengalaman</h3>' + (exps || '<p class="muted">Belum ada pengalaman.</p>') + "</div>" +
          '<div class="readme-actions">' +
          '<button class="btn primary" data-open-app="projects">Lihat Proyek</button>' +
          '<button class="btn" data-open-app="resume">Buka Resume</button>' +
          '<button class="btn" data-open-app="contact">Hubungi Saya</button></div>' });
    }
  };

  /* ---------------- Finder ---------------- */
  const FINDER_SECTIONS = [
    { id: "about", name: "About Me", icon: "\uD83D\uDC64", desc: "Profil & pengalaman" },
    { id: "projects", name: "Projects", icon: "\uD83D\uDCC2", desc: "Proyek pilihan" },
    { id: "safari", name: "Blog", icon: "\uD83E\uDDED", desc: "Tulisan Medium" },
    { id: "gallery", name: "Gallery", icon: "\uD83D\uDDBC\uFE0F", desc: "Foto kegiatan" },
    { id: "contact", name: "Contact", icon: "\u2709\uFE0F", desc: "Kontak & pesan" },
    { id: "resume", name: "Resume", icon: "\uD83D\uDCC4", desc: "CV (PDF)" }
  ];
  APPS.finder = {
    open: function () {
      return CW({ appId: "finder", key: "finder", title: "Finder", subtitle: "— Portfolio",
        width: 760, height: 500, noPad: true,
        html: '<div class="finder"><aside class="finder-side"><h4>Favorit</h4>' +
          FINDER_SECTIONS.map((s) => '<div class="side-item" data-finder-open="' + s.id + '">' + s.icon + " " + esc(s.name) + "</div>").join("") +
          '<div class="side-item" data-finder-open="readme">\uD83D\uDCC4 README.md</div>' +
          '<div class="finder-source">Sumber data:<br><b style="color:#e4e4e7">' + esc(PM.sourceLabel) + "</b></div>" +
          '</aside><div class="finder-main"><div class="pathbar">Macintosh HD &rsaquo; <b>Portfolio</b></div>' +
          '<div class="finder-grid">' +
          '<div class="finder-item" data-finder-open="readme"><div class="glyph">\uD83D\uDCC4</div><div class="label">README.md</div><div class="meta">Tentang pemilik</div></div>' +
          FINDER_SECTIONS.map((s) =>
            '<div class="finder-item" data-finder-open="' + s.id + '"><div class="glyph">\uD83D\uDCC1</div>' +
            '<div class="label">' + esc(s.name) + '</div><div class="meta">' + esc(s.desc) + "</div></div>").join("") +
          "</div></div></div>",
        onOpen: function (body) {
          body.addEventListener("dblclick", (e) => {
            const t = e.target.closest("[data-finder-open]");
            if (t) PM.openApp(t.dataset.finderOpen);
          });
          body.addEventListener("click", (e) => {
            const t = e.target.closest("[data-finder-open]");
            if (!t) return;
            body.querySelectorAll(".finder-item, .side-item").forEach((x) => x.classList.remove("active"));
            t.classList.add("active");
          });
        } });
    }
  };

  /* ---------------- About ---------------- */
  APPS.about = {
    open: function () {
      const d = PM.data, p = d.profile;
      const exps = d.experiences.map((e) =>
        '<div class="exp"><h4>' + esc(e.title) + '</h4><div class="org">' + esc(e.organization) +
        (e.location ? " · " + esc(e.location) : "") + '</div><div class="date">' + esc(PM.fmtPeriod(e.start_date, e.end_date, e.is_current)) +
        '</div><p>' + esc(e.description) + "</p></div>").join("");
      const skills = d.skillCategories.map((c) =>
        "<h3 style='margin:14px 0 4px'>" + esc(c.name) + "</h3>" +
        c.skills.map((s) =>
          '<div class="skill-row"><span class="nm">' + esc(s.name) + '</span><span class="dots">' +
          [1, 2, 3, 4, 5].map((i) => '<i class="' + (i <= (s.level || 0) ? "on" : "") + '"></i>').join("") +
          "</span></div>").join("")).join("");
      return CW({ appId: "about", key: "about", title: "About Me", subtitle: "— " + esc(p.full_name),
        width: 680, height: 560,
        html: '<div class="about-head">' +
          (p.avatar_url ? '<img class="avatar" src="' + esc(p.avatar_url) + '" alt="Foto Adit Nugroho">' : "") +
          "<div><h2>" + esc(p.hero_greeting || "Hey, I'm Adit Nugroho") + "</h2>" +
          '<div class="small muted" style="margin-top:4px">' + esc(p.headline || "") + " · " + esc(p.location || "") + "</div>" +
          '<div style="margin-top:8px"><span class="chip">' + esc(p.headline || "Backend Developer") + "</span>" +
          '<span class="chip">' + esc(p.availability || "Terbuka untuk proyek") + "</span></div></div></div>" +
          '<p class="bio">' + esc(p.bio || "") + "</p>" +
          '<h3 style="margin:20px 0 10px">Pengalaman</h3>' + (exps || '<p class="muted">Belum ada pengalaman.</p>') +
          '<h3 style="margin:20px 0 6px">Skills</h3>' + (skills || '<p class="muted">Belum ada skill.</p>') });
    }
  };

  /* ---------------- Projects ---------------- */
  function projectCard(p) {
    return '<article class="proj-card" data-project="' + esc(p.slug) + '">' +
      (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.title) + '" loading="lazy">' : "") +
      '<div class="pc-body"><h3>' + esc(p.title) + "</h3>" +
      (p.subtitle ? '<div class="pc-sub">' + esc(p.subtitle) + "</div>" : "") +
      '<div class="pc-tech">' + esc((p.tech_stack || []).join(" · ")) + "</div></div></article>";
  }
  APPS.projects = {
    open: function () {
      const list = PM.data.projects;
      return CW({ appId: "projects", key: "projects", title: "Projects",
        width: 820, height: 560,
        html: '<div class="section-title">Proyek Pilihan</div>' +
          '<p class="section-sub">Klik kartu untuk melihat detail dan galeri. ' + list.length + " proyek.</p>" +
          (list.length ? '<div class="proj-grid">' + list.map(projectCard).join("") + "</div>"
            : '<div class="empty"><div class="big">\uD83D\uDCC2</div>Belum ada proyek yang diterbitkan.</div>'),
        onOpen: function (body) {
          body.addEventListener("click", (e) => {
            const t = e.target.closest("[data-project]");
            if (t) openProjectDetail(t.dataset.project);
          });
        } });
    }
  };
  function openProjectDetail(slug) {
    const p = PM.data.projects.find((x) => x.slug === slug);
    if (!p) return;
    const imgs = (p.images && p.images.length ? p.images : [p.image_url]).filter(Boolean);
    const win = CW({ appId: "projects", key: "project-" + slug, title: "Project", subtitle: "— " + p.title,
      width: 720, height: 620,
      html: '<div class="proj-detail">' +
        (imgs[0] ? '<img class="main" id="pd-main" src="' + esc(imgs[0]) + '" alt="' + esc(p.title) + '">' : "") +
        (imgs.length > 1 ? '<div class="thumbs">' + imgs.slice(0, 4).map((u, i) =>
          '<img src="' + esc(u) + '" data-idx="' + i + '" class="' + (i === 0 ? "active" : "") + '" alt="Gambar ' + (i + 1) + '">').join("") + "</div>" : "") +
        "<h2>" + esc(p.title) + "</h2>" +
        (p.subtitle ? '<div class="small" style="color:var(--accent);font-weight:600">' + esc(p.subtitle) + "</div>" : "") +
        '<div style="margin-top:8px">' + (p.tech_stack || []).map((t) => '<span class="chip">' + esc(t) + "</span>").join("") + "</div>" +
        '<p class="desc">' + esc(p.description || "") + "</p>" +
        '<div class="proj-links">' +
        (p.project_url ? '<a class="btn primary" href="' + esc(p.project_url) + '" target="_blank" rel="noopener">Kunjungi Situs \u2197</a>' : "") +
        (p.repo_url ? '<a class="btn" href="' + esc(p.repo_url) + '" target="_blank" rel="noopener">Repository \u2197</a>' : "") +
        "</div></div>",
      onOpen: function (body) {
        let cur = 0;
        const main = $("#pd-main", body);
        body.addEventListener("click", (e) => {
          const th = e.target.closest(".thumbs img");
          if (th) {
            cur = parseInt(th.dataset.idx, 10);
            main.src = imgs[cur];
            body.querySelectorAll(".thumbs img").forEach((x) => x.classList.remove("active"));
            th.classList.add("active");
            return;
          }
          if (e.target === main) window.__PM_WIN.openLightbox(imgs, cur);
        });
      } });
    return win;
  }

  /* ---------------- Safari / Blog ---------------- */
  APPS.safari = {
    open: function () {
      const arts = PM.data.articles;
      return CW({ appId: "safari", key: "safari", title: "Safari", subtitle: "— Blog",
        width: 860, height: 560, noPad: true,
        html: '<div class="safari-bar"><span style="font-size:15px">\uD83E\uDDED</span>' +
          '<div class="url">medium.com</div>' +
          '<span class="small muted">' + arts.length + " artikel</span></div>" +
          (arts.length
            ? '<div class="articles-grid">' + arts.map((a) =>
              '<article class="article-card" data-article-url="' + esc(a.external_url) + '">' +
              (a.cover_image_url ? '<img src="' + esc(a.cover_image_url) + '" alt="" loading="lazy">' : "") +
              '<div class="ac-body"><h3>' + esc(a.title) + "</h3><p>" + esc(a.excerpt || "") + "</p>" +
              '<div class="ac-date">' + esc(PM.fmtDate(a.published_at)) + "</div>" +
              (a.tags && a.tags.length ? '<div style="margin-top:6px">' + a.tags.slice(0, 4).map((t) => '<span class="tag">' + esc(t) + "</span>").join("") + "</div>" : "") +
              "</div></article>").join("") + "</div>"
            : '<div class="empty"><div class="big">\uD83D\uDCF0</div><b>Belum ada artikel.</b><br>Artikel Medium akan muncul di sini setelah ditambahkan dari Admin.</div>'),
        onOpen: function (body) {
          body.addEventListener("click", (e) => {
            const t = e.target.closest("[data-article-url]");
            if (t && t.dataset.articleUrl) window.open(t.dataset.articleUrl, "_blank", "noopener");
          });
        } });
    }
  };

  /* ---------------- Gallery ---------------- */
  APPS.gallery = {
    open: function () {
      const photos = PM.data.photos;
      return CW({ appId: "gallery", key: "gallery", title: "Gallery", subtitle: "— Photos",
        width: 820, height: 560,
        html: '<div class="section-title">Gallery</div>' +
          '<p class="section-sub">Momen dan kegiatan. Klik foto untuk memperbesar.</p>' +
          (photos.length
            ? '<div class="photos-grid">' + photos.map((ph, i) =>
              '<figure class="photo-card" data-photo-idx="' + i + '">' +
              '<img src="' + esc(ph.image_url) + '" alt="' + esc(ph.alt_text || ph.title) + '" loading="lazy">' +
              '<figcaption class="ph-body"><h3>' + esc(ph.title) + "</h3><p>" + esc(ph.caption || "") + "</p></figcaption></figure>").join("") + "</div>"
            : '<div class="empty"><div class="big">\uD83D\uDDBC\uFE0F</div>Belum ada foto di galeri.</div>'),
        onOpen: function (body) {
          body.addEventListener("click", (e) => {
            const t = e.target.closest("[data-photo-idx]");
            if (t) window.__PM_WIN.openLightbox(photos.map((p) => p.image_url), parseInt(t.dataset.photoIdx, 10));
          });
        } });
    }
  };

  /* ---------------- Contact ---------------- */
  APPS.contact = {
    open: function () {
      const p = PM.data.profile;
      const socials = PM.data.socialLinks.map((s) =>
        '<div class="social-row" data-social-url="' + esc(s.url) + '"><div class="ic">' +
        (s.platform === "github" ? "\uD83D\uDCBB" : s.platform === "instagram" ? "\uD83D\uDCF7" : "\uD83D\uDD17") +
        "</div><div><b>" + esc(s.label) + '</b><span>' + esc(s.url) + "</span></div></div>").join("");
      return CW({ appId: "contact", key: "contact", title: "Contact",
        width: 760, height: 560,
        html: '<div class="section-title">Hubungi Saya</div>' +
          '<p class="section-sub">Terbuka untuk proyek, kolaborasi, dan peluang kerja.</p>' +
          '<div class="contact-grid"><div>' +
          '<div class="card"><div class="kv"><span>Email</span><span>' + esc(p.email || "-") + '</span></div>' +
          '<div class="kv"><span>Telepon / WA</span><span>' + esc(p.phone || "-") + '</span></div>' +
          '<div class="kv"><span>Lokasi</span><span>' + esc(p.location || "-") + '</span></div>' +
          '<div class="kv"><span>Status</span><span>' + esc(p.availability || "Terbuka untuk proyek") + "</span></div></div>" +
          (socials || '<p class="muted small">Belum ada tautan sosial.</p>') +
          '</div><div><form class="form card" id="contact-form">' +
          '<h3>Kirim Pesan</h3>' +
          '<label for="cf-name">Nama</label><input class="input" id="cf-name" required maxlength="120">' +
          '<label for="cf-email">Email</label><input class="input" id="cf-email" type="email" required>' +
          '<label for="cf-subject">Subjek</label><input class="input" id="cf-subject" maxlength="160">' +
          '<label for="cf-message">Pesan</label><textarea class="input" id="cf-message" required></textarea>' +
          '<div class="form-msg hidden" id="cf-msg"></div>' +
          '<button class="btn primary" type="submit" style="margin-top:12px">Kirim Pesan</button>' +
          "</form></div></div>",
        onOpen: function (body) {
          body.addEventListener("click", (e) => {
            const t = e.target.closest("[data-social-url]");
            if (t) window.open(t.dataset.socialUrl, "_blank", "noopener");
          });
          $("#contact-form", body).addEventListener("submit", async (e) => {
            e.preventDefault();
            const msg = $("#cf-msg", body);
            const show = (txt, ok) => { msg.textContent = txt; msg.className = "form-msg " + (ok ? "ok" : "err"); };
            if (!PM.client) { show("Pesan belum bisa dikirim saat ini. Silakan hubungi lewat email.", false); return; }
            const btn = e.target.querySelector('button[type="submit"]');
            btn.disabled = true; btn.textContent = "Mengirim…";
            try {
              const { error } = await PM.client.from("contact_messages").insert({
                name: $("#cf-name", body).value.trim(),
                email: $("#cf-email", body).value.trim(),
                subject: $("#cf-subject", body).value.trim(),
                message: $("#cf-message", body).value.trim()
              });
              if (error) throw error;
              show("Pesan terkirim. Terima kasih — Adit akan membalas lewat email.", true);
              e.target.reset();
            } catch (err) { show("Gagal mengirim pesan: " + (err.message || err), false); }
            btn.disabled = false; btn.textContent = "Kirim Pesan";
          });
        } });
    }
  };

  /* ---------------- Resume ---------------- */
  APPS.resume = {
    open: function () {
      const url = PM.data.profile.resume_url || "";
      return CW({ appId: "resume", key: "resume", title: "Resume", subtitle: "— Adit Nugroho",
        width: 720, height: 600, noPad: true,
        html: url
          ? '<div style="display:flex;gap:8px;align-items:center;padding:10px 14px;background:var(--window-bg2);border-bottom:1px solid var(--border)">' +
            '<span class="small muted" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(url.split("/").pop()) + "</span>" +
            '<a class="btn small" href="' + esc(url) + '" target="_blank" rel="noopener">Buka di Tab Baru</a>' +
            '<a class="btn small" href="' + esc(url) + '" download>Unduh PDF</a></div>' +
            '<iframe class="resume-frame" src="' + esc(url) + '" title="Resume Adit Nugroho"></iframe>'
          : '<div class="resume-fallback"><div style="font-size:34px">\uD83D\uDCC4</div><p>Resume belum diunggah.</p><p class="small muted">Unggah PDF resume lewat Admin &rarr; Profil.</p></div>' });
    }
  };

  /* ---------------- Spotify ---------------- */
  APPS.spotify = {
    open: function () {
      const artists = PM.data.spotifyArtists || [];
      return CW({ appId: "spotify", key: "spotify", title: "Spotify", subtitle: "— Artis Favorit",
        width: 640, height: 480,
        html: '<div class="section-title">Sedang Didengarkan</div>' +
          '<p class="section-sub">Artis favorit Adit. Klik kartu untuk membuka di Spotify.</p>' +
          '<div class="artist-grid">' + artists.map((a) =>
            '<div class="artist-card" data-artist="' + esc(a.name) + '"><div class="disc">\u266B</div>' +
            "<h3>" + esc(a.name) + "</h3><p>" + esc(a.note || "") + "</p></div>").join("") + "</div>" +
          '<p class="small muted" style="margin-top:16px">Daftar ini statis (bukan data streaming Spotify) — diubah lewat Admin nanti atau langsung di js/fallback-data.js.</p>',
        onOpen: function (body) {
          body.addEventListener("click", (e) => {
            const t = e.target.closest("[data-artist]");
            if (t) window.open("https://open.spotify.com/search/" + encodeURIComponent(t.dataset.artist), "_blank", "noopener");
          });
        } });
    }
  };

  /* ---------------- Terminal ---------------- */
  APPS.terminal = {
    open: function () {
      return CW({ appId: "terminal", key: "terminal", title: "Terminal", subtitle: "— zsh",
        width: 640, height: 420, noPad: true,
        html: '<div class="term"><div class="term-out" id="term-out"></div>' +
          '<div class="term-in"><span class="prompt">adit@portfolio:~$</span><input id="term-input" autocomplete="off" spellcheck="false" placeholder="ketik help"></div></div>',
        onOpen: function (body, win) {
          const out = $("#term-out", body), input = $("#term-input", body);
          const print = (txt, cls) => { const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = txt; out.appendChild(d); out.scrollTop = out.scrollHeight; };
          print("Selamat datang di Terminal Portofolio — ketik 'help' untuk daftar perintah.");
          const cmds = {
            help: () => "Perintah tersedia:\n  help        — daftar perintah\n  about       — tentang Adit\n  projects    — daftar proyek\n  skills      — daftar skill\n  contact     — info kontak\n  open <app>  — buka aplikasi (finder, safari, projects, gallery, about, contact, resume, spotify, snake, tictactoe)\n  login       — buka halaman login Admin\n  whoami      — siapa kamu\n  date        — tanggal & jam\n  echo <teks> — ulangi teks\n  clear       — bersihkan layar",
            about: () => { const p = PM.data.profile; return p.hero_greeting + "\n" + p.headline + " · " + p.location + "\n" + p.bio.slice(0, 300) + "…"; },
            projects: () => PM.data.projects.map((p) => "• " + p.title + " (" + (p.tech_stack || []).join(", ") + ")").join("\n") || "Belum ada proyek.",
            skills: () => PM.data.skillCategories.map((c) => c.name + ": " + c.skills.map((s) => s.name + " (" + s.level + "/5)").join(", ")).join("\n"),
            contact: () => { const p = PM.data.profile; return "Email: " + p.email + "\nTelepon: " + p.phone + "\nLokasi: " + p.location; },
            whoami: () => "guest — pengunjung portofolio Adit Nugroho.",
            date: () => new Date().toLocaleString("id-ID", { dateStyle: "full", timeStyle: "medium" }),
            clear: () => { out.innerHTML = ""; return ""; }
          };
          input.addEventListener("keydown", (e) => {
            if (e.key !== "Enter") return;
            const raw = input.value.trim(); input.value = "";
            if (!raw) return;
            print("adit@portfolio:~$ " + raw, "cmd");
            const parts = raw.split(/\s+/), cmd = parts[0].toLowerCase(), arg = parts.slice(1).join(" ");
            if (cmd === "login") { print("Membuka halaman login Admin…", "ok"); location.hash = "#/login"; return; }
            if (cmd === "open") {
              const target = (parts[1] || "").toLowerCase();
              if (target && (window.__PM_APPS[target] || target === "readme")) { PM.openApp(target); print("Membuka " + target + "…", "ok"); }
              else print("Aplikasi tidak dikenal: " + (parts[1] || "") + ". Coba: finder, safari, projects, gallery, about, contact, resume, spotify, snake, tictactoe.", "err");
              return;
            }
            if (cmd === "echo") { print(arg); return; }
            if (cmds[cmd]) { const r = cmds[cmd](); if (r) print(r); return; }
            print("Perintah tidak dikenal: " + cmd + ". Ketik 'help'.", "err");
          });
          setTimeout(() => input.focus(), 50);
          win._cleanup = () => {};
        } });
    }
  };

  /* ---------------- Snake ---------------- */
  APPS.snake = {
    open: function () {
      return CW({ appId: "snake", key: "snake", title: "Snake",
        width: 400, height: 500,
        html: '<div class="game-wrap"><div class="game-score">Skor: <b id="snake-score">0</b> &nbsp;·&nbsp; Rekor: <b id="snake-best">0</b></div>' +
          '<canvas id="snake-canvas" width="320" height="320" tabindex="0"></canvas>' +
          '<div><button class="btn primary" id="snake-start">Mulai</button> ' +
          '<button class="btn" id="snake-pause">Jeda</button></div>' +
          '<p class="small muted" style="margin-top:10px">Pakai tombol panah / WASD. Klik canvas dulu supaya keyboard aktif.</p></div>',
        onOpen: function (body, win) {
          const cv = $("#snake-canvas", body), ctx = cv.getContext("2d");
          const N = 16, S = 320 / N;
          let snake, dir, ndir, food, score, best = +(localStorage.getItem("pm_snake_best") || 0), timer = null, over = false;
          $("#snake-best", body).textContent = best;
          function reset() {
            snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
            dir = ndir = { x: 1, y: 0 }; score = 0; over = false;
            $("#snake-score", body).textContent = "0";
            placeFood(); draw();
          }
          function placeFood() {
            food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
            if (snake.some((s) => s.x === food.x && s.y === food.y)) placeFood();
          }
          function draw() {
            ctx.fillStyle = "#0c0e13"; ctx.fillRect(0, 0, 320, 320);
            ctx.fillStyle = "#ff5f57"; ctx.fillRect(food.x * S + 3, food.y * S + 3, S - 6, S - 6);
            snake.forEach((s, i) => { ctx.fillStyle = i === 0 ? "#30d158" : "#1f9d4d"; ctx.fillRect(s.x * S + 1, s.y * S + 1, S - 2, S - 2); });
            if (over) { ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(0, 0, 320, 320); ctx.fillStyle = "#fff"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center"; ctx.fillText("Game Over", 160, 150); ctx.font = "13px sans-serif"; ctx.fillText("Skor " + score + " — tekan Mulai untuk main lagi", 160, 178); }
          }
          function step() {
            dir = ndir;
            const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
            if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || snake.some((s) => s.x === head.x && s.y === head.y)) {
              over = true; clearInterval(timer); timer = null; draw();
              if (score > best) { best = score; localStorage.setItem("pm_snake_best", String(best)); $("#snake-best", body).textContent = best; }
              return;
            }
            snake.unshift(head);
            if (head.x === food.x && head.y === food.y) { score += 10; $("#snake-score", body).textContent = score; placeFood(); }
            else snake.pop();
            draw();
          }
          function start() { reset(); clearInterval(timer); timer = setInterval(step, 130); cv.focus(); }
          const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
          const onKey = (e) => {
            const k = keys[e.key]; if (!k) return;
            e.preventDefault();
            if (k[0] === -ndir.x && k[1] === -ndir.y) return;
            ndir = { x: k[0], y: k[1] };
          };
          cv.addEventListener("keydown", onKey);
          $("#snake-start", body).addEventListener("click", start);
          $("#snake-pause", body).addEventListener("click", () => { if (timer) { clearInterval(timer); timer = null; } else if (!over) { timer = setInterval(step, 130); } });
          win._cleanup = () => { clearInterval(timer); cv.removeEventListener("keydown", onKey); };
          reset();
        } });
    }
  };

  /* ---------------- Tic Tac Toe ---------------- */
  APPS.tictactoe = {
    open: function () {
      return CW({ appId: "tictactoe", key: "tictactoe", title: "Tic Tac Toe",
        width: 380, height: 470,
        html: '<div class="game-wrap"><div class="game-score" id="ttt-status">Giliranmu (X) — klik kotak kosong</div>' +
          '<div class="ttt" id="ttt-board">' +
          Array.from({ length: 9 }, (_, i) => '<button data-cell="' + i + '"></button>').join("") +
          '</div><button class="btn primary" id="ttt-restart">Main Lagi</button>' +
          '<p class="small muted" style="margin-top:10px">Kamu X, komputer O.</p></div>',
        onOpen: function (body) {
          const cells = $$("#ttt-board button", body), status = $("#ttt-status", body);
          let board, done;
          const wins = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
          function winner(b) {
            for (const w of wins) if (b[w[0]] && b[w[0]] === b[w[1]] && b[w[0]] === b[w[2]]) return b[w[0]];
            return b.every(Boolean) ? "seri" : null;
          }
          function render() {
            cells.forEach((c, i) => { c.textContent = board[i] || ""; c.disabled = done || !!board[i]; });
          }
          function end(msg) { done = true; status.textContent = msg; render(); }
          function aiMove() {
            if (done) return;
            const empty = board.map((v, i) => v ? -1 : i).filter((i) => i >= 0);
            if (!empty.length) return;
            const pick = empty[Math.floor(Math.random() * empty.length)];
            board[pick] = "O";
            const w = winner(board);
            if (w === "O") end("Komputer (O) menang. Coba lagi!");
            else if (w === "seri") end("Seri! Tidak ada yang menang.");
            else { status.textContent = "Giliranmu (X)"; render(); }
          }
          cells.forEach((c) => c.addEventListener("click", () => {
            const i = +c.dataset.cell;
            if (done || board[i]) return;
            board[i] = "X";
            const w = winner(board);
            if (w === "X") end("Kamu menang!");
            else if (w === "seri") end("Seri! Tidak ada yang menang.");
            else { status.textContent = "Komputer berpikir…"; render(); setTimeout(aiMove, 350); }
            render();
          }));
          function reset() { board = Array(9).fill(""); done = false; status.textContent = "Giliranmu (X) — klik kotak kosong"; render(); }
          $("#ttt-restart", body).addEventListener("click", reset);
          reset();
        } });
    }
  };
})();
