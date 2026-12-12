# iO Bonzai: "In Register" (Awwwards variant)

Second rebuild of [iobonzai.com](https://www.iobonzai.com) as a sales page, made for an A/B comparison with `../iobonzai` (site 1). Same copy, forms, API, legal pages, URLs and claims; a different design: a light-first Swiss technical journal on sand paper with a visible 12-column grid, numbered chapters, mono labels, crop-marked figures and registration marks as the only ornament. Cobalt is the only spot colour and appears as a fill only where you can book ("cobalt = act").

**Stack:** Next.js 16.5 (App Router, Turbopack) · React 19.3 (`<ViewTransition>`) · TypeScript · Tailwind CSS v4 · GSAP 3.15 (loaded after `load` + idle, not in the first-load JS; ScrollTrigger and SplitText on demand, no DrawSVG) · Lenis (loaded lazily, on `gsap.ticker`) · Manrope Variable + Geist Mono via `next/font/local`.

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
| Type | Manrope 400 | Manrope 300 at up to 9 rem (11 rem on the cover at ≥ 1680), 200 numerals, Geist Mono labels |
| Layout | Rounded cards | 12-column visible grid, numbered chapters, square plates (pill CTAs kept) |
| Hero | Bonsai image + mock | Text-only cover with CSS registration plates; HeroMock as Fig. 01 |
| Problem | DOM diagram, plays once | Sticky scroll scene: silos register, the mark gathers |
| Use cases | Sticky showcase | Editorial index with a sticky figure; native snap row on phones |
| Footer | Standard | Curtain reveal with the giant cropped logo |
| Route change | Plain | View Transition page turn + CTA → form-card morph |
| Same | | `lib/content.ts`, forms, API, legal pages, SEO, URLs and anchors, section order, claims |

**Brand sign-off note:** light-first is a deliberate inversion of a night/cobalt brand for the comparison. Logo, tokens, Manrope and the gradient heading signature are kept. See [Brand sign-off](#brand-sign-off) before go-live.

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
- `lib/motion.ts`: the gsap-free half of the motion layer, imported by components: `MQ`, `DUR`/`EASE`/`STAGGER`, `durScale()`, `motionAllowed()`, `isDeepTarget()`, `onIdle()`, `setLenis()`/`getLenis()`, `loadGsap()` / `loadGsapDeferred()` (GSAP after `load` + idle), `loadSplitText()`, `failOpen()`, and the hooks `useLazyGSAP()` (useGSAP semantics: a `gsap.context()` bound to `scope`, reverted on unmount and on dependency changes), `useIdleGSAP()`, `useScrollFx()` (the only way to create a ScrollTrigger: idle, motion and kill-switch gated, never during hydration) and `useGsapRunner()` (event-driven chrome animations; before GSAP has loaded the end state is shown at once).
- `lib/gsap.ts`: the only static GSAP imports (`gsap`, `@gsap/react`), itself only loaded with `import()` through `lib/motion.ts`. `loadScrollTrigger()` / `loadSplitText()` (lazy, memoised; a failed load fails open, see below).
- `lib/flags.ts`: `FX_LITE` (kill switch). `lib/mark.ts`: the bonsai mark split into 6 dot clusters. `lib/demo-picks.ts`: the "Add to my demo" store (P2). `lib/inview.ts`: `observeOnce` (IntersectionObserver).
- `app/globals.css`: tokens (`@theme` + `:root`), surfaces (`[data-surface]`), type classes, `.page-grid`/`.grid-rules`, `.label`/`.fig`, `.btn`, the `js:`/`fx:`/`fxl:` variants and the reduced-motion block. `app/styles/inview.css` (one-shot reveals), `registration.css` (RegisteredTitle plates, AssemblingMark), `chrome.css` (masthead, menu, Contents, footer, page transitions, cursor), and one `s-*.css` per section package.
- `components/providers/*`: `MotionProvider` (`useMotion()`, `setMotionPref()`), `SmoothScroll` (lazy Lenis, `useLenis()`, route-change scroll/focus).
- `components/layout/*`: `Masthead` (+ mobile menu), `ChapterNav` (Contents + running head), `Footer` + `FooterCurtain`, `PageTransition`.
- `components/ui/*`: `Button`/`BtnInner`/`btnClass`, `Icon`, `Logo`/`LogoSprite`, `BrandText`, `HomeLink`/`PageLink`, `DemoCtaLink`, `Reassurance`, `MotionToggle`, `Marks` (`RegistrationMark`, `CropMarks`), `MaskLogo`, `Figure`, `ChapterOpener`, `RegisteredTitle`, `AssemblingMark`.
- `components/fx/*`: `InViewRoot` (one IO for all reveals), `SplitHeading`, `ScrollWords`, `ScrollBand`, `CountUp`, `Magnet`, `DrawIcons`, `RegistrationCursor` (P2, loaded by `CursorLoader` on the first fine mouse move), `Decode` (P2), plus the section islands.
- `components/sections/*`: one server component per section, in page order. `components/demo/*`: forms (logic from site 1). `components/legal/LegalPage.tsx`.

**P2 items (all three shipped):** the registration cursor (§3.10; fine pointer + motion only, loaded on the first mouse move), `Decode` on chapter 08's label (Security), and the demo picks (§3.14: "Add to my demo" toggles in 04 Use cases, a count bubble on the masthead CTA, and the matching interest pills pre-checked in the home demo form). They are the first things to cut if the budget gets tight.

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
| `NEXT_PUBLIC_SITE_URL` | no | Canonical base URL, e.g. `https://www.iobonzai.com` (falls back to the Vercel production URL, `VERCEL_PROJECT_PRODUCTION_URL`) |
| `NEXT_PUBLIC_FX` | no | `lite` = kill switch (see above) |

Without the mail env vars the routes answer `501 not_configured` and the forms show the phone fallback.

**HubSpot** (as in site 1): the live site posts to HubSpot (portal `513128`, region `eu1`; demo form `f4bdb830-c82e-481e-a956-c41491cf1d70`, contact form `a00eb70d-cb99-4d06-8f5f-d52dd106cc15`; fields `firstname`, `lastname`, `country__be_nl_other_`, `email`, `bonzai_demo_interest`, `bonzai_demo_comment` / `message`). This rebuild deliberately does **not** send test leads into the client's CRM. Switching the routes to the HubSpot Forms API at go-live is a small change in `lib/mail.ts` and the two route handlers; the field names above map one to one.

### Go-live checklist

- Set `SITE_INDEXABLE=true` and `NEXT_PUBLIC_SITE_URL`.
- Mail or HubSpot: set the Resend env vars, or switch the routes to HubSpot (above).
- **Rate limiting:** `/api/demo` and `/api/contact` only have the same-origin, content-type, size, honeypot and minimum-fill-time guards (the fill time is reported by the client), identical to site 1. Once mail is configured, a script can send unlimited mails to `CONTACT_TO`. Add a Vercel WAF rate-limit rule on `/api/*` (no code), or `@upstash/ratelimit` with `Redis.fromEnv()` and a no-op fallback when its env vars are missing.

## Vercel

- Project: `ma6hx8l` (a neutral random name, like site 1's `oc3skdu`, so the URL doesn't reveal the client). Production URL: <https://ma6hx8l.vercel.app> until a custom domain is added.
- **Root Directory:** `iobonzai-awwwards`. Framework preset: Next.js (build `next build`, output handled by Vercel). There is no `vercel.json`: headers and the `/book-a-demo` redirect live in `next.config.ts`.
- **Function region:** `fra1` (Frankfurt; Settings → Functions), so form submissions are handled in the EU. All pages are static and served from the edge; only `/api/demo` and `/api/contact` are functions.
- **Not live: noindex.** Until `SITE_INDEXABLE=true`, every response carries `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex` and `Referrer-Policy: no-referrer` (`next.config.ts`), metadata says `noindex`, and `robots.txt` disallows everything. No env vars are needed for the comparison: the forms answer 501 and show the phone fallback.
- **Deployment Protection:** Vercel's default (Standard Protection) puts Vercel Authentication on preview and branch URLs; the production URL stays public, so anyone with the link can open it (noindex keeps it out of search). Before sharing, check Settings → Deployment Protection: share the production URL, or a Shareable Link for one preview, rather than turning protection off. Lighthouse or Playwright runs against a protected preview need a Protection Bypass for Automation secret (header `x-vercel-protection-bypass`), never committed to the repo.
- Set `NEXT_PUBLIC_SITE_URL` to the production URL if canonical and OG URLs must not depend on `VERCEL_PROJECT_PRODUCTION_URL`.

## Performance

**Targets** (SPEC §6; local production build, Lighthouse 13 mobile, median of ≥ 5 runs):

| Route | Perf | LCP | CLS | TBT | First-load JS (gz, before `load`) |
| --- | --- | --- | --- | --- | --- |
| `/` | ≥ 92 (hard ≥ 90) | ≤ 1.5 s | 0 | ≤ 250 ms | ≤ 180 KB |
| `/demo` | ≥ 92 | ≤ 1.3 s | 0 | ≤ 250 ms | ≤ 170 KB |
| `/get-in-touch` | ≥ 94 | ≤ 1.3 s | 0 | ≤ 200 ms | ≤ 165 KB |
| legal (`/privacy-policy`) | ≥ 95 | ≤ 1.2 s | 0 | ≤ 150 ms | ≤ 150 KB |
| 404 | ≥ 95 | n/a | 0 | n/a | ≤ 150 KB |

Plus INP ≤ 150 ms at 4× CPU, ≤ 10 % long frames while scrolling a phone and ≤ 20 % at 1440 with Lenis (4× CPU), ≤ 450 KB transfer on the initial mobile load and ≤ 1 MB for a full scroll of `/`, and 0 WebGL/canvas contexts.

**Measured** December 2026 on the local production build (`next build && next start`), final gate before the deploy. Lighthouse 13 mobile (default simulated throttling), 5 runs per route; medians, with the range over the 5 runs in brackets. Accessibility was 100 and Best practices 100 in every run (404: 96, for the console's 404 status message). SEO is 54–69 only because of the deliberate `noindex`.

| Route | Perf | FCP / LCP | CLS | TBT | First-load JS (gz) |
| --- | --- | --- | --- | --- | --- |
| `/` | 99 [99–100] | 1.06 s [1.05–1.06] | 0 | 107 ms [74–146] | 170.4 KB (≤ 180) |
| `/demo` | 100 [100] | 0.91 s [0.91] | 0 | 61 ms [43–67] | 160.9 KB (≤ 170) |
| `/get-in-touch` | 99 [99–100] | 0.90 s [0.90–0.91] | 0 | 104 ms [43–118] | 159.5 KB (≤ 165) |
| `/privacy-policy` | 99 [96–100] | 0.91 s [0.91] | 0 | 120 ms [63–220] | **155.4 KB** (≤ 150, see Deviations) |
| 404 | 100 [100] | 0.91 s [0.90–0.91] | 0 | 64 ms [60–90] | **154.8 KB** (≤ 150, see Deviations) |

- FCP = LCP on every route. LCP element: `/` the lead paragraph `p.fs-lead` (Lighthouse emulates a phone; at ≥ 768 it is the H1 line `#hero-title .reg-line`, see Deviations), `/demo` the H1 `#demo-title .reg-line`, `/get-in-touch` the lead, legal the first paragraph, 404 the footer tagline.
- The 404 row is measured with `--ignore-status-code` (Lighthouse refuses a 404 status otherwise).
- One of five `/privacy-policy` runs had TBT 220 ms (Perf 96); the median is within budget.
- First-load JS = gzip (level 6) of every script requested before the `load` event at 390 × 844, cache disabled (1 KB = 1,000 bytes). GSAP (27.9 KB gz), Lenis (6.3 KB), ScrollTrigger (17.6 KB, `/` only) and SplitText (3.4 KB, `/` only) are requested 20–85 ms after `load`.
- **Transfer** (390 × 844, cache disabled): 393.6 KB after `load` + 3 s (≤ 450 KB); 573.1 KB after a full scroll of `/` (550.2 KB at 1440; ≤ 1 MB). 0 WebGL/canvas contexts.
- **Fonts delayed 1.5 s** (SPEC §9 gate 3): CLS 0.0007 / 0.0007 / 0.0022 / 0.0041 / 0.0039 at 320 / 390 / 768 / 1024 / 1440, H1 line count unchanged (7 / 7 / 7 / 6 / 6), LCP at 168–180 ms. Not exactly 0, see Deviations.

**Interactions** (INP proxy: worst Event Timing duration per interaction; 390 × 844 touch phone at 4× CPU, the ≥ 1024-only Contents and scene toggle at 1440 × 900; median [max] of 3–5 runs; budget ≤ 150 ms):

| Interaction | INP | Interaction | INP |
| --- | --- | --- | --- |
| Menu open | 64 ms [72] | FAQ open / close | 48 [64] / 40 [48] ms |
| Menu close | 64 ms [72] | Use case next / previous | 32 [56] / 32 [32] ms |
| Menu link | 64 ms [72] | Form submit with errors (`/`, first / repeat) | 80 [96] / 56 [56] ms |
| Platform tab | 56 ms [64] | Form submit with errors (`/demo`) | 96 ms [96] |
| Motion toggle off / on | 32 [48] / 32 [32] ms | CTA → `/demo` (navigation ≤ 365 ms) | 56 ms [72] |
| Contents open / close (1440) | 24 [40] / 24 [32] ms | Contents link (1440) | 56 ms [64] |
| Scene toggle (1440) | ≤ 16 ms | | |

**Scrolling at 4× CPU** (rAF frames over 25 ms while the page moves, whole of `/`): 390 phone 0.5 % (5 of 991 frames; programmatic scroll at 1,200 px/s, touch stays native), 1440 with Lenis 0.4 % (7 of 1,805 frames; mouse wheel at 1,200 px/s). Worst long animation frame 61 ms (390) / 95 ms (1440). Without input, 3.5–6.5 s after `load`, the main thread is busy ≈ 45 ms/s (390) and ≈ 110 ms/s (1440, which includes the HeroMock intro in the first view) at 4× CPU.

The scroll figures above were measured on an otherwise idle machine and vary from run to run. Re-measured after the last review fixes, 3 runs each with nothing else running: 390 0.5–2.6 %, 1440 0.8–2.0 %, mostly single 33 ms frames in the Built by iO and Security bands without a long animation frame. With a second build busy on the same 4 CPUs, both this build and the previous commit show 1.6–6 %, with no difference between them in an interleaved A/B. Compare scroll smoothness A/B on one machine, not against these numbers.

Scores swing a few points with machine load; re-measure on the deployed URL (Lighthouse needs the protection bypass on previews, see Vercel).

## Deviations

Performance and code:

- **GSAP is not eager** (§6 listed "gsap core + @gsap/react ~30 KB, eager"). With it eager every route was 14–34 KB over its first-load budget (`/` 202.5 KB). GSAP now loads after `load` + an idle period (`lib/motion.ts`), so components use `useLazyGSAP()` / `useIdleGSAP()` / `useScrollFx()` / `useGsapRunner()` instead of importing `useGSAP` directly. They keep `useGSAP`'s contract (a `gsap.context()` bound to a `scope` ref, everything reverted on unmount and on dependency changes, `contextSafe` for handlers). A menu or Contents tap before GSAP has loaded shows the end state without animation. Effect setups wait for `load` + idle (HeroMock's reduced-motion end state lands ≈ 0.9 s after navigation at 4× CPU).
- **Fail open:** if a lazy motion chunk (GSAP, ScrollTrigger, SplitText) fails to load, `failOpen()` drops `html.js` like the 4 s failsafe, so every gated start state (reveals, the problem scene's stage mode, split headings) shows its static, readable state.
- **Legal and 404 first-load JS: 155.4 / 154.8 KB against 150 KB.** React + react-dom + the Next runtime alone are ≈ 137 KB here, and the layout chrome (masthead, menu, Contents, footer, motion toggle, links, UI strings) adds ≈ 17.6 KB. Reaching 150 would mean splitting the masthead chrome off the critical path, at a layout-shift risk at ≥ 1024. Treat ≈ 156 KB as the floor for these routes. Already removed: next/script on the legal pages (the ToC spy is now a 0.4 KB client leaf), next/image's client code on `/` (Why uses `getImageProps` + `<img>`), and the eager cursor.
- **Gate 3 (font swap) CLS is 0.0007–0.0041, not 0.** next/font's generated fallback had only `src: local(Arial)` and failed where Arial is missing (Linux, Android), so the swap moved every line vertically (CLS up to 0.015). `app/globals.css` now declares `manrope-fallback` (several local sources, one face per weight band, size-adjust per band, overrides divided by it). The H1 line count and every line box stay the same. What is left is per-word width differences (e.g. the H1 half "unified," is 4 % wider in Manrope than in the fallback); exact 0 with `font-display: swap` would need `optional`, which shows the system font on a first visit and needs a brand sign-off.
- **Gate 3 LCP element:** at ≥ 768 it is now `#hero-title .reg-line` (it was the plate pseudo-element). The plates are hidden until their animation starts (0.1 s / 0.16 s), so the text paints first. At 320/390 the LCP element is the lead paragraph `p.fs-lead`: the H1 is split into per-line blocks, each smaller than the lead. Changing that is a design change (one text block for the H1). LCP timing is unaffected (Lighthouse mobile ≈ 1.05 s).
- **Motion toggle:** the button updates at once (optimistic `aria-pressed` + knob). The global switch (`html[data-motion]`, every `useMotion()` consumer) runs right after that frame has painted. INP at 4× is 48 ms (off) / 32 ms (on), down from 248 / 168 ms. The switch itself is still a ≈ 190 / 120 ms task at 4× (a full-document style recalc), now after the interaction's paint.
- **Footer curtain** is only on while the end of `<main>` is within one viewport of the screen (§3.9 had it always on ≥ 1024). A sticky footer is geometrically inside the viewport behind `<main>`, and any reflow of it (the font swap) counted as CLS at the top of the page. At the page end the curtain behaves as before (gate 8 unchanged).
- **No footer curtain on short pages:** the curtain also needs `<main>` to end at or below the first viewport. Where it ends inside it, a sticky footer showed only its bottom slice (the copyright line) under the content at load. `<main>` ends at 720 / 864 px on the 404 and 850 / 872 px on `/get-in-touch` at 1440 × 900 / 1920 × 1080, so those pages keep the footer in normal flow and show it from the tagline; `/`, `/demo` and the legal pages keep the curtain (CLS 0).
- **Lenis still loads on touch devices** (`syncTouch: false`, so touch scrolling stays native, as §6 says), because it gives the in-page anchor links (menu, Contents, CTAs) their smooth scroll. Cost: one `gsap.ticker` loop at rest. ScrollTrigger keeps its own rAF loop anyway, so skipping Lenis on phones would save only ≈ 5 ms/s at 4× CPU.
- **Magnet ×4 on `/`** (masthead CTA, hero CTA, ring, submit) against "≤ 3" in §6: §4.1 asks for the hero CTA Magnet (≥ 1024) explicitly.
- **Magnet only at ≥ 1024, and capped at 24 px.** All four Magnets run only with a fine pointer at ≥ 1024 (`desktopOnly`; §3.3 and §4.8 only say "fine pointer"). Below 1024 the masthead CTA sits 8 px from the menu toggle, and the ring CTA is a full-width pill below 768 (it drifted 63 px at 390 with a mouse). Every pull is clamped to 24 px of travel (§2.6 block travel), whatever the strength: the hero CTA (strength 3) moved 26–40 px and the ring 32–40 px, now ≤ 24.0 px. The masthead CTA uses strength 8 / padding 16 instead of §3.3's strength 4: with 4 the pill came within 3–4 px of the phone link (≥ 1280) or the FAQ link (1024). Now it moves ≤ 12 px and stays 12.0 px (1280–1920) / 12.7 px (1024) away from them.
- **Why images** have no blur placeholder: the WebPs have transparent areas, and without next/image's client `onLoad` the blur would stay visible behind them. The night plate is the placeholder.
- `public/img/logos/client-plopsa.svg` and `client-sibelga.svg` are optimised with svgo (29.6 → 14.8 KB and 14.3 → 8.4 KB, viewBox kept, pixel-identical at 4×), so they no longer match site 1 byte for byte.

Layout, accessibility and visual:

- **Problem scene scatter (§4.3 table changed).** With the spec's `--bx`/`--by` values the readable hold (progress 0 → 0.15) put "AI inside the CMS" under the Without/With toggle, "AI inside the CRM" on the before-points, "Browser plug-ins" past the right edge and the lowest slugs below the fold at 1024–1920. Now: slug 2 `{10, −14}` (was `{16, −30}`), slug 3 `bx 8` (−4), slug 4 `bx 12` (22), slug 5 `by 31` (34), slug 6 `by 28` (40); rotations unchanged. On short stages the y unit is `clamp(0px, (100cqh − 330px) / 50, 1cqh)` instead of `1cqh` (it only bites below a ≈ 590 px stage, e.g. 1024 × 600, where slug 1 otherwise covered the H3). CSS first paint and the GSAP `fromTo` use the same values (`Problem.tsx` `SCATTER`, `s-hero-problem.css`, `InRegisterScene`). Measured at progress 0.05 from 1024 × 600 to 1920 × 1080: no slug under the toggle, the H3, the masthead or a viewport edge, none on the before-points.
- **Cover on short laptop screens.** At ≥ 1024 wide and ≤ 850 tall the H1 size is also capped at `16svh` (never below the 7rem floor, still 3 lines with line 2 indented) and the gaps above and below the lead are tighter, so the primary CTA and the reassurance are in the first view at 1366 × 768, 1280 × 800 and 1024 × 768 (at 1280 × 720 the CTA is, the reassurance's second row is 14 px below the fold). 1440 × 900 and taller are unchanged. The §2.3 fit table only lists widths.
- **Cover H1 on wide screens.** At ≥ 1680 `#top` sets `--fs-mega: clamp(9rem, min(9.2vw, 16svh), 11rem)` (§2.3 caps it at 9rem; gate-12 remedy): 155 px at 1680 × 1050, 173 px at 1920 × 1080, 176 px at 1920 × 1200 and wider. Still 3 lines with line 2 indented, ending at ≤ 1497 px of a container that ends at 1760 (1920); CTA and reassurance stay in the first view (reassurance bottom 916 px at 1920 × 1080). Below 1680 and up to 900 px tall nothing changes; the final CTA title keeps 9rem.
- **Masthead logo 34–44 px** (§3.4: 26 / 30, which left the wordmark ≈ 6 px tall; site 1: 44 / 48). Below 1024: 34 px at 320 only (the most that fits beside the CTA and menu there, 13 px gap), growing 1 px per 4 px of width to 44 px at 360 and up (gap 29 px at 360, 59 at 390). From 1024 the bar also holds Contents and the nav: 38 px at 1024 (the most that fits at its 24 px minimum gap; so the logo steps down from 44 to 38 px when crossing 1024), growing to 44 px at 1100 and up. Measured 320–1920 on /, /demo and the 404, with and without a picks bubble: smallest gap 13 px at 320, ≥ 24.8 px from 1024, no overflow. Set in `app/styles/chrome.css`.
- **Problem scene, panels mode (< 1024 with motion).** The "With" one-shot is triggered by the layer bar + hub (`.payoff[data-inview]`), not by the panel's top edge as §4.3 says: the bar sits ≈ 400 px below that edge, so it used to finish growing below the fold. The panel's waiting state is `.after:not(:has(> .payoff[data-in]))` (without `:has()` support the end state shows). At 390 × 844 scrolling 300 px/s the bar now finishes at y = 527 (was 919, off screen).
- **Problem scene, stage mode: gap to chapter 02.** The sticky stage ends with an empty grid row; with the section padding that left 468–769 px of empty sand before the 02 rule (rhythm 292–384). The scene wrapper now has `margin-bottom: calc(-1 * max(0px, (100svh - var(--header-h) - 380px) / 2))`, an under-estimate of that row, so chapter 02 slides over empty stage only, at the end of the scrub. Gap 310 / 346 / 369 / 395 px at 1024 × 768 / 1280 × 800 / 1440 × 900 / 1920 × 1080 (rhythm 292 / 333 / 358 / 384). The 260svh wrapper, the scrub and the hold are unchanged; chapter 02's top edge stays ≥ 164 px below the lowest stage content (1024 × 600 to 2560 × 1440). Reduced motion, the toggle, lite and < 1024 keep the padding.
- **Demo-band spot flood** (§4.8: `inset(0 3.33vw)` → `inset(0)` over entry 0–90 %): now `inset(clamp(3rem, 12vh, 8rem) 3.33vw)` → `inset(0)` over entry 0 % → cover 45 % (gate-12 remedy "scale up the spot floods"), still the single clip-path on `.see-it-flood`. Text stays ≥ 7 px inside the cobalt at every scroll step (the inset is ≤ 128 px, the block padding ≥ 146 px at ≥ 1024); 0 frames over 25 ms while scrolling it at 4× CPU, as before.
- **Problem scene, stage mode: hub text.** The hub's text fades in (opacity, 0.08 of the timeline) only once the growing bar is under it, not with the hub at 0.6–0.8 (§4.3): white text over sand past the bar's end was readable mid-scrub. Its start is measured from the layout on every ScrollTrigger refresh: 0.6 + 0.2 × (text right edge − bar left + 16 px) / bar width, kept within 0.72–0.8. With the default 16 px font that is 0.72 at every width; with a 24 px browser default font at 1024 × 768 it is 0.77. Measured at 1024 × 768, 1440 × 900 and 1920 × 1080 with 16 / 20 / 24 px default fonts, and after a 1920 → 1024 resize: 0 frames with text outside the bar (it was up to 137 px past it at 24 px). The mark fades in with the hub (≤ 8 % of the bar wide). A resize from stage mode into panels mode mid-scene hides the hub at once (its opacity transition only runs into the playing state).
- **Problem H2:** the last three words of the first sentence ("already use AI.") are kept on one line (component only, copy unchanged), so the static heading (reduced motion, the toggle off, before hydration) breaks like the split one: "Your teams / already use AI.". With two words the static heading broke "Your teams already / use AI.".
- **Descender room 0.2em** (§3.12: 0.1em). The SplitText line masks and the gradient headings (`.ink-gradient`, `.text-gradient`, `background-clip: text`) keep 0.2em below each line (padding plus an equal negative margin, so the layout is unchanged). At the display line-height 0.98 a Manrope "g", "y" or "p" reaches ≈ 0.14em below the line box, and 0.1em cut 1–4 px off it ("together.", "leading", "steps") in 20 of 44 gradient or split headings at 1440 / 1920, with and without motion. Now 0 of 90 (5 routes × 390 / 1440 / 1920 × motion / reduced motion); heading heights and gate 3 are unchanged.
- **Client logo strip:** BIV, Port of Antwerp and Sibelga use 1.9 / 1.5 / 1.5 instead of their `lib/content.ts` scale (1.3–1.35) in the `#customers` strip only (`STRIP_SCALE` in `Clients.tsx`; content unchanged), because the compact marks read as specks next to the Essent and Miele wordmarks. Ink at 1440: BIV 53 × 53, PoA 95 × 42, Sibelga 91 × 42 next to Essent 128 × 28, Miele 114 × 28, Plopsa 75 × 28 (390: 42 × 42, 75 × 33, 71 × 33). Logos stay ≥ 24 px apart from 320 to 1920, no overflow, CLS 0. The `/demo` proof logos keep the content scale (PoA 85 × 38).
- **Why tabs:** each thumb tab has a static 2 px sand line along the inside of its top edge (`box-shadow: inset`; not in §4.10), so sheet 4's night tab does not fuse with the bottom of sheet 3's night figure while it slides over it. Inside the tab, it reads as the card's edge over the blush section background too.
- **Why (07) reason titles:** the title box spans cols 1–7 (§4.10: 1–6) and, at ≥ 1024 only, the last two words are kept together (component only, copy unchanged), so "Accelerate marketing performance" no longer ends on a lone word at 1024–1440. The body paragraph keeps the cols 1–6 measure (`min(46ch, 6 of 7 columns)`), so its distance to the figure is as specified (≥ 102 px at 1024). On phones the lone "performance" stays: the two words are wider than the title box.
- **404 numeral at `--fs-numeral`** (§5: `--fs-page`; gate-12 remedy): 155 / 205 px next to a 64 / 83 px H1 at 1024 / 1440 (was 73 / 97 px, so the page read flat). At that size "404" is wider than cols 1–3, so it takes cols 1–4 and the H1 block moves from cols 4–11 to 5–12 (66 px apart at 1024). Below 1024: 72–155 px (124 at 768), stacked above the H1.
- **Use-case index:** the mauve `.fig` number (`4.n`) is not dimmed in inactive rows (mauve at 0.72 was 2.79:1; at 1 it is 4.66:1). The kicker box clips with `overflow: hidden` instead of `clip` (same look; axe treats only `hidden` as clipping and otherwise reported the parked hover band as the kicker's background).
- **Final CTA tab order at ≥ 1024:** the form (cols 7–12) comes before the left column's next steps and phone link in the DOM, so Tab leaves the form and goes back up to the phone link. Moving the left-column block first would break the phone order of §4.14 (form card before the phone link and the next steps); the order still preserves meaning (WCAG 2.4.3). Accepted.
- **Footer curtain (needs a spec decision):** while the curtain is on (≥ 1024, end of `<main>` within one viewport), the footer is sticky under `<main>`. Keyboard focus is handled (focusing a footer link scrolls to the end), but `scrollIntoView` and browser find-in-page can land on footer text that is still covered by `<main>`. Hiding the footer until the reveal (`visibility`/`inert`) would drop the `contentinfo` landmark, so it is left as specified (§3.9). The only fully robust option is to drop the curtain.
- **Forms have no rate limit** (parity with site 1); see the go-live checklist.
- **Without JS** the three platform panels are all shown, stacked, so every product's copy and CTA stays reachable (§7). The tablist still shows; its buttons do nothing without JS.

Content (sanctioned by the spec, listed for the A/B comparison):

- Skip link "Skip to content" (site 1: "Skip to the main content"), §10 `ui.skip`.
- Legal pages' bottom CTA has no "Your next step" eyebrow (§5 legal CTA).
- The 404 has only the HomeLink, no "Book my demo" button (§5: "0 JS beyond the layout").
- Masthead phone link accessible name "Talk to an expert: +32 …" (site 1: "Talk to an expert at +32 …").
- `theme-color` is sand `#ebe8e3` (§2.2; site 1: night `#00000f`).
- Home heading outline: the use-case h3s are the product names (§4.6 "h3 = kicker") instead of site 1's outcome titles. The "Without / With iO Bonzai" h4s are labels. The footer h2s are Navigate, Contact, Legal, iO (§3.9) instead of Platform, Contact. Google sees different h3 texts on `/`.

## Verification (SPEC §9, final gate)

Run on the production build (`npm run build && npm run start`) with Playwright (Chromium) and axe-core, December 2026.

| Gate | Result |
| --- | --- |
| `npx tsc --noEmit`, `npm run build` | Pass (17 static pages, 2 API routes) |
| 1. Overflow (320–1920, 200 % zoom; 8 routes incl. 404; normal and reduced motion; every `.label`/`.fig`) | Pass, 0 failures |
| 2. Fold | Pass. 390 × 844: H1 bottom 294, CTA bottom 543, reassurance 574; 360 × 740: trust list top 578; 1440 × 900: Fig. 01 shows 319 px; masthead CTA visible at every width |
| 3. Fonts delayed 1.5 s | Deviation: CLS 0.0007–0.0041 (not 0); LCP element is the lead at 320/390 (see Deviations) |
| 4. Lighthouse × 5 per route | Pass except first-load JS on legal and 404 (see Performance and Deviations); Accessibility 100 everywhere |
| 5. Trace at 4× CPU | Pass: long frames 0.5 % (390) / 0.4 % (1440, Lenis), re-measured 0.5–2.6 % / 0.8–2.0 % (run-to-run spread, see Performance; budget ≤ 10 / 20 %); every INP ≤ 96 ms |
| 6. Reduced motion and `data-motion=off` (390, 1440) | Pass: nothing hidden, panels mode, no plates, no sticky sheets, no Lenis |
| 7. Claims placement (375–1440) | Pass: below the DPA link is "EU-hosted", below the sub-processors link "Full visibility and control"; badges line ≥ 155 px from any link |
| 8. Curtain at 1440 × 900 | Pass: footer fully visible at the end (top 127, bottom 900); Tab from the form into the footer leaves 0 of 14 stops covered |
| 9. View transitions | Pass: at most one `demo-card` in every frame (ring, hero and masthead CTA, and Back), no console errors |
| 10. Anchors | Pass: `/#bonzai-chat`, `/#cms-intigration`, `/#faq`, `/#demo-form`, `/demo#demo-card` (direct and cross-route, 390 and 1440); on the phone snap row the card is in view (20–352 px) |
| 11. 5-second proxy (390 × 844) | Pass: "Book my demo" in the first view at 10.9:1, H1 "All your AI, unified, secure and ready to scale." |
| 12. Side by side with site 1 (1440, 390) | Reviewed: site 2 does not read calmer than intended (cobalt floods, chapter numerals); a human comparison is still recommended |
| axe-core (WCAG 2.0/2.1/2.2 AA + best practice; 8 routes × 390/1440 × normal/reduced motion) | Pass, 0 violations |
| No JS | Pass: no hidden text on any route (the phone use-case row scrolls horizontally, as designed) |
| Forms without env vars | Pass: `/api/demo` and `/api/contact` answer 501, the forms show the phone fallback; `/book-a-demo` → 308 `/demo` (query kept) |

## Brand sign-off

- **Claims unchanged.** The first 658 lines of `lib/content.ts` are byte-identical to site 1 (only UI labels are appended), and so are the legal texts, API routes, SEO helpers, logos, partners, numbers, phone and address. The two client logo SVGs are optimised but look the same. The open questions in `../iobonzai/README.md` (ISO 27001 scope, the training mechanism, the EU AI Act wording, logo permissions) apply here unchanged and block go-live in the same way.
- **The design needs brand approval.** Light-first sand paper, Manrope 300 at display sizes, the registration plates, the cropped giant logo and the bonsai mark split into gathering dot clusters are new interpretations of iO Bonzai's brand. Get sign-off from iO's brand owner on the light ground, the plate colours (cyan and blush on cobalt) and the treatment of the logo and mark before this variant goes live, whatever the A/B result.

## Recommended: a human 5-second test

The automated proxy (gate 11) only checks that the CTA and H1 are in the first view. Before choosing between site 1 and site 2, run a real 5-second test:

- 5–8 people from the target audience (marketing, IT or digital leads at mid-size and large companies), on a phone (390 × 844 or their own) and separately at 1440 × 900.
- Show the first screen of `/` for 5 seconds, then hide it. Ask: What does this company offer? Who is it for? What can you do next? Which word describes it?
- Show site 1 and site 2 to different people, or alternate the order, so the second one isn't judged as "the same page again".
- Pass: at least 4 of 5 describe a secure AI platform for companies and mention booking a demo. Note any doubt about "In Register" visuals being read as a print or design agency.
