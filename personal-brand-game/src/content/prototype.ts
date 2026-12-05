/**
 * Example content for the clickable sketch. Everything here is illustrative:
 * the missions are examples, the XP values are the "voorlopige illustratie" from log #50.
 */

export type Effort = 'licht' | 'gemiddeld' | 'zwaar';
export type Proof = 'url' | 'notitie' | 'bevestiging';
export type MissionKind = 'persoonlijk' | 'team';

/** Illustration only (log #50): exact points and boundaries are not decided. */
export const effortXp: Record<Effort, number> = { licht: 10, gemiddeld: 25, zwaar: 50 };

export interface DemoMission {
  id: string;
  title: string;
  kind: MissionKind;
  effort: Effort;
  time: string;
  proof: Proof;
}

export interface DemoSlot extends DemoMission {
  /** Three alternatives for "vervangen": lighter, comparable, more challenging (log #49, #50). */
  alternatives: [DemoMission, DemoMission, DemoMission];
}

export const alternativeLabels = ['Lichter', 'Vergelijkbaar', 'Uitdagender'] as const;

export const demoWeek: DemoSlot[] = [
  {
    id: 'niche',
    title: 'Noteer drie mogelijke expertises en kies er één om voorlopig te testen',
    kind: 'persoonlijk',
    effort: 'gemiddeld',
    time: '± 20 min',
    proof: 'notitie',
    alternatives: [
      {
        id: 'niche-a',
        title: 'Schrijf in drie zinnen op waarvoor mensen jou om advies vragen',
        kind: 'persoonlijk',
        effort: 'licht',
        time: '± 10 min',
        proof: 'notitie',
      },
      {
        id: 'niche-b',
        title: 'Bekijk vijf profielen in je vakgebied en noteer wat je opvalt',
        kind: 'persoonlijk',
        effort: 'gemiddeld',
        time: '± 25 min',
        proof: 'notitie',
      },
      {
        id: 'niche-c',
        title: 'Werk je drie expertises uit tot elk één concreet postidee',
        kind: 'persoonlijk',
        effort: 'zwaar',
        time: '± 45 min',
        proof: 'notitie',
      },
    ],
  },
  {
    id: 'buddy',
    title: 'Vertel Benno in een kort gesprek waarom je voor deze expertise kiest',
    kind: 'team',
    effort: 'gemiddeld',
    time: '± 15 min',
    proof: 'bevestiging',
    alternatives: [
      {
        id: 'buddy-a',
        title: 'Stuur Benno een bericht met je keuze en één vraag aan hem',
        kind: 'team',
        effort: 'licht',
        time: '± 5 min',
        proof: 'bevestiging',
      },
      {
        id: 'buddy-b',
        title: 'Plan deze week een korte check-in met Benno',
        kind: 'team',
        effort: 'gemiddeld',
        time: '± 15 min',
        proof: 'bevestiging',
      },
      {
        id: 'buddy-c',
        title: 'Bespreek samen jullie drie expertises en kies elk een eerste postidee',
        kind: 'team',
        effort: 'zwaar',
        time: '± 45 min',
        proof: 'bevestiging',
      },
    ],
  },
  {
    id: 'post',
    title: 'Schrijf en publiceer een korte LinkedIn-post over je gekozen expertise',
    kind: 'persoonlijk',
    effort: 'gemiddeld',
    time: '± 30 min',
    proof: 'url',
    alternatives: [
      {
        id: 'post-a',
        title: 'Reageer inhoudelijk op twee posts binnen je niche',
        kind: 'persoonlijk',
        effort: 'licht',
        time: '± 15 min',
        proof: 'notitie',
      },
      {
        id: 'post-b',
        title: 'Deel een relevant artikel met je eigen toelichting',
        kind: 'persoonlijk',
        effort: 'gemiddeld',
        time: '± 25 min',
        proof: 'url',
      },
      {
        id: 'post-c',
        title: 'Schrijf en publiceer een artikel over een vraag uit je vak',
        kind: 'persoonlijk',
        effort: 'zwaar',
        time: '45–60 min',
        proof: 'url',
      },
    ],
  },
];

export const buddyMission: DemoMission = {
  id: 'share',
  title: 'Deel Benno’s post',
  kind: 'team',
  effort: 'licht',
  time: '± 2 min',
  proof: 'bevestiging',
};

/** Fixed answer options for postponing (log #45). */
export const postponeReasons = [
  { id: 'tijd', label: 'Geen tijd' },
  { id: 'onzeker', label: 'Onzeker' },
  { id: 'moeilijk', label: 'Te moeilijk' },
  { id: 'relevant', label: 'Niet relevant' },
  { id: 'anders', label: 'Anders' },
] as const;

export type ReasonId = (typeof postponeReasons)[number]['id'];

/** The coach turns a reason into a proposal, never an automatic change (log #44, #45). */
export const coachProposal: Record<ReasonId, string> = {
  tijd: 'Zal ik deze missie voor volgende week opsplitsen in een kleinere stap?',
  onzeker: 'Wil je hulp bij de eerste stap, bijvoorbeeld een opzetje om mee te beginnen?',
  moeilijk: 'Zal ik voor volgende week een lichtere variant voorstellen?',
  relevant: 'Zal ik deze missie vervangen of schrappen?',
  anders: 'Ik neem je reden mee in het voorstel voor volgende week.',
};

export const demoCopy = {
  welcome: 'Je weekplan staat klaar. Doe de missies in je eigen tempo en in elke volgorde.',
  buddyEvent: 'Benno heeft een LinkedIn-post geschreven.',
  chance: {
    title: 'Kans van vandaag',
    text: 'Een actuele discussie in je niche waarop je inhoudelijk kunt reageren.',
    meta: 'Optioneel · onderbreekt geen reeks · punten nog te bepalen',
  },
};
