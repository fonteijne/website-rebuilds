# q4vz9tn

Interactief overzicht van alle interfacecomponenten waarmee een agent kan antwoorden: inhoud, vragen, besluiten, uitvoering, resultaten en herstel. Bedoeld als overdracht aan een designer, als vertrekpunt voor een eigen design system.

De stijl volgt [OpenWork](https://github.com/different-ai/openwork) (MIT buiten `/ee`). Er zit geen taalmodel achter; alle gesprekken en gegevens zijn verzonnen.

## Stack

Vite, React 19, TypeScript, Tailwind CSS v4 en lucide-react. Alles is statisch en draait in de browser.

Bewust zonder GSAP, Lenis en React Bits: de site toont interface-onderdelen en heeft alleen korte CSS-overgangen nodig.

## Commando's

```bash
npm install
npm run dev
npm run build     # typecheck en productiebuild naar dist/
npm run preview
```

## Structuur

| Pad | Inhoud |
| --- | --- |
| `src/content/c1.ts`, `c2.ts`, `c3.ts` | Specificatie van elk component |
| `src/content/scenarios.ts` | De nagespeelde gesprekken |
| `src/content/guide.ts` | Tekst van de achtergrondpagina's |
| `src/content/export.ts` | Download als Markdown en JSON |
| `src/demos/` | Werkend voorbeeld per component, één bestand per familie |
| `src/ui/primitives.tsx` | Knoppen, kaarten en keuzes in de stijl van OpenWork |
| `src/pages/` | De pagina's |
| `src/index.css` | Tokens, licht en donker |

Een component toevoegen: zet de specificatie in `src/content/`, maak een demo die elke toestand ondersteunt en registreer die in `src/demos/index.ts`.

## Vercel

- Root Directory: `q4vz9tn`
- Framework preset: Vite
- Environment variables: geen
- `vercel.json` regelt de SPA-rewrite, `X-Robots-Tag: noindex` en `Referrer-Policy: no-referrer`. `robots.txt` blokkeert alle crawlers.
