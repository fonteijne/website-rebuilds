import { useRef } from 'react';
import { gsap, MOTION_OK, useGSAP } from '../lib/gsap.ts';
import { Cat, type Mood } from './Cat.tsx';

const INK = '#3b2417';

function Head({ coat, x, y, size, mood }: { coat: number; x: number; y: number; size: number; mood?: Mood }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      <Cat coat={coat} mood={mood} />
    </svg>
  );
}

/** Titelbeeld: katten op precies de verkeerde plekken. Puur decoratief. */
export function Scene() {
  const scope = useRef<SVGSVGElement>(null);
  const fall = useRef<gsap.core.Timeline>(null);

  const { contextSafe } = useGSAP(
    () => {
      // gsap-skills: gsap-react (scope, matchMedia) en gsap-performance (alleen transforms).
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from('.pop', { yPercent: 60, scale: 0.8, opacity: 0, transformOrigin: '50% 100%', duration: 0.6, ease: 'back.out(1.8)', stagger: 0.09 });
        // Af en toe een beweging in plaats van continu: dat spaart de batterij.
        const idle = gsap
          .timeline({ repeat: -1, repeatDelay: 3, delay: 1.5 })
          .to('.tail', { rotation: 9, svgOrigin: '300 92', duration: 0.5, ease: 'sine.inOut', repeat: 3, yoyo: true })
          .to('.paw', { x: 6, duration: 0.3, ease: 'power2.out', repeat: 1, yoyo: true }, 1.4);
        const watcher = new IntersectionObserver(([entry]) => idle.paused(!entry.isIntersecting));
        watcher.observe(scope.current!);
        return () => watcher.disconnect();
      });
    },
    { scope },
  );

  const push = contextSafe(() => {
    if (fall.current?.isActive() || !window.matchMedia(MOTION_OK).matches) return;
    fall.current = gsap
      .timeline()
      .to('.mug', { x: 22, rotation: 12, transformOrigin: '50% 100%', duration: 0.25, ease: 'power2.out' })
      .to('.mug', { x: 34, y: 190, rotation: 130, duration: 0.55, ease: 'power2.in' })
      .set('.mug', { x: 0, y: -40, rotation: 0, opacity: 0 }, '+=0.9')
      .to('.mug', { y: 0, opacity: 1, duration: 0.5, ease: 'bounce.out' });
  });

  return (
    <svg ref={scope} viewBox="0 0 400 232" className="block w-full overflow-hidden" aria-hidden="true" focusable="false">
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        {/* bovenste plank: boeken en de kat met de mok */}
        <path d="M150 122h250" strokeWidth="9" />
        <path d="M176 126v13M372 126v13" />
        <g className="pop">
          <rect x="166" y="104" width="70" height="14" rx="3" fill="#8db4d3" />
          <rect x="172" y="90" width="62" height="14" rx="3" fill="#f0c35b" />
          <path d="M178 90q-8-26 22-26h14q22 0 18 26z" fill="#ea9a4e" />
          <Head coat={2} x={160} y={34} size={50} mood="happy" />
        </g>
        <g className="pop">
          <path className="tail" d="M300 108q26 4 24-20t14-18" fill="none" stroke={INK} strokeWidth="13" />
          <path d="M262 118q-6-44 20-46 30 0 30 46z" fill="#51433f" />
          <Head coat={1} x={252} y={24} size={60} />
        </g>
      </g>
      <g onClick={push} className="cursor-pointer" stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <g className="mug">
          <path d="M358 88h26v24q0 6-6 6h-14q-6 0-6-6z" fill="#e58a64" />
          <path d="M384 95q11 0 11 8t-11 8" fill="none" />
        </g>
        <path className="paw" d="M308 98h38q8 0 8 7t-8 7h-38" fill="#51433f" />
      </g>
      <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        {/* onderste plank: doos en plantenpot */}
        <path d="M0 222h400" strokeWidth="9" />
        <g className="pop">
          <path d="M34 160l-22-14 26-10M134 160l22-14-26-10" fill="#cf9a66" />
          <Head coat={3} x={44} y={92} size={80} />
          <path d="M30 158h108v60H30z" fill="#dcab78" />
          <path d="M70 158h28v18H70z" fill="#f3dfbf" />
          <path d="M50 153q0-7 8-7t8 7v11H50zM102 153q0-7 8-7t8 7v11h-16z" fill="#fff6e6" />
        </g>
        <g className="pop">
          <path d="M276 184q-24-2-24-26 24 2 24 26zM332 184q26-6 22-30-24 6-22 30z" fill="#9dbb8c" />
          <Head coat={4} x={272} y={138} size={64} mood="angry" />
          <path d="M266 186h76l-10 32h-56z" fill="#e58a64" />
          <path d="M260 178h88v12h-88z" fill="#e58a64" />
        </g>
      </g>
    </svg>
  );
}
