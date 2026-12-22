import type { Family } from './types'

export const families: Family[] = [
  {
    id: 'inhoud', name: 'Content', nl: 'Inhoud', question: 'Wat vertelt of toont de agent?',
    intro: 'Alles wat je leest of bekijkt. De agent wacht nergens op en er verandert niets buiten het gesprek.',
    identity: 'Bericht-ID en volgnummer van het onderdeel binnen de beurt.',
    fallback: 'De platte tekst van het antwoord.',
    a11y: 'Echte koppen, lijsten en tabellen in de HTML. Nieuwe tekst wordt rustig aangekondigd (aria-live="polite"), niet per woord.',
  },
  {
    id: 'vragen', name: 'Questions', nl: 'Vragen', question: 'Wat wil de agent van je weten?',
    intro: 'De agent mist informatie en vraagt die op. Een antwoord geeft richting, maar is nog geen toestemming om iets uit te voeren.',
    identity: 'Request-ID van de vraag, plus sessie-ID. Bij een subagent ook de ID van de onderliggende sessie.',
    fallback: 'De vraag als gewone tekst, te beantwoorden via het berichtveld.',
    a11y: 'De vraag is het label van de groep. Pijltjestoetsen wisselen tussen opties, spatie kiest, Enter verstuurt. De focus springt niet vanzelf naar een nieuwe vraag.',
  },
  {
    id: 'besluiten', name: 'Decisions', nl: 'Besluiten', question: 'Wat mag er gebeuren?',
    intro: 'De gebruiker geeft toestemming of beoordeelt een voorstel. Technische toestemming en inhoudelijke goedkeuring zijn twee verschillende besluiten en horen er ook verschillend uit te zien.',
    identity: 'Request-ID van het besluit, de sessie, en het object of de tool waar het over gaat.',
    fallback: 'Tekst met actie, gegevens en gevolg, plus twee knoppen: toestaan en weigeren.',
    a11y: 'De titel noemt actie en object. Knoppen hebben een unieke naam ("Mail versturen", niet "OK"). Weigeren kan altijd met het toetsenbord.',
  },
  {
    id: 'uitvoering', name: 'Work', nl: 'Uitvoering', question: 'Wat is de agent aan het doen?',
    intro: 'Werk dat je volgt. De status komt uit de uitvoering zelf, niet uit wat het model erover zegt.',
    identity: 'Tool-call-ID of taak-ID, met de sessie waarin het werk loopt.',
    fallback: 'Eén regel tekst met de laatste bekende status en het tijdstip.',
    a11y: 'Statuswisselingen via role="status", hooguit één melding per stap. Beweging stopt bij prefers-reduced-motion.',
  },
  {
    id: 'resultaten', name: 'Results', nl: 'Resultaten', question: 'Wat is er ontstaan?',
    intro: 'Iets dat ook buiten het gesprek bruikbaar blijft. Een voorstel, een concept en een uitgevoerd resultaat zijn verschillende toestanden en mogen nooit op elkaar lijken.',
    identity: 'Eigen artefact- of object-ID. Het resultaat blijft bestaan als het gesprek wordt gesloten.',
    fallback: 'Markdownweergave van het resultaat, met een link om het bestand of object te openen.',
    a11y: 'De kaart heeft een kop met naam en status in tekst. Status is nooit alleen een kleur.',
  },
  {
    id: 'herstel', name: 'Recovery', nl: 'Herstel', question: 'Wat ging er mis en hoe kom je verder?',
    intro: 'Een eigen familie, niet alleen een rode regel tekst. Elke toestand vertelt wat er gebeurde en biedt een volgende stap.',
    identity: 'ID van de mislukte aanroep of verlopen vraag, zodat opnieuw proberen op het juiste werk slaat.',
    fallback: 'Een zin met wat er gebeurde en wat de gebruiker nu kan doen.',
    a11y: 'role="alert" alleen als de beurt stopt; anders role="status". De herstelactie staat direct na de melding in de tabvolgorde.',
  },
]

export const familyOf = (id: string) => families.find((f) => f.id === id)!
