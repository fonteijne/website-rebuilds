/**
 * Narrative content: the summarised "story" of the concept.
 * Every statement points to log entries (refs = LogEntry.n) so a reader can check it.
 * Statuses follow the log: 'besloten' only where the source confirms it.
 */
import type { ItemStatus } from './types';

export interface Ref {
  refs: number[];
}

export const site = {
  title: 'Personal branding als spel',
  eyebrow: 'Conceptdocument',
  kernidee: 'Een gamificationplatform rondom het opbouwen en onderhouden van je personal brand.',
  status: 'Verkenning — concept nog niet uitgewerkt.',
  doelgroep: 'Ondernemers en professionals',
  doelgroepNote: 'bevestigd op 3 december 2026',
  testgroep: 'Carsten en Benno',
  sessie: '3 december 2026',
  sessieStatus: 'Brainstorm gepauzeerd',
  description:
    'Alle ideeën, besluiten, inzichten en open vragen uit de brainstorm over een gamificationplatform voor personal branding, op één pagina die je later kunt terugvinden.',
};

export const problem = {
  needs: [
    {
      kicker: 'Behoefte 1',
      title: 'Ontdekken',
      text: 'Ontdekken hoe je een personal brand opbouwt en kansen herkent.',
    },
    {
      kicker: 'Behoefte 2',
      title: 'Volhouden',
      text: 'Daarna een duurzame gewoonte ontwikkelen om eraan te blijven werken.',
    },
  ],
  feelingsIntro: 'Zichtbaarheid en jezelf profileren voelen voor veel mensen',
  feelings: ['ongemakkelijk', 'nep', 'eng', 'buiten de comfortzone'],
  answer: 'Gamification moet de mentale drempel verlagen en het proces leuker maken.',
  facts: [
    {
      title: 'Eerst voor zichzelf',
      text: 'De initiatiefnemer is zelf gebruiker en wil eerst een tool voor zichzelf bouwen die later ook door anderen gebruikt kan worden.',
    },
    {
      title: 'Sociale accountability',
      text: 'Een kernidee: in een kleine groep elkaar stimuleren en verantwoordelijk houden.',
    },
    {
      title: 'Eerste testgroep',
      text: 'Twee personen: de initiatiefnemer en een bekende medeondernemer. De eerste testdeelnemers heten Carsten en Benno.',
    },
  ],
  refs: [2, 11],
};

export const hypotheses = {
  refs: [3],
  items: [
    'Kleine, concrete uitdagingen maken beginnen makkelijker.',
    'Een buddy en wederzijdse check-ins vergroten consistentie.',
    'Vooruitgang belonen zonder onechte zelfpromotie te stimuleren.',
  ],
};

export interface LoopStep extends Ref {
  title: string;
  text: string;
  status: ItemStatus;
  note?: string;
}

/** The core game loop, as far as it has been decided. */
export const loop: LoopStep[] = [
  {
    title: 'Intake',
    text: 'Een vaste, deterministische set vragen; regels vertalen de antwoorden naar een startprofiel en een voorlopig startniveau.',
    status: 'besloten',
    note: 'Exacte vragen en scoringregels nog te kiezen.',
    refs: [28],
  },
  {
    title: 'Weekplan',
    text: 'De AI-coach stelt de missies van de week samen en zet ze direct op het dashboard: één flexibele weeklijst, zonder vaste dagen.',
    status: 'besloten',
    note: 'Rustige start; 2–3 missies in week 1 is een voorstel.',
    refs: [25, 46, 47],
  },
  {
    title: 'Missies',
    text: 'Persoonlijke missies en teammissies, naast elkaar. Korte opdrachten én grotere van 30–60 minuten zijn welkom.',
    status: 'besloten',
    refs: [14, 24],
  },
  {
    title: 'Afronden',
    text: 'Afgerond is succesvol. Bewijs alleen waar logisch: een publicatiemissie vraagt de URL van de post, zonder externe controle in de MVP.',
    status: 'besloten',
    refs: [30, 31],
  },
  {
    title: 'Actie-XP',
    text: 'XP via vaste inspanningscategorieën (bijvoorbeeld licht, gemiddeld, zwaar). De agent kiest de categorie; de categorie bepaalt de XP.',
    status: 'besloten',
    note: 'Licht, gemiddeld en zwaar met 10, 25 en 50 XP is een voorlopige illustratie; de grenzen liggen nog niet vast.',
    refs: [50],
  },
  {
    title: 'Buddy-actie',
    text: 'Vinkt Benno een post af, dan krijgt Carsten een in-appmelding met een concrete vervolgactie, zoals ‘Deel Benno’s post’. En andersom.',
    status: 'besloten',
    note: 'Welke buddy-acties verplicht zijn, is nog open.',
    refs: [12],
  },
  {
    title: 'Maandranglijst',
    text: 'Een leaderboard binnen het eigen team, per kalendermaand. Aan het eind van de maand: symbolische badges.',
    status: 'besloten',
    refs: [17, 32, 33, 34],
  },
];

export interface Meter extends Ref {
  name: string;
  status: ItemStatus;
  what: string;
  detail: string;
  open?: string;
}

export const meters: Meter[] = [
  {
    name: 'Actie-XP',
    status: 'besloten',
    what: 'Beloont inspanning en consistentie.',
    detail:
      'Toegekend via vaste inspanningscategorieën, niet via een vrij bepaalde AI-score. Beginners en gevorderden verdienen vergelijkbare XP bij vergelijkbare inspanning.',
    open: 'Categoriegrenzen en anti-gamingregels.',
    refs: [28, 50],
  },
  {
    name: 'Impactpunten',
    status: 'besloten',
    what: 'Beloont groei of effect, apart van actie-XP.',
    detail:
      'Blijven een afzonderlijke kolom en een optionele laag, nooit de toegangspoort tot XP. Liefst relatief aan iemands eigen eerdere prestaties (voorstel).',
    open: 'Hoe impact precies wordt gemeten.',
    refs: [15, 18, 30, 50],
  },
  {
    name: 'Efficiëntiescore',
    status: 'idee',
    what: 'Impact per gepubliceerde post.',
    detail:
      'Een hypothese om te testen, geen definitieve formule. Nicheonderzoek en buddyhulp tellen wel voor actie-XP, maar niet als noemer. Bij weinig publicaties kan de ratio sterk schommelen.',
    refs: [19],
  },
  {
    name: 'Relatieve groei',
    status: 'besloten',
    what: 'Vooruitgang ten opzichte van jezelf, bijvoorbeeld week-op-week.',
    detail: 'Zo zien beginners hun vooruitgang zonder alleen met gevorderde teamleden vergeleken te worden.',
    open: 'Groeimetriek, nulmeting en kleine aantallen.',
    refs: [31],
  },
];

export const leaderboard = {
  refs: [16, 17, 18, 32],
  rules: [
    { status: 'besloten' as ItemStatus, text: 'In de MVP alleen zichtbaar binnen het eigen team; personen staan erop, niet teams.' },
    { status: 'besloten' as ItemStatus, text: 'Actie-XP en impactpunten als twee aparte kolommen, nooit samengevoegd tot één score.' },
    { status: 'besloten' as ItemStatus, text: 'Loopt per kalendermaand en begint daarna opnieuw.' },
    { status: 'voorstel' as ItemStatus, text: 'Totale XP, levels en historie blijven bewaard.' },
    { status: 'later' as ItemStatus, text: 'Competitie tussen teams valt buiten de MVP.' },
  ],
  open: 'Komt er één sortering, en zo ja: welke kolom is leidend?',
  people: ['Carsten', 'Benno'],
};

export const badges = {
  refs: [33, 34, 35, 36],
  categories: ['Meeste actie-XP', 'Grootste persoonlijke groei', 'Hoogste impact-efficiëntie'],
  categoriesStatus: 'voorstel' as ItemStatus,
  rules: [
    'Uitgedeeld aan het einde van iedere kalendermaand.',
    'Puur symbolisch: geen extra XP of functionele voordelen.',
    'Alle verdiende badges blijven in de profielhistorie.',
    'Optioneel: één badge uit de afgelopen maand uitlichten bij je profielfoto.',
    'De uitgelichte badge vervalt automatisch bij de volgende maandcyclus.',
  ],
  warning:
    'Groei en impact-efficiëntie vragen een minimumactiviteit of andere correctie voor kleine aantallen; de regels zijn nog te bepalen.',
};

export const social = {
  refs: [11, 12, 13, 14],
  flywheel: [
    { who: 'Benno', text: 'vinkt af dat hij een LinkedIn-post of artikel heeft geschreven.' },
    { who: 'Carsten', text: 'krijgt een in-appmelding met een actie: ‘Deel Benno’s post’.' },
    { who: 'Samen', text: 'versterken ze elkaars bereik. Het werkt wederzijds.' },
  ],
  points: [
    {
      status: 'besloten' as ItemStatus,
      title: 'Geen LinkedIn-koppeling nodig',
      text: 'Voor deze eerste flow is een directe integratie niet nodig: handmatig afvinken kan het event activeren.',
      refs: [12],
    },
    {
      status: 'besloten' as ItemStatus,
      title: 'Geen verplichte peerreviews',
      text: 'Deelnemers weten zelf mogelijk nog niet wat een goede post is. De buddy signaleert, moedigt aan, deelt en houdt in beweging, maar keurt niets goed.',
      refs: [13],
    },
    {
      status: 'besloten' as ItemStatus,
      title: 'Twee soorten reeksen',
      text: 'Persoonlijke missies bouwen een persoonlijke reeks, teammissies een teamreeks. Ze worden afzonderlijk bijgehouden.',
      refs: [14],
    },
    {
      status: 'idee' as ItemStatus,
      title: 'Inhoudelijke begeleiding door AI',
      text: 'Eventuele inhoudelijke begeleiding kan door AI worden gegeven.',
      refs: [13],
    },
  ],
  open: [
    'Welke buddy-acties zijn verplicht en welke optioneel?',
    'Frequentie en regels voor het voortzetten of verbreken van een reeks, en beloningen.',
  ],
};

export interface CoachCard extends Ref {
  title: string;
  status: ItemStatus;
  text: string;
  bullets?: { status: ItemStatus; text: string }[];
}

export const coach: CoachCard[] = [
  {
    title: 'Onboarding: vaste vragen, geen vrij gesprek',
    status: 'besloten',
    text: 'Niet de gebruiker kiest zelf beginner, gemiddeld of ervaren: de intake bepaalt het startniveau. Die intake is een vaste, deterministische set vragen, voor voorspelbare UX, consistente beoordeling en zonder onnodige AI-kosten.',
    bullets: [
      {
        status: 'besloten',
        text: 'Regels maken er een startprofiel van: ervaring per vaardigheid, doelen, beschikbare tijd en publicatiehistorie.',
      },
      { status: 'voorstel', text: 'Het niveau is een aanpasbare inschatting die je kunt corrigeren; AI-verdieping alleen waar nodig.' },
    ],
    refs: [27, 28],
  },
  {
    title: 'Missies op maat, met een groeiende bibliotheek',
    status: 'besloten',
    text: 'In de MVP genereert de AI-agent gepersonaliseerde missies op basis van het onboardingprofiel en de doelen. Bruikbare missies gaan naar een herbruikbare library; bij een volgend verzoek zoekt de agent daar eerst.',
    bullets: [
      { status: 'besloten', text: 'Een afvinkactie is niet hetzelfde als ‘bewezen effectief’.' },
      { status: 'voorstel', text: 'Per missie een sjabloon met doel, niveau, tijd, stappen, bewijs, XP en tags.' },
    ],
    refs: [29, 30],
  },
  {
    title: 'Research als fundament',
    status: 'besloten',
    text: 'Een research-agent start bij algemene, onderbouwde best practices en vertaalt die naar niche, doelen en ervaringsfase. De research wordt één keer per maand vernieuwd en centraal opgeslagen.',
    bullets: [
      { status: 'besloten', text: 'Onderscheid principes, nichegebonden hypotheses en onbewezen trends.' },
      { status: 'voorstel', text: 'Vermijd de claim dat populariteit of bereik automatisch gelijkstaat aan goede personal branding.' },
    ],
    refs: [21, 37, 38, 39],
  },
  {
    title: 'Dagelijkse kans-alerts',
    status: 'besloten',
    text: 'Eén dagelijkse, opt-in selectie van relevante kansen, zoals een LinkedIn-discussie waarop je inhoudelijk kunt reageren. Kans-alerts zijn optioneel en onderbreken geen reeks.',
    bullets: [
      { status: 'voorstel', text: 'Losse kans-alerts waarmee je extra punten verdient; de puntentoekenning is nog open.' },
      { status: 'voorstel', text: 'Maximaal drie per dag, gerangschikt op relevantie.' },
      { status: 'voorstel', text: 'Voorkom beloning voor betekenisloze reacties of spam.' },
      { status: 'open', text: 'Haalbaarheid en kosten worden eerst getoetst in een technische spike (go/no-go; fallback: minder vaak).' },
    ],
    refs: [22, 23, 40],
  },
  {
    title: 'Proactief, zonder push',
    status: 'besloten',
    text: 'De coach signaleert achterstand of blokkades, maar toont advies pas als je het platform opent. Geen pushnotificaties omdat je achterloopt.',
    bullets: [
      { status: 'besloten', text: 'Behulpzaam en niet-bestraffend; geen herhaalde meldingen.' },
      { status: 'besloten', text: 'Detectie kan deterministisch; AI alleen voor persoonlijke formulering of aanpassing.' },
    ],
    refs: [41, 42],
  },
  {
    title: 'Een coach die leert, met jouw toestemming',
    status: 'besloten',
    text: 'De coach mag op basis van gedrag een aanpassing van de volgende weekplanning voorstellen, maar voert zo’n gedragsgebaseerde aanpassing niet door zonder jouw bevestiging.',
    bullets: [
      { status: 'besloten', text: 'Bij elk expliciet uitstel: één snelle redenvraag met vaste opties, zonder AI.' },
      { status: 'later', text: 'Knop ‘Chat hierover’ en een reflectiecheck bij herhaald uitstel.' },
    ],
    refs: [43, 44, 45],
  },
  {
    title: 'Twee AI-routes naar je niche',
    status: 'idee',
    text: 'Route A: niche en expertise binnen het platform ontdekken met AI. Route B: een prompt in je eigen persoonlijke AI-agent met rijke context, en de uitkomst meenemen naar het platform.',
    bullets: [{ status: 'idee', text: 'Beide routes kunnen naast elkaar bestaan.' }],
    refs: [9, 10],
  },
];

export interface ResearchQuestion extends Ref {
  q: string;
  state: 'beantwoord' | 'deels' | 'open';
  answer: string;
  remaining?: string;
}

/** The five "Te onderzoeken" questions and where the log currently stands. */
export const researchQuestions: ResearchQuestion[] = [
  {
    q: 'Voor wie is het platform bedoeld?',
    state: 'beantwoord',
    answer:
      'Ondernemers en professionals. Zowel absolute beginners als ervaren gebruikers die vooral de gamification aantrekkelijk vinden.',
    refs: [1, 26],
  },
  {
    q: 'Welk gedrag wordt beloond en hoe?',
    state: 'deels',
    answer:
      'Afgeronde missies leveren actie-XP via vaste inspanningscategorieën. Kans-alerts kunnen extra punten opleveren. Maandbadges zijn puur symbolisch.',
    remaining: 'Categoriegrenzen, anti-gamingregels en de punten voor kans-alerts.',
    refs: [22, 34, 50, 51],
  },
  {
    q: 'Hoe meet je voortgang en daadwerkelijke impact?',
    state: 'deels',
    answer:
      'Actie-XP en impactpunten blijven gescheiden; daarnaast relatieve groei ten opzichte van jezelf. Een efficiëntiescore is een hypothese. Impactmeting is een optionele laag, niet de toegangspoort tot XP.',
    remaining: 'Groeimetriek, nulmeting en omgang met kleine aantallen.',
    refs: [18, 19, 30, 31],
  },
  {
    q: 'Hoe voorkom je oppervlakkige engagement-prikkels?',
    state: 'deels',
    answer:
      'Afgerond is succesvol: groei in bereik is geen voorwaarde voor XP. Voorstel: geen beloning voor betekenisloze reacties of spam.',
    remaining: 'Hoe voorkomen we dat populariteit wordt verward met kwaliteit? De anti-gamingregels worden bij hervatting uitgewerkt.',
    refs: [21, 22, 30, 37, 51],
  },
  {
    q: 'Wat is de kleinste testbare MVP?',
    state: 'deels',
    answer: 'Er liggen al MVP-besluiten (zie hieronder). De MVP-scope wordt afgebakend zodra het conceptdocument volledig is.',
    remaining: 'Resterende MVP-specificatie en validatie.',
    refs: [20, 51],
  },
];

export interface ScopeItem extends Ref {
  text: string;
}

export const mvpScope: { inMvp: ScopeItem[]; notInMvp: ScopeItem[]; first: ScopeItem[] } = {
  inMvp: [
    { text: 'Leaderboard alleen binnen het eigen team, met personen als rijen en twee aparte kolommen.', refs: [17, 18] },
    { text: 'De AI-agent genereert gepersonaliseerde missies en vult een herbruikbare library.', refs: [29] },
    { text: 'Afgerond is succesvol; een publicatiemissie vraagt de URL van de post, zonder externe verificatie.', refs: [30] },
    { text: 'Eén flexibele weeklijst, zonder vaste uitvoerdagen.', refs: [47] },
    { text: 'Aanpassen = vervangen, doorschuiven naar volgende week of verwijderen; missie-inhoud is niet bewerkbaar.', refs: [48] },
    { text: 'Vervangen: kies uit drie alternatieven. Vervangen levert zelf geen XP op.', refs: [49] },
    { text: 'Bij elk expliciet uitstel een redenvraag met vaste opties, zonder modelcall.', refs: [45] },
    { text: 'De coach stelt planningsaanpassingen voor, maar voert ze niet automatisch door.', refs: [43] },
    { text: 'Handmatig afvinken volstaat; een automatische LinkedIn-koppeling is geen vereiste voor de eerste test.', refs: [12, 21] },
  ],
  notInMvp: [
    { text: 'Competitie tussen teams.', refs: [17] },
    { text: 'Knop ‘Chat hierover’ bij uitstel, die een AI-coachsessie start.', refs: [45] },
    { text: 'Patroonherkenning en een tweede reflectiecheck bij herhaald uitstel.', refs: [43] },
  ],
  first: [
    { text: 'Technische spike, vroeg in de MVP-ontwerpfase: kan de dagelijkse opt-in kansenscan kostenefficiënt werken?', refs: [40] },
  ],
};

export const spike = {
  refs: [40],
  intro:
    'Een onzekerheid die vóór een architectuurkeuze gevalideerd moet worden: hoe kan de dagelijkse opt-in kansenscan kostenefficiënt werken?',
  questions: [
    'Welke bronnen en toegestane API’s leveren bruikbare, actuele nichegebonden discussies en kansen (inclusief beperkingen van LinkedIn-toegang)?',
    'Kan één gedeelde scan per niche meerdere gebruikers bedienen, met goedkope personalisatie achteraf?',
    'Welke combinatie van planning, caching, deduplicatie, filters en AI-rangschikking minimaliseert calls en tokens?',
    'Wat zijn de kosten per actieve opt-in-gebruiker per dag/maand, en wat is de kwaliteit van de kansen?',
    'Hoe vers zijn de resultaten en hoe voorkomen we irrelevante notificaties?',
  ],
  outcome:
    'Een klein werkend prototype met gemeten kosten, bronbeschikbaarheid, relevantie en latency; een go/no-go-besluit en eventueel een goedkopere fallback, zoals minder frequent of handmatig aangeleverde bronnen.',
  caveat: 'Geen onbewezen claim dat LinkedIn-discussies via een publieke API volledig doorzoekbaar zijn.',
};

export const nextSteps = {
  refs: [51],
  intro: 'De brainstorm is op verzoek afgerond. Bij hervatting, in deze volgorde:',
  steps: ['Categoriegrenzen en anti-gamingregels uitwerken.', 'De resterende MVP-specificatie.', 'Validatie.'],
};
