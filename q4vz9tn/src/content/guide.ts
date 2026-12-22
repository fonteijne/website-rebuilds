/** Tekst van de achtergrondpagina's, op basis van het onderzoeksrapport. */
export const lifecycle: { id: string; label: string; who: string; text: string; state: string; component: string }[] = [
  { id: 'aangemaakt', label: 'Aangemaakt', who: 'Agent', text: 'De agent mist informatie en maakt een vraag aan. Er is nu een ID waar alles aan vastzit.', component: 'active-run', state: 'bezig' },
  { id: 'wacht', label: 'Wacht op antwoord', who: 'Gebruiker', text: 'De vraag staat in beeld en de uitvoering staat stil. Dat moet zichtbaar zijn, ook als de vraag uit beeld is gescrold.', component: 'single-choice', state: 'open' },
  { id: 'kiest', label: 'Gebruiker kiest of typt', who: 'Gebruiker', text: 'De keuze is nog lokaal. Er is niets verstuurd en alles kan nog veranderen.', component: 'single-choice', state: 'gekozen' },
  { id: 'verstuurd', label: 'Antwoord wordt verstuurd', who: 'Interface', text: 'De knoppen zijn even uitgeschakeld, zodat een antwoord niet dubbel aankomt.', component: 'single-choice', state: 'versturen' },
  { id: 'geaccepteerd', label: 'Antwoord geaccepteerd', who: 'Runtime', text: 'De runtime bevestigt de ontvangst. De vraag krimpt tot één regel.', component: 'single-choice', state: 'beantwoord' },
  { id: 'hervat', label: 'Agent hervat', who: 'Agent', text: 'De uitvoering gaat verder met het antwoord.', component: 'tool-activity', state: 'bezig' },
]
export const detours: { title: string; text: string; component: string; state: string }[] = [
  { title: 'Versturen mislukt', text: 'De keuze blijft staan en opnieuw versturen kan direct.', component: 'single-choice', state: 'fout' },
  { title: 'Vraag overgeslagen', text: 'De agent verwerkt de afwijzing en vraagt niet nog eens hetzelfde.', component: 'single-choice', state: 'overgeslagen' },
  { title: 'Uitvoering gestopt', text: 'De vraag is niet meer actief. Een antwoord zou nergens aankomen.', component: 'stale-interaction', state: 'verlopen' },
  { title: 'Elders beantwoord', text: 'Het antwoord is alleen nog te lezen, met waar en wanneer het is gegeven.', component: 'stale-interaction', state: 'elders' },
  { title: 'Vraag vervangen', text: 'De oude versie wordt uitgezet en verwijst naar de nieuwe.', component: 'stale-interaction', state: 'vervangen' },
]
export const variants: { title: string; component: string; state: string }[] = [
  { title: 'Eén keuze', component: 'single-choice', state: 'open' },
  { title: 'Meerdere keuzes', component: 'multiple-choice', state: 'gekozen' },
  { title: 'Keuze plus eigen antwoord', component: 'custom-answer', state: 'anders' },
  { title: 'Meerdere vragen achter elkaar', component: 'bundled-questions', state: 'stap2' },
  { title: 'Vraag vanuit een subagent', component: 'subagent-card', state: 'vraag' },
  { title: 'Verbindingsvraag', component: 'authentication', state: 'open' },
  { title: 'Beantwoorde vraag', component: 'custom-answer', state: 'beantwoord' },
  { title: 'Vervallen vraag', component: 'clarification', state: 'vervallen' },
]
export const places: [string, string][] = [
  ['Openstaande vraag', 'Beslissingen'], ['Goedkeuring', 'Goedkeuringenoverzicht'], ['Langlopende taak', 'Actief werk'], ['Document', 'Bestanden of projectruimte'],
  ['Aangemaakte taak', 'Takenoverzicht'], ['Routinevoorstel', 'Routines'], ['Te onthouden voorkeur', 'Geheugenbeheer'], ['Probleem met een koppeling', 'Instellingen voor integraties'],
]
export const origins: [string, string, string][] = [
  ['Model', 'Het taalmodel schrijft tekst of gestructureerde inhoud.', 'Controleer de vorm voordat je die toont. “Ik ben klaar” betekent niet dat het werk af is.'],
  ['Toolaanroep', 'De agent vraagt om een actie, de runtime voert die uit.', 'Een aanvraag is nog geen resultaat.'],
  ['Runtime', 'De uitvoering zelf meldt start, stop en status.', 'Dit is de bron voor voortgang.'],
  ['Beleid', 'De toestemmingslaag beslist of iets mag.', 'Het model kan zichzelf geen toestemming geven.'],
  ['Toolresultaat', 'Een extern systeem antwoordt.', 'Alleen dit bewijst dat iets is gebeurd. “Mail verstuurd” zonder dit antwoord is een bewering.'],
  ['Applicatie', 'Jullie eigen laag leidt iets af, zoals een samenvatting of voorstel.', 'Houd zichtbaar dat dit een afleiding is.'],
]
export const rules: string[] = [
  'Een vraag vraagt om informatie, een besluit geeft toestemming. Geef ze een verschillende vorm.',
  'Voorstel, concept en uitgevoerd zijn drie toestanden. Ze mogen nooit op elkaar lijken.',
  'Wat is afgehandeld krimpt tot één regel. Per moment vraagt hooguit één ding om aandacht.',
  'Rood is voor fouten. Geblokkeerd krijgt een slot, een neutrale kleur en wie het kan wijzigen.',
  'Knoppen beginnen met het werkwoord en noemen het gevolg: “Mail versturen”, niet “OK”.',
  'Kan iets worden teruggedraaid, bied dat dan aan in plaats van een extra bevestiging.',
  'Toon wat de agent doet, niet zijn volledige gedachtegang.',
  'Elke rijke weergave heeft een leesbare variant in tekst.',
]
export const firstVersion: [string, string[]][] = [
  ['Tekst en gestructureerde antwoorden', ['text-answer', 'structured-answer']],
  ['Eén keuze, meerdere keuzes, eigen antwoord', ['single-choice', 'multiple-choice', 'custom-answer']],
  ['Toestemmingsverzoek', ['execution-permission', 'access-permission']],
  ['Concept beoordelen, aanpassen en uitvoeren', ['action-confirmation', 'draft-review']],
  ['Toolactiviteit', ['tool-activity', 'active-run']],
  ['Plan', ['plan']],
  ['Wachten op gebruiker of systeem', ['waiting-user', 'waiting-system']],
  ['Bestandskaart met preview', ['file-card', 'document-preview']],
  ['Objectkaart', ['object-card']],
  ['Fout, deelresultaat en herstel', ['tool-error', 'partial-result']],
  ['Bronnen', ['citation']],
  ['Uitvoeringsbewijs', ['execution-receipt']],
]
export const checks: string[] = [
  'Eén keuze beantwoorden', 'Meerdere keuzes beantwoorden', 'Een eigen antwoord geven', 'Meerdere vragen achter elkaar', 'Een toestemming weigeren',
  'Een vraag vanuit een subagent', 'Herladen terwijl een vraag openstaat', 'Een MCP App met terugval op tekst', 'Een uitvoering die deels mislukt',
]
export const findings: string[] = [
  'Vragen staan in OpenWork nu standaard in het gesprek zelf, niet meer boven het berichtveld. Toestemmingen staan nog wel boven het berichtveld.',
  'Er is ook een vraag die de agent niet laat wachten (ask_without_waiting).',
  'Er staat een prototype voor formulieren in de code, achter de instelling OPENWORK_ASK_FORM.',
  'Diagrammen met zoom, een bronweergave, een voorstelkaart voor automatiseringen en viewers voor documenten en spreadsheets bestaan al.',
  'Een plan toont nu alleen een korte regel, zonder de stappen. Daar is dus ontwerpwerk nodig.',
]
export const unsure: string[] = [
  'Versies verschillen. Wat in de broncode staat, zit niet vanzelf in jullie build.',
  'De hele keten van vraag tonen, beantwoorden en hervatten is niet in jullie build getest.',
  'Welke MCP Apps werken, hangt af van de host. Test ze per app.',
  'De lijst is niet eindig. Een nieuw soort reactie moet altijd terugvallen op tekst.',
]
