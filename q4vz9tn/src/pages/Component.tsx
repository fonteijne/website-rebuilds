import { useState, type ReactNode } from 'react'
import { components, effectLabel, evidence, familyOf, phaseLabel, routeLabel, sourceUrl, type Component } from '../content/catalog'
import { Link } from '../router'
import { Mono } from '../ui/primitives'
import { Demo } from '../ui/Demo'
import { H2, Segmented, Tags } from '../ui/site'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export default function ComponentPage({ c }: { c: Component }) {
  const [w, setW] = useState('breed')
  const f = familyOf(c.family)
  const i = components.indexOf(c)
  const prev = components[i - 1], next = components[i + 1]
  const rows: [string, ReactNode][] = [
    ['Verschijnt als', c.trigger],
    ['Herkomst', c.origin.join(', ')],
    ['Identiteit', c.identity ?? f.identity],
    ['Acties', <ul className="m-0 list-none p-0">{c.actions.map((a) => <li key={a}>{a}</li>)}</ul>],
    ['Blokkeert de agent', cap(c.blocking) + '. ' + (c.blockingNote ?? (c.blocking === 'ja' ? 'De agent wacht tot dit is afgehandeld.' : ''))],
    ['Toestanden', c.states.map(([, l]) => l).join(', ')],
    ['Blijft zichtbaar', c.after],
    ['Neveneffect', effectLabel[c.effect]],
    ['Fallback', c.fallback ?? f.fallback],
    ['Toegankelijkheid', c.a11y ?? f.a11y],
    ['Bewijsstatus', evidence(c)],
    ['Route', c.route.map((r) => routeLabel[r]).join(', ')],
    ['Planning', phaseLabel[c.phase]],
  ]
  return (
    <article>
      <nav aria-label="Kruimelpad" className="mb-4 text-sm"><Link href={`/familie/${f.id}`} className="text-info hover:underline">{f.nl}</Link></nav>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4"><div className="max-w-2xl"><h1 className="text-[26px] leading-tight font-semibold sm:text-3xl">{c.name}</h1><p className="mt-1 text-muted-foreground">{c.nl}</p><p className="mt-3">{c.purpose}</p></div><Tags c={c} /></header>
      <div className="mb-2 hidden justify-end sm:flex"><Segmented label="Breedte" value={w} onChange={setW} options={[['breed', 'Breed'], ['telefoon', 'Telefoon']]} /></div>
      <Demo c={c} narrow={w === 'telefoon'} />

      <section className="mt-10"><H2>Vragen voor het ontwerp</H2><ul className="m-0 max-w-2xl list-disc space-y-1.5 ps-5">{c.design.map((d) => <li key={d}>{d}</li>)}</ul></section>
      <section className="mt-10"><H2>Specificatie</H2>
        <dl className="m-0 divide-y divide-border border-y border-border text-sm">{rows.map(([k, v]) => <div key={k} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[11rem_1fr]"><dt className="text-muted-foreground">{k}</dt><dd className="m-0 max-w-2xl">{v}</dd></div>)}</dl>
        {c.extra && <p className="mt-3 text-sm text-muted-foreground">{c.extra}</p>}
      </section>
      <section className="mt-10"><H2>Gegevens</H2><p className="mb-3 max-w-2xl text-sm text-muted-foreground">Voorbeeld van wat het component nodig heeft. De veldnamen zijn een voorstel, geen vast formaat van OpenWork.</p><Mono>{JSON.stringify(c.payload, null, 2)}</Mono></section>
      {c.source && <section className="mt-10"><H2>In de broncode van OpenWork</H2><ul className="m-0 list-none divide-y divide-border border-y border-border p-0 text-sm">{c.source.map((s) => <li key={s.path} className="py-3"><p>{s.note}</p><a href={sourceUrl(s.path)} target="_blank" rel="noreferrer" className="font-mono text-xs break-all text-info hover:underline">{s.path}</a></li>)}</ul></section>}
      <nav aria-label="Vorige en volgende component" className="mt-14 flex justify-between gap-6 border-t border-border pt-5 text-sm">
        {prev ? <Link href={`/component/${prev.id}`} className="hover:underline"><span className="block text-xs text-muted-foreground">Vorige</span>{prev.name}</Link> : <span />}
        {next && <Link href={`/component/${next.id}`} className="text-end hover:underline"><span className="block text-xs text-muted-foreground">Volgende</span>{next.name}</Link>}
      </nav>
    </article>
  )
}
