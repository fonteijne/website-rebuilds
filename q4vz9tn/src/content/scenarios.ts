/** Nagespeelde gesprekken. Vaste scripts: er zit geen taalmodel achter. */
export type Node =
  | { kind: 'say'; text: string; next?: string }
  | {
      kind: 'component'; id: string; start: string
      /** toestand(en) die het gesprek laten doorgaan, met de volgende stap */
      next: Record<string, string>
      /** loopt vanzelf door naar deze toestand na ms */
      auto?: [string, number]
      /** verdwijnt zodra het gesprek verdergaat */
      transient?: boolean
      why: string
    }
export type Scenario = { id: string; label: string; summary: string; request: string; nodes: Record<string, Node> }

export const scenarios: Scenario[] = [
  {
    id: 'afspraak', label: 'Afspraak plannen', summary: 'Vragen, een plan en een actie die anderen zien.',
    request: 'Plan volgende week een uur met Noor over Atlas.',
    nodes: {
      start: { kind: 'component', id: 'active-run', start: 'start', auto: ['klaar', 2600], transient: true, next: { klaar: 'wie' }, why: 'De runtime meldt dat de beurt loopt. Deze regel verdwijnt zodra er iets te tonen is.' },
      wie: { kind: 'component', id: 'object-picker', start: 'open', next: { beantwoord: 'agenda' }, why: 'Er zijn twee contacten met de naam Noor.' },
      agenda: { kind: 'component', id: 'single-choice', start: 'open', next: { beantwoord: 'plan', overgeslagen: 'aanname' }, why: 'Er zijn twee agenda’s en de agent mag niet raden.' },
      aanname: { kind: 'component', id: 'assumption', start: 'open', next: { bevestigd: 'plan', gecorrigeerd: 'plan' }, why: 'De vraag is overgeslagen, dus de agent maakt zijn aanname zichtbaar.' },
      plan: { kind: 'component', id: 'plan', start: 'bezig', auto: ['klaar', 2600], next: { klaar: 'moment' }, why: 'De agent werkt in meerdere stappen.' },
      moment: { kind: 'component', id: 'date-picker', start: 'open', next: { beantwoord: 'akkoord' }, why: 'Een keuze, nog steeds geen toestemming.' },
      akkoord: { kind: 'component', id: 'action-confirmation', start: 'open', next: { bevestigd: 'bewijs', afgewezen: 'niet' }, why: 'Noor krijgt hier iets van te zien. Nu pas gaat het om toestemming.' },
      bewijs: { kind: 'component', id: 'execution-receipt', start: 'klaar', next: { klaar: 'duur', ongedaan: 'duur' }, why: 'De agenda heeft bevestigd. Dit is geen uitspraak van het model.' },
      duur: { kind: 'component', id: 'active-run', start: 'klaar', next: { klaar: 'onthoud' }, why: 'Klaar volgens de runtime. Het werk klapt samen tot één regel.' },
      onthoud: { kind: 'component', id: 'memory-proposal', start: 'open', next: { onthouden: 'eind', afgewezen: 'eind' }, why: 'De applicatie herkent een voorkeur en vraagt of die bewaard mag worden.' },
      niet: { kind: 'say', text: 'Goed, ik heb niets aangemaakt en niemand een bericht gestuurd. Laat maar weten als je een ander moment wilt.' },
      eind: { kind: 'say', text: 'Klaar. Wil je dat ik voor het gesprek met Noor een korte agenda maak?' },
    },
  },
  {
    id: 'rapport', label: 'Rapport maken', summary: 'Bronnen, een voorstel en een concept om te beoordelen.',
    request: 'Maak een kort rapport over de voortgang van Atlas en mail het naar Noor.',
    nodes: {
      start: { kind: 'component', id: 'bundled-questions', start: 'stap1', next: { beantwoord: 'toegang' }, why: 'Drie korte vragen horen bij elkaar en komen dus samen.' },
      toegang: { kind: 'component', id: 'access-permission', start: 'lezen', next: { toegestaan: 'lezen', geweigerd: 'geen' }, why: 'Het beleid bepaalt dat deze map toestemming vraagt.' },
      geen: { kind: 'say', text: 'Zonder die map kan ik geen betrouwbaar rapport maken. Je kunt ook zelf een document toevoegen, dan gebruik ik alleen dat.' },
      lezen: { kind: 'component', id: 'tool-activity', start: 'bezig', auto: ['klaar', 1800], next: { klaar: 'bevinding' }, why: 'De runtime meldt welke tool er draait.' },
      bevinding: { kind: 'component', id: 'citation', start: 'klaar', auto: ['klaar', 900], next: { klaar: 'voorstel' }, why: 'Het antwoord steunt op bronnen die je kunt openen.' },
      voorstel: { kind: 'component', id: 'decision-proposal', start: 'voorstel', next: { overgenomen: 'export' }, why: 'Een advies. Overnemen legt de keuze vast en voert nog niets uit.' },
      export: { kind: 'component', id: 'execution-permission', start: 'open', next: { toegestaan: 'bestand', geweigerd: 'zonder' }, why: 'De agent wil een opdracht uitvoeren. Dat is een technisch besluit.' },
      zonder: { kind: 'component', id: 'document-preview', start: 'klaar', auto: ['klaar', 900], next: { klaar: 'mail' }, why: 'Er is geen pdf gemaakt. De inhoud blijft wel leesbaar.' },
      bestand: { kind: 'component', id: 'file-card', start: 'maken', auto: ['klaar', 1700], next: { klaar: 'mail' }, why: 'Het bestand blijft bestaan, ook buiten dit gesprek.' },
      mail: { kind: 'component', id: 'draft-review', start: 'concept', next: { verstuurd: 'eind', weggegooid: 'weg' }, why: 'Een concept is nog niet verstuurd, en dat moet je kunnen zien.' },
      weg: { kind: 'say', text: 'Het concept is weg en er is niets verstuurd.' },
      eind: { kind: 'say', text: 'De mail is onderweg naar Noor. Zal ik vrijdag kijken of er al antwoord is?' },
    },
  },
  {
    id: 'mis', label: 'Er gaat iets mis', summary: 'Deels gelukt, een verlopen aanmelding en een onderbreking.',
    request: 'Zet de actiepunten uit het overleg in mijn takenlijst en vat mijn mail over Atlas samen.',
    nodes: {
      start: { kind: 'component', id: 'tool-activity', start: 'bezig', auto: ['groep', 1700], next: { groep: 'deels' }, why: 'Afgeronde stappen worden samengevoegd tot één regel.' },
      deels: { kind: 'component', id: 'partial-result', start: 'deels', next: { compleet: 'mail', gelaten: 'mail' }, why: 'Vier taken bestaan echt. Eén niet, met de reden erbij.' },
      mail: { kind: 'component', id: 'connection-required', start: 'verlopen', next: { hersteld: 'limiet', zonder: 'halve' }, why: 'De aanmelding verliep halverwege. Wat al gelezen was, blijft bewaard.' },
      limiet: { kind: 'component', id: 'background-task', start: 'bezig', auto: ['klaar', 2600], next: { klaar: 'goed', mislukt: 'afgebroken' }, why: 'Lang werk hoeft het gesprek niet bezet te houden.' },
      afgebroken: { kind: 'say', text: 'Ik heb 180 van de 240 mails gelezen. Wil je op basis daarvan een samenvatting, of ga ik later verder?' },
      halve: { kind: 'say', text: 'Uit de eerste 40 mails: de oplevering schuift naar 1 maart. Ik heb 200 mails niet gelezen, dus hier kan iets ontbreken.' },
      goed: { kind: 'say', text: 'Uit je mail blijkt dat de oplevering naar 1 maart schuift. Noor vraagt je nog om een reactie voor vrijdag.' },
    },
  },
]
