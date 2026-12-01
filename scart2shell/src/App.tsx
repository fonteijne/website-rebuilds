import type { ReactNode } from "react";
import {
  about,
  affected,
  bug,
  check,
  credits,
  disclaimer,
  fix,
  hero,
  meta,
  poc,
  references,
  timeline,
  tldr,
  toc,
  why,
} from "./content";

function ScartIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="icon">
      <path d="M3 9h26v10l-6 6H3z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <g fill="currentColor">
        {[8, 13, 18, 23].map((x) => (
          <circle key={x} cx={x} cy={14} r={1.4} />
        ))}
        {[10.5, 15.5, 20.5].map((x) => (
          <circle key={x} cx={x} cy={19} r={1.4} />
        ))}
      </g>
    </svg>
  );
}

function Name() {
  return (
    <>
      scart<span className="two">2</span>shell
    </>
  );
}

function Section({ id, n, children }: { id: string; n: number; children: ReactNode }) {
  const title = toc.find((s) => s.id === id)?.title ?? id;
  return (
    <section id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>
        <span className="num">{String(n).padStart(2, "0")}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

const n = (id: string) => toc.findIndex((s) => s.id === id) + 1;

export default function App() {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>

      <p className="parody-bar">Parody. Not a real vulnerability. Not affiliated with usb2shell.com.</p>

      <header className="site-header">
        <div className="inner">
          <a className="wordmark" href="#top" aria-label="scart2shell home">
            <ScartIcon />
            <span>
              <Name />
            </span>
          </a>
          <span className="header-cve">{meta.cve}</span>
        </div>
      </header>

      <div className="hero" id="top">
        <div className="inner">
          <p className="osd" aria-hidden="true">
            AV1<span className="cursor">_</span>
          </p>
          <ul className="badges" aria-label="Summary">
            {hero.badges.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <h1>
            <Name />
          </h1>
          <p className="subtitle">
            {hero.subtitle} ({meta.cve})
          </p>
          <p className="lede">{hero.lede}</p>
          <p className="byline">
            {meta.date} · {meta.authors} · {meta.org}
          </p>
        </div>
      </div>

      <main id="content" className="inner prose">
        <nav aria-label="Contents" className="toc">
          <h2>Contents</h2>
          <ol>
            {toc.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <Section id="tldr" n={n("tldr")}>
          <ul>
            {tldr.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>

        <Section id="why" n={n("why")}>
          <p>{why.intro}</p>
          <p>{why.exposedIntro}</p>
          <ul>
            {why.exposed.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>

        <Section id="affected" n={n("affected")}>
          <p>{affected.intro}</p>
          <ol>
            {affected.conditions.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {affected.tableHead.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {affected.table.map(([a, b]) => (
                  <tr key={a}>
                    <td>{a}</td>
                    <td>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note">{affected.note}</p>
        </Section>

        <Section id="check" n={n("check")}>
          <p>{check.intro}</p>
          <pre>
            <code>{check.commands.join("\n").replace("{origin}", window.location.origin)}</code>
          </pre>
          <p>
            Or <a href={check.scriptPath}>read the checker in your browser</a>.
          </p>
          <p className="note">{check.note}</p>
        </Section>

        <Section id="fix" n={n("fix")}>
          <p>{fix.intro}</p>
          <p>{fix.backport}</p>
          <p>Mitigations:</p>
          <ul>
            {fix.mitigations.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>

        <Section id="bug" n={n("bug")}>
          {bug.intro.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <pre>
            <code>{bug.code}</code>
          </pre>
          <p>{bug.outro}</p>
        </Section>

        <Section id="poc" n={n("poc")}>
          {poc.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </Section>

        <Section id="timeline" n={n("timeline")}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Event</th>
                </tr>
              </thead>
              <tbody>
                {timeline.map(([d, e]) => (
                  <tr key={d}>
                    <td className="mono nowrap">{d}</td>
                    <td>{e}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="credits" n={n("credits")}>
          {credits.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <aside className="card" aria-labelledby="about-h">
            <h3 id="about-h">{about.title}</h3>
            <p className="tagline">{about.tagline}</p>
            <p>{about.body}</p>
          </aside>
        </Section>

        <Section id="references" n={n("references")}>
          <ol>
            {references.map((r) => (
              <li key={r.label}>{r.href ? <a href={r.href}>{r.label}</a> : r.label}</li>
            ))}
          </ol>
        </Section>

        <p className="disclaimer">{disclaimer}</p>
      </main>

      <footer className="site-footer">
        <div className="inner">
          <Name /> · {meta.cve} · a parody of <a href={meta.original}>usb2shell.com</a>
        </div>
      </footer>
    </>
  );
}
