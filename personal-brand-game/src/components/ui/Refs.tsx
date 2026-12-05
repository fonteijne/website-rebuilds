import { focusLog, logAnchor } from '../../lib/logFocus';

/** "Logboek #12 · #14": links that jump to (and open) the log entries a statement is based on. */
export default function Refs({ refs, className = '', tone = 'light' }: { refs: number[]; className?: string; tone?: 'light' | 'dark' }) {
  if (!refs.length) return null;
  const color = tone === 'dark' ? 'text-night-mute hover:text-night-text' : 'text-ink-3 hover:text-ink';
  return (
    <p className={`text-[0.8125rem] ${color} ${className}`}>
      <span className="sr-only">Gebaseerd op logboek-items </span>
      <span aria-hidden="true">Logboek </span>
      {refs.map((n, i) => (
        <span key={n}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <a
            href={`#${logAnchor(n)}`}
            className="ref-link"
            onClick={(e) => {
              e.preventDefault();
              focusLog(n);
            }}
          >
            #{n}
          </a>
        </span>
      ))}
    </p>
  );
}
