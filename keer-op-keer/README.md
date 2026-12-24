# Keer op Keer scoreblad

Interactief scoreblad (PWA) voor het dobbelspel *Keer op Keer* (Duits: *Noch mal!*). Je speelt met echte dobbelstenen; de app vervangt het papieren blok. Werkt offline en bewaart het lopende spel op het apparaat (`localStorage`), zonder backend of env vars.

## Wat het doet
- **Afstrepen volgens de regels:** 1 tot 5 aansluitende vakjes van één kleur, beginnend in kolom H of horizontaal/verticaal naast een kruisje. Ongeldige vakjes worden geweigerd met uitleg.
- **Jokers:** maximaal 2 per beurt, samen met de vakjes te bevestigen.
- **Medespeler eerder klaar?** Tik op de hoge waarde van een kolom of kleur om die door te strepen. Behaalde waarden worden vanzelf omcirkeld.
- **Score:** wordt altijd automatisch berekend. Het oogje verbergt alle punten (privacymodus), zodat medespelers naast je niet meekijken.
- **Voortgang:** aantal beurten; tik om een stap terug te gaan. **Beurten 1-2-3:** de eerste drie worpen, waarin iedereen uit alle dobbelstenen kiest.
- **Einde:** melding zodra je tweede kleur vol is.
- Liggend is het blad gelijk aan het origineel; staand is het bord een kwartslag gekanteld, zodat de vakjes groot genoeg blijven.

De app controleert de dobbelstenen zelf niet, en kent de solovariant (30 worpen) niet.

## Stack
React 19, TypeScript, Vite. Bewust zonder Tailwind, GSAP, Lenis en React Bits: het is één scherm zonder scroll, met één schaaleenheid (`--u`) en een paar CSS-animaties op `transform`/`opacity`.

- `src/lib/board.ts`: kleuren, sterren en puntenwaarden
- `src/lib/game.ts`: spelregels en score als pure functies
- `src/sw.js` + plugin in `vite.config.ts`: service worker met de volledige bestandslijst; een nieuwe versie wordt actief bij de volgende keer openen

## Ontwikkelen
```bash
npm install
npm run dev      # http://localhost:5173 (zonder service worker)
npm test         # spelregels en score (Node >= 22.18)
npm run build    # -> dist/, inclusief sw.js
npm run preview  # productiebuild, met service worker
npm run icons    # PNG-iconen opnieuw maken uit public/icon.svg (vereist Playwright)
```

## Vercel
Eigen project met **Root Directory** `keer-op-keer`, preset Vite. `vercel.json` zet `noindex`-headers.

## Bron en rechten
Regels volgens de [officiële spelregels van Schmidt Spiele](https://www.schmidtspiele.de/files/Produkte/4/49327%20-%20Noch%20mal!/49327_Noch_Mal_DE.pdf). Spelontwerp: Inka & Markus Brand. Dit is een onofficieel hulpmiddel voor eigen gebruik.
