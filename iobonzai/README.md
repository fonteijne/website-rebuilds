# iO Bonzai: sales page rebuild

Rebuild of [iobonzai.com](https://www.iobonzai.com) as a high-converting B2B sales page: the same brand, copy and URLs, but mobile first, fast, accessible and with restrained GSAP motion. One goal on every screen: **Book my demo**.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · GSAP 3.15 (ScrollTrigger, SplitText loaded on demand, DrawSVG) via `@gsap/react` · Lenis smooth scroll on `gsap.ticker` · React Bits-derived components (adapted, in `components/fx/`) · Manrope via `next/font`.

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
| `/privacy-policy`, `/terms-conditions`, `/cookie-policy`, `/bonzai-data-processing` | Legal pages, text copied verbatim from the live site (`content/legal/*.md`). Two editorial fixes in the cookie policy, also wrong on the live site (tell iO): the Edge and Safari links pointed to the Internet Explorer and Firefox help pages (now to the URLs they show), and five missing spaces in "I have a complaint". |

`/book-a-demo` (the live site's og:url for the demo and contact pages) redirects permanently to `/demo`. Old anchors keep working: `#bonzai-chat`, `#geo-tracker`, `#cms-intigration` (sic, the live site's spelling) and friends.

## Structure

- `lib/content.ts`: **all copy** (hero, sections, FAQ, form labels, footer, legal page titles). Components contain no copy.
- `lib/images.ts`: static image imports for `next/image` (dimensions + blur placeholders). Source files in `images/`.
- `lib/gsap.ts`: registers the shared GSAP plugins (ScrollTrigger, DrawSVG for the form checkmarks), plus the shared `MQ` media queries for `gsap.matchMedia()`, `onIdle()` (deadline-aware idle callback) and `useIdleGSAP` (sets up below-the-fold animations in an idle callback, so hydration stays short), `isDeepTarget()` (entrance animations skip the section a deep link or hash navigation points to; `#main` doesn't count) and `loadSplitText()`: SplitText is loaded on demand (home only: `SplitHeading`, `ScrollWords`) as its own chunk, outside the hydration task, and is never fetched on other routes.
- `lib/inview.ts`: `observeOnce`, the IntersectionObserver used for one-shot reveals (Reveal, SplitHeading, CountUp, DrawIcons; SiloDiagram has a local variant that also reads the entry) instead of a ScrollTrigger per element.
- `lib/seo.ts`: `BASE_URL`, the `INDEXABLE` switch and `OG_IMAGE` (routes that set their own `openGraph` must repeat it).
- `lib/mail.ts`: Resend REST call used by the form routes.
- `components/providers/SmoothScroll.tsx`: Lenis driven by `gsap.ticker`, synced with ScrollTrigger; not started under `prefers-reduced-motion`; touch stays native. After a client-side route change it moves focus to the hash target or `<main>` (a temporary `tabindex`, removed on blur or the next pointer press, and no focus ring for that programmatic focus), and it copies Next's router state onto history entries made by native fragment links (so Back/Forward keep working). Page-height changes (FAQ, tabs, lazy images, form errors) trigger one debounced `ScrollTrigger.refresh()` in an idle period.
- `components/sections/*`: one server component per page section, in page order (see below).
- `components/fx/*`: small client components with the motion (adapted React Bits patterns: Reveal/ScrollReveal, SplitText heading, CountUp, Magnet, SpotlightCard, ScrollVelocity-style band), each with a reduced-motion branch.
- `components/ui/*`: Button, Icon (inline SVG set), Logo (one SVG `<symbol>` in the layout via `LogoSprite`, every logo is a `<use>`), SectionHeading, `brand()` (keeps "iO" lower-case in upper-case labels), HomeLink/DemoCtaLink/PageLink (on `/` section links are plain `#section` fragment links, so focus moves with the scroll; no link prefetches the page that is open; on routes other than `/` home is prefetched only on hover or keyboard focus, not when a link scrolls into view, which saved 55-60 KB per page view on `/demo` and `/get-in-touch`; on `/demo` the demo CTAs scroll to the form), Reassurance ("30-minute walkthrough · No obligation" as two items with a check that never break inside).
- `components/layout/*`: Header (sticky, always-visible demo CTA, accessible mobile menu: a disclosure with a Tab trap, Esc, an opaque panel and `aria-hidden` on `<main>`/`<footer>` while open; not `inert`, because un-inerting ~1,800 elements cost 60-140 ms per tap on a throttled phone; menu section links close the menu first and navigate one frame later) and Footer.
- `components/demo/*`: DemoForm and ContactForm on a shared `form-kit.tsx` (validation, honeypot, error summary announced to screen readers, result panel, phone fallback). Blur validation waits until a mouse/touch press has ended, so the first click on a pill or link after a mistyped field still lands; the error alert and the result panel scroll into view through Lenis.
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
10. **Security**: ISO 27001, EU hosting, GDPR, no training on your data. The DPA link sits on the GDPR point and the sub-processors link (DPA Annex 2) on the EU-hosted point, so neither is read as proof for the ISO, training or AI Act claims (see open questions 3, 5 and 7).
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

- Project: `oc3skdu` (team `kers`; a neutral random name, so the URLs don't reveal the client), Git-connected to this repo; every push to the branch makes a preview deployment
- Project root directory: `iobonzai`
- Framework preset: Next.js (build `next build`, output handled by Vercel)
- Function region: `fra1` (Frankfurt), so form submissions are handled in the EU; all pages are static and served from the edge
- Production URL: <https://oc3skdu.vercel.app> (until a custom domain is added). `NEXT_PUBLIC_SITE_URL` is set to it in Vercel, so canonical and OG URLs use it too. The old `iobonzai.vercel.app` domain can only be removed in the dashboard (Settings → Domains).
- Env vars: see the table above

## Performance and accessibility

**Measured** on the local production build (`next build && next start`), Lighthouse 13 mobile (simulated throttling), December 2026. Scores swing ±5 points with machine load, so these are ranges over repeated runs:

| Route | Performance | FCP / LCP | TBT | CLS | Accessibility · Best practices |
| --- | --- | --- | --- | --- | --- |
| `/` | median 91-95 (86-98 over 25 runs) | 1.1-1.2 s | 160-430 ms | 0 | 100 · 100 |
| `/demo` | median 93-96 (89-98) | 0.9 s | 180-300 ms | 0 | 100 · 100 |
| `/get-in-touch` | 96-98 | 0.9 s | ~170 ms | 0 | 100 · 100 |
| `/privacy-policy` | 99 | 0.9 s | 110 ms | 0 | 100 · 100 |

SEO scores ~69 only because of the deliberate `noindex` (see above). The LCP element on a warm cache is the header CTA; on the very first request after a deploy the hero image can be the LCP (~2.6 s) while the image optimizer cache is still cold.

Interactions (worst Event Timing per interaction, 390 px phone, 4x CPU, medians): menu open 96 ms, close 88 ms, Esc 80 ms, menu link 104 ms, platform tab 88 ms, FAQ 72 ms, silo toggle 80 ms, form pill 72 ms, submitting the demo form with errors 136-176 ms (the tightest one). Scrolling at 4x CPU: ~6% long frames page-wide on a phone (0% with reduced motion); on desktop with Lenis about 16%, mostly compositing and the smooth-scroll frame itself, spread over every section. Verify again on the Vercel production URL after go-live.

**Motion**
- Hero H1 animates with CSS only (not blocked by JS) and the hero image is the only preloaded image; everything else is lazy.
- Motion uses only `transform`/`opacity`, one ticker (GSAP drives Lenis), one-shot reveals on an IntersectionObserver (staggered per frame, like `ScrollTrigger.batch`), and below-the-fold setup in idle callbacks. Scroll-scrubbed effects are few and cheap: the hero parallax (desktop, fine pointer), the how-it-works step track, the text band (`xPercent` per row) and the built-by-iO sentence (opacity per word).
- "From AI silos to one AI layer" (`SiloDiagram`): built in an idle period well before it scrolls into view, then plays once (about 2 s) at every width; a stage that is already above the viewport (deep link) shows the end state. Nothing is measured: connector lines tween their end points in viewBox units, so resizing never leaves lines short. The scrubbed desktop version was dropped: it cost 50%+ long frames while scrolling through the section on a throttled CPU (now ~13%).
- The stats count up only after their card has faded in; the counter is its own relayout boundary, so a frame of counting relayouts 2-6 elements instead of the whole page.
- Security icons (`DrawIcons`) and the check marks draw with `pathLength="1"` + `stroke-dashoffset` instead of measuring paths.
- Platform tabs park inactive panels with CSS and refresh ScrollTrigger only after the switch.
- Entrances that already ran (security icons, platform tabs, the silo diagram) are never hidden again when a breakpoint or orientation change re-runs `gsap.matchMedia()`.
- Auto-playing motion stops within 5 s (hero intro, floating orbs), WCAG 2.2.2.

**Reduced motion and no JS**
- `prefers-reduced-motion`: Lenis off, all content visible and static; the hero product mock shows its end state from the first paint (CSS); the silo diagram toggle jumps between states and nothing is built until it is used.
- Without JavaScript all content stays visible (`.js` class gate on reveal styles). If JS loads but the app hasn't hydrated after 4 s, the gate is removed again, and deep links (`/#faq`) show their section without an entrance (the `:target` shortcut applies only before hydration).

**Accessibility**
- Landmarks, skip link, one `h1`, one `h2` per section, WAI-ARIA tabs (tabs named by their visible content; the panel is labelled by the short name), native `<details>` FAQ, focus trap + Esc in the mobile menu, form errors announced via `aria-live`, focus moved to the new content after a route change.

**Deliberately not done**
- `content-visibility: auto` on below-the-fold sections: it changes section heights until they render, which moves ScrollTrigger and anchor positions; the gain did not outweigh that.
- Lighthouse reports the header CTA as the LCP element, because the hero lines fade in from `opacity: 0` (CSS). FCP = LCP ≈ 1.1 s, so this costs nothing in practice.
- The legal pages still load the GSAP chunk (~47 KB gzip), because Lenis runs on `gsap.ticker` site-wide; they score 99 anyway.

## Open questions for iO (before go-live)

1. Real metrics, testimonials (name, role, company, photo, permission) and at least one case study. The page has none on purpose until they exist.
2. Permission to show the client logos (Port of Antwerp, Essent, Miele, Sibelga, BIV, Plopsa).
3. ISO 27001: certificate holder and scope (does it cover the Bonzai platform?). The DPA only says processes are "in accordance with" / "in line with" ISO 27001; the live site says "certified". Until confirmed, the FAQ and the Security section keep these claims away from the DPA links (in Security the links sit on the GDPR and EU-hosted points). **Go-live blocker** together with 5 and 7.
4. Hosting: the DPA (Annex 2) names Azure OpenAI, AWS Bedrock and Google Cloud in the EU, Ireland and Luxembourg; the FAQ now says so and links to it. Still open: which provider/region per customer, and retention.
5. "Never used to train models": the mechanism per model provider. No legal page says this yet; the terms ("Tools" and "Intellectual Property") refer to "this document" on ownership, training and commercial use of the underlying tools, but that document isn't published. Please share or link it.
6. Model list: the copy names ChatGPT, Gemini and Claude; the logos also show Mistral and DeepSeek. Which are offered?
7. EU AI Act wording (legal sign-off): the live site says "aligned with the EU AI Act", while the terms say iO gives no warranties on AI Act compliance.
8. Pricing that can be published (even as a model).
9. Demo operations: calendar/scheduling tool, CRM routing (HubSpot), response-time promise, a sales email address.
10. A product tour video or click-through and a security overview PDF for the secondary CTA.
