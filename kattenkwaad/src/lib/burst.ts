import { gsap, MOTION_OK } from './gsap.ts';

const COLORS = ['--region-0', '--region-1', '--region-2', '--region-3', '--region-4', '--region-5'];
const SHAPES = [
  // pootje, visje, hartje
  'M12 21q-6 0-6-4 0-3 6-6 6 3 6 6 0 4-6 4zM4 11a2 3 0 104-1 2 3 0 10-4 1zM9 6a2 3 0 104 0 2 3 0 10-4 0zM15 10a2 3 0 104 1 2 3 0 10-4-1z',
  'M2 12q7-9 14 0l5-5v10l-5-5q-7 9-14 0z',
  'M12 20Q2 13 4 7q4-5 8 1 4-6 8-1 2 6-8 13z',
];

/** Kleine uitbarsting vanuit een punt (in px binnen `layer`). Ruimt zichzelf op. */
export function burst(layer: HTMLElement, x: number, y: number, count: number, reach: number) {
  if (!window.matchMedia(MOTION_OK).matches) return;
  const bits = Array.from({ length: count }, (_, i) => {
    const bit = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    bit.setAttribute('viewBox', '0 0 24 24');
    bit.setAttribute('class', 'bit');
    bit.innerHTML = `<path d="${SHAPES[i % SHAPES.length]}" fill="var(${COLORS[i % COLORS.length]})"/>`;
    layer.append(bit);
    return bit;
  });
  // gsap-skills: gsap-performance (alleen transform en opacity, één tween met functiewaarden).
  gsap.set(bits, { x: x - 9, y: y - 9, scale: 0.4 });
  gsap
    .timeline({ onComplete: () => bits.forEach((bit) => bit.remove()) })
    .to(bits, {
      x: (i) => x - 9 + Math.cos((i / count) * Math.PI * 2) * reach * gsap.utils.random(0.6, 1.1),
      y: (i) => y - 9 + Math.sin((i / count) * Math.PI * 2) * reach * gsap.utils.random(0.6, 1.1),
      rotation: () => gsap.utils.random(-120, 120),
      scale: () => gsap.utils.random(0.7, 1.2),
      duration: 0.55,
      ease: 'power3.out',
    })
    .to(bits, { y: `+=${reach * 0.5}`, opacity: 0, duration: 0.35, ease: 'power1.in' }, 0.35);
}
