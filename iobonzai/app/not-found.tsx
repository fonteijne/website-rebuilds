import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import { cta, notFound } from "@/lib/content";

export const metadata: Metadata = { title: notFound.title };

/**
 * On-brand 404 (Next adds noindex). Server-only on purpose: the root not-found is sent with
 * every route, so no client components here. Motion: CSS `hero-line` / `hero-fade` only;
 * static under reduced motion (globals.css).
 */
export default function NotFound() {
  return (
    <div className="relative isolate overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 opacity-60" />
        <div className="glow-cobalt absolute left-1/2 top-1/2 h-[40rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 opacity-70" />
        <div className="glow-cyan absolute left-1/2 top-[30%] size-[22rem] -translate-x-1/2 opacity-40" />
      </div>

      <section
        aria-labelledby="not-found-title"
        className="container-x flex min-h-[88svh] flex-col items-center justify-center pb-20 pt-32 text-center"
      >
        <p
          aria-hidden="true"
          className="hero-fade select-none bg-gradient-to-b from-white/25 to-white/0 bg-clip-text text-[clamp(7rem,4rem+18vw,15rem)] font-normal leading-none tracking-[-0.06em] text-transparent"
        >
          404
        </p>
        <h1 id="not-found-title" className="text-h2 text-gradient hero-line -mt-4 w-fit max-w-full text-balance sm:-mt-8">
          {notFound.title}
        </h1>
        <p className="text-lead hero-fade mt-6 max-w-xl text-pretty text-sand/75">{notFound.text}</p>
        <div className="hero-fade mt-10 flex flex-wrap justify-center gap-3">
          <Button href="/">{notFound.home}</Button>
          <Button href={cta.header.href} variant="ghost">
            {cta.header.label}
          </Button>
        </div>
      </section>
    </div>
  );
}
