import { getStore } from './store.ts';

/** Alle geluiden zijn gesynthetiseerd: geen bestanden, dus geen extra laadtijd. */
let context: AudioContext | null = null;

/** Browsers staan geluid pas toe na een aanraking. Bij touch telt loslaten of klikken daarvoor, niet het neerzetten van je vinger. */
export function unlockSound() {
  if (!getStore().settings.sound) return;
  try {
    if (!context) {
      // 'ambient': respecteert de stilteschakelaar en laat je eigen muziek doorspelen (Safari).
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'ambient';
      context = new AudioContext();
    }
    if (context.state !== 'running') void context.resume().catch(() => {});
  } catch {
    context = null;
  }
}

interface Note {
  /** Toonhoogte in Hz, of een glijder langs meerdere toonhoogtes. */
  pitch: number[];
  at?: number;
  length: number;
  volume: number;
  type?: OscillatorType;
}

function play(notes: Note[]) {
  if (!context || !getStore().settings.sound) return;
  if (context.state !== 'running') {
    // Net ontgrendeld of terug van een telefoontje: speel alsnog, mits het nog bij de zet hoort.
    const asked = performance.now();
    void context.resume().then(
      () => {
        if (context?.state === 'running' && performance.now() - asked < 300) play(notes);
      },
      () => {},
    );
    return;
  }
  for (const { pitch, at = 0, length, volume, type = 'triangle' } of notes) {
    const start = context.currentTime + at;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(pitch[0], start);
    pitch.slice(1).forEach((hz, i) => osc.frequency.linearRampToValueAtTime(hz, start + (length * (i + 1)) / (pitch.length - 1)));
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(context.destination);
    osc.start(start);
    osc.stop(start + length);
  }
}

export const canVibrate = 'vibrate' in navigator;
function buzz(pattern: number | number[]) {
  if (canVibrate && getStore().settings.vibrate) navigator.vibrate(pattern);
}

/** Pentatonisch: elke volgorde klinkt goed. */
const SCALE = [0, 2, 4, 7, 9];
const step = (i: number, base = 392) => base * 2 ** ((SCALE[i % 5] + 12 * Math.floor(i / 5)) / 12);

let lastCross = 0;
let run = 0;

export const sounds = {
  /** Kruisjes: klinken hoger naarmate je er vlot meer achter elkaar zet. */
  cross() {
    const now = performance.now();
    run = now - lastCross < 350 ? Math.min(run + 1, 12) : 0;
    lastCross = now;
    play([{ pitch: [step(run, 523)], length: 0.05, volume: 0.05, type: 'sine' }]);
  },
  erase: () => play([{ pitch: [330, 260], length: 0.07, volume: 0.05, type: 'sine' }]),
  /** Een miauwtje dat bij elke volgende kat een trede hoger klinkt. */
  cat(count: number) {
    const hz = step(count);
    play([{ pitch: [hz * 0.85, hz * 1.2, hz], length: 0.24, volume: 0.13 }]);
    buzz(12);
  },
  oops() {
    play([{ pitch: [233, 196], length: 0.16, volume: 0.1 }, { pitch: [196, 150], at: 0.12, length: 0.22, volume: 0.1 }]);
    buzz([18, 40, 18]);
  },
  win() {
    play([0, 2, 4, 5, 7].map((i, n) => ({ pitch: [step(i, 523)], at: n * 0.09, length: n === 4 ? 0.6 : 0.2, volume: 0.12 })));
    buzz([15, 50, 15, 50, 40]);
  },
  treat: (i: number) => play([{ pitch: [step(i, 659)], length: 0.1, volume: 0.09, type: 'sine' }]),
  reveal() {
    play([
      { pitch: [262, 784], length: 0.35, volume: 0.07 },
      ...[523, 659, 784, 1047].map((hz) => ({ pitch: [hz], at: 0.34, length: 0.9, volume: 0.06 })),
    ]);
    buzz([10, 30, 60]);
  },
  meow: () => play([{ pitch: [440, 720, 610, 430], length: 0.42, volume: 0.12 }]),
};
