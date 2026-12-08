# iO Bonzai: sales page rebuild

Rebuild of [iobonzai.com](https://www.iobonzai.com) as a high-converting B2B sales page: the same brand, copy and URLs, but mobile first, fast, accessible and with restrained GSAP motion. One goal on every screen: **Book my demo**.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · GSAP 3.15 (ScrollTrigger, SplitText, DrawSVG) via `@gsap/react` · Lenis smooth scroll on `gsap.ticker` · React Bits-derived components (adapted, in `components/fx/`) · Manrope via `next/font`.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (must pass before delivery)
npm run start      # serve the production build
npm run typecheck  # next typegen && tsc --noEmit
npm run analyze    # bundle analysis (Next 16 no longer prints sizes after build)
```

## Pages (same URLs as the live site)

| URL | What |
| --- | --- |
| `/` | Sales page (all sections below) with an inline demo form at the bottom |
| `/demo` | Demo booking page (form + "what to expect" + client logos) |
| `/get-in-touch` | Contact form |
| `/privacy-policy`, `/terms-conditions`, `/cookie-policy`, `/bonzai-data-processing` | Legal pages, text copied verbatim from the live site (`content/legal/*.md`) |

`/book-a-demo` (the live site's og:url for the demo and contact pages) redirects permanently to `/demo`. Old anchors keep working: `#bonzai-chat`, `#geo-tracker`, `#cms-intigration` (sic, the live site's spelling) and friends.

## Structure

- `lib/content.ts`: **all copy** (hero, sections, FAQ, form labels, footer, legal page titles). Components contain no copy.
- `lib/images.ts`: static image imports for `next/image` (dimensions + blur placeholders). Source files in `images/`.
- `lib/gsap.ts`: registers the shared GSAP plugins (ScrollTrigger, DrawSVG), plus the shared `MQ` media queries for `gsap.matchMedia()`, `useIdleGSAP` (sets up below-the-fold ScrollTriggers in an idle callback, so hydration stays short) and `isDeepTarget()` (entrance animations skip the section a deep link or hash navigation points to). SplitText is home-only, so `SplitHeading` and `ScrollWords` register it themselves and it stays out of the chunk the other routes load.
- `lib/inview.ts`: `observeOnce`, the IntersectionObserver used for one-shot reveals (Reveal, SplitHeading, CountUp, DrawIcons) instead of a ScrollTrigger per element.
- `lib/seo.ts`: `BASE_URL`, the `INDEXABLE` switch and `OG_IMAGE` (routes that set their own `openGraph` must repeat it).
- `lib/mail.ts`: Resend REST call used by the form routes.
- `components/providers/SmoothScroll.tsx`: Lenis driven by `gsap.ticker`, synced with ScrollTrigger; not started under `prefers-reduced-motion`; touch stays native. After a client-side route change it moves focus to the hash target or `<main>`, and it copies Next's router state onto history entries made by native fragment links (so Back/Forward keep working).
- `components/sections/*`: one server component per page section, in page order (see below).
- `components/fx/*`: small client components with the motion (adapted React Bits patterns: Reveal/ScrollReveal, SplitText heading, CountUp, Magnet, SpotlightCard, ScrollVelocity-style band), each with a reduced-motion branch.
- `components/ui/*`: Button, Icon (inline SVG set), Logo (one SVG `<symbol>` in the layout via `LogoSprite`, every logo is a `<use>`), SectionHeading, `brand()` (keeps "iO" lower-case in upper-case labels), HomeLink/DemoCtaLink (on `/` section links are plain `#section` fragment links, so focus moves with the scroll and `/` never prefetches itself; on `/demo` the demo CTAs scroll to the form and don't prefetch `/demo`).
- `components/layout/*`: Header (sticky, always-visible demo CTA, accessible mobile menu with focus trap and Esc; `inert` on the page behind it is set one frame after opening, to keep the tap responsive) and Footer.
- `components/demo/*`: DemoForm and ContactForm on a shared `form-kit.tsx` (validation, honeypot, error summary announced to screen readers, result panel, phone fallback).
- `app/api/demo`, `app/api/contact`: form endpoints (server-side validation, origin check, minimum fill time).

## Page structure and why (sales-page research)

The section order follows the research done before the build (problem → solution → proof → objections → action, with a demo CTA after every major block):

1. **Hero**: what it is, for whom, why different in one screen; primary "Book my demo" + secondary "Explore the platform"; trust strip (ISO 27001, EU-hosted, GDPR-by-design, never used for training); animated product UI that shows model choice.
2. **Client logos** right under the hero (social proof where doubt starts).
3. **Problem**: shadow AI and fragmented tools, with cited third-party numbers (Microsoft Work Trend Index 2024, Cisco Data Privacy Benchmark 2024) and a "from AI silos to one AI layer" diagram.
4. **Platform**: Bonzai Chat / Apps / Connect as outcome-first tabs.
5. **How it works**: three steps to reduce perceived effort.
6. **Use cases**: Bonzai Chat, GEO Tracker, iO Search, CMS integration, HubSpot integration.
7. **Text band** + **demo band** (mid-page conversion point).
8. **Model choice**: OpenAI, Anthropic, Google Gemini, Mistral AI, DeepSeek.
9. **Why iO Bonzai**: one card per stakeholder (IT & legal, every team, marketing, leadership): gen-AI purchases have buying groups of ~14 people.
10. **Security**: ISO 27001, EU hosting, GDPR, no training on your data, with a link to the DPA.
11. **Built by iO**: credibility of the parent company.
12. **FAQ**: objection handling (also as `FAQPage` JSON-LD).
13. **Final CTA with inline demo form** and "what happens next".

Rules applied: one primary CTA label everywhere, at most four required form fields, no auto-rotating carousels or marquees without pause (WCAG 2.2.2), motion explains instead of decorates, and **no invented proof**: every claim comes from the live site or a cited source.

## Forms and env vars

Both forms post to their own route and send mail through [Resend](https://resend.com). Set these in Vercel (never in the repo):

| Env var | Required | What |
| --- | --- | --- |
| `RESEND_API_KEY` | yes, for sending | Resend API key |
| `CONTACT_TO` | yes, for sending | Inbox that receives demo requests and messages |
| `CONTACT_FROM` | yes, for sending | Verified sender, e.g. `iO Bonzai <website@iobonzai.com>` |
| `SITE_INDEXABLE` | no | `true` at go-live: removes `noindex` (headers, metadata and `robots.txt`) |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical base URL, e.g. `https://www.iobonzai.com` (falls back to the Vercel production URL) |

Without the mail env vars the routes answer `501 not_configured` and the form shows a friendly fallback with the phone number, so nothing breaks.

**HubSpot:** the live site posts to HubSpot (portal `513128`, region `eu1`; demo form `f4bdb830-c82e-481e-a956-c41491cf1d70`, contact form `a00eb70d-cb99-4d06-8f5f-d52dd106cc15`; fields `firstname`, `lastname`, `country__be_nl_other_`, `email`, `bonzai_demo_interest`, `bonzai_demo_comment` / `message`). This rebuild deliberately does **not** send test leads into the client's CRM. Switching the routes to the HubSpot Forms API at go-live is a small change in `lib/mail.ts` and the two route handlers; the field names above map one to one.

## Not live yet: noindex

Until `SITE_INDEXABLE=true`, every response carries `X-Robots-Tag: noindex, nofollow` and `Referrer-Policy: no-referrer` (`next.config.ts`), metadata says `noindex`, and `robots.txt` disallows everything.

## Vercel

- Project: `iobonzai` (team `kers`), Git-connected to this repo; every push to the branch makes a preview deployment
- Project root directory: `iobonzai`
- Framework preset: Next.js (build `next build`, output handled by Vercel)
- Function region: `fra1` (Frankfurt), so form submissions are handled in the EU; all pages are static and served from the edge
- Production URL: <https://iobonzai.vercel.app> (until a custom domain is added)
- Env vars: see the table above

## Performance and accessibility

- Hero H1 animates with CSS only (not blocked by JS) and the hero image is the only preloaded image; everything else is lazy.
- Motion uses only `transform`/`opacity` (plus DrawSVG), one ticker (GSAP drives Lenis), one-shot reveals on an IntersectionObserver (staggered per frame, like `ScrollTrigger.batch`), and ScrollTriggers created in an idle callback; scrubbed effects only on desktop.
- `prefers-reduced-motion`: Lenis off, all content visible and static.
- Without JavaScript all content stays visible (`.js` class gate on reveal styles). If JS loads but the app hasn't hydrated after 4 s, the gate is removed again, and deep links (`/#faq`) show their section without an entrance.
- Landmarks, skip link, one `h1`, one `h2` per section, WAI-ARIA tabs (named by `aria-label`, the tagline is the description), native `<details>` FAQ, focus trap + Esc in the mobile menu, form errors announced via `aria-live`, focus moved to the new content after a route change.
- Auto-playing motion stops within 5 s (hero intro, floating orbs), WCAG 2.2.2.

## Open questions for iO (before go-live)

1. Real metrics, testimonials (name, role, company, photo, permission) and at least one case study. The page has none on purpose until they exist.
2. Permission to show the client logos (Port of Antwerp, Essent, Miele, Sibelga, BIV, Plopsa).
3. ISO 27001: certificate holder and scope (does it cover the Bonzai platform?). The DPA only says processes are "in accordance with" / "in line with" ISO 27001; the live site says "certified". Until confirmed, the FAQ doesn't put these claims next to the DPA link. **Go-live blocker** together with 5 and 7.
4. Hosting: the DPA (Annex 2) names Azure OpenAI, AWS Bedrock and Google Cloud in the EU, Ireland and Luxembourg; the FAQ now says so and links to it. Still open: which provider/region per customer, and retention.
5. "Never used to train models": the mechanism per model provider. No legal page says this yet; the terms ("Tools" and "Intellectual Property") refer to "this document" on ownership, training and commercial use of the underlying tools, but that document isn't published. Please share or link it.
6. Model list: the copy names ChatGPT, Gemini and Claude; the logos also show Mistral and DeepSeek. Which are offered?
7. EU AI Act wording (legal sign-off): the live site says "aligned with the EU AI Act", while the terms say iO gives no warranties on AI Act compliance.
8. Pricing that can be published (even as a model).
9. Demo operations: calendar/scheduling tool, CRM routing (HubSpot), response-time promise, a sales email address.
10. A product tour video or click-through and a security overview PDF for the secondary CTA.
