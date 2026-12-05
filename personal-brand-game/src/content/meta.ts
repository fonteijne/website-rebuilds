import type { ItemStatus, Theme } from './types';

export const statusMeta: Record<ItemStatus, { label: string; short: string; hint: string }> = {
  besloten: { label: 'Besloten', short: 'Besloten', hint: 'Bevestigd, besluit of MVP-besluit' },
  voorstel: { label: 'Voorstel', short: 'Voorstel', hint: 'Voorstel of illustratie, nog niet besloten' },
  idee: { label: 'Idee / richting', short: 'Idee', hint: 'Brainstorm, mogelijke richting of hypothese' },
  open: { label: 'Open', short: 'Open', hint: 'Nog te bepalen' },
  later: { label: 'Na de MVP', short: 'Na MVP', hint: 'Latere uitbreiding, na de MVP' },
};

export const themeMeta: Record<Theme, string> = {
  doelgroep: 'Doelgroep',
  probleem: 'Probleem',
  missies: 'Missies',
  sociaal: 'Sociaal',
  beloning: 'Beloning',
  leaderboard: 'Leaderboard',
  onboarding: 'Onboarding',
  planning: 'Planning',
  'ai-coach': 'AI-coach',
  research: 'Research',
  proces: 'Proces',
};

export const themeOrder: Theme[] = [
  'doelgroep',
  'probleem',
  'missies',
  'planning',
  'sociaal',
  'beloning',
  'leaderboard',
  'onboarding',
  'ai-coach',
  'research',
  'proces',
];
