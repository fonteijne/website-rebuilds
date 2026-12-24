const line = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export const STAR = 'M12 2.6l2.85 5.95 6.55.85-4.8 4.5 1.2 6.5L12 17.25 6.2 20.4l1.2-6.5-4.8-4.5 6.55-.85z';

export const CrossMark = () => (
  <svg className="mark" viewBox="0 0 24 24" aria-hidden>
    <path pathLength={1} d="M5 5.5C9 9 14 14.500 19.500 19" />
    <path pathLength={1} d="M19 4.500C15 9.500 10 14 4.500 19.500" />
  </svg>
);
export const StarIcon = ({ solid = false }) => (
  <svg className="star" viewBox="0 0 24 24" aria-hidden>
    <path d={STAR} fill={solid ? 'currentColor' : 'none'} />
  </svg>
);
export const Bang = () => (
  <svg className="bang" viewBox="0 0 24 24" aria-hidden>
    <path d="M9.700 4.500l5-.7-1.500 11.200h-3z" />
    <ellipse cx="11.600" cy="18.700" rx="2.500" ry="1.500" transform="rotate(-8 11.600 18.700)" />
  </svg>
);
export const HistoryIcon = () => (
  <svg {...line}>
    <path d="M3.500 4v5h5" />
    <path d="M4 9a8.700 8.700 0 1 1-.6 5.500" />
    <path d="M12 7.500V12l3 2" />
  </svg>
);
export const GearIcon = () => (
  <svg {...line} strokeWidth={1.7}>
    <circle cx="12" cy="12" r="2.800" />
    <path d="M10.300 2.500h3.400l.6 2.700 1.900 1.100 2.700-.8 1.700 2.900-2 1.900v2.300l2 1.900-1.700 2.900-2.700-.8-1.900 1.100-.6 2.800h-3.400l-.6-2.800-1.900-1.100-2.700.8-1.700-2.900 2-1.900v-2.300l-2-1.900 1.700-2.900 2.700.8 1.900-1.100z" />
  </svg>
);
export const NewIcon = () => (
  <svg {...line} strokeWidth={2.2}>
    <path d="M4 10.500A8.300 8.300 0 0 1 19 7.500M20 13.500a8.300 8.300 0 0 1-15 3" />
    <path d="M20.500 3.500v5h-5zM3.500 20.500v-5h5z" fill="currentColor" strokeWidth={1.2} />
  </svg>
);
export const EyeIcon = ({ open }: { open: boolean }) => (
  <svg {...line}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
    {!open && <path d="M4 20L20 4" />}
  </svg>
);
export const PeopleIcon = () => (
  <svg {...line}>
    <circle cx="9" cy="8" r="3.500" />
    <path d="M2.500 20c0-4 2.800-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14c2.200.9 3.500 3 3.500 6" />
  </svg>
);
export const CheckIcon = () => (
  <svg {...line} strokeWidth={3.2}>
    <path d="M4.500 12.500l5 5 10-11" />
  </svg>
);
