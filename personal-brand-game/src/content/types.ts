/**
 * Content model for the concept document.
 * All copy lives in src/content; components only render it.
 * Source of truth: the brainstorm log of 3 December 2026.
 */

/** Status of a single statement inside a log entry. */
export type ItemStatus =
  | 'besloten' // bevestigd, MVP-besluit, besluit
  | 'voorstel' // voorstel / ontwerpvoorstel / illustratie: nog niet besloten
  | 'idee' // brainstorm, mogelijke richting, mogelijke uitbreiding, idee
  | 'open' // open vraag, nog te bepalen
  | 'later'; // na de MVP / latere uitbreiding

export type Theme =
  | 'doelgroep'
  | 'probleem'
  | 'missies'
  | 'sociaal'
  | 'beloning'
  | 'leaderboard'
  | 'onboarding'
  | 'planning'
  | 'ai-coach'
  | 'research'
  | 'proces';

export interface LogItem {
  status: ItemStatus;
  /** Dutch, faithful to the source. Light condensing is fine, adding claims is not. */
  text: string;
}

/** A later entry that (partly) answers or replaces an open question. */
export interface FollowUp {
  /** Number (n) of the later log entry. */
  ref: number;
  kind: 'beantwoord' | 'deels' | 'vervangen';
  /** One short Dutch sentence: what the later entry settles, and what stays open. */
  note: string;
}

export interface OpenQuestion {
  text: string;
  followUp?: FollowUp;
}

export interface LogEntry {
  /** 1-based position in the session, in source order. */
  n: number;
  /** The section heading from the source, without its status suffix. */
  title: string;
  /** The status label as the source words it, e.g. 'Bevestigd', 'MVP-besluit', 'Brainstorm'. Empty string if none. */
  label: string;
  /** ISO date when the source names one for this entry. */
  date?: string;
  themes: Theme[];
  items: LogItem[];
  open?: OpenQuestion[];
  /** Literal example text quoted in the source (e.g. a coach sentence), if any. */
  quote?: string;
}
