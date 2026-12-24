import { useRef } from 'react';
import { BOWL } from '../game/rewards.ts';
import { gsap, MOTION_OK, useGSAP } from '../lib/gsap.ts';
import { sounds } from '../lib/sound.ts';

/** De voerbak: zes plekken. Met `from` vallen de nieuwe brokjes er één voor één in. */
export function Bowl({ filled, from = filled, delay = 0 }: { filled: number; from?: number; delay?: number }) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (filled <= from) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        const line = gsap.timeline({ delay });
        gsap.utils.toArray<Element>('.kibble-new').forEach((kibble, i) => {
          line
            .from(kibble, { y: -26, scale: 0.3, opacity: 0, duration: 0.32, ease: 'back.out(2.2)' }, i * 0.16)
            .call(() => sounds.treat(from + i), [], i * 0.16 + 0.12);
        });
      });
    },
    { scope },
  );
  return (
    <div ref={scope} className="bowl" role="img" aria-label={`Voerbak: ${filled} van ${BOWL} brokjes`}>
      {Array.from({ length: BOWL }, (_, i) => (
        <span key={i} className="slot">
          {i < filled && (
            <svg viewBox="0 0 24 24" className={i >= from ? 'kibble kibble-new' : 'kibble'} aria-hidden="true">
              <path d="M2.500 12q6.500-8.500 13 0l5.500-5v10l-5.500-5q-6.500 8.500-13 0z" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
