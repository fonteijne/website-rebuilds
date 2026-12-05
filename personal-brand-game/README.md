# Personal branding als spel: conceptdocument

Een webversie van het conceptdocument voor een gamificationplatform rond het opbouwen en onderhouden van je personal brand. Alle ideeën, besluiten, inzichten en open vragen uit de brainstorm van 3 december 2026 staan op één pagina, die je later kunt terugvinden.

Dit is geen rebuild van een bestaande site. Er is dus geen oude URL-structuur die behouden moet blijven.

## Wat staat erop

- **Concept**: doelgroep, kernidee, probleem en motivatie, hypothesen.
- **Spel**: de speelronde (intake → weekplan → missies → afronden → actie-XP → buddy-actie → maandranglijst), het scoremodel, het leaderboard, de badges en de sociale laag.
- **AI-coach**: onboarding, missiebibliotheek, research, kans-alerts, proactieve en lerende coach.
- **Prototype**: een klikbare schets van week 1 van Carsten. Je kunt missies afvinken (met URL-bewijs bij een post), vervangen door één van drie alternatieven, doorschuiven met een redenvraag, Benno's post delen en een kans-alert doen. Het is een illustratie, geen ontwerpbesluit.
- **MVP**: de stand van de vijf onderzoeksvragen, de MVP-scope, de technische spike en de volgende stap.
- **Logboek**: alle 51 items uit de sessie, in volgorde. Per uitspraak zie je of die besloten is, een voorstel, een idee of iets voor na de MVP. Je kunt filteren, zoeken en uitklappen. Open vragen verwijzen naar het latere item dat ze beantwoordt.
- **Open vragen**: alle open vragen per thema, met hun status (open, deels beantwoord, beantwoord).

Overal staan verwijzingen als "Logboek #28". Een klik springt naar dat item en klapt het open.

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4 (`@tailwindcss/vite`) · GSAP 3 + `@gsap/react` (ScrollTrigger, DrawSVG) · Lenis, aangedreven door `gsap.ticker` · fonts via `@fontsource-variable` (Bricolage Grotesque, Inter).

## Ontwikkelen

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + productiebuild naar dist/
npm run preview    # productiebuild lokaal bekijken
npm test           # inhoudscontroles (Node 22+)
```

## Structuur

```
src/
  content/          alle tekst; componenten renderen alleen
    types.ts        het inhoudsmodel (LogEntry, ItemStatus, FollowUp …)
    log-part1.ts    logboek #1–#25
    log-part2.ts    logboek #26–#51
    log.ts          voegt beide delen samen
    concept.ts      het verhaal: concept, spelmechaniek, scores, coach, MVP
    prototype.ts    voorbeeldmissies en teksten van de klikbare schets
    stats.ts        tellingen voor hero en open vragen (afgeleid, niet handmatig)
    meta.ts         labels voor statussen en thema's
  components/
    sections/       één component per sectie
    prototype/      de klikbare schets
    ui/             StatusChip, Refs, Modal, SectionHead, FollowUpLink
    SmoothScroll.tsx  Lenis op gsap.ticker
  lib/
    gsap.ts         registreert de plugins op één plek, plus de media queries
    anchors.ts      in-page navigatie (scrollen + focus), met en zonder Lenis
    logFocus.ts     springen naar een logboek-item
    mount.ts        secties stapsgewijs laden na de eerste paint
tests/content.test.ts  nummering, verwijzingen, en geen verzonnen scores
```

### Inhoud aanpassen

- Nieuwe sessie? Voeg items toe aan het logboek (doorlopend genummerd) en werk `concept.ts` bij waar het verhaal verandert.
- Statussen: `besloten` alleen als de bron het bevestigt; anders `voorstel`, `idee` of `later`. Open punten horen in `open`, niet in `items`.
- Een open vraag die later beantwoord wordt, krijgt een `followUp` met het nummer van het latere item.
- Draai `npm test` na wijzigingen.

## Toegankelijkheid en beweging

- Alle animaties gebruiken `useGSAP` met een `scope` en `gsap.matchMedia()`. Bij `prefers-reduced-motion: reduce` start Lenis niet en blijft alles statisch en volledig leesbaar.
- We animeren alleen `transform` en `opacity`; de reveal-animatie gebruikt `opacity`, dus inhoud blijft focusbaar.
- Dialogen (`src/components/ui/Modal.tsx`) zijn een `<dialog>` met `show()` in een portal, met eigen backdrop, focus-trap, Esc, `aria-modal="true"` en focus terug naar de opener. Geen `showModal()`: die maakt de rest van de pagina inert en herberekent daarvoor de stijl van het hele document (140–260 ms per open op een 4x vertraagde CPU), wat de INP-norm alleen al overschrijdt. Lenis pauzeert zolang een dialoog open is.
- Het mobiele menu is een disclosure (knop met `aria-expanded`, Esc en klik buiten sluiten), geen modal.

## Performance

De pagina is lang (51 logboek-items, ruim 80 open vragen). Om de main thread vrij te houden:

- De hero rendert eerst; daarna komt na elke paint één sectie bij (`src/lib/mount.ts`). Ankerlinks en "Logboek #n"-verwijzingen wachten tot alles er is (en laden de rest direct als je eerder klikt). Bij een deep link (`#log-12`) laadt alles meteen.
- Animaties van secties onder de vouw starten in een eigen taak na de commit (`useDeferredGSAP` in `src/lib/gsap.ts`), zodat geen taak lang blokkeert.
- De inhoud van een logboek-item rendert pas als je het openklapt.
- De kop in de hero is in de markup in woorden gesplitst (geen SplitText-meting); de grootste alinea (LCP) heeft geen fade-in.
- De twee Latin-fontbestanden worden voorgeladen (`vite.config.ts`).
- React en GSAP/Lenis staan in eigen chunks (`vite.config.ts`), zodat een inhoudswijziging alleen de kleine app-chunk ververst.
- Reveals: blokken die bij een sprong (anker, deep link) al voorbij zijn, verschijnen meteen; na layoutwijzigingen (filters, prototype) ververst één ResizeObserver de ScrollTrigger-posities.
- Logboek-items gebruiken `content-visibility: auto`.

Gemeten met Lighthouse 13 (mobiel, gesimuleerde throttling) op `npm run preview`: Performance 98–100, TBT 80–170 ms, LCP 0,8–1,3 s, CLS 0, Accessibility 100, Best Practices 100. SEO scoort bewust laag door `noindex`.

INP-achtige event-duur met Playwright op 4x CPU-throttling (390 px breed): menu 32–72 ms, logboek alles uit-/inklappen 32–64 ms, beantwoorde vragen tonen 64 ms, prototype-dialoog openen 120–136 ms en sluiten 64–80 ms.

## Vercel

- Eigen Vercel-project met **Root Directory** `personal-brand-game`, framework preset **Vite** (zie `vercel.json`: build `npm run build`, output `dist`).
- Geen environment variables nodig.
- De site is niet bedoeld voor zoekmachines: `vercel.json` stuurt `X-Robots-Tag: noindex, nofollow` en `Referrer-Policy: no-referrer` mee, en `public/robots.txt` blokkeert alles. Haal die weg als de pagina ooit publiek vindbaar moet zijn.
