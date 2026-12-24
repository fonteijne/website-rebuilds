# Keer op Keer scoreblad

Interactief scoreblad (PWA) voor het dobbelspel *Keer op Keer* (Duits: *Noch mal!*). Je speelt met echte dobbelstenen; de app vervangt het papieren blok. Werkt offline en bewaart het lopende spel op het apparaat (`localStorage`). Alleen voor samen spelen is een kleine backend nodig.

## Wat het doet
- **Afstrepen volgens de regels:** 1 tot 5 aansluitende vakjes van één kleur, beginnend in kolom H of horizontaal/verticaal naast een kruisje. Ongeldige vakjes worden geweigerd met uitleg.
- **Jokers:** maximaal 2 per beurt, samen met de vakjes te bevestigen.
- **Medespeler eerder klaar?** Tik op de hoge waarde van een kolom of kleur om die door te strepen. Behaalde waarden worden vanzelf omcirkeld.
- **Score:** wordt altijd automatisch berekend. Het oogje verbergt alle punten (privacymodus), zodat medespelers naast je niet meekijken.
- **Voortgang:** aantal beurten; tik om een stap terug te gaan. **Beurten 1-2-3:** de eerste drie worpen, waarin iedereen uit alle dobbelstenen kiest.
- **Samen spelen:** 2 tot 6 telefoons koppelen met een code van 4 letters (zie hieronder).
- **Einde:** melding zodra je tweede kleur vol is.
- Liggend is het blad gelijk aan het origineel; staand is het bord een kwartslag gekanteld, zodat de vakjes groot genoeg blijven.

De app controleert de dobbelstenen zelf niet, en kent de solovariant (30 worpen) niet.

## Stack
React 19, TypeScript, Vite. Bewust zonder Tailwind, GSAP, Lenis en React Bits: het is één scherm zonder scroll, met één schaaleenheid (`--u`) en een paar CSS-animaties op `transform`/`opacity`.

- `src/lib/board.ts`: kleuren, sterren en puntenwaarden
- `src/lib/game.ts`: spelregels en score als pure functies
- `src/lib/match.ts`: samen spelen; wie had wat als eerste, laatste worp en eindstand
- `src/lib/useRoom.ts`: synchronisatie met `/api/room`
- `server/room.js`: kamerlogica; `api/room.js`: de Vercel Function met Redis
- `src/sw.js` + plugin in `vite.config.ts`: service worker met de volledige bestandslijst; een nieuwe versie wordt actief bij de volgende keer openen

## Samen spelen
Elke telefoon stuurt alleen naam, aantal beurten en in welke beurt een kolom of kleur vol raakte (en aan het eind de restpunten). Een beurt hoort bij één worp, dus het beurtnummer bepaalt wie eerst was; in dezelfde worp krijgen beiden de hoge waarde. Je kunt pas een nieuwe beurt bevestigen als iedereen de vorige heeft gespeeld of gepast. Zonder verbinding speel je door en wordt de stand later bijgewerkt. Wie vertrekt, laat zijn volle kolommen en kleuren achter; wie een nieuw spel start, bewaart zijn vorige stand voor de anderen.

De telefoons vragen elke 2 seconden de stand op (10 seconden na 5 minuten stilte, niets op de achtergrond). Kamers verdwijnen 24 uur na de laatste wijziging. Er zijn geen accounts: wie de code kent, kan meedoen.

Lokaal draait `/api/room` mee in `npm run dev` en `npm run preview`, met opslag in het geheugen.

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

Voor samen spelen: koppel **Upstash Redis** via Vercel Marketplace. Die zet `KV_REST_API_URL` en `KV_REST_API_TOKEN` (of `UPSTASH_REDIS_REST_URL`/`_TOKEN`). Ontbreken ze, dan werkt alles behalve samen spelen; de app meldt dat netjes.

## Bron en rechten
Regels volgens de [officiële spelregels van Schmidt Spiele](https://www.schmidtspiele.de/files/Produkte/4/49327%20-%20Noch%20mal!/49327_Noch_Mal_DE.pdf). Spelontwerp: Inka & Markus Brand. Dit is een onofficieel hulpmiddel voor eigen gebruik.
