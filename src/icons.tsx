// Ikon SVG bergaya macOS — digambar sesuai spesifikasi artifact.
// Folder biru: back #5ec2f7→#2f9be8, front #8fd8fb→#4db2f0, highlight atas pucat.
// Finder: belah biru/putih dengan senyum. Safari: kompas putih, jarum merah.
// Photos: pinwheel 8 warna. Spotify: hijau #1db954, busur gelap.
import type { CSSProperties } from "react";

const PINWHEEL = [
  "#ff9f0a", "#ffd60a", "#30d158", "#64d2ff",
  "#0a84ff", "#bf5af2", "#ff375f", "#ff6482",
];

export function AppleLogo({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff" aria-label="Apple">
      <path d="M17.05 12.54c-.03-2.9 2.37-4.29 2.48-4.36-1.35-1.98-3.46-2.25-4.21-2.28-1.79-.18-3.5 1.06-4.4 1.06-.91 0-2.31-1.03-3.8-1-1.95.03-3.75 1.14-4.76 2.88-2.03 3.53-.52 8.75 1.46 11.62.97 1.4 2.12 2.97 3.63 2.91 1.46-.06 2.01-.94 3.77-.94s2.26.94 3.8.91c1.57-.03 2.57-1.42 3.53-2.83 1.11-1.62 1.57-3.19 1.6-3.27-.04-.02-3.07-1.18-3.1-4.7zM14.14 4.06c.8-.97 1.34-2.32 1.19-3.66-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.63z" />
    </svg>
  );
}

export function WifiIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
      <path d="M2.5 9a15 15 0 0 1 19 0" />
      <path d="M5.5 12.5a10.5 10.5 0 0 1 13 0" />
      <path d="M8.6 16a6 6 0 0 1 6.8 0" />
      <circle cx="12" cy="19" r="1.4" fill="#fff" stroke="none" />
    </svg>
  );
}

export function SearchIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5 21 21" />
    </svg>
  );
}

export function UserCircleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="9.5" r="3" fill="#fff" stroke="none" />
      <path d="M5.5 19c1.2-2.6 3.6-4 6.5-4s5.3 1.4 6.5 4" fill="none" />
    </svg>
  );
}

export function BatteryIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 14" fill="none">
      <rect x="0.5" y="1.5" width="22" height="11" rx="3" stroke="#fff" strokeOpacity="0.6" />
      <rect x="2.5" y="3.5" width="18" height="7" rx="1.5" fill="#fff" />
      <path d="M24.5 5v4a2 2 0 0 0 0-4z" fill="#fff" fillOpacity="0.6" />
    </svg>
  );
}

export function PinIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#0a84ff">
      <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
    </svg>
  );
}

// --- Ikon aplikasi (kotak membulat, ukuran mengikuti container) -----------
export function FinderIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="finderBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#57c7f7" />
          <stop offset="1" stopColor="#1b8fe0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#finderBlue)" />
      <path d="M32 2h14a14 14 0 0 1 14 14v32a14 14 0 0 1-14 14H32z" fill="#fff" />
      <path d="M32 2h14a14 14 0 0 1 14 14v32a14 14 0 0 1-14 14H32z" fill="#fff" opacity="0.0" />
      <path d="M32 6v52" stroke="#1b8fe0" strokeWidth="1.6" opacity="0.55" />
      <circle cx="23" cy="26" r="3.4" fill="#0b3d66" />
      <circle cx="41" cy="26" r="3.4" fill="#0b3d66" />
      <path d="M22 40q10 8 20 0" fill="none" stroke="#0b3d66" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SafariIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <circle cx="32" cy="32" r="30" fill="#fff" />
      <circle cx="32" cy="32" r="29" fill="none" stroke="#d7d7db" strokeWidth="1" />
      <g stroke="#8e8e93" strokeWidth="1.4">
        <path d="M32 6v6M32 52v6M6 32h6M52 32h6" />
      </g>
      <path d="M32 32 44 16 36 36z" fill="#ff3b30" />
      <path d="M32 32 20 48 28 28z" fill="#8e8e93" />
      <circle cx="32" cy="32" r="2.6" fill="#fff" stroke="#8e8e93" strokeWidth="0.8" />
    </svg>
  );
}

export function SnakeIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="snakeGreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ed957" />
          <stop offset="1" stopColor="#2e9e44" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#snakeGreen)" />
      <path d="M12 42q10-16 20-8t20-8" fill="none" stroke="#123f1e" strokeWidth="5" strokeLinecap="round" />
      <circle cx="46" cy="24" r="4.4" fill="#ff3b30" />
      <path d="M46 19q1.5-3 4-3" stroke="#2e9e44" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function TicTacToeIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#2c2c2e" />
      <g stroke="#55555a" strokeWidth="2.4">
        <path d="M24 12v40M40 12v40M12 24h40M12 40h40" />
      </g>
      <g stroke="#0a84ff" strokeWidth="4" strokeLinecap="round">
        <path d="M15 15l6 6M21 15l-6 6" />
      </g>
      <g fill="none" stroke="#ff9f0a" strokeWidth="4">
        <circle cx="48" cy="16" r="4.4" />
        <circle cx="16" cy="48" r="4.4" />
      </g>
    </svg>
  );
}

export function PhotosIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#fff" />
      <g transform="translate(32 32)">
        {PINWHEEL.map((c, i) => {
          const a = (i * 45 * Math.PI) / 180;
          const x = Math.cos(a) * 11;
          const y = Math.sin(a) * 11;
          return (
            <ellipse
              key={c}
              cx={x}
              cy={y}
              rx="6.4"
              ry="11"
              fill={c}
              opacity="0.85"
              transform={`rotate(${i * 45} ${x} ${y})`}
            />
          );
        })}
      </g>
    </svg>
  );
}

export function ContactIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="contactTan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c8a165" />
          <stop offset="1" stopColor="#9a743f" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#contactTan)" />
      <circle cx="32" cy="26" r="9" fill="#f5e9d5" />
      <path d="M14 52c2-10 9-15 18-15s16 5 18 15" fill="#f5e9d5" />
    </svg>
  );
}

export function TerminalIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#111116" />
      <text x="12" y="42" fontFamily="ui-monospace, Menlo, monospace" fontSize="24" fontWeight="700" fill="#30d158">&gt;_</text>
    </svg>
  );
}

export function SpotifyIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <rect x="2" y="2" width="60" height="60" rx="30" fill="#1db954" />
      <g fill="none" stroke="#0b3d1e" strokeWidth="4.6" strokeLinecap="round">
        <path d="M18 26q14-4 28 2" />
        <path d="M19 35q12-3.4 24 1.6" />
        <path d="M20 44q10-2.6 20 1.2" />
      </g>
    </svg>
  );
}

export function TrashIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <g fill="none" stroke="#c7c7cc" strokeWidth="3" strokeLinecap="round">
        <path d="M18 20h28" />
        <path d="M26 20v-4h12v4" />
        <path d="M22 20l2 26a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4l2-26" />
        <path d="M28 26v18M36 26v18" />
      </g>
    </svg>
  );
}

export function FolderIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="folderBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5ec2f7" />
          <stop offset="1" stopColor="#2f9be8" />
        </linearGradient>
        <linearGradient id="folderFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd8fb" />
          <stop offset="1" stopColor="#4db2f0" />
        </linearGradient>
      </defs>
      <path d="M6 14a6 6 0 0 1 6-6h12l6 8h22a6 6 0 0 1 6 6v4H6z" fill="url(#folderBack)" />
      <rect x="6" y="16" width="52" height="36" rx="6" fill="url(#folderFront)" />
      <rect x="6" y="16" width="52" height="8" rx="4" fill="#fff" opacity="0.35" />
    </svg>
  );
}

export function DocIcon({ red = false }: { red?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <rect x="2" y="2" width="60" height="60" rx="12" fill="#2c2c2e" />
      <path
        d="M24 12h12l10 10v26a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z"
        fill={red ? "#ff453a" : "#fff"}
      />
      <path d="M36 12v10h10" fill={red ? "#ff453a" : "#fff"} opacity="0.85" />
      <g stroke={red ? "#fff" : "#2c2c2e"} strokeWidth="2.4" strokeLinecap="round">
        <path d="M26 32h14M26 39h14" />
      </g>
    </svg>
  );
}

export function EnvelopeIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="envBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5ec2f7" />
          <stop offset="1" stopColor="#0a64d8" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#envBlue)" />
      <rect x="14" y="22" width="36" height="24" rx="4" fill="#fff" />
      <path d="M16 25l16 10 16-10" fill="none" stroke="#0a64d8" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function GithubIcon() {
  return (
    <svg viewBox="0 0 64 64" style={{ width: "100%", height: "100%", display: "block" }}>
      <rect x="2" y="2" width="60" height="60" rx="15" fill="#181717" />
      <path
        fill="#fff"
        transform="translate(11,11) scale(1.75)"
        d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
      />
    </svg>
  );
}

export function AppIcon({ app, style }: { app: string; style?: CSSProperties }) {
  const wrap = (el: React.ReactNode) => (
    <div style={{ width: "100%", height: "100%", ...style }}>{el}</div>
  );
  switch (app) {
    case "finder": return wrap(<FinderIcon />);
    case "safari": return wrap(<SafariIcon />);
    case "snake": return wrap(<SnakeIcon />);
    case "tictactoe": return wrap(<TicTacToeIcon />);
    case "gallery": return wrap(<PhotosIcon />);
    case "contact": return wrap(<ContactIcon />);
    case "terminal": return wrap(<TerminalIcon />);
    case "spotify": return wrap(<SpotifyIcon />);
    case "github": return wrap(<GithubIcon />);
    case "trash": return wrap(<TrashIcon />);
    case "folder": return wrap(<FolderIcon />);
    case "doc": return wrap(<DocIcon />);
    case "doc-red": return wrap(<DocIcon red />);
    case "envelope": return wrap(<EnvelopeIcon />);
    default: return wrap(<DocIcon />);
  }
}
