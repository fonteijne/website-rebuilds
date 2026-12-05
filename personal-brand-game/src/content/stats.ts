import { log } from './log';
import type { ItemStatus, OpenQuestion, Theme } from './types';

export interface FlatQuestion extends OpenQuestion {
  n: number;
  entryTitle: string;
  themes: Theme[];
}

export const allQuestions: FlatQuestion[] = log.flatMap((e) =>
  (e.open ?? []).map((q) => ({ ...q, n: e.n, entryTitle: e.title, themes: e.themes })),
);

export const stillOpen = allQuestions.filter((q) => !q.followUp || q.followUp.kind === 'deels');

export function countItems(status: ItemStatus) {
  return log.reduce((sum, e) => sum + e.items.filter((i) => i.status === status).length, 0);
}

export const stats = {
  entries: log.length,
  besloten: countItems('besloten'),
  voorstel: countItems('voorstel'),
  idee: countItems('idee'),
  later: countItems('later'),
  questions: allQuestions.length,
  open: allQuestions.filter((q) => !q.followUp).length,
  partly: allQuestions.filter((q) => q.followUp?.kind === 'deels').length,
  settled: allQuestions.filter((q) => q.followUp && q.followUp.kind !== 'deels').length,
};
