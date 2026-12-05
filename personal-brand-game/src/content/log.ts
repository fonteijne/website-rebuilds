import type { LogEntry } from './types';
import { logPart1 } from './log-part1';
import { logPart2 } from './log-part2';

/** The full brainstorm log of 3 December 2026, in source order. */
export const log: LogEntry[] = [...logPart1, ...logPart2];

export const logByN = new Map(log.map((e) => [e.n, e]));
