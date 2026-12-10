// ============================================================================
// DATA SNAPSHOT (fallback) — Portofolio macOS (standalone)
// ============================================================================
// Snapshot konten portofolio per 2026-12-10, diambil dari Supabase.
// Dipakai hanya kalau Supabase belum dikonfigurasi (anon key di
// js/config.js masih placeholder) atau tidak bisa dijangkau.
// Begitu anon key diisi, semua data di bawah ini digantikan oleh data
// live dari Supabase — jadi konten di sini tidak akan tertinggal.
// Jangan edit file ini untuk mengubah konten: ubah lewat Admin
// (#/login) atau langsung di Supabase, lalu data live yang tampil.
// ============================================================================

window.FALLBACK_DATA = {
  profile: {
    full_name: "Rosyad Aditya Nugroho",
    hero_greeting: "Hey, I'm Adit Nugroho",
    headline: "Backend Developer",
    availability: "Terbuka untuk proyek",
    bio: "Lulusan D4 Teknologi Rekayasa Perangkat Lunak Politeknik Negeri Medan dengan IPK 3.92/4.00, memiliki pengalaman dalam pengembangan sistem informasi dan digitalisasi proses bisnis melalui program magang di PT Perkebunan Nusantara IV Regional II serta Bappeda Provinsi Gorontalo. Memiliki kemampuan dalam menganalisis kebutuhan bisnis dan sistem, memahami alur proses operasional, pengelolaan data, serta perancangan solusi teknologi informasi. Terbiasa berkolaborasi dengan tim lintas fungsi, melakukan pemecahan masalah, dan mendukung pengembangan sistem yang efektif dan efisien. Menguasai Microsoft Office, SQL, serta memiliki pemahaman dalam pengembangan aplikasi dan manajemen basis data. Tertarik mengembangkan kompetensi di bidang strategi pengembangan sistem, analisis bisnis, dan transformasi digital.",
    location: "Medan | Jakarta",
    email: "aditn689@gmail.com",
    phone: "+6285762868978",
    avatar_url: "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/avatar/1796891271596-pas-foto-1-.jpg",
    resume_url: "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-documents/resume/1796891276523-rosyad_aditya_nugroho_en.pdf",
    github: "https://github.com/SimpleMan2022",
    instagram: "https://www.instagram.com/aditnugroh0/",
    linkedin: "",
    twitter: "",
    website: ""
  },
  siteSettings: {
    site_title: "Portfolio",
    site_subtitle: "Welcome to my Portfolio",
    wallpaper_url: null,
    accent_color: "#0a84ff",
    footer_text: ""
  },
  projects: [
    {
      id: "846b681f-edd0-4d67-a079-57eebfc9a42c",
      slug: "sistem-monitoring-perbaikan-jalan-mekanis-alat-berat-palmco",
      title: "Sistem Monitoring Perbaikan Jalan Mekanis Alat Berat Palmco",
      subtitle: "Geo Infrastructure",
      description: "Mengembangkan sistem monitoring pemeliharaan jalan mekanis PalmCo untuk mendukung digitalisasi pelaporan dan pemantauan aktivitas pemeliharaan jalan serta operasional alat berat di berbagai wilayah kerja. Sistem ini membantu meningkatkan transparansi progres pekerjaan, efisiensi pelaporan, dan pengelolaan data operasional.\n- Merancang dan mengelola database PostgreSQL dengan memastikan integritas data, optimalisasi query, skalabilitas, serta performa sistem dalam mendukung kebutuhan operasional.\n- Mengimplementasikan otomatisasi deployment menggunakan GitHub Actions untuk meningkatkan efisiensi dan konsistensi proses pengembangan serta pembaruan aplikasi.\n- Mengembangkan dashboard monitoring responsif menggunakan Next.js yang terintegrasi dengan RESTful API untuk visualisasi laporan harian pemeliharaan jalan, progres pekerjaan, dan aktivitas alat berat.",
      tech_stack: ["Golang", "PostgreSQL", "Docker", "CI/CD"],
      image_url: "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/Screenshot%202026-12-10%20153241.png",
      images: [
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/Screenshot%202026-12-10%20153241.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20154615.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/1796892531280-screenshot-2026-12-10-154840.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/1796892533215-screenshot-2026-12-10-154723.png"
      ],
      project_url: "https://monev-infra.ptpn4.co.id/",
      repo_url: "",
      featured: true,
      is_published: true,
      sort_order: 1,
      year: "2026"
    },
    {
      id: "fa77fd2b-98ed-4b38-8811-a191cf54071a",
      slug: "sistem-monitoring-perbaikan-rumah-dinas-palmco",
      title: "Sistem Monitoring Perbaikan Rumah Dinas Palmco",
      subtitle: "Geo Infrastructure",
      description: "Mengembangkan sistem monitoring perbaikan rumah dinas PalmCo untuk mendukung digitalisasi proses pelaporan, pengelolaan, dan pemantauan pekerjaan perbaikan fasilitas rumah dinas di lingkungan regional dan unit kerja. Aplikasi ini dirancang untuk mempermudah koordinasi, meningkatkan transparansi status pekerjaan, serta membantu proses evaluasi dan pengawasan perbaikan aset perusahaan.\n\n- Mengembangkan backend dan RESTful API untuk mendukung pengelolaan data laporan perbaikan rumah dinas, pencatatan pekerjaan, serta pemantauan status dan progres penyelesaian.\n- Merancang struktur database untuk mengelola informasi rumah dinas, laporan kerusakan, aktivitas perbaikan, dan data pendukung secara terstruktur guna menjaga konsistensi dan integritas informasi.\n- Mengimplementasikan fitur monitoring yang memudahkan pihak terkait dalam memantau progres perbaikan, mengakses informasi pekerjaan, serta meningkatkan efektivitas koordinasi antara regional dan unit kerja.",
      tech_stack: ["Golang", "PostgreSQL", "Docker. CI/CD"],
      image_url: "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/1796893298279-screenshot-2026-12-10-155831.png",
      images: [
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/1796893298279-screenshot-2026-12-10-155831.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20155857.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20160031.png",
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20160121.png"
      ],
      project_url: "https://monev-infra.ptpn4.co.id/",
      repo_url: "",
      featured: true,
      is_published: true,
      sort_order: 2,
      year: "2026"
    },
    {
      id: "7df801ad-a2bb-436d-bc7d-a9defef1bc4c",
      slug: "sistem-analisis-sop-perusahaan-ptpn-menggunakan-llm-ai",
      title: "Sistem Analisis SOP Perusahaan PTPN Menggunakan LLM AI",
      subtitle: "RISE",
      description: "Mengembangkan sistem analisis Standar Operasional Prosedur (SOP) berbasis Artificial Intelligence (AI) untuk membantu proses pencarian, pemahaman, dan analisis dokumen SOP perusahaan PTPN. Aplikasi ini dirancang untuk mempermudah pengguna dalam memperoleh informasi prosedural secara kontekstual, meningkatkan efisiensi pencarian dokumen, serta mendukung pengambilan keputusan berdasarkan pedoman operasional perusahaan.\n- Mengembangkan backend dan RESTful API untuk mengintegrasikan layanan AI dengan aplikasi serta mendukung pemrosesan pertanyaan dan analisis dokumen SOP perusahaan.\n- Mengimplementasikan pendekatan Retrieval-Augmented Generation (RAG) dan prompt engineering untuk memungkinkan AI memberikan jawaban kontekstual berdasarkan dokumen SOP serta meningkatkan relevansi informasi yang dihasilkan.\n- Mengembangkan mekanisme pemrosesan dan pengambilan informasi dari dokumen SOP agar pengguna dapat melakukan pencarian dan konsultasi prosedur operasional secara interaktif.\n- Berkolaborasi dengan tim frontend dalam mengintegrasikan layanan backend dan AI untuk menghadirkan pengalaman konsultasi SOP yang lebih efisien dan mudah digunakan.",
      tech_stack: ["Bun", "HonoJS", "ReactJS", "Supabase", "OpenAI", "Gemini"],
      image_url: "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20160656.png",
      images: [
        "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/projects/Screenshot%202026-12-10%20160656.png"
      ],
      project_url: "https://rise.palmviews.my.id/",
      repo_url: "",
      featured: true,
      is_published: true,
      sort_order: 3,
      year: "2026"
    }
  ],
  articles: [
    {
      id: "01352b89-1d79-4895-9c79-dc068476415c",
      slug: "testing-is-not-a-first-class-citizen",
      title: "Testing is not a first class citizen.",
      excerpt: "Here’s a fun list; programming languages which don’t have unit testing built into their standard compiler/runtime tool-sets or standard libraries. • Java/JDK (It includes 33 other binaries and tools however. 🙃) • PHP (PHP Unit, like JUnit is a framework and…",
      cover_image_url: "https://cdn-images-1.medium.com/max/550/0*1QtAZXTDl1v1b3sI.jpg",
      external_url: "https://medium.com/@jamesotoole/golang-and-why-it-matters-1710b3af96f7",
      tags: ["testing", "technology", "programming", "javascript", "web-development"],
      published_at: "2020-08-20T00:00:00+00:00",
      is_published: true,
      sort_order: 0
    },
    {
      id: "cba591a2-37e8-4a11-bc77-fba1641da7c5",
      slug: "pengenalan-dasar-golang",
      title: "Pengenalan Dasar Golang",
      excerpt: "Go, juga dikenal sebagai Golang, adalah bahasa pemrograman modern yang dikembangkan oleh Google. Tujuan utamanya adalah menggabungkan kemudahan pemrograman bahasa dengan tipe dinamis dengan efisiensi dan keamanan bahasa dengan tipe statis. Go dirancang untuk…",
      cover_image_url: "https://cdn-images-1.medium.com/max/299/1*Z_59gyr3L78w3spgJQwCCw.png",
      external_url: "https://medium.com/@rahmimardiah92/pengenalan-dasar-golang-fee16057b4cb",
      tags: [],
      published_at: "2023-06-10T00:00:00+00:00",
      is_published: true,
      sort_order: 1
    }
  ],
  photos: [
    {
      id: "ff011c4f-b749-49b0-ac7a-8dc162934d5a",
      title: "Magang di PTPN 4 Regional II",
      caption: "Software Engineer Intern",
      image_url: "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/photos/IMG_20250606_180544_234%20(1).jpg",
      alt_text: "foto magang",
      is_published: true,
      sort_order: 1
    },
    {
      id: "5f458afb-6b15-4e0d-b502-162f774ec262",
      title: "Magang di Bappeda Provinsi Gorontalo",
      caption: "Backend Engineer Intern",
      image_url: "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/photos/0ebe9b3c-2277-4992-b639-77b03efffcc0-bappeda.jpg",
      alt_text: "magang di bappeda provinsi gorontalo",
      is_published: true,
      sort_order: 2
    },
    {
      id: "7c01d613-d838-477e-bb1e-096861afcb7d",
      title: "Pemaparan Proyek PTPN 4 Regional II",
      caption: "Aplikasi Monitoring Pemupukan Kebun PTPN",
      image_url: "https://ubfabbgpsalmbiwsecft.supabase.co/storage/v1/object/public/portfolio-media/photos/1749221707075.jpg",
      alt_text: "pemaparan proyek ptpn",
      is_published: true,
      sort_order: 3
    }
  ],
  experiences: [
    {
      id: "ad1bb254-4993-4a46-8364-9d2ee54c2e34",
      kind: "work",
      title: "Software Engineer Intern",
      organization: "PT Perkebunan Nusantara IV Regional II",
      location: "Medan",
      description: "Berperan dalam pengembangan dan digitalisasi sistem informasi operasional perusahaan melalui perancangan, pengembangan, dan implementasi aplikasi berbasis web.",
      start_date: "2025-03-10",
      end_date: "2025-07-15",
      is_current: false,
      is_published: true,
      sort_order: 1
    },
    {
      id: "baaefd3c-d72d-4ad1-9efb-17b7b95be55e",
      kind: "work",
      title: "Backend Lead Remote",
      organization: "Magna Partners",
      location: "Jakarta",
      description: "Berperan sebagai Backend Lead dalam pengembangan website Magna Partners dengan berfokus pada perancangan dan implementasi backend, koordinasi tim, serta memastikan kualitas dan integrasi sistem sesuai kebutuhan proyek.",
      start_date: "2025-03-03",
      end_date: "2025-10-31",
      is_current: false,
      is_published: true,
      sort_order: 2
    },
    {
      id: "6e0ca74e-8313-4c6b-88ac-705e5e8ca1d3",
      kind: "work",
      title: "Backend Engineering Intern",
      organization: "Bappeda Provinsi Gorontalo",
      location: "Gorontalo",
      description: "Berperan dalam pengembangan backend pada sistem Gorontalo Satu Data, sebuah platform yang mendukung integrasi, pengelolaan, dan penyajian data lintas sektor guna menunjang keterbukaan informasi serta kebutuhan pengolahan data pemerintah daerah.",
      start_date: "2024-09-06",
      end_date: "2024-12-31",
      is_current: false,
      is_published: true,
      sort_order: 3
    }
  ],
  skillCategories: [
    { id: "8f2b91f5-c8bd-40e5-8c11-8cb22a089a63", name: "Languages", sort_order: 1, skills: [
      { id: "a3715f82-fff5-4c64-b624-41db18b38e1c", name: "Golang", level: 4, sort_order: 1 },
      { id: "2b89b2cc-a6c3-4048-85d2-35f9ea059921", name: "PHP", level: 4, sort_order: 2 },
      { id: "f971e178-2882-4fbf-b307-76eb4527fb3a", name: "Java", level: 3, sort_order: 3 }
    ]},
    { id: "a37b23cc-8955-4002-9444-7a5f55a79949", name: "Frameworks", sort_order: 2, skills: [
      { id: "2b981ff2-d159-45f5-9962-e0b89b133fdc", name: "Gin", level: 4, sort_order: 1 },
      { id: "33436b96-e454-4476-9076-7a86482756ee", name: "Laravel", level: 5, sort_order: 2 },
      { id: "094f2d40-545d-4475-a576-41a023697120", name: "Springboot", level: 3, sort_order: 3 }
    ]},
    { id: "8737cf77-c8e4-4207-9ab7-a4aa770c93ba", name: "Databases", sort_order: 3, skills: [
      { id: "0cdc4032-9998-4834-9372-f4f33f171ae7", name: "MySQL", level: 5, sort_order: 1 },
      { id: "e860a6cc-61d7-4ef5-bd7e-3fef35afd001", name: "PostgreSQL", level: 5, sort_order: 2 },
      { id: "a66cb5ff-ce4b-40d7-85c5-33873b3ed9dd", name: "Supabase", level: 4, sort_order: 3 }
    ]},
    { id: "326a7d3b-0d88-4775-903c-d6221e1425bd", name: "Tools", sort_order: 4, skills: [
      { id: "78243eb8-2573-482e-97d4-cd56782e57e4", name: "Docker", level: 3, sort_order: 1 },
      { id: "e5e8665e-89c0-43a6-910e-2dc444659f62", name: "Vibe Coding", level: 4, sort_order: 2 },
      { id: "652687e4-9182-4e39-9984-ea2ae7bd63bc", name: "Swagger", level: 5, sort_order: 3 },
      { id: "0b4cdc20-79f1-4fdd-b1b2-6e902ffae064", name: "CI/CD", level: 3, sort_order: 4 }
    ]}
  ],
  socialLinks: [
    { id: "94224e01-6627-4513-8ad1-bc8aec34ff46", platform: "github", label: "Github", url: "https://github.com/SimpleMan2022", is_visible: true, sort_order: 1 },
    { id: "3fa4d1be-256d-4f5d-a18c-1063bc7e66c0", platform: "instagram", label: "Instagram", url: "https://www.instagram.com/aditnugroh0/", is_visible: true, sort_order: 2 }
  ],
  // Artis favorit untuk jendela Spotify (konten statis, bukan dari Supabase).
  spotifyArtists: [
    { name: "Reality Club", note: "Indie rock · Jakarta" },
    { name: "Barasuara", note: "Rock alternatif · Jakarta" },
    { name: "Perunggu", note: "Indie rock · Jakarta" },
    { name: "Dewa 19", note: "Rock legendaris · Indonesia" }
  ],
  // Isi README.md yang auto-open saat pertama kali membuka situs.
  readmeText: "Hey, I'm Adit Nugroho\n\nBackend Developer — Terbuka untuk proyek.\n\nLulusan D4 Teknologi Rekayasa Perangkat Lunak Politeknik Negeri Medan (IPK 3.92/4.00). Berpengalaman membangun sistem informasi dan digitalisasi proses bisnis: magang di PT Perkebunan Nusantara IV Regional II dan Bappeda Provinsi Gorontalo, Backend Lead di Magna Partners.\n\nFokus: RESTful API (Golang, Laravel), PostgreSQL/MySQL, Docker, dan CI/CD.\n\nCara menjelajah portofolio ini:\n- Finder — folder tiap bagian: About Me, Projects, Blog, Gallery, Contact, Resume.\n- Safari — tulisan di Medium (klik kartu untuk membuka di medium.com).\n- Terminal — ketik 'help' untuk daftar perintah, 'login' untuk masuk Admin.\n- Dock — klik ikon aplikasi untuk membuka jendela.\n\nKontak: aditn689@gmail.com · +62 857-6286-8978 · Medan | Jakarta"
};
