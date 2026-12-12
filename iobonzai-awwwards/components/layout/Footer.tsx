import { cta, footer, nav, site, ui } from "@/lib/content";
import { a11y } from "@/lib/content";
import Icon from "@/components/ui/Icon";
import { brand } from "@/components/ui/BrandText";
import HomeLink, { PageLink } from "@/components/ui/HomeLink";
import DemoCtaLink from "@/components/ui/DemoCtaLink";
import { BtnInner, btnClass } from "@/components/ui/Button";
import MotionToggle from "@/components/ui/MotionToggle";
import FooterCurtain from "@/components/layout/FooterCurtain";

/**
 * Site footer (SPEC §3.9): plate surface, server component; the client leaves are the links,
 * MotionToggle and FooterCurtain (the ≥1024 curtain reveal + focus scrolling).
 *
 * Rows: tagline + CTAs; four columns (Navigate, Contact, Legal, iO); copyright; the giant cropped
 * logo (the real sprite symbol via <use href="#io-logo">, aria-hidden, sand at 12 %). The footer's
 * demo CTA never morphs (it persists into /demo). id="site-footer": the masthead sets aria-hidden
 * on it while the mobile menu is open.
 */
export default function Footer() {
  return (
    <>
      {/* Zero-height marker at the end of <main> (never sticky): FooterCurtain only turns the
          curtain on while it is within one viewport of the screen (see there). */}
      <div data-curtain-sentinel aria-hidden="true" />
      <footer id="site-footer" data-surface="plate" className="site-footer relative overflow-x-clip">
        <FooterCurtain />
        <div className="page-grid gap-y-12 pb-10 pt-20 lg:pt-24">
          <p className="footer-tagline text-gradient col-span-full lg:col-span-7">{footer.tagline}</p>
          <div className="col-span-full flex flex-wrap items-start gap-3 lg:col-span-4 lg:col-start-9 lg:justify-end">
            <DemoCtaLink href={cta.primary.href} className={btnClass("primary", "md")}>
              <BtnInner icon="arrow">{cta.primary.label}</BtnInner>
            </DemoCtaLink>
            <PageLink href={cta.contact.href} className={btnClass("outline", "md")}>
              <BtnInner>{cta.contact.label}</BtnInner>
            </PageLink>
          </div>

          <div className="col-span-full grid grid-cols-1 gap-10 border-t border-(--rule) pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <nav aria-label={ui.nav.footer}>
              <h2 className="label">
                {ui.footer.navigate}
              </h2>
              <ul className="mt-5 space-y-1">
                {nav.map((item) => (
                  <li key={item.href}>
                    <HomeLink href={item.href} className="footer-link">
                      {item.label}
                    </HomeLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="label">{ui.footer.contact}</h2>
              <ul className="mt-5 space-y-1">
                <li>
                  <a href={site.phoneHref} className="footer-link gap-2">
                    <Icon name="phone" className="size-4 shrink-0 text-(--link)" />
                    <span>
                      {cta.expert.label}: <span className="whitespace-nowrap tabular-nums">{site.phone}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <PageLink href={cta.contact.href} className="footer-link gap-2">
                    <Icon name="mail" className="size-4 shrink-0 text-(--link)" />
                    {cta.contact.label}
                  </PageLink>
                </li>
                <li className="pt-3 text-[0.875rem] leading-relaxed text-(--fg-2)">
                  {site.company.legalName}
                  <br />
                  {site.company.street}, {site.company.postalCode} {site.company.city}, {site.company.country}
                </li>
              </ul>
            </div>

            <div>
              <h2 className="label">{ui.footer.legal}</h2>
              <ul className="mt-5 space-y-1">
                {footer.legal.map((l) => (
                  <li key={l.href}>
                    {/* No viewport prefetch: low-value pages, fetched as the visitor scrolls past the footer. */}
                    <PageLink href={l.href} prefetch={false} className="footer-link">
                      {l.label}
                    </PageLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="label">{brand(ui.footer.io)}</h2>
              <ul className="mt-5 space-y-1">
                <li>
                  <a href={site.parent.url} target="_blank" rel="noopener noreferrer" className="footer-link gap-2">
                    {footer.partOf}
                    <Icon name="arrow" className="size-4 shrink-0 -rotate-45 text-(--link)" strokeWidth={1.8} />
                    <span className="sr-only"> {a11y.newTab}</span>
                  </a>
                </li>
                <li className="pt-3">
                  <MotionToggle />
                </li>
              </ul>
            </div>
          </div>

          <p className="col-span-full text-[0.875rem] text-steel">{footer.copyright}</p>
        </div>

        {/* Giant cropped logo: the sprite symbol, cropped at the bottom, bleeding off the page. */}
        <div aria-hidden="true" className="footer-mark page-grid">
          <div className="col-span-full overflow-clip">
            <svg viewBox="0 11 154 41" width="100%" className="block text-sand/12" focusable="false">
              <use href="#io-logo" width="154" height="64" />
            </svg>
          </div>
        </div>
      </footer>
    </>
  );
}
