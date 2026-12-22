import { useState } from 'react'
import { components, families, phaseLabel, routeHelp, routeLabel, type Phase, type Route } from '../content/catalog'
import { Link } from '../router'
import { inputClass } from '../ui/primitives'
import { PageHead, Segmented, Tags } from '../ui/site'

export default function Overview() {
  const [q, setQ] = useState('')
  const [route, setRoute] = useState('alle')
  const [phase, setPhase] = useState('alle')
  const hit = components.filter((c) =>
    (route === 'alle' || c.route.includes(route as Route)) && (phase === 'alle' || c.phase === (Number(phase) as Phase)) &&
    `${c.name} ${c.nl} ${c.purpose} ${c.trigger} ${c.states.map(([, l]) => l).join(" ")} ${c.design.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <PageHead title="Hoe een persoonlijke assistent antwoordt">
        <p>Een antwoord is zelden alleen tekst. De assistent stelt vragen, vraagt toestemming, laat werk zien en levert resultaten op. Hier staan alle {components.length} componenten die daarvoor nodig zijn, als werkend voorbeeld in de stijl van OpenWork. Ze zijn het vertrekpunt voor een eigen design system.</p>
      </PageHead>
      <div className="mb-12 grid gap-x-8 gap-y-4 border-y border-border py-5 text-sm sm:grid-cols-3">
        <p><Link href="/gesprek" className="font-medium text-info hover:underline">Speel een gesprek na</Link><br /><span className="text-muted-foreground">Zie wanneer welk component verschijnt.</span></p>
        <p><a href="#lijst" className="font-medium text-info hover:underline">Bekijk elk component</a><br /><span className="text-muted-foreground">Met alle toestanden en een specificatie.</span></p>
        <p><Link href="/overdracht" className="font-medium text-info hover:underline">Lees de overdracht</Link><br /><span className="text-muted-foreground">Wat eerst komt, en wat nog open staat.</span></p>
      </div>

      <section id="lijst" aria-label="Alle componenten">
        <div className="mb-8 grid gap-4 sm:grid-cols-[minmax(0,16rem)_1fr]">
          <input type="search" className={inputClass} placeholder="Zoek een component" aria-label="Zoek een component" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-x-3"><span className="w-14">Route</span><Segmented label="Route" value={route} onChange={setRoute} options={[['alle', 'Alle'], ...(Object.entries(routeLabel) as [string, string][])]} /></div>
            <div className="flex flex-wrap items-center gap-x-3"><span className="w-14">Planning</span><Segmented label="Planning" value={phase} onChange={setPhase} options={[['alle', 'Alle'], ['1', phaseLabel[1]], ['2', phaseLabel[2]], ['0', phaseLabel[0]]]} /></div>
          </div>
        </div>
        <p role="status" className="sr-only">{hit.length} componenten</p>
        {hit.length === 0 && <p>Geen component gevonden. <button type="button" className="text-info underline" onClick={() => { setQ(''); setRoute('alle'); setPhase('alle') }}>Filters wissen</button></p>}
        <div className="space-y-12">
          {families.map((f) => {
            const list = hit.filter((c) => c.family === f.id)
            return list.length > 0 && (
              <section key={f.id} aria-labelledby={`f-${f.id}`}>
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4"><h2 id={`f-${f.id}`} className="text-lg font-semibold"><Link href={`/familie/${f.id}`} className="hover:underline">{f.nl}</Link></h2><p className="text-sm text-muted-foreground">{f.question}</p></div>
                <ul className="m-0 list-none divide-y divide-border border-t border-border p-0">
                  {list.map((c) => (
                    <li key={c.id}><Link href={`/component/${c.id}`} className="group grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[13rem_1fr_auto] sm:items-baseline">
                      <span><span className="font-medium group-hover:underline">{c.name}</span><span className="block text-xs text-muted-foreground">{c.nl}</span></span>
                      <span className="text-sm text-muted-foreground">{c.purpose}</span><Tags c={c} />
                    </Link></li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
        <dl className="mt-12 grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-3">{(Object.keys(routeLabel) as Route[]).map((r) => <div key={r}><dt className="font-medium">{routeLabel[r]}</dt><dd className="m-0 text-muted-foreground">{routeHelp[r]}</dd></div>)}</dl>
      </section>
    </>
  )
}
