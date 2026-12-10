// ============================================================================
// KONFIGURASI SUPABASE — Portofolio macOS (standalone)
// ============================================================================
// CARA MENGISI:
//   1. Buka Supabase Dashboard > Project Settings > API.
//   2. Salin "Project URL" dan "anon public" key.
//   3. Tempel di bawah ini (ganti PASTE_ANON_KEY_HERE).
//
// CATATAN KEAMANAN:
//   - Hanya pakai ANON / PUBLISHABLE key di sini. Key ini memang dirancang
//     untuk dipakai di client-side dan dilindungi oleh Row Level Security.
//   - JANGAN PERNAH memasukkan service_role key / secret key ke file ini
//     atau ke repo mana pun. Service role melewati RLS dan membocorkannya
//     sama dengan memberikan akses penuh ke database.
//   - Project URL sudah terisi (bukan rahasia).
//   - Kalau key belum diisi, situs tetap tampil memakai data snapshot
//     lokal (fallback) — lihat js/fallback-data.js. Begitu key diisi dan
//     halaman di-refresh, data dibaca langsung dari Supabase.
// ============================================================================

window.SUPABASE_CONFIG = {
  url: "https://ubfabbgpsalmbiwsecft.supabase.co",
  anonKey: "PASTE_ANON_KEY_HERE"
};
