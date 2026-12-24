const PATHS = {
  back: 'M15 5l-7 7 7 7',
  undo: 'M9 7L4 12l5 5M4 12h10a5 5 0 010 10h-2',
  reset: 'M20 12a8 8 0 11-2.6-5.9M20 3v5h-5',
  hint: 'M9 18h6M10 21h4M8.5 15a6 6 0 117 0q-.8.8-1 1.500h-5q-.2-.7-1-1.500z',
  rules: 'M9 9a3 3 0 114.200 2.800Q12 12.400 12 14M12 17.500v.1',
  settings: 'M4 8h8M18 8h2M4 16h2M12 16h8M15 5.500v5M9 13.500v5',
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
