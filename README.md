# Portofolio macOS — Adit Nugroho

Portofolio interaktif bergaya macOS (dark mode), dibangun ulang dengan **React + Vite + TypeScript** agar sama persis dengan artifact "Portofolio macOS" di Muse.

## Tampilan

- Desktop macOS gelap: wallpaper gradien gelap + pita gelombang SVG, menu bar frosted
  "Adit Nugroho Portfolio" + Projects / Contact / Resume, jam live format Indonesia.
- Hero "Hey, I'm Adit Nugroho" di tengah, tertutup sebagian oleh jendela README yang
  selalu terbuka di setiap load.
- Ikon desktop (8): README.md, About Me, Projects, Blog, Gallery, Contact,
  Resume.pdf, Spotify. Dock (9 ikon): Finder, Safari, Snake, Tic Tac Toe, Gallery,
  Contact, Terminal, Spotify, Trash — dengan magnification, tooltip, dan titik
  aplikasi yang sedang terbuka.
- Jendela bisa di-drag, minimize, maximize, dan cascade +26px.

## Aplikasi

- **Finder** — About Me, Projects (detail proyek: galeri 1 gambar utama besar + 3
  pendukung, lightbox prev/next), Blog, Gallery, Contact, Resume.
- **Safari** — artikel Medium, 3 per baris, klik membuka Medium di tab baru.
- **Gallery** — foto dengan judul, caption, dan alt text; klik untuk memperbesar.
- **Contact** — tautan sosial + formulir pesan (masuk ke `contact_messages` Supabase).
- **Resume** — PDF tampil langsung di dalam jendela.
- **Spotify** — Reality Club, Barasuara, Perunggu, Dewa 19 + tambah lagu via link Spotify.
- **Terminal** — perintah `help`, `about`, `skills`, `projects`, `open <app>`,
  `clear`, `date`, `echo`. Perintah tersembunyi: `login` (buka Admin) dan `connect`.
- **Snake** dan **Tic Tac Toe** — bisa dimainkan.
- **Admin (tersembunyi)** — hanya lewat Terminal `login` atau `#/login`. Login murni
  email + password, lalu dashboard CRUD: Profil, Proyek, Artikel, Foto, Skill,
  Sosial, Pengalaman, Pesan, Situs, Koneksi (termasuk upload gambar/PDF ke Storage).

## Data — Supabase

Data dibaca live dari Supabase kalau `public/supabase-config.js` sudah diisi anon key;
kalau belum, situs memakai snapshot lokal di `src/data.ts`.

```bash
# 1. Buka Supabase Dashboard > Project Settings > API
# 2. Salin "Project URL" dan "anon public" key
# 3. Tempel di public/supabase-config.js (ganti PASTE_ANON_KEY_HERE)
```

> Hanya pakai **anon / publishable key** di file itu. Jangan pernah memasukkan
> `service_role` key ke repo — key itu melewati RLS.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output statis di dist/
npm run preview  # pratinjau hasil build
```

## Deploy ke Vercel

Import repo ini sebagai proyek baru di Vercel:

- **Framework Preset:** Vite (atau Other)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

Atau deploy folder `dist/` langsung (drag & drop di dashboard Vercel).

## Struktur

```
index.html                  # Entry Vite + memuat public/supabase-config.js
public/
  supabase-config.js        # URL + anon key Supabase (placeholder)
  favicon.svg
src/
  main.tsx                  # Entry React
  App.tsx                   # Desktop shell: wallpaper, menu bar, hero,
                            #   ikon desktop, Dock, window manager
  apps.tsx                  # Isi semua jendela aplikasi + Login + Admin
  icons.tsx                 # Ikon SVG bergaya macOS
  data.ts                   # Snapshot data + loader live Supabase + helper Admin
  index.css                 # Semua styling (dark mode, frosted glass)
```
