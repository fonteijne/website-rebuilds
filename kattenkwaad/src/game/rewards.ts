import type { TierId } from './types.ts';

/** Zoveel brokjes en er komt een nieuwe kat langs. */
export const BOWL = 6;
/** Op zoveel verschillende dagen per week spelen geeft een extraatje. */
export const WEEK_GOAL = 3;

export interface Rewards {
  /** Brokjes in de bak: 0 tot BOWL - 1. */
  bowl: number;
  /** Ontmoete katten en hoe vaak ze langskwamen. */
  cats: Record<string, number>;
  /** Nieuwe katten die je nog niet hebt bekeken. */
  fresh: string[];
  /** Snelste tijd per moeilijkheid zonder hints, in seconden. */
  best: Partial<Record<TierId, number>>;
  /** Dagen (jjjj-mm-dd) van deze week waarop een level is opgelost. */
  days: string[];
}

/** De bak begint niet leeg: een klein voorsprongetje werkt motiverender dan nul. */
export const newRewards: Rewards = { bowl: 2, cats: {}, fresh: [], best: {}, days: [] };

export type TreatReason = 'level' | 'noHint' | 'week' | 'surprise';

export interface Outcome {
  treats: { reason: TreatReason; amount: number }[];
  bowlBefore: number;
  bowlAfter: number;
  /** De kat die langskomt omdat de bak vol was. */
  cat: string | null;
  record: boolean;
}

export interface Visitor {
  id: string;
  rare?: boolean;
}

const LEVEL_TREATS: Record<TierId, number> = { makkelijk: 1, gemiddeld: 1, lastig: 2, duivels: 3 };
const SURPRISE_CHANCE = 0.2;

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** De zeven dagen van de week van `date`, maandag eerst. */
export function weekOf(date: Date): string[] {
  const monday = date.getDate() - ((date.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => dayKey(new Date(date.getFullYear(), date.getMonth(), monday + i)));
}

/** Eerst alle katten die je nog niet kent (zeldzame minder vaak), daarna komen bekenden terug. */
export function pickVisitor(known: Rewards['cats'], visitors: readonly Visitor[], random: () => number): string {
  const fresh = visitors.filter(({ id }) => !known[id]);
  const pool = fresh.length ? fresh : visitors;
  const weight = ({ rare }: Visitor) => (rare ? 1 : 4);
  let left = random() * pool.reduce((sum, visitor) => sum + weight(visitor), 0);
  for (const visitor of pool) {
    left -= weight(visitor);
    if (left < 0) return visitor.id;
  }
  return pool[pool.length - 1].id;
}

export interface Win {
  tier: TierId;
  seconds: number;
  hints: number;
  today: Date;
}

export function award(
  rewards: Rewards,
  { tier, seconds, hints, today }: Win,
  visitors: readonly Visitor[],
  random: () => number = Math.random,
): { rewards: Rewards; outcome: Outcome } {
  const week = weekOf(today);
  const before = rewards.days.filter((day) => week.includes(day));
  const days = [...new Set([...before, dayKey(today)])];

  const treats: Outcome['treats'] = [{ reason: 'level', amount: LEVEL_TREATS[tier] }];
  if (hints === 0) treats.push({ reason: 'noHint', amount: 1 });
  if (before.length < WEEK_GOAL && days.length === WEEK_GOAL) treats.push({ reason: 'week', amount: 2 });
  // Nooit samen met het weekextraatje: zo past de rest altijd in de bak en raakt er niets kwijt.
  else if (random() < SURPRISE_CHANCE) treats.push({ reason: 'surprise', amount: 2 });

  const total = rewards.bowl + treats.reduce((sum, { amount }) => sum + amount, 0);
  const cat = total >= BOWL ? pickVisitor(rewards.cats, visitors, random) : null;
  // Nooit twee katten tegelijk: dan verdringen ze elkaars moment.
  const bowl = cat ? total - BOWL : total;
  const best = rewards.best[tier];
  const clean = hints === 0;

  return {
    rewards: {
      bowl,
      cats: cat ? { ...rewards.cats, [cat]: (rewards.cats[cat] ?? 0) + 1 } : rewards.cats,
      fresh: cat && !rewards.cats[cat] ? [...rewards.fresh, cat] : rewards.fresh,
      best: clean ? { ...rewards.best, [tier]: Math.min(best ?? Infinity, seconds) } : rewards.best,
      days,
    },
    outcome: { treats, bowlBefore: rewards.bowl, bowlAfter: bowl, cat, record: clean && best !== undefined && seconds < best },
  };
}
