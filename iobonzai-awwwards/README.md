# iO Bonzai: "In Register" (Awwwards variant)

Second rebuild of [iobonzai.com](https://www.iobonzai.com) as a sales page, made for an A/B comparison with `../iobonzai` (site 1). Same copy, forms, API, legal pages, URLs and claims; a different design: a light-first Swiss technical journal on sand paper with a visible 12-column grid, numbered chapters, mono labels, crop-marked figures and registration marks as the only ornament. Cobalt is the only spot colour and appears as a fill only where you can book ("cobalt = act").

**Stack:** Next.js 16.5 (App Router, Turbopack) · React 19.3 (`<ViewTransition>`) · TypeScript · Tailwind CSS v4 · GSAP 3.15 via `@gsap/react` (ScrollTrigger and SplitText loaded on demand, no DrawSVG) · Lenis (loaded lazily, on `gsap.ticker`) · Manrope Variable + Geist Mono via `next/font/local`.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (must pass before delivery)
npm run start      # serve the production build
npm run typecheck  # next typegen && tsc --noEmit
npm run analyze    # bundle analysis
```

## Concept

In print, *registration* means lining up separate colour plates until they print as one sharp image. iO Bonzai lines up many models, tools and teams into one secure AI layer. Motion is the concept: things start out of register and come into register as you arrive or scroll (offset colour plates, scattered silos, grid rules that draw in, the bonsai mark's dots gathering from six clusters).

- **Cover:** the H1 paints at first paint; two colour plates slide into register in about 1 s, CSS only.
- **01 The problem:** six "AI silo" slugs snap into the grid on scroll, a cobalt layer bar joins them and the bonsai mark gathers into the hub.
- **11 Your next step:** the closing title comes into register (cyan and blush plates on cobalt).
- **Coda:** chapter 09's mark gathers once; the footer shows the giant cropped logo.

House rules: *it moves because you move* (only the ≤1.2 s cover intro and the ≤4 s HeroMock run on their own) and *resting state = reduced-motion state = the 0 %/100 % state* of every effect. Only `transform` and `opacity` animate (plus `clip-path` for the demo-band flood and the ≥1024 page turn, and the registered properties `--reg`/`--gather`).

## Differences from site 1

| | Site 1 (`iobonzai`) | This site |
|---|---|---|
| Ground | Night, gradients, glow, grain | Light-first sand paper with hard-edged plate, deep and spot chapters |
| Type | Manrope 400 | Manrope 300 at up to 9 rem, 200 numerals, Geist Mono labels |
| Layout | Rounded cards | 12-column visible grid, numbered chapters, square plates (pill CTAs kept) |
| Hero | Bonsai image + mock | Text-only cover with CSS registration plates; HeroMock as Fig. 01 |
| Problem | DOM diagram, plays once | Sticky scroll scene: silos register, the mark gathers |
| Use cases | Sticky showcase | Editorial index with a sticky figure; native snap row on phones |
| Footer | Standard | Curtain reveal with the giant cropped logo |
| Route change | Plain | View Transition page turn + CTA → form-card morph |
| Same | | `lib/content.ts`, forms, API, legal pages, SEO, URLs and anchors, section order, claims |

**Brand sign-off note:** light-first is a deliberate inversion of a night/cobalt brand for the comparison. Logo, tokens, Manrope and the gradient heading signature are kept.

## Pages (same URLs as site 1)

| URL | What |
| --- | --- |
| `/` | Sales page with an inline demo form at the bottom |
| `/demo` | Demo booking page |
| `/get-in-touch` | Contact form |
| `/privacy-policy`, `/terms-conditions`, `/cookie-policy`, `/bonzai-data-processing` | Legal pages (verbatim, `content/legal/*.md`) |

`/book-a-demo` redirects to `/demo`. Old anchors keep working (`#bonzai-chat`, `#cms-intigration`, …).

## Structure

- `lib/content.ts`: all copy (from site 1, unchanged) plus the UI-only `chapters` and `ui` labels at the end. Components contain no copy.
- `lib/gsap.ts`: the only static GSAP imports (`gsap`, `@gsap/react`). `loadScrollTrigger()` / `loadSplitText()` (lazy, memoised), `useScrollFx()` (the only way to create a ScrollTrigger: idle, motion and kill-switch gated, never during hydration), `useIdleGSAP()`, `MQ`, `DUR`/`EASE`/`STAGGER`, `durScale()`, `motionAllowed()`, `scrollFxAllowed()`, `isDeepTarget()`, `onIdle()`, `setLenis()`/`getLenis()`.
- `lib/flags.ts`: `FX_LITE` (kill switch). `lib/mark.ts`: the bonsai mark split into 6 dot clusters. `lib/demo-picks.ts`: the "Add to my demo" store (P2). `lib/inview.ts`: `observeOnce` (IntersectionObserver).
- `app/globals.css`: tokens (`@theme` + `:root`), surfaces (`[data-surface]`), type classes, `.page-grid`/`.grid-rules`, `.label`/`.fig`, `.btn`, the `js:`/`fx:`/`fxl:` variants and the reduced-motion block. `app/styles/inview.css` (one-shot reveals), `registration.css` (RegisteredTitle plates, AssemblingMark), `chrome.css` (masthead, menu, Contents, footer, page transitions, cursor), and one `s-*.css` per section package.
- `components/providers/*`: `MotionProvider` (`useMotion()`, `setMotionPref()`), `SmoothScroll` (lazy Lenis, `useLenis()`, route-change scroll/focus).
- `components/layout/*`: `Masthead` (+ mobile menu), `ChapterNav` (Contents + running head), `Footer` + `FooterCurtain`, `PageTransition`.
- `components/ui/*`: `Button`/`BtnInner`/`btnClass`, `Icon`, `Logo`/`LogoSprite`, `BrandText`, `HomeLink`/`PageLink`, `DemoCtaLink`, `Reassurance`, `MotionToggle`, `Marks` (`RegistrationMark`, `CropMarks`), `MaskLogo`, `Figure`, `ChapterOpener`, `RegisteredTitle`, `AssemblingMark`.
- `components/fx/*`: `InViewRoot` (one IO for all reveals), `SplitHeading`, `ScrollWords`, `ScrollBand`, `CountUp`, `Magnet`, `DrawIcons`, `RegistrationCursor` (P2), `Decode` (P2), plus the section islands.
- `components/sections/*`: one server component per section, in page order. `components/demo/*`: forms (logic from site 1). `components/legal/LegalPage.tsx`.

### CSS variants

```css
@custom-variant js  (:root.js &);                                   /* only while JS runs */
@custom-variant fx  { prefers-reduced-motion: no-preference + :root:not([data-motion="off"]) }
@custom-variant fxl { fx + :root:not([data-fx-lite]) }               /* scroll-linked / sticky */
```

Use them as Tailwind variants, e.g. `js:fx:opacity-0`, `fxl:sticky`. Every scroll-driven CSS rule is also wrapped in `@supports (animation-timeline: view())`.

## Motion controls

- **Reduce motion toggle** (footer and mobile menu): stores `localStorage['io-motion']`, sets `html[data-motion="off"]` before first paint. With the OS setting on, the toggle shows pressed and disabled. Off = no Lenis, no scrubs, static panels, everything visible, 150 ms page fades.
- **Kill switch:** set `NEXT_PUBLIC_FX=lite` in Vercel to turn off every scroll-linked effect (sticky scenes render static, scroll-driven CSS is gone). The cover intro, reveals and hovers stay. Use it if the deployed Lighthouse median drops below 90.

## Forms and env vars

Same as site 1. Set in Vercel, never in the repo:

| Env var | Required | What |
| --- | --- | --- |
| `RESEND_API_KEY` | yes, for sending | Resend API key |
| `CONTACT_TO` | yes, for sending | Inbox for demo requests and messages |
| `CONTACT_FROM` | yes, for sending | Verified sender |
| `SITE_INDEXABLE` | no | `true` at go-live: removes `noindex` |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical base URL |
| `NEXT_PUBLIC_FX` | no | `lite` = kill switch (see above) |

Without the mail env vars the routes answer `501 not_configured` and the forms show the phone fallback.

## Vercel

- Project `ma6hx8l`, **Root Directory** `iobonzai-awwwards`, framework preset Next.js, function region `fra1`.
- Not live: `noindex` stays on (`X-Robots-Tag` + `Referrer-Policy: no-referrer` via `next.config.ts`, robots metadata, `robots.txt`). No env vars are set, so the forms show the 501 phone fallback.

## Performance

Targets (local production build, Lighthouse 13 mobile, median of ≥ 5 runs): `/` Perf ≥ 92, LCP ≤ 1.5 s, CLS 0, TBT ≤ 250 ms, first-load JS ≤ 180 KB gz; INP ≤ 150 ms at 4× CPU.

| Route | Perf | LCP | CLS | TBT | First-load JS (gz) |
| --- | --- | --- | --- | --- | --- |
| `/` | TBD | TBD | TBD | TBD | TBD |
| `/demo` | TBD | TBD | TBD | TBD | TBD |
| `/get-in-touch` | TBD | TBD | TBD | TBD | TBD |
| `/privacy-policy` | TBD | TBD | TBD | TBD | TBD |
| 404 | TBD | TBD | TBD | TBD | TBD |

## Deviations

TBD (filled in at delivery).

## Recommended

A human 5-second usability test at 390 × 844 (agents only ran an automated proxy).
