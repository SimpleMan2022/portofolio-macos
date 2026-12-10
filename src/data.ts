// ============================================================================
// Data portofolio — snapshot + Supabase live
// Data dibaca live dari Supabase kalau admin sudah memasukkan anon key
// saat login (key hanya tersimpan di session tab browser, tidak di repo);
// kalau belum, memakai SNAPSHOT di bawah ini (diambil dari Supabase
// 2026-12-10). Jangan edit snapshot untuk mengubah konten: ubah lewat Admin
// (#/login) atau langsung di Supabase, lalu data live yang tampil.
// ============================================================================
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface Profile {
  fullName: string;
  heroGreeting: string;
  headline: string;
  availability: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  avatarUrl: string;
  resumeUrl: string;
  github: string;
  instagram: string;
  linkedin: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  techStack: string[];
  imageUrl: string;
  images: string[];
  url: string;
  repoUrl: string;
  featured: boolean;
  year: string;
  sortOrder: number;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string;
  url: string;
  tags: string[];
  publishedAt: string;
  sortOrder: number;
}

export interface Photo {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

export interface Skill {
  id: string;
  name: string;
  level: number;
}

export interface SkillCategory {
  id: string;
  name: string;
  skills: Skill[];
  sortOrder: number;
}

export interface Experience {
  id: string;
  kind: string;
  title: string;
  organization: string;
  location: string;
  description: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  sortOrder: number;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  sortOrder: number;
}

export interface SiteSettings {
  siteTitle: string;
  siteSubtitle: string;
  wallpaperUrl: string | null;
  accentColor: string;
  footerText: string;
}

export interface PortfolioData {
  profile: Profile;
  siteSettings: SiteSettings;
  projects: Project[];
  articles: Article[];
  photos: Photo[];
  skillCategories: SkillCategory[];
  experiences: Experience[];
  socialLinks: SocialLink[];
  spotifyArtists: { name: string; note: string; artistId: string }[];
}

export const SUPABASE_URL = "https://ubfabbgpsalmbiwsecft.supabase.co";
export const AVATAR_URL =
  "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/avatar/1796891271596-pas-foto-1-.jpg";
export const RESUME_URL =
  "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-documents/resume/1796891276523-rosyad_aditya_nugroho_en.pdf";

// Anon key TIDAK PERNAH ditulis di repo, di bundle, atau di env var build.
// Admin memasukkannya saat login; key hanya tersimpan di sessionStorage
// tab browser ini (hilang saat tab ditutup) dan hanya dikirim ke Supabase
// sebagai apikey header — persis tujuan key itu. Pengunjung tidak pernah
// menerima key ini.
const SESSION_ANON_KEY = "pm_anon_key";

export function getSessionAnonKey(): string | null {
  try {
    return sessionStorage.getItem(SESSION_ANON_KEY);
  } catch {
    return null;
  }
}

export function setSessionAnonKey(key: string): void {
  try {
    sessionStorage.setItem(SESSION_ANON_KEY, key);
  } catch {
    /* abaikan */
  }
}

export function clearSessionAnonKey(): void {
  try {
    sessionStorage.removeItem(SESSION_ANON_KEY);
  } catch {
    /* abaikan */
  }
}

export function getSupabaseConfig(): { url: string; anonKey: string } {
  const key = getSessionAnonKey();
  if (key) return { url: SUPABASE_URL, anonKey: key };
  return { url: SUPABASE_URL, anonKey: "PASTE_ANON_KEY_HERE" };
}

export function isSupabaseConfigured(): boolean {
  const c = getSupabaseConfig();
  return !!c.anonKey && c.anonKey !== "PASTE_ANON_KEY_HERE";
}

export function createSupabaseClient(
  anonKey?: string
): SupabaseClient | null {
  const key = anonKey ?? getSessionAnonKey();
  if (!key) return null;
  return createClient(SUPABASE_URL, key);
}

// ---------------------------------------------------------------------------
// SNAPSHOT (fallback) — diambil dari Supabase 2026-12-10
// ---------------------------------------------------------------------------
export const SNAPSHOT: PortfolioData = {
  profile: {
    fullName: "Rosyad Aditya Nugroho",
    heroGreeting: "Hey, I'm Adit Nugroho",
    headline: "Backend Developer",
    availability: "Terbuka untuk proyek",
    bio: "Lulusan D4 Teknologi Rekayasa Perangkat Lunak Politeknik Negeri Medan dengan IPK 3.92/4.00, memiliki pengalaman dalam pengembangan sistem informasi dan digitalisasi proses bisnis melalui program magang di PT Perkebunan Nusantara IV Regional II serta Bappeda Provinsi Gorontalo. Memiliki kemampuan dalam menganalisis kebutuhan bisnis dan sistem, memahami alur proses operasional, pengelolaan data, serta perancangan solusi teknologi informasi. Terbiasa berkolaborasi dengan tim lintas fungsi, melakukan pemecahan masalah, dan mendukung pengembangan sistem yang efektif dan efisien. Menguasai Microsoft Office, SQL, serta memiliki pemahaman dalam pengembangan aplikasi dan manajemen basis data. Tertarik mengembangkan kompetensi di bidang strategi pengembangan sistem, analisis bisnis, dan transformasi digital.",
    location: "Medan | Jakarta",
    email: "aditn689@gmail.com",
    phone: "+6285762868978",
    avatarUrl: AVATAR_URL,
    resumeUrl: RESUME_URL,
    github: "https://github.com/SimpleMan2022",
    instagram: "https://www.instagram.com/aditnugroh0/",
    linkedin: "",
  },
  siteSettings: {
    siteTitle: "Portfolio",
    siteSubtitle: "Welcome to my Portfolio",
    wallpaperUrl: null,
    accentColor: "#0a84ff",
    footerText: "",
  },
  projects: [
    {
      id: "846b681f-edd0-4d67-a079-57eebfc9a42c",
      slug: "sistem-monitoring-perbaikan-jalan-mekanis-alat-berat-palmco",
      title: "Sistem Monitoring Perbaikan Jalan Mekanis Alat Berat Palmco",
      subtitle: "Geo Infrastructure",
      description:
        "Mengembangkan sistem monitoring pemeliharaan jalan mekanis PalmCo untuk mendukung digitalisasi pelaporan dan pemantauan aktivitas pemeliharaan jalan serta operasional alat berat di berbagai wilayah kerja. Sistem ini membantu meningkatkan transparansi progres pekerjaan, efisiensi pelaporan, dan pengelolaan data operasional.\n- Merancang dan mengelola database PostgreSQL dengan memastikan integritas data, optimalisasi query, skalabilitas, serta performa sistem dalam mendukung kebutuhan operasional.\n- Mengimplementasikan otomatisasi deployment menggunakan GitHub Actions untuk meningkatkan efisiensi dan konsistensi proses pengembangan serta pembaruan aplikasi.\n- Mengembangkan dashboard monitoring responsif menggunakan Next.js yang terintegrasi dengan RESTful API untuk visualisasi laporan harian pemeliharaan jalan, progres pekerjaan, dan aktivitas alat berat.",
      techStack: ["Golang", "PostgreSQL", "Docker", "CI/CD"],
      imageUrl:
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/Screenshot%202026-12-10%20153241.png",
      images: [
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/Screenshot%202026-12-10%20153241.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20154615.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/1796892531280-screenshot-2026-12-10-154840.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/1796892533215-screenshot-2026-12-10-154723.png",
      ],
      url: "https://monev-infra.ptpn4.co.id/",
      repoUrl: "",
      featured: true,
      year: "2026",
      sortOrder: 1,
    },
    {
      id: "fa77fd2b-98ed-4b38-8811-a191cf54071a",
      slug: "sistem-monitoring-perbaikan-rumah-dinas-palmco",
      title: "Sistem Monitoring Perbaikan Rumah Dinas Palmco",
      subtitle: "Geo Infrastructure",
      description:
        "Mengembangkan sistem monitoring perbaikan rumah dinas PalmCo untuk mendukung digitalisasi proses pelaporan, pengelolaan, dan pemantauan pekerjaan perbaikan fasilitas rumah dinas di lingkungan regional dan unit kerja. Aplikasi ini dirancang untuk mempermudah koordinasi, meningkatkan transparansi status pekerjaan, serta membantu proses evaluasi dan pengawasan perbaikan aset perusahaan.\n\n- Mengembangkan backend dan RESTful API untuk mendukung pengelolaan data laporan perbaikan rumah dinas, pencatatan pekerjaan, serta pemantauan status dan progres penyelesaian.\n- Merancang struktur database untuk mengelola informasi rumah dinas, laporan kerusakan, aktivitas perbaikan, dan data pendukung secara terstruktur guna menjaga konsistensi dan integritas informasi.\n- Mengimplementasikan fitur monitoring yang memudahkan pihak terkait dalam memantau progres perbaikan, mengakses informasi pekerjaan, serta meningkatkan efektivitas koordinasi antara regional dan unit kerja.",
      techStack: ["Golang", "PostgreSQL", "Docker. CI/CD"],
      imageUrl:
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/1796893298279-screenshot-2026-12-10-155831.png",
      images: [
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/1796893298279-screenshot-2026-12-10-155831.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20155857.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20160031.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20160121.png",
      ],
      url: "https://monev-infra.ptpn4.co.id/",
      repoUrl: "",
      featured: true,
      year: "2026",
      sortOrder: 2,
    },
    {
      id: "7df801ad-a2bb-436d-bc7d-a9defef1bc4c",
      slug: "sistem-analisis-sop-perusahaan-ptpn-menggunakan-llm-ai",
      title: "Sistem Analisis SOP Perusahaan PTPN Menggunakan LLM AI",
      subtitle: "RISE",
      description:
        "Mengembangkan sistem analisis Standar Operasional Prosedur (SOP) berbasis Artificial Intelligence (AI) untuk membantu proses pencarian, pemahaman, dan analisis dokumen SOP perusahaan PTPN. Aplikasi ini dirancang untuk mempermudah pengguna dalam memperoleh informasi prosedural secara kontekstual, meningkatkan efisiensi pencarian dokumen, serta mendukung pengambilan keputusan berdasarkan pedoman operasional perusahaan.\n- Mengembangkan backend dan RESTful API untuk mengintegrasikan layanan AI dengan aplikasi serta mendukung pemrosesan pertanyaan dan analisis dokumen SOP perusahaan.\n- Mengimplementasikan pendekatan Retrieval-Augmented Generation (RAG) dan prompt engineering untuk memungkinkan AI memberikan jawaban kontekstual berdasarkan dokumen SOP serta meningkatkan relevansi informasi yang dihasilkan.\n- Mengembangkan mekanisme pemrosesan dan pengambilan informasi dari dokumen SOP agar pengguna dapat melakukan pencarian dan konsultasi prosedur operasional secara interaktif.\n- Berkolaborasi dengan tim frontend dalam mengintegrasikan layanan backend dan AI untuk menghadirkan pengalaman konsultasi SOP yang lebih efisien dan mudah digunakan.",
      techStack: ["Bun", "HonoJS", "ReactJS", "Supabase", "OpenAI", "Gemini"],
      imageUrl:
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20160656.png",
      images: [
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20160656.png",
      ],
      url: "https://rise.palmviews.my.id/",
      repoUrl: "",
      featured: true,
      year: "2026",
      sortOrder: 3,
    },
  ],
  articles: [
    {
      id: "01352b89-1d79-4895-9c79-dc068476415c",
      slug: "testing-is-not-a-first-class-citizen",
      title: "Testing is not a first class citizen.",
      excerpt:
        "Here’s a fun list; programming languages which don’t have unit testing built into their standard compiler/runtime tool-sets or standard libraries. • Java/JDK (It includes 33 other binaries and tools however. 🙃) • PHP (PHP Unit, like JUnit is a framework and…",
      coverImageUrl: "https://cdn-images-1.medium.com/max/550/0*1QtAZXTDl1v1b3sI.jpg",
      url: "https://medium.com/@jamesotoole/golang-and-why-it-matters-1710b3af96f7",
      tags: ["testing", "technology", "programming", "javascript", "web-development"],
      publishedAt: "2020-08-20T00:00:00+00:00",
      sortOrder: 0,
    },
    {
      id: "cba591a2-37e8-4a11-bc77-fba1641da7c5",
      slug: "pengenalan-dasar-golang",
      title: "Pengenalan Dasar Golang",
      excerpt:
        "Go, juga dikenal sebagai Golang, adalah bahasa pemrograman modern yang dikembangkan oleh Google. Tujuan utamanya adalah menggabungkan kemudahan pemrograman bahasa dengan tipe dinamis dengan efisiensi dan keamanan bahasa dengan tipe statis. Go dirancang untuk…",
      coverImageUrl: "https://cdn-images-1.medium.com/max/299/1*Z_59gyr3L78w3spgJQwCCw.png",
      url: "https://medium.com/@rahmimardiah92/pengenalan-dasar-golang-fee16057b4cb",
      tags: [],
      publishedAt: "2023-06-10T00:00:00+00:00",
      sortOrder: 1,
    },
  ],
  photos: [
    {
      id: "ff011c4f-b749-49b0-ac7a-8dc162934d5a",
      title: "Magang di PTPN 4 Regional II",
      caption: "Software Engineer Intern",
      imageUrl:
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/photos/IMG_20250606_180544_234%20(1).jpg",
      altText: "foto magang",
      sortOrder: 1,
    },
    {
      id: "5f458afb-6b15-4e0d-b502-162f774ec262",
      title: "Magang di Bappeda Provinsi Gorontalo",
      caption: "Backend Engineer Intern",
      imageUrl:
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/photos/0ebe9b3c-2277-4992-b639-77b03efffcc0-bappeda.jpg",
      altText: "magang di bappeda provinsi gorontalo",
      sortOrder: 2,
    },
    {
      id: "7c01d613-d838-477e-bb1e-096861afcb7d",
      title: "Pemaparan Proyek PTPN 4 Regional II",
      caption: "Aplikasi Monitoring Pemupukan Kebun PTPN",
      imageUrl:
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/photos/1749221707075.jpg",
      altText: "pemaparan proyek ptpn",
      sortOrder: 3,
    },
  ],
  skillCategories: [
    {
      id: "8f2b91f5-c8bd-40e5-8c11-8cb22a089a63",
      name: "Languages",
      skills: [
        { id: "a3715f82-fff5-4c64-b624-41db18b38e1c", name: "Golang", level: 4 },
        { id: "2b89b2cc-a6c3-4048-85d2-35f9ea059921", name: "PHP", level: 4 },
        { id: "f971e178-2882-4fbf-b307-76eb4527fb3a", name: "Java", level: 3 },
      ],
      sortOrder: 1,
    },
    {
      id: "a37b23cc-8955-4002-9444-7a5f55a79949",
      name: "Frameworks",
      skills: [
        { id: "2b981ff2-d159-45f5-9962-e0b89b133fdc", name: "Gin", level: 4 },
        { id: "33436b96-e454-4476-9076-7a86482756ee", name: "Laravel", level: 5 },
        { id: "094f2d40-545d-4475-a576-41a023697120", name: "Springboot", level: 3 },
      ],
      sortOrder: 2,
    },
    {
      id: "8737cf77-c8e4-4207-9ab7-a4aa770c93ba",
      name: "Databases",
      skills: [
        { id: "0cdc4032-9998-4834-9372-f4f33f171ae7", name: "MySQL", level: 5 },
        { id: "e860a6cc-61d7-4ef5-bd7e-3fef35afd001", name: "PostgreSQL", level: 5 },
        { id: "a66cb5ff-ce4b-40d7-85c5-33873b3ed9dd", name: "Supabase", level: 4 },
      ],
      sortOrder: 3,
    },
    {
      id: "326a7d3b-0d88-4775-903c-d6221e1425bd",
      name: "Tools",
      skills: [
        { id: "78243eb8-2573-482e-97d4-cd56782e57e4", name: "Docker", level: 3 },
        { id: "e5e8665e-89c0-43a6-910e-2dc444659f62", name: "Vibe Coding", level: 4 },
        { id: "652687e4-9182-4e39-9984-ea0ae7bd63bc", name: "Swagger", level: 5 },
        { id: "0b4cdc20-79f1-4fdd-b1b2-6e902ffae064", name: "CI/CD", level: 3 },
      ],
      sortOrder: 4,
    },
  ],
  experiences: [
    {
      id: "ad1bb254-4993-4a46-8364-9d2ee54c2e34",
      kind: "work",
      title: "Software Engineer Intern",
      organization: "PT Perkebunan Nusantara IV Regional II",
      location: "Medan",
      description:
        "Berperan dalam pengembangan dan digitalisasi sistem informasi operasional perusahaan melalui perancangan, pengembangan, dan implementasi aplikasi berbasis web. Berkolaborasi dengan tim lintas fungsi serta berbagai pemangku kepentingan untuk mengidentifikasi kebutuhan bisnis, menerjemahkannya menjadi solusi teknologi, dan meningkatkan efektivitas proses operasional, pengelolaan data, serta pelaporan di lingkungan perusahaan. Mengembangkan Sistem Monitoring Pemeliharaan Jalan Mekanis PALMCO dan Sistem Monitoring Survei Rumah Dinas; mengembangkan dashboard Next.js, RESTful API, database PostgreSQL, dan otomatisasi deployment GitHub Actions. Meraih Juara 3 (2nd Runner-Up) Planters Innovation Competition 2025 kategori Operational Excellence dari 643 proposal melalui pengembangan solusi AI untuk analisis SOP perusahaan.",
      startDate: "2025-03-10",
      endDate: "2025-07-15",
      isCurrent: false,
      sortOrder: 1,
    },
    {
      id: "baaefd3c-d72d-4a11-bc7b-17b7b95be55e",
      kind: "work",
      title: "Backend Lead Remote",
      organization: "Magna Partners",
      location: "Jakarta",
      description:
        "Berperan sebagai Backend Lead dalam pengembangan website Magna Partners dengan berfokus pada perancangan dan implementasi backend, koordinasi tim, serta memastikan kualitas dan integrasi sistem sesuai kebutuhan proyek. Mengoordinasikan tim backend tiga anggota (pembagian tugas, prioritas, code review); merancang dan mengembangkan RESTful API menggunakan Golang; berkolaborasi dengan UI/UX, frontend, data, dan Project Manager.",
      startDate: "2025-03-03",
      endDate: "2025-10-31",
      isCurrent: false,
      sortOrder: 2,
    },
    {
      id: "6e0ca74e-8313-4c6b-88ac-705e5e8ca1d3",
      kind: "work",
      title: "Backend Engineering Intern",
      organization: "Bappeda Provinsi Gorontalo",
      location: "Gorontalo",
      description:
        "Berperan dalam pengembangan backend pada sistem Gorontalo Satu Data, platform integrasi, pengelolaan, dan penyajian data lintas sektor guna menunjang keterbukaan informasi pemerintah daerah. Mengembangkan dan mengimplementasikan lebih dari 50 RESTful API menggunakan Laravel; mengimplementasikan pipeline CI/CD GitHub Actions (mengurangi waktu deployment sekitar 50%); mendukung pemeliharaan, debugging, dan pengembangan fitur backend.",
      startDate: "2024-09-06",
      endDate: "2024-12-31",
      isCurrent: false,
      sortOrder: 3,
    },
  ],
  socialLinks: [
    {
      id: "94224e01-6627-4513-8ad1-bc8aec34ff46",
      platform: "github",
      label: "Github",
      url: "https://github.com/SimpleMan2022",
      sortOrder: 1,
    },
    {
      id: "3fa4d1be-256d-4f5d-a18c-1063bc7e66c0",
      platform: "instagram",
      label: "Instagram",
      url: "https://www.instagram.com/aditnugroh0/",
      sortOrder: 2,
    },
  ],
  spotifyArtists: [
    { name: "Reality Club", note: "Indie rock · Jakarta", artistId: "1DjZI46mVZZZYmmmygRnTw" },
    { name: "Barasuara", note: "Rock alternatif · Jakarta", artistId: "5RbI1PF4n02wWKmgjk7hAE" },
    { name: "Perunggu", note: "Indie rock · Jakarta", artistId: "0NbKRRBuiIUwS9irPvi7wD" },
    { name: "Dewa 19", note: "Rock legendaris · Indonesia", artistId: "48bKH1ugFBhERC1rdojP9d" },
  ],
};

// ---------------------------------------------------------------------------
// Live loading dari Supabase (REST via @supabase/supabase-js)
// Catatan: tabel public.project_images (galeri pendukung) belum pernah dibuat
// di Supabase (migrasi belum dijalankan), jadi galeri pendukung proyek
// diambil dari snapshot untuk proyek yang sama; gambar utama dari
// projects.image_url.
// ---------------------------------------------------------------------------
function fmtYear(row: Record<string, unknown>): string {
  const y = row.year as string | undefined;
  if (y) return y;
  const c = row.created_at as string | undefined;
  return c ? String(new Date(c).getFullYear()) : "";
}

export async function loadLiveData(
  sb: SupabaseClient,
): Promise<PortfolioData> {
  const [prof, site, proj, art, pho, cats, sk, soc, exp] = await Promise.all([
    sb.from("profiles").select("*").eq("id", 1).maybeSingle(),
    sb.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("projects").select("*").order("sort_order", { ascending: true }),
    sb.from("articles").select("*").order("sort_order", { ascending: true }),
    sb.from("photos").select("*").order("sort_order", { ascending: true }),
    sb
      .from("skill_categories")
      .select("*")
      .order("sort_order", { ascending: true }),
    sb.from("skills").select("*").order("sort_order", { ascending: true }),
    sb
      .from("social_links")
      .select("*")
      .order("sort_order", { ascending: true }),
    sb
      .from("experiences")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);
  for (const r of [prof, site, proj, art, pho, cats, sk, soc, exp]) {
    if (r.error) throw new Error(r.error.message);
  }
  const p = (prof.data ?? {}) as Record<string, unknown>;
  const s = (site.data ?? {}) as Record<string, unknown>;
  const snapById = new Map(SNAPSHOT.projects.map((x) => [x.id, x]));
  const projects: Project[] = ((proj.data ?? []) as Record<string, unknown>[])
    .filter((r) => r.is_published !== false)
    .map((r) => {
      const snap = snapById.get(String(r.id));
      const main = (r.image_url as string) || snap?.imageUrl || "";
      const rest = (snap?.images ?? []).filter((u) => u !== main);
      // Gambar pendukung tambahan yang disimpan Admin (localStorage, karena
      // tabel project_images belum ada di Supabase).
      let extra: string[] = [];
      try {
        extra = JSON.parse(
          localStorage.getItem(`pm_project_images_${r.id}`) || "[]",
        ) as string[];
      } catch {
        extra = [];
      }
      const all = [...new Set([main, ...rest, ...extra].filter(Boolean))];
      return {
        id: String(r.id),
        slug: String(r.slug ?? ""),
        title: String(r.title ?? ""),
        subtitle: String(r.subtitle ?? ""),
        description: String(r.description ?? ""),
        techStack: ((r.tech_stack as string[]) ?? []) as string[],
        imageUrl: main,
        images: all,
        url: String(r.project_url ?? ""),
        repoUrl: String(r.repo_url ?? ""),
        featured: !!r.featured,
        year: fmtYear(r),
        sortOrder: Number(r.sort_order ?? 0),
      };
    });
  const skillRows = (sk.data ?? []) as Record<string, unknown>[];
  const skillCategories: SkillCategory[] = (
    (cats.data ?? []) as Record<string, unknown>[]
  ).map((c) => ({
    id: String(c.id),
    name: String(c.name ?? ""),
    skills: skillRows
      .filter((x) => String(x.category_id) === String(c.id))
      .map((x) => ({
        id: String(x.id),
        name: String(x.name ?? ""),
        level: Number(x.level ?? 0),
      })),
    sortOrder: Number(c.sort_order ?? 0),
  }));
  return {
    profile: {
      fullName: String(p.full_name ?? SNAPSHOT.profile.fullName),
      heroGreeting: String(p.hero_greeting ?? SNAPSHOT.profile.heroGreeting),
      headline: String(p.headline ?? SNAPSHOT.profile.headline),
      availability: String(p.availability ?? SNAPSHOT.profile.availability),
      bio: String(p.bio ?? SNAPSHOT.profile.bio),
      location: String(p.location ?? SNAPSHOT.profile.location),
      email: String(p.email ?? SNAPSHOT.profile.email),
      phone: String(p.phone ?? SNAPSHOT.profile.phone),
      avatarUrl: String(p.avatar_url ?? SNAPSHOT.profile.avatarUrl),
      resumeUrl: String(p.resume_url ?? SNAPSHOT.profile.resumeUrl),
      github: SNAPSHOT.profile.github,
      instagram: SNAPSHOT.profile.instagram,
      linkedin: SNAPSHOT.profile.linkedin,
    },
    siteSettings: {
      siteTitle: String(s.site_title ?? SNAPSHOT.siteSettings.siteTitle),
      siteSubtitle: String(
        s.site_subtitle ?? SNAPSHOT.siteSettings.siteSubtitle,
      ),
      wallpaperUrl: (s.wallpaper_url as string | null) ?? null,
      accentColor: String(s.accent_color ?? SNAPSHOT.siteSettings.accentColor),
      footerText: String(s.footer_text ?? ""),
    },
    projects,
    articles: ((art.data ?? []) as Record<string, unknown>[])
      .filter((r) => r.is_published !== false)
      .map((r) => ({
        id: String(r.id),
        slug: String(r.slug ?? ""),
        title: String(r.title ?? ""),
        excerpt: String(r.excerpt ?? ""),
        coverImageUrl: String(r.cover_image_url ?? ""),
        url: String(r.external_url ?? ""),
        tags: ((r.tags as string[]) ?? []) as string[],
        publishedAt: String(r.published_at ?? ""),
        sortOrder: Number(r.sort_order ?? 0),
      })),
    photos: ((pho.data ?? []) as Record<string, unknown>[])
      .filter((r) => r.is_published !== false)
      .map((r) => ({
        id: String(r.id),
        title: String(r.title ?? ""),
        caption: String(r.caption ?? ""),
        imageUrl: String(r.image_url ?? ""),
        altText: String(r.alt_text ?? ""),
        sortOrder: Number(r.sort_order ?? 0),
      })),
    skillCategories,
    experiences: ((exp.data ?? []) as Record<string, unknown>[])
      .filter((r) => r.is_published !== false)
      .map((r) => ({
        id: String(r.id),
        kind: String(r.kind ?? "work"),
        title: String(r.title ?? ""),
        organization: String(r.organization ?? ""),
        location: String(r.location ?? ""),
        description: String(r.description ?? ""),
        startDate: String(r.start_date ?? ""),
        endDate: String(r.end_date ?? ""),
        isCurrent: !!r.is_current,
        sortOrder: Number(r.sort_order ?? 0),
      })),
    socialLinks: ((soc.data ?? []) as Record<string, unknown>[])
      .filter((r) => r.is_visible !== false)
      .map((r) => ({
        id: String(r.id),
        platform: String(r.platform ?? ""),
        label: String(r.label ?? ""),
        url: String(r.url ?? ""),
        sortOrder: Number(r.sort_order ?? 0),
      })),
    spotifyArtists: SNAPSHOT.spotifyArtists,
  };
}

// ---------------------------------------------------------------------------
// Admin helpers (dipakai AdminView) — semua lewat Supabase Auth + RLS
// ---------------------------------------------------------------------------
export async function isAdminRegistered(
  sb: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data, error } = await sb
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return false;
  return !!data;
}

export async function uploadFile(
  sb: SupabaseClient,
  bucket: string,
  path: string,
  file: File,
): Promise<string> {
  const { error } = await sb.storage.from(bucket).upload(path, file, {
    upsert: true,
    contentType: file.type || undefined,
  });
  if (error) throw new Error(error.message);
  const { data } = sb.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export function fmtDate(iso: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function fmtPeriod(
  start: string,
  end: string,
  isCurrent: boolean,
): string {
  const s = fmtDate(start);
  const e = isCurrent ? "Sekarang" : fmtDate(end);
  return s ? `${s} — ${e}` : e;
}
