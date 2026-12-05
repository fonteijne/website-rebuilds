import type { ReactNode } from 'react';

export default function SectionHead({
  id,
  eyebrow,
  title,
  intro,
  tone = 'light',
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: 'light' | 'dark';
}) {
  const muted = tone === 'dark' ? 'text-night-mute' : 'text-ink-2';
  const accent = tone === 'dark' ? 'text-xp' : 'text-xp-ink';
  return (
    <header className="mb-10 max-w-3xl md:mb-14" data-reveal>
      <p className={`eyebrow ${accent}`}>{eyebrow}</p>
      <h2 id={id} className="mt-3 text-[2rem] leading-[1.05] font-bold md:text-[3.25rem]">
        {title}
      </h2>
      {intro && <p className={`mt-4 text-lg leading-relaxed ${muted}`}>{intro}</p>}
    </header>
  );
}
