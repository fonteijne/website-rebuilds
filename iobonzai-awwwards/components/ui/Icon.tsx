/**
 * Small stroke icon set (24px grid, 1.6 stroke, currentColor). Decorative by default.
 * Copied from site 1 (iobonzai); added: `chevron` (down; the Contents disclosure).
 * Arrows are always these SVGs: neither font subset has → ↗ ↓ glyphs.
 * Paths are drawn by hand in the style of the line icons on iobonzai.com.
 * `data-draw` paths are drawn by DrawIcons in the security section (pathLength="1" + strokeDashoffset).
 */
export type IconName =
  | "shield"
  | "eu"
  | "check"
  | "lock"
  | "eye"
  | "scale"
  | "arrow"
  | "arrow-down"
  | "phone"
  | "plus"
  | "menu"
  | "close"
  | "spark"
  | "plug"
  | "sliders"
  | "rocket"
  | "chat"
  | "grid"
  | "layers"
  | "mail"
  | "chevron";

const paths: Record<IconName, React.ReactNode> = {
  shield: (
    <>
      <path d="M12 3 4.5 6v5.6c0 4.6 3.1 8.2 7.5 9.4 4.4-1.2 7.5-4.8 7.5-9.4V6L12 3Z" />
      <path d="m8.8 12.2 2.2 2.2 4.4-4.6" data-draw />
    </>
  ),
  eu: (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x = 12 + Math.cos(a) * 7.5;
        const y = 12 + Math.sin(a) * 7.5;
        return <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="0.9" fill="currentColor" stroke="none" />;
      })}
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.3 12.3 2.6 2.6 5-5.2" data-draw />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" />
      <path d="M8.3 10.5V8a3.7 3.7 0 0 1 7.4 0v2.5" />
      <path d="M12 14.2v2.4" data-draw />
    </>
  ),
  eye: (
    <>
      <path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z" />
      <circle cx="12" cy="12" r="2.8" data-draw />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16M7 20h10M5 7h14" />
      <path d="m5 7-2.5 6a2.8 2.8 0 0 0 5 0L5 7Zm14 0-2.5 6a2.8 2.8 0 0 0 5 0L19 7Z" data-draw />
    </>
  ),
  arrow: <path d="M5 12h13m-5-5.5L18.5 12 13 17.5" />,
  "arrow-down": <path d="M12 5v13m-5.5-5L12 18.5 17.5 13" />,
  phone: (
    <path d="M6.6 3.8h2.6l1.4 4-1.9 1.3a10.8 10.8 0 0 0 6.2 6.2l1.3-1.9 4 1.4v2.6a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.6 6a2 2 0 0 1 2-2.2Z" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  spark: <path d="M12 3.5 13.9 10l6.6 2-6.6 2L12 20.5 10.1 14 3.5 12l6.6-2L12 3.5Z" />,
  plug: (
    <>
      <path d="M9 3v4m6-4v4M7 7h10v3.5a5 5 0 0 1-10 0V7Z" />
      <path d="M12 15.5V21" />
    </>
  ),
  sliders: (
    <>
      <path d="M5 6h8m4 0h2M5 12h2m4 0h8M5 18h10m4 0h0" />
      <circle cx="15" cy="6" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  rocket: (
    <>
      <path d="M14.5 4.5c3.2-.9 5.2 1.1 4.6 4.6-.6 3.6-4.6 7-7.6 8.4l-4-4c1.4-3 4.8-7 7-9Z" />
      <path d="m7.5 13.5-3 1 3 3 1 3 1-3M15 9.5h.01" />
    </>
  ),
  chat: <path d="M5 5.5h14v10H10l-4.5 3.5v-3.5H5v-10Z" />,
  grid: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
    </>
  ),
  layers: (
    <>
      <path d="m12 4 8.5 4.5L12 13 3.5 8.5 12 4Z" />
      <path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  chevron: <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />,
};

type Props = {
  name: IconName;
  className?: string;
  /** Accessible label; omit for decorative icons. */
  title?: string;
  strokeWidth?: number;
};

export default function Icon({ name, className = "size-5", title, strokeWidth = 1.6 }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {paths[name]}
    </svg>
  );
}
