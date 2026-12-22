import { useState } from 'react'
import { byId, components } from '../content/catalog'
import { detours, lifecycle, variants } from '../content/guide'
import { demos } from '../demos'
import { Link } from '../router'
import { Button, cx } from '../ui/primitives'
import { H2, PageHead } from '../ui/site'

/** Voorbeeld dat in een vaste toestand begint, zonder toestandkiezer. */
function Still({ id, state }: { id: string; state: string }) {
  const View = demos[id]
  const [s, set] = useState(state)
  return <View state={s} set={set} />
}

export default function Lifecycle() {
  const [i, setI] = useState(1)
  const step = lifecycle[i]
  return (
    <>
      <PageHead title="Levenscyclus"><p>Een component is niet één plaatje. Het ontstaat, wacht, verandert en blijft achter als één regel. Ontwerp daarom de hele reeks.</p></PageHead>
      <section>
        <H2>Een vraag, van begin tot eind</H2>
        <ol className="m-0 grid list-none gap-1 p-0 sm:grid-cols-3 lg:grid-cols-6">{lifecycle.map((s, k) => <li key={s.id}><button type="button" aria-current={k === i ? 'step' : undefined} onClick={() => setI(k)} className={cx('flex h-full w-full gap-2 rounded-lg px-2.5 py-2 text-start text-sm transition-colors', k === i ? 'bg-foreground text-background' : 'hover:bg-muted')}><span className="tabular-nums opacity-70">{k + 1}</span>{s.label}</button></li>)}</ol>
        <div className="mt-3 rounded-2xl border border-border bg-sidebar p-4 sm:p-6">
          <div className="mx-auto flex min-h-44 max-w-2xl flex-col justify-center"><Still key={step.id} id={step.component} state={step.state} /></div>
        </div>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3"><p className="m-0 max-w-xl text-sm" role="status"><span className="text-muted-foreground">Aan zet: {step.who.toLowerCase()}.</span> {step.text}</p><div className="flex gap-2"><Button variant="outline" disabled={i === 0} onClick={() => setI(i - 1)}>Vorige stap</Button><Button disabled={i === lifecycle.length - 1} onClick={() => setI(i + 1)}>Volgende stap</Button></div></div>
      </section>
      <section className="mt-14"><H2>Als het anders loopt</H2><ul className="m-0 list-none divide-y divide-border border-y border-border p-0">{detours.map((d) => <li key={d.title} className="grid items-center gap-4 py-5 md:grid-cols-[14rem_1fr]"><div><p className="font-medium">{d.title}</p><p className="mt-0.5 text-sm text-muted-foreground">{d.text}</p></div><div className="min-w-0"><Still id={d.component} state={d.state} /></div></li>)}</ul></section>
      <section className="mt-14"><H2>Voorstel, concept of echt</H2><p className="mb-4 max-w-2xl text-sm text-muted-foreground">Dezelfde afspraak in drie toestanden. De rand en het label maken het verschil, niet alleen de kleur.</p><div className="space-y-3">{['voorstel', 'concept', 'bestaat'].map((s) => <Still key={s} id="object-card" state={s} />)}</div></section>
      <section className="mt-14"><H2>Acht vormen van een vraag</H2><div className="grid gap-x-8 gap-y-8 lg:grid-cols-2">{variants.map((v) => <div key={v.title} className="min-w-0"><p className="mb-2 text-sm"><Link href={`/component/${v.component}`} className="font-medium text-info hover:underline">{v.title}</Link></p><Still id={v.component} state={v.state} /></div>)}</div></section>
      <p className="mt-12 text-sm text-muted-foreground">Alle toestanden van de {components.length} componenten staan op hun eigen pagina, bijvoorbeeld bij <Link href="/component/draft-review" className="text-info underline">{byId('draft-review')!.name}</Link>.</p>
    </>
  )
}
