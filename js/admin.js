/* ==========================================================================
   Portofolio macOS — Admin (standalone)
   - Login murni email + password (Supabase Auth). Tidak ada info koneksi
     atau kredensial yang ditampilkan di halaman login.
   - Admin HANYA bisa dibuka lewat hash #/login atau perintah Terminal
     'login'. Tidak ada tombol Admin di menu bar, Dock, atau jendela.
   - Semua tulis/baca admin memakai supabase-js dengan sesi user yang
     login; Row Level Security yang menentukan hak akses. Agar tulis
     berhasil, user Auth harus terdaftar di tabel admin_users Supabase.
   ========================================================================== */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const PM = window.PM;
  const esc = PM.esc;

  /* ---------------- Routing #/login & #/admin ---------------- */
  const loginView = $("#login-view"), adminView = $("#admin-view");
  function showLogin() { adminView.classList.remove("open"); loginView.classList.add("open"); $("#login-email").focus(); }
  function hideLogin() { loginView.classList.remove("open"); }
  function showAdmin() { hideLogin(); adminView.classList.add("open"); }
  function hideAdmin() { adminView.classList.remove("open"); }

  async function route() {
    const h = location.hash;
    if (h === "#/login") { showLogin(); return; }
    if (h === "#/admin") {
      if (PM.client) {
        const { data } = await PM.client.auth.getSession();
        if (data && data.session) { await openAdmin(); return; }
      }
      showLogin(); return;
    }
    hideLogin(); hideAdmin();
  }
  window.addEventListener("hashchange", route);

  $("#login-back").addEventListener("click", () => { location.hash = ""; });
  $("#admin-close").addEventListener("click", () => { location.hash = ""; });
  $("#admin-logout").addEventListener("click", async () => {
    try { if (PM.client) await PM.client.auth.signOut(); } catch (e) {}
    location.hash = ""; PM.toast("Kamu sudah keluar dari Admin.");
  });

  /* ---------------- Login ---------------- */
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = $("#login-error");
    const showErr = (m) => { errBox.textContent = m; errBox.classList.remove("hidden"); };
    errBox.classList.add("hidden");
    if (!PM.configured()) {
      showErr("Supabase belum dikonfigurasi di situs ini (anon key di js/config.js masih kosong). Isi dulu, lalu coba lagi.");
      return;
    }
    const btn = $("#login-submit");
    btn.disabled = true; btn.textContent = "Memeriksa…";
    try {
      const { data, error } = await PM.client.auth.signInWithPassword({
        email: $("#login-email").value.trim(),
        password: $("#login-password").value
      });
      if (error) throw error;
      if (!data.session) throw new Error("Tidak ada sesi yang dibuat.");
      location.hash = "#/admin";
      await openAdmin();
      PM.toast("Selamat datang kembali, Admin.");
    } catch (err) {
      showErr("Login gagal: " + (err.message || err));
    }
    btn.disabled = false; btn.textContent = "Masuk";
  });

  /* ---------------- Helpers Supabase ---------------- */
  async function q(table, order) {
    let query = PM.client.from(table).select("*");
    if (order) query = query.order(order, { ascending: true });
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }
  async function uploadFile(bucket, folder, file) {
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = folder + "/" + Date.now() + "-" + safe;
    const { error } = await PM.client.storage.from(bucket).upload(path, file, { upsert: false });
    if (error) throw error;
    const { data } = PM.client.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }
  function fieldInput(f, v) {
    const val = v == null ? "" : v;
    if (f.type === "textarea") return '<textarea class="input" data-f="' + f.key + '" rows="4">' + esc(val) + "</textarea>";
    if (f.type === "checkbox") return '<label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" data-f="' + f.key + '"' + (val ? " checked" : "") + "> " + esc(f.label) + "</label>";
    if (f.type === "select") return '<select class="input" data-f="' + f.key + '">' + f.options.map((o) =>
      '<option value="' + esc(o.value) + '"' + (String(val) === String(o.value) ? " selected" : "") + ">" + esc(o.label) + "</option>").join("") + "</select>";
    if (f.type === "number") return '<input class="input" type="number" data-f="' + f.key + '" value="' + esc(val) + '">';
    if (f.type === "date") return '<input class="input" type="date" data-f="' + f.key + '" value="' + esc(val ? String(val).slice(0, 10) : "") + '">';
    return '<input class="input" type="text" data-f="' + f.key + '" value="' + esc(val) + '"' + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + ">";
  }
  function readForm(form) {
    const out = {};
    form.querySelectorAll("[data-f]").forEach((el) => {
      if (el.type === "checkbox") out[el.dataset.f] = el.checked;
      else if (el.type === "number") out[el.dataset.f] = el.value === "" ? null : Number(el.value);
      else out[el.dataset.f] = el.value;
    });
    return out;
  }
  function formHtml(fields, values, opts) {
    opts = opts || {};
    return fields.map((f) => {
      if (f.type === "checkbox") return '<div class="full">' + fieldInput(f, values[f.key]) + "</div>";
      return '<div class="' + (f.full ? "full" : "") + '"><label>' + esc(f.label) + "</label>" + fieldInput(f, values[f.key]) + "</div>";
    }).join("") +
    (opts.upload ? '<div class="full"><label>Upload file (opsional — isi kolom URL di atas)</label>' +
      '<input type="file" data-upload-for="' + opts.upload.field + '" data-upload-bucket="' + opts.upload.bucket + '" data-upload-folder="' + opts.upload.folder + '" accept="' + (opts.upload.accept || "image/*") + '" style="margin-top:4px">' +
      '<div class="small muted" id="upload-status-' + opts.upload.field + '"></div></div>' : "");
  }

  /* ---------------- Admin state & tabs ---------------- */
  let A = { tab: "profile", rows: {}, session: null };
  const TABS = [
    ["profile", "Profil"], ["settings", "Pengaturan Situs"], ["projects", "Proyek"],
    ["articles", "Artikel"], ["photos", "Foto"], ["experiences", "Pengalaman"],
    ["skills", "Skill"], ["socials", "Tautan Sosial"], ["messages", "Pesan Masuk"],
    ["connection", "Koneksi"]
  ];

  async function openAdmin() {
    if (!PM.client) { showLogin(); return; }
    const { data } = await PM.client.auth.getSession();
    A.session = data.session;
    if (!A.session) { showLogin(); return; }
    showAdmin();
    await loadAdminData();
    renderSide();
    renderTab("profile");
  }

  async function loadAdminData() {
    const main = $("#admin-main");
    main.innerHTML = "<p class='muted'>Memuat data dari Supabase…</p>";
    try {
      const [profiles, settings, projects, articles, photos, cats, skills, socials, exps, msgs] =
        await Promise.all([
          q("profiles"), q("site_settings"), q("projects", "sort_order"),
          q("articles", "sort_order"), q("photos", "sort_order"),
          q("skill_categories", "sort_order"), q("skills", "sort_order"),
          q("social_links", "sort_order"), q("experiences", "sort_order"),
          q("contact_messages").catch(() => [])
        ]);
      let gallery = [];
      try { gallery = await q("project_images", "sort_order"); } catch (e) { gallery = null; }
      A.rows = { profiles, settings, projects, articles, photos, cats, skills, socials, exps, msgs, gallery };
      const conn = $("#admin-conn");
      conn.textContent = "Supabase: terhubung";
      conn.className = "status-pill on";
    } catch (err) {
      main.innerHTML = "<h2>Gagal memuat data</h2><p class='hint'>" + esc(err.message || err) +
        "</p><p class='hint'>Kemungkinan penyebab: sesi habis (login ulang), atau akun ini belum terdaftar di tabel <b>admin_users</b> sehingga Row Level Security menolak baca/tulis. Daftarkan user Auth di Supabase &rarr; Table Editor &rarr; admin_users (user_id + email).</p>";
      throw err;
    }
  }

  function renderSide() {
    $("#admin-side").innerHTML = TABS.map((t) =>
      '<div class="side-item' + (A.tab === t[0] ? " active" : "") + '" data-tab="' + t[0] + '">' + t[1] + "</div>").join("") +
      '<div class="small muted" style="padding:12px 10px;line-height:1.6">Login sebagai:<br><b style="color:#e4e4e7">' + esc(A.session && A.session.user ? A.session.user.email : "") + "</b></div>";
  }

  function renderTab(tab) {
    A.tab = tab; renderSide();
    // Ganti node main dengan clone kosong supaya listener dari render
    // sebelumnya tidak menumpuk setiap kali tab dibuka ulang.
    const oldMain = $("#admin-main");
    const m = oldMain.cloneNode(false);
    oldMain.replaceWith(m);
    try {
      ({ profile: tabProfile, settings: tabSettings, projects: tabProjects, articles: tabArticles,
        photos: tabPhotos, experiences: tabExperiences, skills: tabSkills, socials: tabSocials,
        messages: tabMessages, connection: tabConnection })[tab](m);
    } catch (e) { m.innerHTML = "<p class='muted'>Tab gagal dirender: " + esc(e.message) + "</p>"; }
  }
  $("#admin-side").addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (t) renderTab(t.dataset.tab);
  });
  $("#admin-refresh").addEventListener("click", async () => {
    try { await loadAdminData(); await PM.reload(); renderTab(A.tab); PM.toast("Data dimuat ulang dari Supabase."); }
    catch (e) { PM.toast("Gagal memuat ulang: " + (e.message || e)); }
  });

  /* ---- Tab: Profil ---- */
  function tabProfile(m) {
    const p = A.rows.profiles[0] || {};
    m.innerHTML = "<h2>Profil</h2><p class='hint'>Data ini tampil di hero, About Me, Contact, dan Resume.</p>" +
      '<form id="admin-form" class="field-grid">' + formHtml([
        { key: "full_name", label: "Nama lengkap" },
        { key: "hero_greeting", label: "Sapaan hero (mis. Hey, I'm Adit Nugroho)" },
        { key: "headline", label: "Jabatan / headline" },
        { key: "availability", label: "Status ketersediaan" },
        { key: "bio", label: "Bio", type: "textarea", full: true },
        { key: "location", label: "Lokasi" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Telepon" },
        { key: "avatar_url", label: "URL avatar" },
        { key: "resume_url", label: "URL resume (PDF)" }
      ], p, { upload: { field: "avatar_url", bucket: "portfolio-media", folder: "avatar" } }) +
      '<div class="full"><button class="btn primary" type="submit">Simpan Profil</button> ' +
      '<span class="form-msg" id="admin-msg"></span></div></form>' +
      '<p class="hint" style="margin-top:10px">Untuk mengganti resume PDF: unggah PDF ke bucket <b>portfolio-documents</b> lewat Supabase Dashboard &rarr; Storage, lalu tempel URL publiknya di kolom URL resume.</p>';
    bindSingleForm(m, "profiles", p.id || 1);
  }

  /* ---- Tab: Pengaturan ---- */
  function tabSettings(m) {
    const s = A.rows.settings[0] || {};
    m.innerHTML = "<h2>Pengaturan Situs</h2><p class='hint'>Judul situs, warna aksen, dan wallpaper.</p>" +
      '<form id="admin-form" class="field-grid">' + formHtml([
        { key: "site_title", label: "Judul situs" },
        { key: "site_subtitle", label: "Subjudul situs" },
        { key: "accent_color", label: "Warna aksen (hex, mis. #0a84ff)" },
        { key: "wallpaper_url", label: "URL wallpaper (opsional)" },
        { key: "footer_text", label: "Teks footer", full: true, type: "textarea" }
      ], s) + '<div class="full"><button class="btn primary" type="submit">Simpan Pengaturan</button> ' +
      '<span class="form-msg" id="admin-msg"></span></div></form>';
    bindSingleForm(m, "site_settings", s.id || 1);
  }

  function bindSingleForm(m, table, id) {
    const form = $("#admin-form", m), msg = $("#admin-msg", m);
    const up = form.querySelector("[data-upload-for]");
    if (up) up.addEventListener("change", async () => {
      const f = up.files[0]; if (!f) return;
      const st = $("#upload-status-" + up.dataset.uploadFor);
      st.textContent = "Mengunggah…";
      try {
        const url = await uploadFile(up.dataset.uploadBucket, up.dataset.uploadFolder, f);
        form.querySelector('[data-f="' + up.dataset.uploadFor + '"]').value = url;
        st.textContent = "Terunggah: " + url;
      } catch (e) { st.textContent = "Gagal mengunggah: " + (e.message || e); }
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const vals = readForm(form);
      try {
        const { error } = await PM.client.from(table).upsert(Object.assign({ id: id }, vals));
        if (error) throw error;
        msg.textContent = "Tersimpan."; msg.className = "form-msg ok";
        await PM.reload();
      } catch (err) {
        msg.textContent = "Gagal menyimpan: " + (err.message || err) + " (pastikan akun ini terdaftar di admin_users).";
        msg.className = "form-msg err";
      }
    });
  }

  /* ---- Generic list tab (CRUD) ---- */
  function listTab(m, opts) {
    const rows = opts.rows;
    m.innerHTML = "<h2>" + esc(opts.title) + "</h2><p class='hint'>" + esc(opts.hint || "") + "</p>" +
      '<button class="btn primary" id="row-new" style="margin-bottom:12px">+ Tambah Baru</button>' +
      '<div class="admin-list">' + (rows.length ? rows.map((r) =>
        '<div class="admin-row">' +
        (opts.thumb ? '<img class="thumb" src="' + esc(opts.thumb(r) || "") + '" alt="">' : "") +
        '<div class="t"><b>' + esc(opts.label(r)) + '</b><span>' + esc(opts.sub(r) || "") + "</span></div>" +
        '<button class="btn small" data-edit="' + r.id + '">Edit</button>' +
        '<button class="btn small danger" data-del="' + r.id + '">Hapus</button></div>').join("")
        : '<p class="muted">Belum ada data.</p>') + "</div>" +
      '<div id="row-editor" style="margin-top:16px"></div>';
    $("#row-new", m).addEventListener("click", () => openRowEditor(m, opts, null));
    m.addEventListener("click", async (e) => {
      const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
      if (ed) { const r = rows.find((x) => String(x.id) === ed.dataset.edit); openRowEditor(m, opts, r); }
      if (del) {
        if (!confirm("Hapus data ini? Tindakan ini tidak bisa dibatalkan.")) return;
        try {
          const { error } = await PM.client.from(opts.table).delete().eq("id", del.dataset.del);
          if (error) throw error;
          await loadAdminData(); await PM.reload(); renderTab(A.tab);
          PM.toast("Data dihapus.");
        } catch (err) { PM.toast("Gagal menghapus: " + (err.message || err)); }
      }
    });
  }
  function openRowEditor(m, opts, row) {
    const ed = $("#row-editor", m);
    const vals = row || {};
    ed.innerHTML = '<div class="card"><h3>' + (row ? "Edit" : "Tambah") + " " + esc(opts.title) + "</h3>" +
      '<form id="row-form" class="field-grid">' + formHtml(opts.fields, vals, opts.upload || null) +
      '<div class="full"><button class="btn primary" type="submit">Simpan</button> ' +
      '<button class="btn" type="button" id="row-cancel">Batal</button> ' +
      '<span class="form-msg" id="row-msg"></span></div></form></div>';
    const form = $("#row-form", ed), msg = $("#row-msg", ed);
    const up = form.querySelector("[data-upload-for]");
    if (up) up.addEventListener("change", async () => {
      const f = up.files[0]; if (!f) return;
      const st = $("#upload-status-" + up.dataset.uploadFor);
      st.textContent = "Mengunggah…";
      try {
        const url = await uploadFile(up.dataset.uploadBucket, up.dataset.uploadFolder, f);
        form.querySelector('[data-f="' + up.dataset.uploadFor + '"]').value = url;
        st.textContent = "Terunggah: " + url;
      } catch (e) { st.textContent = "Gagal mengunggah: " + (e.message || e); }
    });
    $("#row-cancel", ed).addEventListener("click", () => { ed.innerHTML = ""; });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let vals2 = readForm(form);
      if (opts.prepare) vals2 = opts.prepare(vals2);
      try {
        const payload = row ? Object.assign({ id: row.id }, vals2) : vals2;
        const { error } = await PM.client.from(opts.table).upsert(payload);
        if (error) throw error;
        ed.innerHTML = "";
        await loadAdminData(); await PM.reload(); renderTab(A.tab);
        PM.toast("Tersimpan.");
      } catch (err) {
        msg.textContent = "Gagal menyimpan: " + (err.message || err) + " (pastikan akun ini terdaftar di admin_users).";
        msg.className = "form-msg err";
      }
    });
    ed.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function tabProjects(m) {
    listTab(m, {
      title: "Proyek", table: "projects", rows: A.rows.projects,
      hint: "Gambar utama di projects.image_url; gambar pendukung dikelola lewat tabel project_images (lihat catatan galeri di bawah).",
      label: (r) => r.title, sub: (r) => (r.subtitle || "") + " · " + (r.tech_stack || []).join(", "),
      thumb: (r) => r.image_url,
      fields: [
        { key: "title", label: "Judul", full: true },
        { key: "subtitle", label: "Subjudul" },
        { key: "description", label: "Deskripsi", type: "textarea", full: true },
        { key: "tech_stack_text", label: "Tech stack (pisah koma)" },
        { key: "image_url", label: "URL gambar utama" },
        { key: "project_url", label: "URL situs proyek" },
        { key: "repo_url", label: "URL repository" },
        { key: "sort_order", label: "Urutan", type: "number" },
        { key: "featured", label: "Tampilkan di desktop (featured)", type: "checkbox" },
        { key: "is_published", label: "Terbitkan", type: "checkbox" }
      ],
      upload: { field: "image_url", bucket: "portfolio-media", folder: "projects" },
      prepare: (v) => {
        const out = Object.assign({}, v);
        out.tech_stack = String(v.tech_stack_text || "").split(",").map((s) => s.trim()).filter(Boolean);
        delete out.tech_stack_text; return out;
      }
    });
    // isi tech_stack_text saat edit
    const gal = A.rows.gallery;
    const note = document.createElement("div");
    note.className = "card"; note.style.marginTop = "16px";
    if (gal === null) {
      note.innerHTML = "<h3>Galeri proyek (gambar pendukung)</h3><p class='hint'>Tabel <b>project_images</b> belum ada di Supabase — jalankan file <b>supabase-portfolio-project-images-migration.sql</b> di Supabase &rarr; SQL Editor, lalu simpan ulang galeri dari Admin artifact. Sementara ini galeri memakai snapshot yang ikut ter-deploy.</p>";
    } else {
      note.innerHTML = "<h3>Galeri proyek (gambar pendukung)</h3><p class='hint'>Tabel project_images tersedia (" + gal.length + " baris). Kelola gambar pendukung per proyek di bawah ini.</p>" +
        A.rows.projects.map((p) => {
          const imgs = gal.filter((g) => g.project_id === p.id);
          return "<div style='margin-bottom:10px'><b>" + esc(p.title) + "</b> — " + imgs.length + " gambar pendukung " +
            "<button class='btn small' data-gal-add='" + p.id + "'>+ Tambah URL</button></div>" +
            imgs.map((g) => "<div class='admin-row' style='margin-bottom:6px'><img class='thumb' src='" + esc(g.image_url) + "' alt=''>" +
              "<div class='t'><span>" + esc(g.image_url) + "</span></div>" +
              "<button class='btn small danger' data-gal-del='" + g.id + "'>Hapus</button></div>").join("");
        }).join("");
      note.addEventListener("click", async (e) => {
        const add = e.target.closest("[data-gal-add]"), del = e.target.closest("[data-gal-del]");
        if (add) {
          const url = prompt("Tempel URL gambar pendukung:");
          if (!url) return;
          try {
            const { error } = await PM.client.from("project_images").insert({ project_id: add.dataset.galAdd, image_url: url.trim(), sort_order: 0 });
            if (error) throw error;
            await loadAdminData(); await PM.reload(); renderTab("projects"); PM.toast("Gambar pendukung ditambahkan.");
          } catch (err) { PM.toast("Gagal menambah: " + (err.message || err)); }
        }
        if (del) {
          if (!confirm("Hapus gambar pendukung ini?")) return;
          try {
            const { error } = await PM.client.from("project_images").delete().eq("id", del.dataset.galDel);
            if (error) throw error;
            await loadAdminData(); await PM.reload(); renderTab("projects"); PM.toast("Gambar dihapus.");
          } catch (err) { PM.toast("Gagal menghapus: " + (err.message || err)); }
        }
      });
    }
    m.appendChild(note);
    // patch: saat edit proyek, isi tech_stack_text dari tech_stack
    m.addEventListener("click", (e) => {
      if (!e.target.closest("[data-edit]")) return;
      setTimeout(() => {
        const row = A.rows.projects.find((x) => String(x.id) === e.target.closest("[data-edit]").dataset.edit);
        const inp = m.querySelector('[data-f="tech_stack_text"]');
        if (row && inp) inp.value = (row.tech_stack || []).join(", ");
      }, 30);
    });
  }

  function tabArticles(m) {
    listTab(m, {
      title: "Artikel", table: "articles", rows: A.rows.articles,
      hint: "Artikel tampil di Safari; klik kartu membuka tautan Medium di tab baru.",
      label: (r) => r.title, sub: (r) => (r.published_at || "").slice(0, 10) + " · " + (r.tags || []).join(", "),
      thumb: (r) => r.cover_image_url,
      fields: [
        { key: "title", label: "Judul", full: true },
        { key: "excerpt", label: "Ringkasan", type: "textarea", full: true },
        { key: "external_url", label: "URL Medium", full: true },
        { key: "cover_image_url", label: "URL gambar sampul" },
        { key: "tags_text", label: "Tag (pisah koma)" },
        { key: "published_at", label: "Tanggal terbit", type: "date" },
        { key: "sort_order", label: "Urutan", type: "number" },
        { key: "is_published", label: "Terbitkan", type: "checkbox" }
      ],
      upload: { field: "cover_image_url", bucket: "portfolio-media", folder: "articles" },
      prepare: (v) => {
        const out = Object.assign({}, v);
        out.tags = String(v.tags_text || "").split(",").map((s) => s.trim()).filter(Boolean);
        delete out.tags_text; return out;
      }
    });
  }

  function tabPhotos(m) {
    listTab(m, {
      title: "Foto", table: "photos", rows: A.rows.photos,
      hint: "Foto tampil di Gallery lengkap dengan judul dan caption.",
      label: (r) => r.title, sub: (r) => r.caption || "",
      thumb: (r) => r.image_url,
      fields: [
        { key: "title", label: "Judul", full: true },
        { key: "caption", label: "Caption" },
        { key: "image_url", label: "URL gambar" },
        { key: "alt_text", label: "Alt text" },
        { key: "sort_order", label: "Urutan", type: "number" },
        { key: "is_published", label: "Terbitkan", type: "checkbox" }
      ],
      upload: { field: "image_url", bucket: "portfolio-media", folder: "photos" }
    });
  }

  function tabExperiences(m) {
    listTab(m, {
      title: "Pengalaman", table: "experiences", rows: A.rows.exps,
      hint: "Pengalaman kerja/pendidikan tampil di About Me.",
      label: (r) => r.title, sub: (r) => r.organization + " · " + (r.start_date || "").slice(0, 7) + " – " + (r.is_current ? "Sekarang" : (r.end_date || "").slice(0, 7)),
      fields: [
        { key: "title", label: "Jabatan / gelar", full: true },
        { key: "organization", label: "Organisasi / perusahaan" },
        { key: "location", label: "Lokasi" },
        { key: "kind", label: "Jenis", type: "select", options: [{ value: "work", label: "Kerja" }, { value: "education", label: "Pendidikan" }] },
        { key: "description", label: "Deskripsi", type: "textarea", full: true },
        { key: "start_date", label: "Tanggal mulai", type: "date" },
        { key: "end_date", label: "Tanggal selesai", type: "date" },
        { key: "is_current", label: "Masih berjalan", type: "checkbox" },
        { key: "sort_order", label: "Urutan", type: "number" },
        { key: "is_published", label: "Terbitkan", type: "checkbox" }
      ]
    });
  }

  function tabSkills(m) {
    const cats = A.rows.cats;
    m.innerHTML = "<h2>Skill</h2><p class='hint'>Skill dikelompokkan per kategori (tampil di About Me &rarr; Terminal di versi artifact).</p>" +
      cats.map((c) =>
        "<h3 style='margin:14px 0 8px'>" + esc(c.name) + "</h3>" +
        '<div class="admin-list">' + A.rows.skills.filter((s) => s.category_id === c.id).map((s) =>
          '<div class="admin-row"><div class="t"><b>' + esc(s.name) + '</b><span>Level ' + (s.level || 0) + "/5</span></div>" +
          '<button class="btn small" data-skill-edit="' + s.id + '">Edit</button>' +
          '<button class="btn small danger" data-skill-del="' + s.id + '">Hapus</button></div>').join("") +
        '</div><button class="btn small" data-skill-add="' + c.id + '" style="margin-top:8px">+ Tambah skill di ' + esc(c.name) + "</button>").join("") +
      '<div id="row-editor" style="margin-top:16px"></div>' +
      '<div class="card" style="margin-top:16px"><h3>Kategori baru</h3><div style="display:flex;gap:8px"><input class="input" id="new-cat-name" placeholder="Nama kategori, mis. Bahasa">' +
      '<button class="btn primary" id="new-cat-add">Tambah</button></div></div>';
    m.addEventListener("click", async (e) => {
      const add = e.target.closest("[data-skill-add]"), ed = e.target.closest("[data-skill-edit]"), del = e.target.closest("[data-skill-del]");
      if (e.target.id === "new-cat-add") {
        const name = $("#new-cat-name", m).value.trim(); if (!name) return;
        try {
          const { error } = await PM.client.from("skill_categories").insert({ name });
          if (error) throw error;
          await loadAdminData(); await PM.reload(); renderTab("skills"); PM.toast("Kategori ditambahkan.");
        } catch (err) { PM.toast("Gagal: " + (err.message || err)); }
        return;
      }
      if (add || ed) {
        const skill = ed ? A.rows.skills.find((s) => String(s.id) === ed.dataset.skillEdit) : null;
        const edBox = $("#row-editor", m);
        edBox.innerHTML = '<div class="card"><h3>' + (skill ? "Edit skill" : "Tambah skill") + '</h3>' +
          '<form id="skill-form" class="field-grid">' + formHtml([
            { key: "name", label: "Nama skill" },
            { key: "level", label: "Level (1–5)", type: "number" },
            { key: "sort_order", label: "Urutan", type: "number" }
          ], skill || { level: 3 }) +
          '<div class="full"><button class="btn primary" type="submit">Simpan</button> <span class="form-msg" id="row-msg"></span></div></form></div>';
        $("#skill-form", edBox).addEventListener("submit", async (ev) => {
          ev.preventDefault();
          const vals = readForm(ev.target);
          try {
            const payload = skill ? Object.assign({ id: skill.id }, vals) : Object.assign({ category_id: add ? add.dataset.skillAdd : skill.category_id }, vals);
            const { error } = await PM.client.from("skills").upsert(payload);
            if (error) throw error;
            await loadAdminData(); await PM.reload(); renderTab("skills"); PM.toast("Skill tersimpan.");
          } catch (err) { $("#row-msg", edBox).textContent = "Gagal: " + (err.message || err); $("#row-msg", edBox).className = "form-msg err"; }
        });
      }
      if (del) {
        if (!confirm("Hapus skill ini?")) return;
        try {
          const { error } = await PM.client.from("skills").delete().eq("id", del.dataset.skillDel);
          if (error) throw error;
          await loadAdminData(); await PM.reload(); renderTab("skills"); PM.toast("Skill dihapus.");
        } catch (err) { PM.toast("Gagal: " + (err.message || err)); }
      }
    });
  }

  function tabSocials(m) {
    listTab(m, {
      title: "Tautan Sosial", table: "social_links", rows: A.rows.socials,
      hint: "Tautan tampil di jendela Contact.",
      label: (r) => r.label, sub: (r) => r.url,
      fields: [
        { key: "label", label: "Label (mis. Github)" },
        { key: "platform", label: "Platform", type: "select", options: [
          { value: "github", label: "GitHub" }, { value: "instagram", label: "Instagram" },
          { value: "linkedin", label: "LinkedIn" }, { value: "twitter", label: "Twitter" },
          { value: "website", label: "Website" }] },
        { key: "url", label: "URL", full: true },
        { key: "sort_order", label: "Urutan", type: "number" },
        { key: "is_visible", label: "Tampilkan", type: "checkbox" }
      ]
    });
  }

  function tabMessages(m) {
    const msgs = A.rows.msgs || [];
    m.innerHTML = "<h2>Pesan Masuk</h2><p class='hint'>Pesan dari formulir Contact. " + msgs.length + " pesan.</p>" +
      (msgs.length ? '<div class="admin-list">' + msgs.map((r) =>
        '<div class="admin-row"><div class="t"><b>' + esc(r.name) + " &lt;" + esc(r.email) + "&gt;</b>" +
        "<span>" + esc(r.subject || "(tanpa subjek)") + " · " + esc((r.created_at || "").slice(0, 10)) + (r.is_read ? "" : " · <b style='color:#ffd60a'>Baru</b>") + "</span>" +
        '<div class="small" style="white-space:pre-wrap;margin-top:4px">' + esc(r.message) + "</div></div>" +
        '<button class="btn small" data-msg-read="' + r.id + '" data-read="' + (r.is_read ? "0" : "1") + '">' + (r.is_read ? "Tandai belum dibaca" : "Tandai dibaca") + "</button>" +
        '<button class="btn small danger" data-msg-del="' + r.id + '">Hapus</button></div>').join("") + "</div>"
        : '<p class="muted">Belum ada pesan masuk.</p>');
    m.addEventListener("click", async (e) => {
      const rd = e.target.closest("[data-msg-read]"), del = e.target.closest("[data-msg-del]");
      if (rd) {
        try {
          const { error } = await PM.client.from("contact_messages").update({ is_read: rd.dataset.read === "1" }).eq("id", rd.dataset.msgRead);
          if (error) throw error;
          await loadAdminData(); renderTab("messages");
        } catch (err) { PM.toast("Gagal: " + (err.message || err)); }
      }
      if (del) {
        if (!confirm("Hapus pesan ini?")) return;
        try {
          const { error } = await PM.client.from("contact_messages").delete().eq("id", del.dataset.msgDel);
          if (error) throw error;
          await loadAdminData(); renderTab("messages"); PM.toast("Pesan dihapus.");
        } catch (err) { PM.toast("Gagal: " + (err.message || err)); }
      }
    });
  }

  function tabConnection(m) {
    const cfg = window.SUPABASE_CONFIG || {};
    m.innerHTML = "<h2>Koneksi Supabase</h2>" +
      "<p class='hint'>Versi standalone membaca Supabase langsung dari browser memakai anon key di <b>js/config.js</b>. " +
      "Tidak ada kredensial yang disimpan atau ditampilkan di sini.</p>" +
      '<div class="card"><div class="kv"><span>Project URL</span><span>' + esc(cfg.url || "-") + '</span></div>' +
      '<div class="kv"><span>Anon key</span><span>' + (PM.configured() ? "Terisi (disembunyikan)" : "BELUM DIISI — buka js/config.js") + '</span></div>' +
      '<div class="kv"><span>Status data</span><span>' + (PM.live ? "Live dari Supabase" : "Snapshot lokal (fallback)") + "</span></div></div>" +
      "<p class='hint'>Cara mengisi: buka Supabase Dashboard &rarr; Project Settings &rarr; API &rarr; salin <b>anon public key</b> &rarr; tempel di js/config.js &rarr; commit &amp; deploy ulang. Jangan pernah memakai service_role key.</p>" +
      "<p class='hint'>Galeri proyek memakai tabel <b>project_images</b> (opsional). Kalau tabel belum ada, jalankan file <b>supabase-portfolio-project-images-migration.sql</b> di Supabase SQL Editor.</p>" +
      "<p class='hint'>Agar Admin bisa menyimpan perubahan, akun Auth yang login harus terdaftar di tabel <b>admin_users</b> (user_id + email) — saat ini tabel itu masih kosong.</p>";
  }

  /* ---------------- Boot ---------------- */
  route();
})();
