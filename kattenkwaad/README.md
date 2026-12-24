# Kattenkwaad

Kattenpuzzel zonder reclame: zet in elke rij, elke kolom en elk kleurgebied precies één kat, zonder dat katten elkaar raken (ook niet schuin). Onbeperkt levels, vier moeilijkheden, installeerbaar als PWA en volledig offline te spelen. Geen account, geen tracking, geen externe verzoeken.

## Stack

Vite 8, React 19, TypeScript, Tailwind CSS v4 en GSAP. Geen Lenis of ScrollTrigger: het spel scrolt niet.

## Commando's

```bash
npm install
npm run dev       # ontwikkelen (zonder service worker)
npm test          # puzzelmotor (geldigheid, uniciteit, hints) en beloningen (Node 22.18+)
npm run build     # typecheck, build en dist/sw.js
npm run preview   # productiebuild bekijken, met service worker
npm run icons     # PNG-iconen opnieuw maken uit public/icon.svg (vereist Playwright)
```

## Structuur

| Pad | Inhoud |
| --- | --- |
| `src/content.ts` | Alle teksten: regels, moeilijkheden, uitleg bij hints |
| `src/game/board.ts` | Spelregels: conflicten, uitgesloten vakjes, gewonnen |
| `src/game/solver.ts` | Oplossingen tellen en oplossen in logische denkstappen |
| `src/game/generator.ts` | Levels maken uit een vaste seed |
| `src/game/hint.ts` | Hint op basis van het huidige bord |
| `src/game/puzzles.ts` | Laadt levels via een web worker en zet het volgende klaar |
| `src/game/rewards.ts` | Beloningen: brokjes, voerbak, bezoekende kat, speeldagen, records |
| `src/cats.ts` | De 24 katten van het album (id's niet hernoemen: die staan in de opslag van spelers) |
| `src/components/` | Schermen, bord en katten (SVG in code) |
| `src/lib/` | Opslag, routes, GSAP, geluid, effecten en PWA |
| `src/sw.js` | Sjabloon voor de service worker; `vite.config.ts` vult de bestandenlijst in |

## Hoe levels werken

- Een level volgt volledig uit moeilijkheid en nummer. `/#/lastig/12` is dus op elk toestel hetzelfde bord en je kunt de link delen.
- Elk level heeft precies één oplossing en is zonder gokken op te lossen. De solver kent vier niveaus: enige plek, gebied vast in een lijn, twee gebieden in twee lijnen, en drie of meer. De zwaarste benodigde denkstap bepaalt mede de moeilijkheid.
- **Wijzig je de generator of solver, dan veranderen alle levels.** De test "levels blijven gelijk" slaat dan alarm. Lopende spellen bewaren hun eigen bord en blijven werken.
- Alleen je eigen lopende level wordt bewaard. Een gedeeld of ouder level kun je spelen zonder dat je voortgang verandert.

## Beloningen

- **Elke zet** geeft direct antwoord: een toon die per kat hoger wordt, een golf van kruisjes en een kleine uitbarsting. Een kat die botst klinkt anders; een kat die alleen op de verkeerde plek staat niet, want dat zou de oplossing verklappen.
- **Elk level** levert brokjes op: 1 tot 3 naar moeilijkheid, 1 extra zonder hint, en in 1 op de 5 levels 2 als verrassing (niet samen met het weekextraatje, zodat de bak nooit te vol raakt).
- **Zes brokjes** is een volle bak: dan komt er een kat langs voor het album. Zolang het album niet vol is, is dat altijd een nieuwe. Sla je de doos over, dan staat de kat met het label "Nieuw" in het album.
- **Drie speeldagen in een week** geven 2 extra brokjes. Gemiste dagen kosten niets.
- Bewust niet ingebouwd: levens, wachttijden, reeksen die je kunt verliezen, meldingen, aankopen en bijna-gewonnen-trucs.
- Een record telt alleen zonder hints.
- Alleen je eigen lopende level levert brokjes op, en maar één keer.
- Geluid is gesynthetiseerd (geen bestanden) en uit te zetten. Trillen kan alleen waar de browser het ondersteunt, dus niet op iPhone.

## Opslag

Voortgang en instellingen staan in `localStorage` onder `kattenkwaad:v1`. Op iPhone heeft de app op het beginscherm een eigen opslag, los van Safari.

## Vercel

- Eigen project met **Root Directory** `kattenkwaad`, framework preset Vite.
- Geen env vars nodig.
- `vercel.json` zet `X-Robots-Tag: noindex, nofollow`. Haal die weg als het spel openbaar vindbaar mag zijn.
