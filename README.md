# Portofolio macOS — Adit Nugroho

Portofolio pribadi bertema desktop **macOS (dark mode)** sebagai situs statis.
Data (profil, proyek, artikel, foto, pengalaman, skill, tautan sosial, pesan)
dibaca langsung dari **Supabase** saat runtime — jadi konten di situs ini
selalu sinkron dengan database yang sama dengan versi Muse-nya.

**Demo lokal:** buka `index.html` langsung di browser, atau jalankan server
statis apa pun (mis. `python3 -m http.server` lalu buka `http://localhost:8000`).

## Fitur

- Desktop macOS dark mode: menu bar + jam live, Dock, jendela yang bisa
  di-drag / minimize / maximize / close (tombol polos merah–kuning–hijau).
- Hero: “Hey, I'm Adit Nugroho” + pill “Backend Developer · Terbuka untuk proyek”.
- **Finder** — folder tiap bagian (About Me, Projects, Blog, Gallery, Contact,
  Resume) + `README.md` yang otomatis terbuka saat pertama kali berkunjung.
- **Projects** — kartu proyek; detail menampilkan 1 gambar utama besar +
  3 gambar pendukung yang bisa diklik, plus lightbox dengan prev/next.
- **Safari** — artikel Medium (3 per baris); klik kartu membuka medium.com
  di tab baru.
- **Gallery** — foto dengan judul + caption, klik untuk memperbesar.
- **Contact** — info kontak, tautan sosial, dan formulir yang masuk ke
  tabel `contact_messages` Supabase.
- **Resume** — PDF tampil langsung di jendela (dengan tombol buka/unduh).
- **Spotify** — artis favorit: Reality Club, Barasuara, Perunggu, Dewa 19.
- **Terminal** — perintah `help`, `about`, `projects`, `skills`, `contact`,
  `open <aplikasi>`, `login`, `date`, `echo`, `clear`.
- **Game** — Snake dan Tic Tac Toe yang bisa dimainkan.
- **Admin (tersembunyi)** — tidak ada tombol Admin di menu bar, Dock, atau
  jendela mana pun. Masuk lewat URL `#/login` atau perintah Terminal `login`.

## Konfigurasi Supabase (wajib)

Situs memakai anon key dari `js/config.js`. **Saat ini file itu masih berisi
placeholder** — situs tetap tampil memakai snapshot data lokal, tapi konten
tidak akan ikut berubah kalau database diubah.

1. Buka Supabase Dashboard → Project Settings → API.
2. Salin **Project URL** dan **anon public key**.
3. Buka `js/config.js`, isi `anonKey` dengan key tersebut.
4. Commit + deploy ulang.

```js
window.SUPABASE_CONFIG = {
  url: "https://ubfabbgpsalmbiwsecft.supabase.co",
  anonKey: "eyJhbGciOi..." // <-- tempel anon public key di sini
};
```

> **Keamanan:** hanya pakai **anon / publishable key** di sini. Key ini memang
> dirancang untuk client-side dan dilindungi Row Level Security.
> **JANGAN PERNAH** memasukkan `service_role` key ke repo ini.

## Deploy

Situs ini 100% statis (HTML/CSS/JS murni, tanpa server). Semua hosting statis
bisa dipakai; tidak perlu build step.

### Vercel (disarankan)

1. Import repo ini di [vercel.com/new](https://vercel.com/new).
2. Framework Preset: **Other**. Build Command: *(kosongkan)*. Output
   Directory: `.` (root).
3. Deploy. Setiap push ke `main` otomatis ter-deploy ulang.

### GitHub Pages

1. Repo → Settings → Pages → Build and deployment → Source: **Deploy from
   a branch** → Branch `main`, folder `/ (root)`.
2. Situs terbit di `https://simpleman2022.github.io/portofolio-macos/`.

### Netlify / Cloudflare Pages

Drag-and-drop folder ini, atau hubungkan repo dengan publish directory `.`
(root) dan tanpa build command.

## Admin

1. Pastikan `js/config.js` sudah diisi anon key.
2. Buka `https://<domain-kamu>/#/login` (atau ketik `login` di Terminal),
   lalu masuk dengan email + password akun Supabase Auth.
3. Di Admin bisa mengedit Profil, Pengaturan, Proyek (+ galeri), Artikel,
   Foto, Pengalaman, Skill, Tautan Sosial, dan membaca Pesan Masuk.

**Penting:** agar Admin bisa menyimpan perubahan, akun Auth yang login harus
terdaftar di tabel `admin_users` Supabase (kolom `user_id` + `email`).
Saat ini tabel itu masih kosong — daftarkan dulu lewat Supabase Dashboard →
Table Editor → `admin_users`, dengan `user_id` dari Authentication → Users.
Kalau belum terdaftar, login tetap bisa masuk tapi semua tombol simpan akan
ditolak oleh Row Level Security.

## Galeri proyek (opsional)

Gambar pendukung proyek dibaca dari tabel `project_images` di Supabase.
Kalau tabel itu belum ada, jalankan file
`supabase-portfolio-project-images-migration.sql` di Supabase → SQL Editor,
lalu simpan ulang galeri dari Admin. Selama tabel belum ada, galeri memakai
snapshot yang ikut ter-deploy di `js/fallback-data.js`.

## Struktur file

```
index.html              — kerangka desktop macOS
css/style.css           — seluruh styling dark mode
js/config.js            — konfigurasi Supabase (URL + anon key)
js/fallback-data.js     — snapshot data (dipakai kalau Supabase belum dikonfigurasi)
js/app.js               — desktop, window manager, semua aplikasi publik + game
js/admin.js             — login Admin + dashboard CRUD
```

## Lisensi

Konten portofolio © Adit Nugroho. Kode situs ini bebas dipakai untuk
keperluan pribadi.
