import { Fragment, useRef } from 'react';
import { gsap, MQ, useGSAP } from '../../lib/gsap';
import { site } from '../../content/concept';
import { stats } from '../../content/stats';

const heroTitle = 'Personal branding, gespeeld als een spel.';

export default function Hero() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Headline: masked word reveal. The words are split in the markup, so nothing has to be
        // measured during the first render (performance budget; SplitText's line measuring cost ~250 ms on a throttled phone).
        gsap.from('[data-hero-word]', { yPercent: 110, duration: 1, stagger: 0.07, ease: 'expo.out', delay: 0.1 });

        const tl = gsap.timeline({ delay: 0.35 });
        tl.from('[data-hero-fade]', { autoAlpha: 0, y: 18, stagger: 0.08, duration: 0.7 })
          .from(
            '[data-hud]',
            { autoAlpha: 0, y: 40, rotate: (i) => [-4, 3, -2][i] ?? 0, stagger: 0.12, duration: 0.9, ease: 'back.out(1.4)' },
            0.15,
          )
          .from('[data-hud-fill]', { scaleX: 0, duration: 1.4, ease: 'power2.inOut' }, '-=0.4')
          .from('[data-hud-ping]', { scale: 0, duration: 0.5, ease: 'back.out(3)' }, '-=0.3');

        // A gentle idle float, paused while the hero is off screen.
        const idle = gsap.to('[data-hud-float]', {
          y: (i) => (i % 2 ? 6 : -6),
          duration: 2.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          stagger: 0.4,
          paused: true,
          scrollTrigger: { trigger: scope.current, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' },
        });

        return () => idle.kill();
      });
    },
    { scope },
  );

  return (
    <section ref={scope} id="top" aria-labelledby="hero-title" className="relative overflow-hidden pt-10 pb-16 md:pt-16 md:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          <p data-hero-fade className="eyebrow flex flex-wrap items-center gap-2 text-ink-2">
            <span className="text-xp-ink">{site.eyebrow}</span>
            <span className="whitespace-nowrap">
              <span aria-hidden="true">· </span>Status: verkenning
            </span>
          </p>
          <h1 id="hero-title" className="mt-4 text-[2.75rem] leading-[0.98] font-extrabold sm:text-6xl lg:text-[5.25rem]">
            {heroTitle.split(' ').map((w, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span className="-mb-[0.12em] inline-block overflow-clip pb-[0.12em] align-top">
                  <span data-hero-word className="inline-block">
                    {w}
                  </span>
                </span>
              </Fragment>
            ))}
          </h1>
          {/* No intro fade on this paragraph: it is the largest text on a phone (LCP element). */}
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2 md:text-xl">
            {site.kernidee} Hier staat alles wat we tot nu toe bedachten, besloten en nog moeten uitzoeken.
          </p>

          <dl
            data-hero-fade
            className="mt-8 grid max-w-xl grid-cols-1 gap-x-8 gap-y-4 border-t border-line pt-6 text-[0.95rem] sm:grid-cols-2"
          >
            <div>
              <dt className="text-ink-3">Doelgroep</dt>
              <dd className="font-semibold">
                {site.doelgroep} <span className="font-normal text-ink-3">({site.doelgroepNote})</span>
              </dd>
            </div>
            <div>
              <dt className="text-ink-3">Status</dt>
              <dd className="font-semibold">{site.status}</dd>
            </div>
            <div>
              <dt className="text-ink-3">Eerste testgroep</dt>
              <dd className="font-semibold">{site.testgroep}</dd>
            </div>
            <div>
              <dt className="text-ink-3">Laatste sessie</dt>
              <dd className="font-semibold">
                {site.sessie} <span className="font-normal text-ink-3">· {site.sessieStatus.toLowerCase()}</span>
              </dd>
            </div>
          </dl>

          <div data-hero-fade className="mt-8 flex flex-wrap gap-3">
            <a
              href="#logboek"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-semibold text-paper transition-transform hover:-translate-y-0.5"
            >
              Naar het logboek <span aria-hidden="true">→</span>
            </a>
            <a
              href="#prototype"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/20 bg-card px-6 font-semibold transition-colors hover:border-ink/50"
            >
              Probeer het prototype
            </a>
          </div>
        </div>

        {/* Decorative HUD: what a session could feel like. */}
        <div aria-hidden="true" className="relative mx-auto w-full max-w-[24rem] select-none lg:max-w-none">
          <div data-hud className="relative z-10">
            <div data-hud-float className="card rotate-[-2deg] p-5 shadow-[0_18px_40px_-24px_rgb(23_20_15/0.45)]">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-[0.6875rem] text-xp-ink">Missie 1 · persoonlijk</span>
                <span className="rounded-full bg-xp-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-xp-ink">eerste uitdaging</span>
              </div>
              <p className="mt-3 font-display text-xl leading-snug font-bold">
                Onderzoek op welke niche of expertise jij je personal brand wilt bouwen.
              </p>
              <div className="mt-4 flex items-center gap-3 text-[0.8125rem] text-ink-3">
                <span className="grid size-5 place-items-center rounded-md border-2 border-ink/30" />
                Afvinken als het klaar is
              </div>
            </div>
          </div>

          <div data-hud className="relative z-20 -mt-3 ml-4 sm:ml-14">
            <div data-hud-float className="card rotate-[1.5deg] bg-ink p-5 text-night-text">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <span className="font-display text-sm font-semibold whitespace-nowrap">Actie-XP deze maand</span>
                <span className="text-[0.75rem] whitespace-nowrap text-night-mute">licht · gemiddeld · zwaar</span>
              </div>
              <div className="xp-track mt-3 bg-night-2 shadow-none">
                <div data-hud-fill className="xp-fill" style={{ transform: 'scaleX(0.64)' }} />
              </div>
              <div className="mt-3 flex gap-2 text-[0.75rem] text-night-mute">
                <span className="rounded-full border border-night-line px-2 py-0.5">persoonlijke reeks</span>
                <span className="rounded-full border border-night-line px-2 py-0.5">teamreeks</span>
              </div>
            </div>
          </div>

          <div data-hud className="relative z-30 -mt-2 mr-2 sm:-mr-4 lg:mr-0">
            <div data-hud-float className="card flex items-center gap-3 p-4 shadow-[0_18px_40px_-24px_rgb(23_20_15/0.45)]">
              <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-later-soft font-display font-bold text-later">
                B
                <span data-hud-ping className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-xp" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.875rem] leading-snug">
                  <b>Benno</b> heeft een LinkedIn-post geschreven.
                </p>
                <span className="mt-1.5 inline-flex rounded-full bg-ink px-3 py-1 text-[0.75rem] font-semibold text-paper">
                  Deel Benno’s post
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap mt-14">
        <ul
          data-hero-fade
          className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line text-center sm:grid-cols-4"
        >
          {[
            { n: stats.entries, l: 'logitems' },
            { n: stats.besloten, l: 'besloten punten' },
            { n: stats.voorstel + stats.idee, l: 'voorstellen en ideeën' },
            { n: stats.open + stats.partly, l: 'open vragen' },
          ].map((s) => (
            <li key={s.l} className="bg-card px-3 py-5">
              <span className="block font-display text-3xl font-bold tabular-nums md:text-4xl">{s.n}</span>
              <span className="mt-1 block text-[0.8125rem] text-ink-3">{s.l}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
