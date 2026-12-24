import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';

// Eenmalig registreren (gsap-skills: gsap-react). Geen ScrollTrigger of Lenis: het spel scrolt niet.
gsap.registerPlugin(useGSAP);

export { gsap, useGSAP };
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
