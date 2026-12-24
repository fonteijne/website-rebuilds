import type { Hint } from './game/hint.ts';
import type { TreatReason } from './game/rewards.ts';
import type { Step } from './game/solver.ts';
import type { TierId, Unit } from './game/types.ts';

export const TIERS: { id: TierId; name: string; size: string; blurb: string }[] = [
  { id: 'makkelijk', name: 'Makkelijk', size: '6 × 6', blurb: 'Even spinnen bij de koffie' },
  { id: 'gemiddeld', name: 'Gemiddeld', size: '7 × 7', blurb: 'De oren gaan omhoog' },
  { id: 'lastig', name: 'Lastig', size: '8 × 8', blurb: 'Hier moet je even op broeden' },
  { id: 'duivels', name: 'Duivels', size: '9 × 9', blurb: 'Met de nagels uit' },
];

/** Volgorde gelijk aan --region-0..8 in index.css. */
export const REGION_NAMES = ['oranje', 'gele', 'groene', 'blauwe', 'roze', 'paarse', 'turquoise', 'witte', 'bruine'];

export const RULES = [
  'Zet in elke rij precies één kat.',
  'Zet in elke kolom precies één kat.',
  'Zet in elk kleurgebied precies één kat.',
  'Katten hebben ruimte nodig: ze mogen elkaar niet raken, ook niet schuin.',
];

export const CONTROLS = [
  'Tik één keer voor een kruisje: hier kan geen kat.',
  'Tik nog een keer voor een kat, en nog een keer om het vakje leeg te maken.',
  'Sleep over het bord om meer kruisjes tegelijk te zetten of weg te halen.',
];

export const WIN_TITLES = ['Iedereen zit!', 'Spinnend goed!', 'Kat in het bakkie!', 'Miauwgistraal!', 'Orde in de roedel!'];

export const TREAT_NAMES: Record<TreatReason, string> = {
  level: 'opgelost',
  noHint: 'zonder hint',
  week: 'derde speeldag',
  surprise: 'gevonden onder de bank',
};

export const unitName = ({ kind, index }: Unit) =>
  kind === 'row' ? `rij ${index + 1}` : kind === 'col' ? `kolom ${index + 1}` : `het ${REGION_NAMES[index]} gebied`;

function joined(units: Unit[]): string {
  const numbers = units.map(({ index }) => index + 1);
  const list = (items: (string | number)[]) =>
    items.length === 1 ? `${items[0]}` : `${items.slice(0, -1).join(', ')} en ${items.at(-1)}`;
  if (units.length === 1) return unitName(units[0]);
  if (units[0].kind === 'row') return `de rijen ${list(numbers)}`;
  if (units[0].kind === 'col') return `de kolommen ${list(numbers)}`;
  return `de gebieden ${list(units.map(({ index }) => REGION_NAMES[index].replace(/^(gele|groene|blauwe|paarse|witte|bruine)$/, (name) => BASE[name])))}`;
}

const BASE: Record<string, string> = {
  gele: 'geel', groene: 'groen', blauwe: 'blauw', paarse: 'paars', witte: 'wit', bruine: 'bruin',
};

function stepText({ type, from, into, remove }: Step): string {
  const here = remove.length === 1 ? 'Het gemarkeerde vakje valt' : 'De gemarkeerde vakjes vallen';
  switch (type) {
    case 'blocked':
      return `Deze kat heeft haar rij, kolom, gebied en alle vakjes om zich heen nodig. ${here} af.`;
    case 'single':
      return `In ${unitName(from[0])} is nog maar één plek over. Daar moet een kat.`;
    case 'locked':
      return `De kat van ${unitName(from[0])} zit zeker in ${unitName(into[0])}. ${here} dus af.`;
    case 'crowd':
      return `Een kat op ${remove.length === 1 ? 'het gemarkeerde vakje' : 'een gemarkeerd vakje'} laat in ${unitName(from[0])} geen plek meer over. ${here} dus af.`;
    case 'group':
      return `De katten van ${joined(from)} zitten zeker in ${joined(into)}. Daar is dus geen plek voor andere katten. ${here} af.`;
  }
}

export function hintText(hint: Hint): string {
  const many = hint.type !== 'step' && hint.cells.length > 1;
  if (hint.type === 'wrongCat') return many ? 'Deze katten zitten niet op hun plek.' : 'Deze kat zit niet op haar plek.';
  if (hint.type === 'wrongCross') return many ? 'Op deze kruisjes horen juist katten.' : 'Op dit kruisje hoort juist een kat.';
  return stepText(hint.step);
}

/** Voor schermlezers: om welke vakjes gaat de hint? */
export function hintCells(hint: Hint, n: number): string {
  const { place, remove } = hint.type === 'step' ? hint.step : { place: undefined, remove: hint.cells };
  const cells = place === undefined ? remove : [place];
  return `Gemarkeerd: ${cells.map((cell) => `rij ${Math.floor(cell / n) + 1} kolom ${(cell % n) + 1}`).join(', ')}.`;
}
