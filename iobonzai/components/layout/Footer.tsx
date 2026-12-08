import Link from "next/link";
import { cta, footer, nav, site } from "@/lib/content";
import Logo from "@/components/ui/Logo";
import Icon from "@/components/ui/Icon";
import HomeLink, { PageLink } from "@/components/ui/HomeLink";
import DemoCtaLink from "@/components/ui/DemoCtaLink";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-sand/10 bg-night">
      <div aria-hidden className="glow-cobalt pointer-events-none absolute -bottom-64 left-1/2 h-[30rem] w-[60rem] -translate-x-1/2 opacity-40" />
      <div className="container-x relative py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <HomeLink href="/" aria-label={`${site.name} home`} className="inline-flex text-white">
              <Logo className="h-14 w-auto" />
            </HomeLink>
            <p className="text-h3 text-gradient mt-6 max-w-sm text-balance">{footer.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {/* The footer's one demo CTA; on /demo it scrolls to the form card instead. */}
              <DemoCtaLink href={cta.primary.href} className="btn btn-primary btn-sm">
                {cta.primary.label}
              </DemoCtaLink>
              {/* PageLink: no prefetch of /get-in-touch on /get-in-touch itself. */}
              <PageLink href={cta.contact.href} className="btn btn-ghost btn-sm">
                {cta.contact.label}
              </PageLink>
            </div>
          </div>

          <nav aria-label="Footer">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-sky">Platform</h2>
            <ul className="mt-5 space-y-3 text-sand/75">
              {nav.map((item) => (
                <li key={item.href}>
                  <HomeLink href={item.href} className="transition-colors hover:text-white">
                    {item.label}
                  </HomeLink>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-sky">Contact</h2>
            <ul className="mt-5 space-y-3 text-sand/75">
              <li>
                <a href={site.phoneHref} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <Icon name="phone" className="size-4 shrink-0" />
                  {/* One flex item; the number itself never breaks (it split as "61 14" / "84"). */}
                  <span>
                    {cta.expert.label}: <span className="whitespace-nowrap">{site.phone}</span>
                  </span>
                </a>
              </li>
              <li>
                <PageLink href={cta.contact.href} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <Icon name="mail" className="size-4 shrink-0" />
                  {cta.contact.label}
                </PageLink>
              </li>
              <li className="pt-2 text-sm leading-relaxed text-sand/55">
                {site.company.legalName}
                <br />
                {site.company.street}, {site.company.postalCode} {site.company.city}, {site.company.country}
              </li>
            </ul>
          </div>
        </div>

        <div className="hairline mt-14" />

        <div className="mt-8 flex flex-col gap-6 text-sm text-sand/60 lg:flex-row lg:items-center lg:justify-between">
          <p>
            {footer.copyright}{" "}
            <a href={site.parent.url} className="whitespace-nowrap underline decoration-sand/30 underline-offset-4 transition-colors hover:text-white" rel="noopener">
              {footer.partOf}
            </a>
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {footer.legal.map((l) => (
              <li key={l.href}>
                {/* No viewport prefetch: low-value pages, fetched as the visitor scrolls past the footer. */}
                <Link href={l.href} prefetch={false} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
