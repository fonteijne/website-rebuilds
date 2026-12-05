import { useEffect, useRef, useState } from 'react';
import SectionHead from '../ui/SectionHead';
import Refs from '../ui/Refs';

// Small (≈6 kB gzip), so rendered eagerly: lazy-loading it caused a layout shift above the log.
import DemoApp from '../prototype/DemoApp';

const tryThis = [
  { text: 'Vink de LinkedIn-post af: in deze schets lukt dat alleen met een geldige URL.', refs: [30, 31] },
  { text: 'Kijk wat Benno’s melding je laat doen: een concrete vervolgactie.', refs: [12] },
  { text: 'Kies ‘Aanpassen’ en vervang een missie door één van drie alternatieven.', refs: [48, 49, 50] },
  { text: 'Schuif een missie door: je krijgt één snelle redenvraag, en de coach doet daarna alleen een voorstel.', refs: [44, 45] },
  { text: 'De kans van vandaag is optioneel en breekt geen reeks.', refs: [22, 23] },
];

export default function Prototype() {
  const host = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // Start the sketch's timed event (Benno's post) only once it is actually on screen.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="prototype" className="py-20 md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHead
            id="prototype"
            eyebrow="Klikbare schets"
            title="Zo zou week 1 van Carsten kunnen voelen."
            intro="Een illustratie op basis van de besluiten en voorstellen tot nu toe, geen definitief ontwerp. De missies zijn voorbeelden en de punten zijn de voorlopige illustratie van 10, 25 en 50 XP."
          />
          {/* Only the instructions stick on desktop: the whole column is taller than a laptop screen. */}
          <div className="lg:sticky lg:top-24">
            <h3 className="font-display text-lg font-bold" data-reveal>
              Probeer dit
            </h3>
            <ul className="mt-4 grid gap-3">
              {tryThis.map((t, i) => (
                <li key={t.text} data-reveal className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-xp font-display text-sm font-bold">{i + 1}</span>
                  <div>
                    <p>{t.text}</p>
                    <Refs refs={t.refs} className="mt-1" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div ref={host}>
          <div className="mx-auto max-w-[26rem] rounded-[2.25rem] bg-ink p-2.5 shadow-[0_40px_80px_-40px_rgb(23_20_15/0.6)]">
            <div className="overflow-clip rounded-[1.75rem] bg-card">
              <div className="flex justify-center bg-card pt-2" aria-hidden="true">
                <span className="h-1.5 w-16 rounded-full bg-paper-2" />
              </div>
              <DemoApp inView={inView} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
