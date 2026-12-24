// Korte gesynthetiseerde geluidjes, zodat er geen audiobestanden geladen hoeven te worden.
const TUNES = {
  tap: [[520, 0, 0.05]],
  undo: [[300, 0, 0.08]],
  error: [
    [190, 0, 0.09],
    [150, 0.09, 0.12],
  ],
  confirm: [
    [440, 0, 0.07],
    [660, 0.07, 0.1],
  ],
  win: [
    [523, 0, 0.1],
    [659, 0.1, 0.1],
    [784, 0.2, 0.1],
    [1047, 0.3, 0.22],
  ],
} satisfies Record<string, number[][]>;

export type Sound = keyof typeof TUNES;

let ctx: AudioContext | undefined;

export function playSound(name: Sound) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
    for (const [freq, delay, length] of TUNES[name]) {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + length);
    }
  } catch {
    // geen audio beschikbaar
  }
}
