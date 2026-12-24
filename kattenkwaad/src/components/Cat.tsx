import { memo, type ReactNode } from 'react';

export type Mood = 'smug' | 'happy' | 'angry';

const INK = '#3b2417';
const HEAD =
  'M19 46 L17 15 Q18 7 25 11 L42 24 Q50 22 58 24 L75 11 Q82 7 83 15 L81 46 Q89 61 80 75 Q70 89 50 89 Q30 89 20 75 Q11 61 19 46Z';

interface Coat {
  fur: string;
  ear: string;
  eye: string;
  /** Tekening van de vacht; valt binnen de omtrek van de kop. */
  marks?: ReactNode;
  line?: string;
}

const stripes = (color: string) => (
  <g stroke={color} strokeWidth="6" strokeLinecap="round">
    <path d="M50 22v15M38 25l3 10M62 25l-3 10M12 60l11 2M13 71l10-1M88 60l-11 2M87 71l-10-1" />
  </g>
);

/** Elke gebiedskleur heeft een eigen kat. */
const COATS: Coat[] = [
  { fur: '#fff6e6', ear: '#f0a9a0', eye: '#4d7fa8' },
  { fur: '#51433f', ear: '#a87b74', eye: '#f3c64f', line: '#f8ecd8' },
  { fur: '#ea9a4e', ear: '#f7c9a8', eye: '#4c6b3c', marks: stripes('#c26a28') },
  {
    fur: '#fff6e6', ear: '#f0a9a0', eye: '#4c6b3c',
    marks: <><path d="M10 5h36q6 32-12 40-16 4-24-2z" fill="#ea9a4e" /><path d="M64 5h30v42q-20 4-26-12z" fill="#51433f" /></>,
  },
  { fur: '#a9a6a4', ear: '#efb9b2', eye: '#4c6b3c', marks: stripes('#75706e') },
  {
    fur: '#51433f', ear: '#a87b74', eye: '#f3c64f',
    marks: <path d="M50 38q-6 16-21 22-9 20 21 34 30-14 21-34-15-6-21-22z" fill="#fff6e6" />,
  },
  {
    fur: '#f3dfbf', ear: '#6b4a3a', eye: '#4d7fa8',
    marks: <><ellipse cx="50" cy="66" rx="23" ry="21" fill="#8a6350" /><path d="M10 5h26l-14 28-12 4zM90 5H64l14 28 12 4z" fill="#8a6350" /></>, line: '#fff6e6',
  },
  { fur: '#8595ab', ear: '#e6b8b8', eye: '#e59a35' },
  { fur: '#a9714a', ear: '#e9b99b', eye: '#f3d06a', marks: stripes('#74452a') },
];

export const COAT_COUNT = COATS.length;

/** Alleen de kop, in een vak van 100 x 100. */
export const Cat = memo(function Cat({ coat, mood = 'smug', className }: { coat: number; mood?: Mood; className?: string }) {
  const { fur, ear, eye, marks, line = INK } = COATS[coat % COATS.length];
  const clip = `kop-${coat % COATS.length}`;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <clipPath id={clip}><path d={HEAD} /></clipPath>
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d={HEAD} fill={fur} />
        <g clipPath={`url(#${clip})`}>{marks}</g>
        <path d="M25 33l-1-13 10 8zM75 33l1-13-10 8z" fill={ear} />
        <path d={HEAD} fill="none" stroke={INK} strokeWidth="5.5" />
        {mood === 'happy' ? (
          <path d="M26 56q8-10 16 0M58 56q8-10 16 0" fill="none" stroke={line} strokeWidth="5" />
        ) : (
          <g className="cat-eyes">
            {[34, 66].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy="54" rx="9" ry="9.5" fill={eye} stroke={INK} strokeWidth="3" />
                <ellipse cx={x + 1} cy="55" rx="3" ry="6.5" fill={INK} />
              </g>
            ))}
            {mood === 'smug' ? (
              <path d="M24 49h20M56 49h20" stroke={INK} strokeWidth="4.5" />
            ) : (
              <path d="M23 41l20 9M77 41l-20 9" stroke={line} strokeWidth="5.5" />
            )}
          </g>
        )}
        <path d="M45 66h10l-5 5z" fill="#e88f8a" stroke={INK} strokeWidth="3" />
        {mood === 'angry' ? (
          <path d="M40 81q10-9 20 0" fill="none" stroke={line} strokeWidth="4" />
        ) : (
          <path d="M40 74q5 7 10-1 5 8 10 1" fill="none" stroke={line} strokeWidth="4" />
        )}
      </g>
    </svg>
  );
});
