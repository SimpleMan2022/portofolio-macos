// Desktop macOS — shell: wallpaper, menu bar, hero, ikon desktop, Dock,
// window manager (drag, cascade +26px, minimize/maximize, animasi 0.22s).
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  SNAPSHOT,
  clearSessionAnonKey,
  createSupabaseClient,
  loadLiveData,
  type PortfolioData,
} from "./data";
import {
  AdminView,
  ContactApp,
  FinderApp,
  GalleryApp,
  LoginView,
  ReadmeApp,
  ResumeApp,
  SafariApp,
  SnakeApp,
  SpotifyApp,
  TerminalApp,
  TicTacToeApp,
  type AppCtx,
} from "./apps";
import {
  AppIcon,
  AppleLogo,
  BatteryIcon,
  SearchIcon,
  UserCircleIcon,
  WifiIcon,
} from "./icons";

type WinState = {
  key: string;
  appId: string;
  param?: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
};

const WIN_DEFAULTS: Record<string, { w: number; h: number; title: string }> = {
  readme: { w: 560, h: 600, title: "README.md" },
  finder: { w: 880, h: 580, title: "Finder" },
  safari: { w: 920, h: 600, title: "Safari" },
  gallery: { w: 920, h: 600, title: "Gallery" },
  contact: { w: 720, h: 580, title: "Contact" },
  resume: { w: 840, h: 640, title: "Resume" },
  spotify: { w: 680, h: 720, title: "Spotify" },
  terminal: { w: 700, h: 460, title: "Terminal" },
  snake: { w: 430, h: 560, title: "Snake" },
  tictactoe: { w: 400, h: 520, title: "Tic Tac Toe" },
};

const DOCK_APPS: { id: string; name: string; tip: string; external?: string }[] = [
  { id: "finder", name: "Finder", tip: "Finder · Portfolio" },
  { id: "safari", name: "Safari", tip: "Safari · Articles" },
  { id: "snake", name: "Snake", tip: "Snake" },
  { id: "tictactoe", name: "Tic Tac Toe", tip: "Tic Tac Toe" },
  { id: "gallery", name: "Gallery", tip: "Gallery · Photos" },
  { id: "contact", name: "Contact", tip: "Contact" },
  { id: "terminal", name: "Terminal", tip: "Terminal · Skills" },
  { id: "spotify", name: "Spotify", tip: "Spotify" },
  { id: "github", name: "GitHub", tip: "GitHub · SimpleMan2022", external: "https://github.com/SimpleMan2022" },
];

const DESKTOP_ICONS = [
  { id: "readme", name: "README.md", icon: "doc" },
  { id: "finder", name: "About Me", icon: "folder", param: "about" },
  { id: "finder", name: "Projects", icon: "folder", param: "projects" },
  { id: "safari", name: "Blog", icon: "safari" },
  { id: "gallery", name: "Gallery", icon: "gallery" },
  { id: "contact", name: "Contact", icon: "envelope" },
  { id: "resume", name: "Resume.pdf", icon: "doc-red" },
  { id: "spotify", name: "Spotify", icon: "spotify" },
];

function useClock(): string {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const date = now.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const time = now
    .toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    .replace(":", ".");
  return `${date}  ${time}`;
}

function Wallpaper() {
  return (
    <div className="wallpaper" aria-hidden="true">
      <svg
        className="wallpaper-waves"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-80 520 C 300 380, 620 640, 980 480 S 1420 380, 1560 520 L 1560 900 L -80 900 Z"
          fill="#7c3aed"
          opacity="0.4"
        />
        <path
          d="M-80 600 C 340 470, 700 700, 1040 540 S 1440 470, 1560 600 L 1560 760 L -80 760 Z"
          fill="#38bdf8"
          opacity="0.28"
        />
        <path
          d="M-80 640 C 360 540, 760 700, 1100 600 S 1460 540, 1560 640 L 1560 730 L -80 730 Z"
          fill="#ff9f0a"
          opacity="0.22"
        />
        <path
          d="M-80 430 C 320 330, 640 500, 1000 380 S 1420 330, 1560 430 L 1560 520 L -80 520 Z"
          fill="#93c5fd"
          opacity="0.12"
        />
        <path
          d="M-80 470 C 340 380, 680 540, 1020 420 S 1420 380, 1560 470 L 1560 560 L -80 560 Z"
          fill="#f0abfc"
          opacity="0.1"
        />
      </svg>
    </div>
  );
}

function Window({
  win,
  children,
  onClose,
  onMin,
  onMax,
  onFocus,
  onDrag,
}: {
  win: WinState;
  children: ReactNode;
  onClose: () => void;
  onMin: () => void;
  onMax: () => void;
  onFocus: () => void;
  onDrag: (dx: number, dy: number) => void;
}) {
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest(".traffic button")) return;
    dragRef.current = { x: e.clientX, y: e.clientY };
    onFocus();
    const move = (ev: PointerEvent) => {
      if (!dragRef.current) return;
      onDrag(ev.clientX - dragRef.current.x, ev.clientY - dragRef.current.y);
      dragRef.current = { x: ev.clientX, y: ev.clientY };
    };
    const up = () => {
      dragRef.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
  return (
    <section
      className={`window${win.maximized ? " maximized" : ""}`}
      style={{
        left: win.maximized ? 0 : win.x,
        top: win.maximized ? 32 : win.y,
        width: win.maximized ? "100%" : win.w,
        height: win.maximized ? "calc(100% - 32px)" : win.h,
        zIndex: win.z,
        display: win.minimized ? "none" : "flex",
      }}
      onPointerDown={onFocus}
      data-key={win.key}
      data-app={win.appId}
    >
      <div className="titlebar" onPointerDown={onPointerDown}>
        <div className="traffic">
          <button className="tl close" title="Tutup" onClick={onClose} aria-label="Tutup" />
          <button className="tl min" title="Minimize" onClick={onMin} aria-label="Minimize" />
          <button className="tl max" title="Maximize" onClick={onMax} aria-label="Maximize" />
        </div>
        <div className="win-title">{win.title}</div>
        <div className="win-spacer" />
      </div>
      <div className="window-body">{children}</div>
    </section>
  );
}

export default function App() {
  const [data, setData] = useState<PortfolioData>(SNAPSHOT);
  const [live, setLive] = useState(false);
  const [sb, setSb] = useState<SupabaseClient | null>(() =>
    createSupabaseClient()
  );
  const [wins, setWins] = useState<WinState[]>([]);
  const zRef = useRef(100);
  const [toast, setToast] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [bounce, setBounce] = useState<string | null>(null);
  const clock = useClock();
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3500);
  }, []);

  const reload = useCallback(async () => {
    if (!sb) {
      setData(SNAPSHOT);
      setLive(false);
      return;
    }
    try {
      const d = await loadLiveData(sb);
      setData(d);
      setLive(true);
    } catch (e) {
      console.warn("Gagal baca Supabase, pakai snapshot:", e);
      setData(SNAPSHOT);
      setLive(false);
    }
  }, [sb]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const openApp = useCallback((appId: string, param?: string) => {
    setWins((prev) => {
      const existing = prev.find(
        (w) => w.appId === appId && (w.param ?? "") === (param ?? ""),
      );
      if (existing) {
        zRef.current += 1;
        return prev.map((w) =>
          w.key === existing.key
            ? { ...w, minimized: false, z: zRef.current }
            : w,
        );
      }
      const def = WIN_DEFAULTS[appId] ?? { w: 700, h: 500, title: appId };
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cascade = 26 + prev.length * 26;
      const x = Math.max(
        8,
        Math.min((vw - def.w) / 2 + cascade, vw - def.w - 8),
      );
      const y = Math.max(40, Math.min(64 + cascade, vh - def.h - 90));
      zRef.current += 1;
      setBounce(appId);
      window.setTimeout(() => setBounce((b) => (b === appId ? null : b)), 450);
      return [
        ...prev,
        {
          key: `${appId}-${Date.now()}`,
          appId,
          param,
          title: def.title,
          x,
          y,
          w: Math.min(def.w, vw - 16),
          h: Math.min(def.h, vh - 120),
          z: zRef.current,
          minimized: false,
          maximized: false,
        },
      ];
    });
  }, []);

  // README terbuka di SETIAP load — seperti artifact (tanpa gate kunjungan
  // pertama / localStorage).
  useEffect(() => {
    openApp("readme");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hash #/login membuka halaman login Admin.
  useEffect(() => {
    const check = () => {
      if (window.location.hash === "#/login") setLoginOpen(true);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  const closeWin = (key: string) =>
    setWins((prev) => prev.filter((w) => w.key !== key));
  const focusWin = (key: string) => {
    zRef.current += 1;
    const z = zRef.current;
    setWins((prev) => prev.map((w) => (w.key === key ? { ...w, z } : w)));
  };

  const ctx: AppCtx = {
    data,
    live,
    openApp,
    sb,
    reload,
    toast: showToast,
    onLogin: () => setLoginOpen(true),
  };

  function renderAppContent(w: WinState) {
    switch (w.appId) {
      case "readme":
        return <ReadmeApp {...ctx} />;
      case "finder":
        return <FinderApp {...ctx} param={w.param} />;
      case "safari":
        return <SafariApp {...ctx} />;
      case "gallery":
        return <GalleryApp {...ctx} />;
      case "contact":
        return <ContactApp {...ctx} />;
      case "resume":
        return <ResumeApp {...ctx} />;
      case "spotify":
        return <SpotifyApp {...ctx} />;
      case "terminal":
        return <TerminalApp {...ctx} />;
      case "snake":
        return <SnakeApp />;
      case "tictactoe":
        return <TicTacToeApp />;
      default:
        return null;
    }
  }

  const openIds = new Set(wins.filter((w) => !w.minimized).map((w) => w.appId));

  return (
    <div id="desktop">
      <Wallpaper />
      <header id="menubar">
        <div className="mb-left">
          <span className="mb-apple">
            <AppleLogo />
          </span>
          <span className="mb-title">Adit Nugroho Portfolio</span>
          <button className="mb-nav" onClick={() => openApp("finder", "projects")}>Projects</button>
          <button className="mb-nav mb-nav-contact" onClick={() => openApp("contact")}>Contact</button>
          <button className="mb-nav mb-nav-resume" onClick={() => openApp("resume")}>Resume</button>
        </div>
        <div className="mb-right">
          <span className="mb-icon mb-hide-sm" title="Wi-Fi">
            <WifiIcon />
          </span>
          <button className="mb-icon" title="Cari" onClick={() => openApp("finder")}>
            <SearchIcon />
          </button>
          <span className="mb-icon mb-hide-sm" title="Profil">
            <UserCircleIcon />
          </span>
          <span className="mb-icon mb-hide-sm" title="Baterai">
            <BatteryIcon />
          </span>
          <span className="mb-clock">{clock}</span>
        </div>
      </header>

      <main className="hero">
        <h1>{data.profile.heroGreeting}</h1>
        <div className="hero-pill">
          {data.profile.headline} · {data.profile.availability}
        </div>
      </main>

      <nav className="desktop-icons" aria-label="Ikon desktop">
        {DESKTOP_ICONS.map((d) => (
          <button
            key={d.name}
            className="desktop-icon"
            onClick={() => openApp(d.id, d.param)}
          >
            <span className="di-glyph">
              <AppIcon app={d.icon} />
            </span>
            <span className="di-label">{d.name}</span>
          </button>
        ))}
      </nav>

      <div id="windows">
        {wins.map((w) => (
          <Window
            key={w.key}
            win={w}
            onClose={() => closeWin(w.key)}
            onMin={() =>
              setWins((prev) =>
                prev.map((x) => (x.key === w.key ? { ...x, minimized: true } : x)),
              )
            }
            onMax={() =>
              setWins((prev) =>
                prev.map((x) =>
                  x.key === w.key ? { ...x, maximized: !x.maximized } : x,
                ),
              )
            }
            onFocus={() => focusWin(w.key)}
            onDrag={(dx, dy) =>
              setWins((prev) =>
                prev.map((x) =>
                  x.key === w.key
                    ? {
                        ...x,
                        x: Math.max(-x.w + 120, Math.min(window.innerWidth - 80, x.x + dx)),
                        y: Math.max(32, Math.min(window.innerHeight - 60, x.y + dy)),
                      }
                    : x,
                ),
              )
            }
          >
            {renderAppContent(w)}
          </Window>
        ))}
      </div>

      <nav className="dock" aria-label="Dock">
        {DOCK_APPS.map((a) => (
          <button
            key={a.id}
            className={`dock-icon${bounce === a.id ? " bounce" : ""}`}
            data-tip={a.tip}
            onClick={() =>
              a.external
                ? window.open(a.external, "_blank", "noreferrer")
                : openApp(a.id)
            }
            onMouseMove={(e) => {
              const el = e.currentTarget;
              const r = el.getBoundingClientRect();
              const d = Math.abs(e.clientX - (r.left + r.width / 2));
              const s = Math.max(1, 1.45 - d / 220);
              el.style.setProperty("--mag", String(s));
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.setProperty("--mag", "1");
            }}
            aria-label={a.name}
          >
            <AppIcon app={a.id} />
            {openIds.has(a.id) && <span className="dock-dot" />}
          </button>
        ))}
        <span className="dock-sep" />
        <button
          className="dock-icon trash"
          data-tip="Trash · Archive"
          onClick={() => showToast("Trash kosong. Tidak ada file yang dihapus.")}
          aria-label="Trash"
        >
          <AppIcon app="trash" />
        </button>
      </nav>

      {loginOpen && (
        <LoginView
          sb={sb}
          onSuccess={() => {
            // Key sudah disimpan di session saat login; buat client-nya.
            setSb(createSupabaseClient());
            setLoginOpen(false);
            setAdminOpen(true);
          }}
          onClose={() => {
            setLoginOpen(false);
            if (window.location.hash === "#/login") {
              history.replaceState(null, "", window.location.pathname);
            }
          }}
        />
      )}
      {adminOpen && sb && (
        <AdminView
          sb={sb}
          onClose={() => setAdminOpen(false)}
          onLogout={async () => {
            await sb.auth.signOut();
            clearSessionAnonKey();
            setSb(null);
            setAdminOpen(false);
            showToast("Keluar dari Admin.");
          }}
          toast={showToast}
          reload={reload}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
