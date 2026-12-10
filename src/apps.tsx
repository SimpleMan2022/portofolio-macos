// Isi jendela aplikasi portofolio macOS.
import { useEffect, useMemo, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Article,
  Experience,
  Photo,
  PortfolioData,
  Project,
} from "./data";
import {
  fmtDate,
  fmtPeriod,
  createSupabaseClient,
  getSessionAnonKey,
  isSupabaseConfigured,
  setSessionAnonKey,
  uploadFile,
} from "./data";
import { AppIcon, PinIcon } from "./icons";

export interface AppCtx {
  data: PortfolioData;
  live: boolean;
  openApp: (id: string, param?: string) => void;
  sb: SupabaseClient | null;
  reload: () => Promise<void>;
  toast: (msg: string) => void;
  onLogin: () => void;
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function Avatar({
  url,
  name,
  size = 64,
}: {
  url: string;
  name: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !url) {
    return (
      <div
        className="avatar-fallback"
        style={{ width: size, height: size, fontSize: size * 0.32 }}
        aria-label={name}
      >
        {initials(name || "AN")}
      </div>
    );
  }
  return (
    <img
      className="avatar"
      src={url}
      alt={`Foto ${name}`}
      width={size}
      height={size}
      onError={() => setFailed(true)}
    />
  );
}

// ---------------------------------------------------------------- README ---
export function ReadmeApp({ data, openApp }: AppCtx) {
  const p = data.profile;
  return (
    <div className="readme">
      <div className="readme-label">README.md</div>
      <div className="readme-head">
        <Avatar url={p.avatarUrl} name={p.fullName} />
        <div>
          <h2>{p.heroGreeting}</h2>
          <div className="role">{p.headline}</div>
          <div className="avail">{p.availability}</div>
        </div>
      </div>
      <p className="readme-bio">{p.bio}</p>
      <div className="readme-meta">
        <div>📍 {p.location}</div>
        <div>
          <a className="mail" href={`mailto:${p.email}`}>
            {p.email}
          </a>
        </div>
      </div>
      <div className="readme-sec">
        <h3>## Tech Stack</h3>
        {data.skillCategories.map((c) => (
          <p key={c.id}>
            <b>{c.name}:</b> {c.skills.map((s) => s.name).join(" · ")}
          </p>
        ))}
      </div>
      <div className="readme-sec">
        <h3>## Pengalaman</h3>
        {data.experiences.map((e) => (
          <div key={e.id} className="exp-line">
            <b>{e.title}</b> — {e.organization} (
            {fmtPeriod(e.startDate, e.endDate, e.isCurrent)})
          </div>
        ))}
      </div>
      <div className="readme-actions">
        <button className="btn primary" onClick={() => openApp("finder", "projects")}>
          Lihat Proyek
        </button>
        <button className="btn" onClick={() => openApp("resume")}>
          Buka Resume
        </button>
        <button className="btn" onClick={() => openApp("contact")}>
          Hubungi Saya
        </button>
      </div>
    </div>
  );
}

// --------------------------------------------------------------- FINDER ----
const FINDER_SECTIONS = [
  { id: "about", name: "About Me", icon: "doc", desc: "Profil & pengalaman" },
  { id: "projects", name: "Projects", icon: "folder", desc: "Proyek pilihan" },
  { id: "safari", name: "Blog", icon: "safari", desc: "Tulisan Medium" },
  { id: "gallery", name: "Gallery", icon: "gallery", desc: "Foto kegiatan" },
  { id: "contact", name: "Contact", icon: "envelope", desc: "Kontak & pesan" },
  { id: "resume", name: "Resume", icon: "doc-red", desc: "CV (PDF)" },
];

export function FinderApp({ data, openApp, param, live }: AppCtx & { param?: string }) {
  const [section, setSection] = useState(param || "about");
  const [project, setProject] = useState<Project | null>(null);
  const [lb, setLb] = useState<{ list: string[]; idx: number } | null>(null);
  useEffect(() => {
    if (param) setSection(param);
  }, [param]);

  const p = data.profile;
  return (
    <div className="finder">
      <aside className="finder-side">
        <div className="finder-side-title">Favourites</div>
        {FINDER_SECTIONS.map((s) => (
          <button
            key={s.id}
            className={`side-item${section === s.id && !project ? " active" : ""}`}
            onClick={() => {
              setProject(null);
              setSection(s.id);
            }}
          >
            <span className="side-icon">
              <AppIcon app={s.icon} />
            </span>{" "}
            {s.name}
          </button>
        ))}
        <div className="finder-side-foot">
          {live ? "● Supabase live" : "○ Snapshot lokal"}
        </div>
      </aside>
      <main className="finder-main">
        {section === "about" ? (
          <div className="about">
            <div className="readme-head">
              <Avatar url={p.avatarUrl} name={p.fullName} size={72} />
              <div>
                <h2>{p.heroGreeting}</h2>
                <div className="role">{p.headline}</div>
                <div className="avail">{p.availability}</div>
              </div>
            </div>
            <p className="readme-bio">{p.bio}</p>
            <div className="readme-meta">
              <div>
                <span className="meta-icon">
                  <PinIcon size={14} />
                </span>{" "}
                {p.location}
              </div>
              <div>
                <a className="mail" href={`mailto:${p.email}`}>
                  {p.email}
                </a>
              </div>
              <div>Telepon: {p.phone}</div>
            </div>
            <h3>## Pengalaman</h3>
            {data.experiences.map((e: Experience) => (
              <div key={e.id} className="exp-card">
                <b>{e.title}</b> — {e.organization}
                <div className="muted">
                  {e.location} · {fmtPeriod(e.startDate, e.endDate, e.isCurrent)}
                </div>
                <p>{e.description}</p>
              </div>
            ))}
          </div>
        ) : section === "projects" ? (
          <div className="proj-split">
            <div className="proj-list">
              <h3 className="finder-h">My Projects</h3>
              {data.projects.map((pr) => {
                const sel = (project ?? data.projects[0])?.id === pr.id;
                return (
                  <button
                    key={pr.id}
                    className={"proj-row" + (sel ? " active" : "")}
                    onClick={() => setProject(pr)}
                  >
                    <span className="proj-row-thumb">
                      {pr.imageUrl ? (
                        <img src={pr.imageUrl} alt="" loading="lazy" />
                      ) : (
                        <AppIcon app="folder" />
                      )}
                    </span>
                    <span className="proj-row-body">
                      <b>{pr.title}</b>
                      <span className="muted">
                        {pr.subtitle}
                        {pr.year ? ` · ${pr.year}` : ""}
                      </span>
                      <span className="proj-row-desc">{pr.description}</span>
                      <span className="tech-chips mini">
                        {pr.techStack.slice(0, 3).map((t) => (
                          <span key={t} className="chip">
                            {t}
                          </span>
                        ))}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="proj-detail-pane">
              {project ?? data.projects[0] ? (
                <ProjectDetail
                  project={project ?? data.projects[0]}
                  hideBack
                  onBack={() => setProject(null)}
                  onLightbox={(list, idx) => setLb({ list, idx })}
                  openApp={openApp}
                />
              ) : (
                <p className="muted">Belum ada proyek.</p>
              )}
            </div>
          </div>
        ) : section === "safari" ? (
          <SafariList data={data} />
        ) : section === "gallery" ? (
          <GalleryList data={data} onLightbox={(list, idx) => setLb({ list, idx })} />
        ) : section === "contact" ? (
          <ContactBody data={data} sb={null} toast={() => undefined} />
        ) : (
          <ResumeBody data={data} />
        )}
      </main>
      {lb && (
        <Lightbox
          list={lb.list}
          idx={lb.idx}
          onClose={() => setLb(null)}
          onNav={(i) => setLb({ list: lb.list, idx: i })}
        />
      )}
    </div>
  );
}

function ProjectDetail({
  project,
  onBack,
  onLightbox,
  openApp,
  hideBack,
}: {
  project: Project;
  onBack: () => void;
  onLightbox: (list: string[], idx: number) => void;
  openApp: (id: string, param?: string) => void;
  hideBack?: boolean;
}) {
  const images = project.images.length ? project.images : [project.imageUrl].filter(Boolean);
  const [main, setMain] = useState(0);
  return (
    <div className="proj-detail">
      {!hideBack && (
        <button className="btn small" onClick={onBack}>
          ← Kembali
        </button>
      )}
      <h3>{project.title}</h3>
      <div className="proj-badges">
        {project.subtitle && <span className="badge">{project.subtitle}</span>}
        {project.year && <span className="badge">{project.year}</span>}
      </div>
      {images[main] && (
        <img
          className="proj-main"
          src={images[main]}
          alt={project.title}
          onClick={() => onLightbox(images, main)}
        />
      )}
      <div className="proj-thumbs">
        {images.slice(0, 4).map((u, i) => (
          <img
            key={u + i}
            src={u}
            alt={`${project.title} ${i + 1}`}
            className={i === main ? "active" : ""}
            onClick={() => setMain(i)}
          />
        ))}
      </div>
      <div className="counter">
        {images.length ? `${main + 1} / ${images.length}` : ""}
      </div>
      <p className="readme-bio">{project.description}</p>
      <div className="tech-chips">
        {project.techStack.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
      <div className="readme-actions">
        {project.url && (
          <a className="btn primary" href={project.url} target="_blank" rel="noreferrer">
            Buka Proyek
          </a>
        )}
        {project.repoUrl && (
          <a className="btn" href={project.repoUrl} target="_blank" rel="noreferrer">
            Repo
          </a>
        )}
        <button className="btn" onClick={() => openApp("contact")}>
          Hubungi Saya
        </button>
      </div>
    </div>
  );
}

export function Lightbox({
  list,
  idx,
  onClose,
  onNav,
}: {
  list: string[];
  idx: number;
  onClose: () => void;
  onNav: (i: number) => void;
}) {
  if (!list.length) return null;
  return (
    <div className="lightbox open" onClick={onClose}>
      <button
        className="lb-btn"
        onClick={(e) => {
          e.stopPropagation();
          onNav((idx - 1 + list.length) % list.length);
        }}
        aria-label="Sebelumnya"
      >
        ‹
      </button>
      <img src={list[idx]} alt={`Gambar ${idx + 1}`} onClick={(e) => e.stopPropagation()} />
      <button
        className="lb-btn"
        onClick={(e) => {
          e.stopPropagation();
          onNav((idx + 1) % list.length);
        }}
        aria-label="Berikutnya"
      >
        ›
      </button>
      <div className="lb-counter">
        {idx + 1} / {list.length}
      </div>
      <button className="lb-close" onClick={onClose}>
        Tutup
      </button>
    </div>
  );
}

// --------------------------------------------------------------- SAFARI ----
export function SafariList({ data }: { data: PortfolioData }) {
  return (
    <div>
      <h3 className="finder-h">Blog — Medium</h3>
      {data.articles.length === 0 && (
        <p className="muted">Belum ada artikel. Tambahkan lewat Admin &gt; Artikel.</p>
      )}
      <div className="article-grid">
        {data.articles.map((a: Article) => (
          <a
            key={a.id}
            className="article-card"
            href={a.url}
            target="_blank"
            rel="noreferrer"
          >
            {a.coverImageUrl && (
              <img src={a.coverImageUrl} alt={a.title} loading="lazy" />
            )}
            <div className="article-body">
              <b>{a.title}</b>
              <span className="muted">{fmtDate(a.publishedAt)}</span>
              <span>{a.excerpt}</span>
              {a.tags.length > 0 && (
                <span className="tags">{a.tags.join(" · ")}</span>
              )}
              <span className="medium-link">Buka di Medium ↗</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

export function SafariApp({ data }: AppCtx) {
  return (
    <div className="safari">
      <div className="safari-bar">
        <span className="safari-url">🔒 medium.com</span>
      </div>
      <SafariList data={data} />
    </div>
  );
}

// -------------------------------------------------------------- GALLERY ----
export function GalleryList({
  data,
  onLightbox,
}: {
  data: PortfolioData;
  onLightbox: (list: string[], idx: number) => void;
}) {
  const urls = data.photos.map((p) => p.imageUrl);
  return (
    <div>
      <h3 className="finder-h">Gallery</h3>
      {data.photos.length === 0 && (
        <p className="muted">Belum ada foto. Tambahkan lewat Admin &gt; Foto.</p>
      )}
      <div className="photo-grid">
        {data.photos.map((ph: Photo, i: number) => (
          <figure
            key={ph.id}
            className="photo-card"
            onClick={() => onLightbox(urls, i)}
          >
            <img src={ph.imageUrl} alt={ph.altText || ph.title} loading="lazy" />
            <figcaption>
              <b>{ph.title}</b>
              <span>{ph.caption}</span>
              {ph.altText && <span className="muted">Alt: {ph.altText}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function GalleryApp({ data }: AppCtx) {
  const [lb, setLb] = useState<{ list: string[]; idx: number } | null>(null);
  return (
    <div className="gallery-wrap">
      <GalleryList
        data={data}
        onLightbox={(list, idx) => setLb({ list, idx })}
      />
      {lb && (
        <Lightbox
          list={lb.list}
          idx={lb.idx}
          onClose={() => setLb(null)}
          onNav={(i) => setLb({ list: lb.list, idx: i })}
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------- CONTACT ----
export function ContactBody({
  data,
  sb,
  toast,
}: {
  data: PortfolioData;
  sb: SupabaseClient | null;
  toast: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const p = data.profile;
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!sb) {
      toast("Supabase belum dikonfigurasi — pesan tidak dapat dikirim.");
      return;
    }
    const { error } = await sb
      .from("contact_messages")
      .insert({ name, email, message });
    if (error) {
      toast("Gagal mengirim pesan. Coba lagi nanti.");
      return;
    }
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
  }
  return (
    <div className="contact">
      <div className="readme-head">
        <Avatar url={p.avatarUrl} name={p.fullName} size={72} />
        <div>
          <h2>{p.heroGreeting}</h2>
          <div className="role">{p.headline}</div>
          <div className="avail">{p.availability}</div>
        </div>
      </div>
      <div className="social-tiles">
        {data.socialLinks.map((s) => (
          <a key={s.id} className="social-tile" href={s.url} target="_blank" rel="noreferrer">
            {s.label}
          </a>
        ))}
        <a className="social-tile" href={`mailto:${p.email}`}>
          {p.email}
        </a>
        {/* GitHub hanya dari socialLinks — tile hardcode di sini dulu
            membuatnya muncul 2x (Github + GitHub). Tampilkan fallback
            hanya kalau socialLinks belum memuat GitHub. */}
        {!data.socialLinks.some((s) => s.platform === "github") && (
          <a className="social-tile" href={p.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        )}
      </div>
      <h3>Kirim Pesan</h3>
      {sent ? (
        <p className="ok-msg">✓ Pesan terkirim. Terima kasih!</p>
      ) : (
        <form className="contact-form" onSubmit={send}>
          <input
            className="input"
            placeholder="Nama"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <textarea
            className="input"
            placeholder="Pesan"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
          <button className="btn primary" type="submit">
            Kirim Pesan
          </button>
        </form>
      )}
    </div>
  );
}

export function ContactApp(ctx: AppCtx) {
  return <ContactBody data={ctx.data} sb={ctx.sb} toast={ctx.toast} />;
}

// --------------------------------------------------------------- RESUME ----
export function ResumeBody({ data }: { data: PortfolioData }) {
  const url = data.profile.resumeUrl;
  if (!url) return <p className="muted">Resume belum diunggah.</p>;
  return (
    <div className="resume">
      <div className="resume-actions">
        <a className="btn primary" href={url} target="_blank" rel="noreferrer">
          Buka
        </a>
        <a className="btn" href={url} download>
          Download
        </a>
      </div>
      <iframe
        className="resume-frame"
        src={url}
        title="Resume Adit Nugroho"
      />
    </div>
  );
}

export function ResumeApp({ data }: AppCtx) {
  return <ResumeBody data={data} />;
}

// -------------------------------------------------------------- SPOTIFY ----
const SPOTIFY_SEARCH = (name: string) =>
  `https://open.spotify.com/search/${encodeURIComponent(name)}`;

export function SpotifyApp({ data }: AppCtx) {
  const [trackUrl, setTrackUrl] = useState("");
  const [embedId, setEmbedId] = useState("");
  // Artis yang dipilih: embed artisnya menampilkan daftar lagu teratas
  // (Top Tracks) yang bisa diputar langsung di web (preview 30 detik,
  // tanpa login). Default: artis pertama.
  const [selected, setSelected] = useState(data.spotifyArtists[0]);
  function addSong() {
    const m = trackUrl.match(/track\/([A-Za-z0-9]+)/);
    if (m) setEmbedId(m[1]);
    else if (trackUrl.includes("open.spotify.com")) setEmbedId("");
    setTrackUrl("");
  }
  return (
    <div className="spotify">
      <h3 className="spotify-title">Lagu Pilihan Saya</h3>
      <p className="spotify-sub">
        {data.spotifyArtists.map((a) => a.name).join(", ")} — tekan play
        untuk mendengarkan.
      </p>
      <div className="spotify-pills" role="tablist" aria-label="Artis">
        {data.spotifyArtists.map((a) => (
          <button
            key={a.name}
            type="button"
            role="tab"
            aria-selected={selected.name === a.name}
            className={
              "spotify-pill" + (selected.name === a.name ? " active" : "")
            }
            onClick={() => setSelected(a)}
          >
            {a.name}
          </button>
        ))}
      </div>
      {selected && (
        <div>
          <iframe
            key={selected.artistId}
            className="spotify-embed tall"
            src={`https://open.spotify.com/embed/artist/${selected.artistId}?utm_source=generator&theme=0`}
            title={`Spotify — ${selected.name}`}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
          <div style={{ marginTop: 8 }}>
            <a
              className="medium-link"
              href={SPOTIFY_SEARCH(selected.name)}
              target="_blank"
              rel="noreferrer"
            >
              Buka {selected.name} di Spotify ↗
            </a>
          </div>
        </div>
      )}
      <div className="add-song">
        <input
          className="input"
          placeholder="Tempel link lagu Spotify…"
          value={trackUrl}
          onChange={(e) => setTrackUrl(e.target.value)}
        />
        <button className="btn primary" onClick={addSong}>
          Tambah Lagu
        </button>
      </div>
      {embedId && (
        <iframe
          className="spotify-embed"
          src={`https://open.spotify.com/embed/track/${embedId}`}
          title="Spotify player"
          allow="encrypted-media"
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------- TERMINAL ---
type TermLine = { t: string; k?: "cmd" | "dir" | "err" | "dim" | "ok"; path?: string };

type FSFile = { type: "file"; content: string[] };
type FSDir = { type: "dir"; children: Record<string, FSFile | FSDir> };
type FSNode = FSFile | FSDir;

function slugFile(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) + ".txt"
  );
}

function buildFs(data: PortfolioData): FSDir {
  const projectFiles: Record<string, FSNode> = {};
  data.projects.forEach((p) => {
    projectFiles[slugFile(p.title)] = {
      type: "file",
      content: [
        p.title,
        `${p.subtitle}${p.year ? ` · ${p.year}` : ""}`,
        "",
        p.description,
        "",
        `Tech: ${p.techStack.join(", ")}`,
        ...(p.url ? [`URL: ${p.url}`] : []),
      ],
    };
  });
  return {
    type: "dir",
    children: {
      about: {
        type: "dir",
        children: {
          "about.txt": {
            type: "file",
            content: [
              data.profile.heroGreeting,
              `${data.profile.headline} · ${data.profile.availability}`,
              data.profile.location,
              data.profile.email,
              "",
              data.profile.bio,
            ],
          },
          "skills.txt": {
            type: "file",
            content: data.skillCategories.map(
              (c) => `${c.name}: ${c.skills.map((s) => s.name).join(" · ")}`
            ),
          },
          "contact.txt": {
            type: "file",
            content: [
              `Email: ${data.profile.email}`,
              `GitHub: ${data.profile.github}`,
              ...data.socialLinks.map((s) => `${s.label}: ${s.url}`),
            ],
          },
        },
      },
      projects: { type: "dir", children: projectFiles },
      interests: {
        type: "dir",
        children: {
          "music.txt": {
            type: "file",
            content: [
              "Musik favorit:",
              ...data.spotifyArtists.map((a) => `• ${a.name} — ${a.note}`),
            ],
          },
          "games.txt": {
            type: "file",
            content: [
              "Game di portfolio ini:",
              "• Snake — buka lewat Dock atau ketik: open snake",
              "• Tic Tac Toe — buka lewat Dock atau ketik: open tictactoe",
            ],
          },
        },
      },
    },
  };
}

function showPath(cwd: string[]): string {
  return "~" + (cwd.length ? "/" + cwd.join("/") : "");
}

function resolvePath(cwd: string[], arg: string): string[] {
  const raw = arg.trim();
  if (raw === "" || raw === "~") return [];
  let parts = raw.startsWith("/") ? [] : [...cwd];
  const segs = raw.replace(/^~\/?/, "").split("/").filter(Boolean);
  for (const s of segs) {
    if (s === ".") continue;
    if (s === "..") parts.pop();
    else parts.push(s);
  }
  return parts;
}

function getNode(root: FSDir, path: string[]): FSNode | null {
  let node: FSNode = root;
  for (const p of path) {
    if (node.type !== "dir") return null;
    const next: FSNode | undefined = node.children[p];
    if (!next) return null;
    node = next;
  }
  return node;
}

export function TerminalApp({ data, openApp, onLogin }: AppCtx) {
  const fs = useMemo(() => buildFs(data), [data]);
  const [lines, setLines] = useState<TermLine[]>([
    { t: "Welcome to adit's Terminal", k: "ok" },
    { t: "Type \"help\" to see available commands." },
    { t: "Try \"ls\" to see available files and directories." },
    { t: "" },
  ]);
  const [cwd, setCwd] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);
  function print(out: TermLine[]) {
    setLines((l) => [...l, ...out]);
  }
  function out(text: string, k?: TermLine["k"]): TermLine {
    return { t: text, k };
  }
  function run(raw: string) {
    const cmd = raw.trim();
    const [name, ...args] = cmd.split(/\s+/);
    print([{ t: cmd, k: "cmd", path: showPath(cwd) }]);
    const lower = (name || "").toLowerCase();
    switch (lower) {
      case "":
        break;
      case "help":
        print([
          out("Available commands:"),
          out("  ls [dir]      - List directory contents"),
          out("  cd <dir>      - Change directory"),
          out("  cat <file>    - Display file contents"),
          out("  pwd           - Print working directory"),
          out("  clear         - Clear the terminal"),
          out("  date          - Display current date and time"),
          out("  echo <teks>   - Print a message"),
          out("  whoami        - Print current user"),
          out("  neofetch      - Show system info"),
          out("  about         - Tentang Adit"),
          out("  skills        - Tech stack"),
          out("  projects      - Daftar proyek"),
          out("  open <app>    - Buka aplikasi (finder, safari, gallery,"),
          out("                  contact, resume, spotify, snake, tictactoe,"),
          out("                  github — buka GitHub di tab baru)"),
        ]);
        break;
      case "ls": {
        // Tanpa argumen: isi direktori saat ini (cwd), bukan home.
        const target = args[0] ? resolvePath(cwd, args[0]) : [...cwd];
        const node = getNode(fs, target);
        if (!node) {
          print([out(`ls: ${args[0]}: No such file or directory`, "err")]);
        } else if (node.type === "file") {
          print([out(target[target.length - 1])]);
        } else {
          const names = Object.keys(node.children).sort();
          print(
            names.map((n) =>
              node.children[n].type === "dir"
                ? out(n + "/", "dir")
                : out(n)
            )
          );
        }
        break;
      }
      case "cd": {
        const target = resolvePath(cwd, args[0] ?? "");
        const node = getNode(fs, target);
        if (!node) {
          print([out(`cd: no such file or directory: ${args[0] ?? ""}`, "err")]);
        } else if (node.type !== "dir") {
          print([out(`cd: not a directory: ${args[0]}`, "err")]);
        } else {
          setCwd(target);
        }
        break;
      }
      case "cat": {
        if (!args[0]) {
          print([out("cat: missing file operand", "err")]);
          break;
        }
        const target = resolvePath(cwd, args[0]);
        const node = getNode(fs, target);
        if (!node) {
          print([out(`cat: ${args[0]}: No such file or directory`, "err")]);
        } else if (node.type === "dir") {
          print([out(`cat: ${args[0]}: Is a directory`, "err")]);
        } else {
          print(node.content.map((c) => out(c)));
        }
        break;
      }
      case "pwd":
        print([out(`/Users/adit${cwd.length ? "/" + cwd.join("/") : ""}`)]);
        break;
      case "whoami":
        print([out("adit")]);
        break;
      case "neofetch":
        print([
          out("adit@macbook", "ok"),
          out("─────────────────────────────", "dim"),
          out("OS: macOS (web) · Sequoia"),
          out("Host: Portfolio Mac"),
          out("Shell: muse-sh 1.0"),
          out(`Role: ${data.profile.headline}`),
          out(
            `Stack: ${data.skillCategories
              .flatMap((c) => c.skills.map((s) => s.name))
              .slice(0, 8)
              .join(" · ")}`
          ),
          out(
            `Spotify: ${data.spotifyArtists.map((a) => a.name).join(" · ")}`
          ),
        ]);
        break;
      case "about":
        print([
          out(`${data.profile.heroGreeting}`),
          out(`${data.profile.headline} · ${data.profile.availability}`),
          out(data.profile.location),
          out(data.profile.email),
          out("Tip: cat about/about.txt untuk versi file-nya."),
        ]);
        break;
      case "skills":
        data.skillCategories.forEach((c) =>
          print([out(`${c.name}: ${c.skills.map((s) => s.name).join(" · ")}`)]),
        );
        break;
      case "projects":
        data.projects.forEach((p) =>
          print([out(`• ${p.title} — ${p.techStack.join(", ")}`)]),
        );
        print([out("Tip: cd projects lalu ls, kemudian cat <nama-file>.")]);
        break;
      case "open": {
        const target = (args[0] || "").toLowerCase();
        if (target === "github") {
          window.open(data.profile.github, "_blank", "noreferrer");
          print([out("Membuka GitHub di tab baru…")]);
          break;
        }
        const apps: Record<string, string> = {
          finder: "finder", safari: "safari", gallery: "gallery",
          contact: "contact", resume: "resume", spotify: "spotify",
          snake: "snake", tictactoe: "tictactoe", readme: "readme",
          about: "finder", projects: "finder", blog: "safari",
        };
        if (apps[target]) {
          openApp(apps[target]);
          print([out(`Membuka ${target}…`)]);
        } else {
          print([out(`Aplikasi tidak dikenal: ${target}`, "err")]);
        }
        break;
      }
      case "login":
        onLogin();
        print([out("Membuka halaman login…")]);
        break;
      case "connect":
        print([
          out(
            isSupabaseConfigured()
              ? "Supabase: terhubung (data live)."
              : "Supabase: belum dikonfigurasi (memakai snapshot lokal)."
          ),
        ]);
        break;
      case "clear":
        setLines([]);
        break;
      case "date":
        print([out(new Date().toLocaleString("id-ID"))]);
        break;
      case "echo":
        print([out(args.join(" "))]);
        break;
      default:
        print([
          out(`zsh: command not found: ${name}`, "err"),
          out("Ketik 'help' untuk daftar perintah.", "dim"),
        ]);
    }
  }
  return (
    <div className="terminal" onClick={() => inputRef.current?.focus()}>
      <div className="term-body">
        {lines.map((l, i) => (
          <div key={i} className={`term-line${l.k ? " term-" + l.k : ""}`}>
            {l.k === "cmd" ? (
              <>
                <span className="term-user">adit@macbook</span>
                <span className="term-colon">:</span>
                <span className="term-path">{l.path ?? "~"}</span>
                <span className="term-dollar">$ </span>
                {l.t}
              </>
            ) : (
              l.t
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form
        className="term-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
          setInput("");
        }}
      >
        <span className="term-prompt">
          <span className="term-user">adit@macbook</span>
          <span className="term-colon">:</span>
          <span className="term-path">{showPath(cwd)}</span>
          <span className="term-dollar">$</span>
        </span>
        <input
          ref={inputRef}
          className="term-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoFocus
          aria-label="Perintah terminal"
          spellCheck={false}
          autoCapitalize="off"
        />
      </form>
    </div>
  );
}

// ---------------------------------------------------------------- SNAKE ---
type Pt = { x: number; y: number };
const SNAKE_W = 20;
const SNAKE_H = 20;

export function SnakeApp() {
  const [snake, setSnake] = useState<Pt[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Pt>({ x: 14, y: 10 });
  const [dir, setDir] = useState<Pt>({ x: 1, y: 0 });
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(
    () => Number(localStorage.getItem("pm_snake_best") || 0),
  );
  const dirRef = useRef(dir);
  dirRef.current = dir;
  const stateRef = useRef({ snake, food, running, over });
  stateRef.current = { snake, food, running, over };

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      const s = stateRef.current;
      if (!s.running || s.over) return;
      const head = {
        x: s.snake[0].x + dirRef.current.x,
        y: s.snake[0].y + dirRef.current.y,
      };
      const hitWall =
        head.x < 0 || head.y < 0 || head.x >= SNAKE_W || head.y >= SNAKE_H;
      const hitSelf = s.snake.some((p) => p.x === head.x && p.y === head.y);
      if (hitWall || hitSelf) {
        setOver(true);
        setRunning(false);
        setBest((b) => {
          const nb = Math.max(b, score);
          localStorage.setItem("pm_snake_best", String(nb));
          return nb;
        });
        return;
      }
      const grows = head.x === s.food.x && head.y === s.food.y;
      const next = [head, ...s.snake];
      if (!grows) next.pop();
      setSnake(next);
      if (grows) {
        setScore((sc) => sc + 1);
        let f: Pt;
        do {
          f = {
            x: Math.floor(Math.random() * SNAKE_W),
            y: Math.floor(Math.random() * SNAKE_H),
          };
        } while (next.some((p) => p.x === f.x && p.y === f.y));
        setFood(f);
      }
    }, 140);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = dirRef.current;
      if (e.key === "ArrowUp" && d.y !== 1) setDir({ x: 0, y: -1 });
      if (e.key === "ArrowDown" && d.y !== -1) setDir({ x: 0, y: 1 });
      if (e.key === "ArrowLeft" && d.x !== 1) setDir({ x: -1, y: 0 });
      if (e.key === "ArrowRight" && d.x !== -1) setDir({ x: 1, y: 0 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function start() {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 14, y: 10 });
    setDir({ x: 1, y: 0 });
    setScore(0);
    setOver(false);
    setRunning(true);
  }
  const cells: string[] = [];
  for (let y = 0; y < SNAKE_H; y++)
    for (let x = 0; x < SNAKE_W; x++) {
      const isHead = snake[0]?.x === x && snake[0]?.y === y;
      const isBody = snake.some((p, i) => i > 0 && p.x === x && p.y === y);
      const isFood = food.x === x && food.y === y;
      cells.push(isHead ? "H" : isBody ? "B" : isFood ? "F" : "");
    }
  return (
    <div className="game">
      <div className="game-top">
        <span>
          Skor: <b>{score}</b> · Terbaik: <b>{best}</b>
        </span>
        {!running && (
          <button className="btn primary small" onClick={start}>
            {over ? "Main Lagi" : "Mulai"}
          </button>
        )}
      </div>
      {over && <div className="game-over">Game Over! Skor {score}</div>}
      <div className="snake-board">
        {cells.map((c, i) => (
          <div key={i} className={`snake-cell ${c}`} />
        ))}
      </div>
      <div className="game-pad">
        <button onClick={() => dir.y !== 1 && setDir({ x: 0, y: -1 })}>↑</button>
        <button onClick={() => dir.x !== 1 && setDir({ x: -1, y: 0 })}>←</button>
        <button onClick={() => dir.x !== -1 && setDir({ x: 1, y: 0 })}>→</button>
        <button onClick={() => dir.y !== -1 && setDir({ x: 0, y: 1 })}>↓</button>
      </div>
      <p className="muted">Pakai tombol panah keyboard atau tombol di atas.</p>
    </div>
  );
}

// ------------------------------------------------------------ TIC TAC TOE ---
type Mark = "X" | "O" | null;

function tttWinner(b: Mark[]): Mark | "D" | null {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const [a, c, d] of lines) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return b.every(Boolean) ? "D" : null;
}

export function TicTacToeApp() {
  const [board, setBoard] = useState<Mark[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const win = tttWinner(board);
  function play(i: number) {
    if (board[i] || win) return;
    const next = [...board];
    next[i] = turn;
    setBoard(next);
    setTurn(turn === "X" ? "O" : "X");
  }
  return (
    <div className="game">
      <div className="game-top">
        <span>
          {win === "D"
            ? "Seri!"
            : win
              ? `Pemenang: ${win}`
              : `Giliran: ${turn}`}
        </span>
        <button
          className="btn small"
          onClick={() => {
            setBoard(Array(9).fill(null));
            setTurn("X");
          }}
        >
          Ulangi
        </button>
      </div>
      <div className="ttt-board">
        {board.map((m, i) => (
          <button
            key={i}
            className={`ttt-cell ${m === "X" ? "x" : m === "O" ? "o" : ""}`}
            onClick={() => play(i)}
            aria-label={`Kotak ${i + 1}`}
          >
            {m}
          </button>
        ))}
      </div>
      <p className="muted">Dua pemain bergantian di perangkat yang sama.</p>
    </div>
  );
}

// ----------------------------------------------------------------- LOGIN ---
export function LoginView({
  sb,
  onSuccess,
  onClose,
}: {
  sb: SupabaseClient | null;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [anonKey, setAnonKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Anon key hanya diminta kalau sesi ini belum menyimpannya.
  const needKey = !getSessionAnonKey();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    let client = sb;
    if (needKey) {
      const k = anonKey.trim();
      if (!k) {
        setError("Login gagal. Coba lagi nanti.");
        return;
      }
      // Simpan hanya di session tab ini — tidak ke repo, bundle, atau server lain.
      setSessionAnonKey(k);
      client = createSupabaseClient(k);
    }
    if (!client) {
      setError("Login gagal. Coba lagi nanti.");
      return;
    }
    setBusy(true);
    try {
      const { data, error: err } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (err || !data.user) throw new Error("bad login");
      const { data: admin } = await client
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();
      if (!admin) {
        await client.auth.signOut();
        throw new Error("not admin");
      }
      onSuccess();
    } catch {
      setError("Login gagal. Coba lagi nanti.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-view">
      <div className="login-card">
        <h1>Login</h1>
        <form onSubmit={submit}>
          <label htmlFor="login-email">Email</label>
          <input
            className="input"
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
          <label htmlFor="login-password">Password</label>
          <input
            className="input"
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          {needKey && (
            <>
              <label htmlFor="login-anonkey">Anon Key Supabase</label>
              <input
                className="input"
                id="login-anonkey"
                type="password"
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                required
                autoComplete="off"
                placeholder="eyJhbGciOi…"
              />
              <p className="muted" style={{ margin: "4px 0 0" }}>
                Key hanya disimpan di tab browser ini dan hilang saat tab
                ditutup. Tidak tertulis di repo atau di web.
              </p>
            </>
          )}
          {error && <div className="form-msg err">{error}</div>}
          <button className="btn primary" type="submit" disabled={busy}>
            Login
          </button>
        </form>
        <button className="back" onClick={onClose}>
          ← Kembali ke Desktop
        </button>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- ADMIN ---
type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "checkbox"
  | "date"
  | "select"
  | "file";
interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: { value: string; label: string }[];
  bucket?: string;
  folder?: string;
}
type Row = Record<string, unknown>;

const TABS: { id: string; label: string; table: string | null }[] = [
  { id: "profil", label: "Profil", table: "profiles" },
  { id: "proyek", label: "Proyek", table: "projects" },
  { id: "artikel", label: "Artikel", table: "articles" },
  { id: "foto", label: "Foto", table: "photos" },
  { id: "skill", label: "Skill", table: "skill_categories" },
  { id: "sosial", label: "Sosial", table: "social_links" },
  { id: "pengalaman", label: "Pengalaman", table: "experiences" },
  { id: "pesan", label: "Pesan", table: "contact_messages" },
  { id: "situs", label: "Situs", table: "site_settings" },
  { id: "koneksi", label: "Koneksi", table: null },
];

const FIELDS: Record<string, FieldDef[]> = {
  profil: [
    { key: "full_name", label: "Nama lengkap", type: "text" },
    { key: "hero_greeting", label: "Sapaan hero", type: "text" },
    { key: "headline", label: "Headline", type: "text" },
    { key: "availability", label: "Ketersediaan", type: "text" },
    { key: "bio", label: "Bio", type: "textarea" },
    { key: "location", label: "Lokasi", type: "text" },
    { key: "email", label: "Email", type: "text" },
    { key: "phone", label: "Telepon", type: "text" },
    { key: "avatar_url", label: "Foto avatar", type: "file", bucket: "portfolio-media", folder: "avatar" },
    { key: "resume_url", label: "File resume (PDF)", type: "file", bucket: "portfolio-documents", folder: "resume" },
  ],
  proyek: [
    { key: "title", label: "Judul", type: "text" },
    { key: "slug", label: "Slug", type: "text" },
    { key: "subtitle", label: "Subjudul", type: "text" },
    { key: "description", label: "Deskripsi", type: "textarea" },
    { key: "tech_stack", label: "Tech stack (pisah koma)", type: "text" },
    { key: "image_url", label: "Gambar utama", type: "file", bucket: "portfolio-media", folder: "projects" },
    { key: "project_url", label: "URL proyek", type: "text" },
    { key: "repo_url", label: "URL repo", type: "text" },
    { key: "featured", label: "Featured (folder desktop)", type: "checkbox" },
    { key: "is_published", label: "Dipublikasikan", type: "checkbox" },
    { key: "sort_order", label: "Urutan", type: "number" },
  ],
  artikel: [
    { key: "title", label: "Judul", type: "text" },
    { key: "slug", label: "Slug", type: "text" },
    { key: "excerpt", label: "Ringkasan", type: "textarea" },
    { key: "cover_image_url", label: "Gambar sampul", type: "file", bucket: "portfolio-media", folder: "articles" },
    { key: "external_url", label: "Link Medium", type: "text" },
    { key: "tags", label: "Tag (pisah koma)", type: "text" },
    { key: "published_at", label: "Tanggal terbit", type: "date" },
    { key: "is_published", label: "Dipublikasikan", type: "checkbox" },
    { key: "sort_order", label: "Urutan", type: "number" },
  ],
  foto: [
    { key: "title", label: "Judul foto", type: "text" },
    { key: "caption", label: "Caption", type: "text" },
    { key: "image_url", label: "Gambar", type: "file", bucket: "portfolio-media", folder: "photos" },
    { key: "alt_text", label: "Alt text", type: "text" },
    { key: "is_published", label: "Dipublikasikan", type: "checkbox" },
    { key: "sort_order", label: "Urutan", type: "number" },
  ],
  skill_categories: [
    { key: "name", label: "Nama kategori", type: "text" },
    { key: "sort_order", label: "Urutan", type: "number" },
  ],
  skills: [
    { key: "name", label: "Nama skill", type: "text" },
    { key: "category_id", label: "Kategori", type: "select" },
    { key: "level", label: "Level (1–5)", type: "number" },
    { key: "sort_order", label: "Urutan", type: "number" },
  ],
  sosial: [
    {
      key: "platform",
      label: "Platform",
      type: "select",
      options: [
        { value: "github", label: "GitHub" },
        { value: "instagram", label: "Instagram" },
        { value: "linkedin", label: "LinkedIn" },
        { value: "twitter", label: "Twitter" },
        { value: "website", label: "Website" },
      ],
    },
    { key: "label", label: "Label", type: "text" },
    { key: "url", label: "URL", type: "text" },
    { key: "is_visible", label: "Tampilkan", type: "checkbox" },
    { key: "sort_order", label: "Urutan", type: "number" },
  ],
  pengalaman: [
    {
      key: "kind",
      label: "Jenis",
      type: "select",
      options: [
        { value: "work", label: "Pekerjaan" },
        { value: "education", label: "Pendidikan" },
        { value: "other", label: "Lainnya" },
      ],
    },
    { key: "title", label: "Judul", type: "text" },
    { key: "organization", label: "Organisasi", type: "text" },
    { key: "location", label: "Lokasi", type: "text" },
    { key: "description", label: "Deskripsi", type: "textarea" },
    { key: "start_date", label: "Mulai", type: "date" },
    { key: "end_date", label: "Selesai", type: "date" },
    { key: "is_current", label: "Masih berjalan", type: "checkbox" },
    { key: "is_published", label: "Dipublikasikan", type: "checkbox" },
    { key: "sort_order", label: "Urutan", type: "number" },
  ],
  situs: [
    { key: "site_title", label: "Judul situs", type: "text" },
    { key: "site_subtitle", label: "Subjudul", type: "text" },
    { key: "wallpaper_url", label: "Wallpaper kustom", type: "file", bucket: "portfolio-media", folder: "wallpaper" },
    { key: "accent_color", label: "Warna aksen", type: "text" },
    { key: "footer_text", label: "Teks footer", type: "text" },
  ],
};

function rowLabel(r: Row): string {
  return String(
    r.title ?? r.name ?? r.full_name ?? r.site_title ?? r.label ?? r.email ?? r.id ?? "",
  );
}

function fieldValue(f: FieldDef, r: Row): string {
  const v = r[f.key];
  if (Array.isArray(v)) return v.join(", ");
  if (v === null || v === undefined) return "";
  return String(v);
}

export function AdminView({
  sb,
  onClose,
  onLogout,
  toast,
  reload,
}: {
  sb: SupabaseClient;
  onClose: () => void;
  onLogout: () => void;
  toast: (m: string) => void;
  reload: () => Promise<void>;
}) {
  const [tab, setTab] = useState("profil");
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [extraImages, setExtraImages] = useState("");
  const [skillRows, setSkillRows] = useState<Row[]>([]);
  const [editingSkill, setEditingSkill] = useState<Row | null>(null);

  const table = TABS.find((t) => t.id === tab)?.table ?? null;

  async function load() {
    if (!table) return;
    setLoading(true);
    const q = sb.from(table).select("*");
    const { data, error } = await (table === "profiles" || table === "site_settings"
      ? q.eq("id", 1)
      : q.order("sort_order", { ascending: true }));
    if (error) toast(`Gagal memuat: ${error.message}`);
    setRows((data ?? []) as Row[]);
    if (tab === "skill") {
      const s = await sb.from("skills").select("*").order("sort_order", { ascending: true });
      setSkillRows((s.data ?? []) as Row[]);
    }
    setLoading(false);
  }
  useEffect(() => {
    setEditing(null);
    setEditingSkill(null);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  function openEdit(r: Row, fresh: boolean) {
    setEditing(r);
    setIsNew(fresh);
    if (tab === "proyek" && r.id) {
      try {
        const saved = JSON.parse(
          localStorage.getItem(`pm_project_images_${r.id}`) || "[]",
        ) as string[];
        setExtraImages(saved.join("\n"));
      } catch {
        setExtraImages("");
      }
    } else {
      setExtraImages("");
    }
  }

  async function saveRow(values: Row) {
    if (!table) return;
    const payload: Row = { ...values };
    for (const f of FIELDS[tab === "skill" ? "skill_categories" : tab] ?? []) {
      if (f.type === "number") payload[f.key] = Number(payload[f.key] ?? 0);
      if ((f.key === "tech_stack" || f.key === "tags") && typeof payload[f.key] === "string") {
        payload[f.key] = (payload[f.key] as string)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }
    let err;
    if (isNew) {
      const { id, ...rest } = payload;
      void id;
      ({ error: err } = await sb.from(table).insert(rest));
    } else {
      const { id, ...rest } = payload;
      ({ error: err } = await sb.from(table).update(rest).eq("id", id));
    }
    if (err) {
      toast(`Gagal menyimpan: ${err.message}`);
      return;
    }
    if (tab === "proyek" && payload.id) {
      const list = extraImages
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      localStorage.setItem(
        `pm_project_images_${payload.id}`,
        JSON.stringify(list),
      );
    }
    toast("Tersimpan.");
    setEditing(null);
    await load();
    await reload();
  }

  async function deleteRow(r: Row) {
    if (!table) return;
    if (!window.confirm(`Hapus "${rowLabel(r)}"?`)) return;
    const { error } = await sb.from(table).delete().eq("id", r.id);
    if (error) toast(`Gagal menghapus: ${error.message}`);
    else {
      if (tab === "proyek") localStorage.removeItem(`pm_project_images_${r.id}`);
      await load();
      await reload();
    }
  }

  const single = tab === "profil" || tab === "situs";
  const fields = FIELDS[tab] ?? [];
  const categories = rows;

  return (
    <div className="admin-view">
      <div className="admin-shell">
        <div className="admin-top">
          <span style={{ fontSize: 20 }}>🔒</span>
          <h1>Admin Portofolio</h1>
          <span className={`status-pill ${isSupabaseConfigured() ? "on" : "off"}`}>
            Supabase: {isSupabaseConfigured() ? "terhubung" : "belum dikonfigurasi"}
          </span>
          <button className="btn small" onClick={() => { load(); reload(); }}>
            Muat Ulang Data
          </button>
          <button className="btn small danger" onClick={onLogout}>
            Keluar
          </button>
          <button className="btn small" onClick={onClose}>
            Tutup ×
          </button>
        </div>
        <div className="admin-body">
          <aside className="admin-side">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`side-item${tab === t.id ? " active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </aside>
          <main className="admin-main">
            {tab === "koneksi" ? (
              <div>
                <h2>Koneksi Supabase</h2>
                <p>
                  Project URL:{" "}
                  <code>https://ubfabbgpsalmbiwsecft.supabase.co</code>
                </p>
                <p>
                  Status:{" "}
                  {isSupabaseConfigured()
                    ? "terhubung — data dibaca live dari Supabase."
                    : "belum dikonfigurasi — situs memakai snapshot lokal."}
                </p>
                <p className="muted">
                  Anon key dimasukkan saat login dan hanya tersimpan di
                  session tab browser ini — hilang saat tab ditutup. Key
                  tidak tertulis di repo, tidak ada di kode web yang dibagikan
                  ke pengunjung, dan tidak disimpan di Vercel. Keluar dari
                  Admin akan menghapus key dari sesi ini. Jangan pernah
                  memasukkan service_role key di sini.
                </p>
              </div>
            ) : editing ? (
              <EditForm
                fields={fields}
                initial={editing}
                sb={sb}
                onSave={saveRow}
                onCancel={() => setEditing(null)}
                extra={
                  tab === "proyek" ? (
                    <div className="field">
                      <label>Gambar pendukung (1 URL per baris, maks 3)</label>
                      <textarea
                        className="input"
                        rows={3}
                        value={extraImages}
                        onChange={(e) => setExtraImages(e.target.value)}
                        placeholder={"https://…/gambar-2.png\nhttps://…/gambar-3.png"}
                      />
                    </div>
                  ) : undefined
                }
              />
            ) : (
              <div>
                <div className="admin-list-head">
                  <h2>{TABS.find((t) => t.id === tab)?.label}</h2>
                  {!single && tab !== "pesan" && (
                    <button
                      className="btn primary small"
                      onClick={() => openEdit({}, true)}
                    >
                      + Tambah Baru
                    </button>
                  )}
                </div>
                {loading && <p className="muted">Memuat…</p>}
                {tab === "pesan" ? (
                  <div className="msg-list">
                    {rows.map((r) => (
                      <div key={String(r.id)} className="msg-card">
                        <b>{String(r.name ?? "")}</b> · {String(r.email ?? "")}
                        <span className="muted">
                          {" "}
                          {r.created_at ? fmtDate(String(r.created_at)) : ""}
                        </span>
                        <p>{String(r.message ?? "")}</p>
                        <button
                          className="btn small"
                          onClick={async () => {
                            await sb
                              .from("contact_messages")
                              .update({ is_read: !r.is_read })
                              .eq("id", r.id);
                            load();
                          }}
                        >
                          {r.is_read ? "Tandai belum dibaca" : "Tandai dibaca"}
                        </button>{" "}
                        <button
                          className="btn small danger"
                          onClick={() => deleteRow(r)}
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                    {rows.length === 0 && <p className="muted">Belum ada pesan.</p>}
                  </div>
                ) : (
                  <div className="row-list">
                    {rows.map((r) => (
                      <div key={String(r.id)} className="row-item">
                        <span>{rowLabel(r)}</span>
                        <span>
                          <button className="btn small" onClick={() => openEdit(r, false)}>
                            Ubah
                          </button>{" "}
                          {!single && (
                            <button
                              className="btn small danger"
                              onClick={() => deleteRow(r)}
                            >
                              Hapus
                            </button>
                          )}
                        </span>
                      </div>
                    ))}
                    {rows.length === 0 && <p className="muted">Belum ada data.</p>}
                  </div>
                )}
                {tab === "skill" && (
                  <div className="skill-sub">
                    <h3>Skills</h3>
                    {editingSkill ? (
                      <EditForm
                        fields={FIELDS.skills.map((f) =>
                          f.key === "category_id"
                            ? {
                                ...f,
                                options: categories.map((c) => ({
                                  value: String(c.id),
                                  label: String(c.name),
                                })),
                              }
                            : f,
                        )}
                        initial={editingSkill}
                        sb={sb}
                        onSave={async (v) => {
                          const payload: Row = { ...v };
                          payload.level = Number(payload.level ?? 0);
                          payload.sort_order = Number(payload.sort_order ?? 0);
                          let err;
                          if (!payload.id) {
                            const { id, ...rest } = payload;
                            void id;
                            ({ error: err } = await sb.from("skills").insert(rest));
                          } else {
                            const { id, ...rest } = payload;
                            ({ error: err } = await sb.from("skills").update(rest).eq("id", id));
                          }
                          if (err) toast(`Gagal menyimpan: ${err.message}`);
                          else {
                            toast("Tersimpan.");
                            setEditingSkill(null);
                            load();
                            reload();
                          }
                        }}
                        onCancel={() => setEditingSkill(null)}
                      />
                    ) : (
                      <div className="row-list">
                        {skillRows.map((r) => (
                          <div key={String(r.id)} className="row-item">
                            <span>
                              {String(r.name)} ·{" "}
                              {String(
                                categories.find((c) => String(c.id) === String(r.category_id))
                                  ?.name ?? "",
                              )}
                            </span>
                            <span>
                              <button
                                className="btn small"
                                onClick={() => setEditingSkill(r)}
                              >
                                Ubah
                              </button>{" "}
                              <button
                                className="btn small danger"
                                onClick={async () => {
                                  if (!window.confirm(`Hapus "${String(r.name)}"?`)) return;
                                  await sb.from("skills").delete().eq("id", r.id);
                                  load();
                                  reload();
                                }}
                              >
                                Hapus
                              </button>
                            </span>
                          </div>
                        ))}
                        <button
                          className="btn primary small"
                          onClick={() => setEditingSkill({})}
                        >
                          + Tambah Skill
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function EditForm({
  fields,
  initial,
  sb,
  onSave,
  onCancel,
  extra,
}: {
  fields: FieldDef[];
  initial: Row;
  sb: SupabaseClient;
  onSave: (v: Row) => void;
  onCancel: () => void;
  extra?: React.ReactNode;
}) {
  const [values, setValues] = useState<Row>(() => {
    const v: Row = { ...initial };
    for (const f of fields) {
      if (v[f.key] === undefined) v[f.key] = f.type === "checkbox" ? false : "";
      if (f.type === "date" && typeof v[f.key] === "string") {
        v[f.key] = (v[f.key] as string).slice(0, 10);
      }
    }
    return v;
  });
  const [uploading, setUploading] = useState("");
  function set(k: string, val: unknown) {
    setValues((prev) => ({ ...prev, [k]: val }));
  }
  async function onFile(f: FieldDef, file: File) {
    if (!f.bucket) return;
    setUploading(f.key);
    try {
      const path = `${f.folder ?? "misc"}/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
      const url = await uploadFile(sb, f.bucket, path, file);
      set(f.key, url);
    } catch (e) {
      alert(`Upload gagal: ${e instanceof Error ? e.message : e}`);
    } finally {
      setUploading("");
    }
  }
  return (
    <form
      className="edit-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(values);
      }}
    >
      {fields.map((f) => (
        <div className="field" key={f.key}>
          <label>{f.label}</label>
          {f.type === "textarea" ? (
            <textarea
              className="input"
              rows={4}
              value={fieldValue(f, values)}
              onChange={(e) => set(f.key, e.target.value)}
            />
          ) : f.type === "checkbox" ? (
            <input
              type="checkbox"
              checked={!!values[f.key]}
              onChange={(e) => set(f.key, e.target.checked)}
            />
          ) : f.type === "select" ? (
            <select
              className="input"
              value={fieldValue(f, values)}
              onChange={(e) => set(f.key, e.target.value)}
            >
              <option value="">— pilih —</option>
              {(f.options ?? []).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : f.type === "file" ? (
            <div>
              <input
                className="input"
                value={fieldValue(f, values)}
                onChange={(e) => set(f.key, e.target.value)}
                placeholder="https://… atau unggah file di bawah"
              />
              <input
                type="file"
                accept={f.key.includes("resume") ? "application/pdf" : "image/*"}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void onFile(f, file);
                }}
              />
              {uploading === f.key && <span className="muted">Mengunggah…</span>}
            </div>
          ) : (
            <input
              className="input"
              type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
              value={fieldValue(f, values)}
              onChange={(e) => set(f.key, e.target.value)}
            />
          )}
        </div>
      ))}
      {extra}
      <div className="readme-actions">
        <button className="btn primary" type="submit">
          Simpan
        </button>
        <button className="btn" type="button" onClick={onCancel}>
          Batal
        </button>
      </div>
    </form>
  );
}
