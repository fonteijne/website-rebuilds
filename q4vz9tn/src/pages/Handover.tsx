import { useState } from 'react'
import { Download } from 'lucide-react'
import { byId, components, phaseLabel, routeHelp, routeLabel, type Phase, type Route } from '../content/catalog'
import { toJson, toMarkdown } from '../content/export'
import { checks, findings, firstVersion, origins, rules, unsure } from '../content/guide'
import { Link } from '../router'
import { Button, Checkbox } from '../ui/primitives'
import { H2, PageHead } from '../ui/site'

function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const Names = ({ ids }: { ids: string[] }) => <span className="flex flex-wrap gap-x-3 gap-y-1">{ids.map((id) => <Link key={id} href={`/component/${id}`} className="text-info hover:underline">{byId(id)!.name}</Link>)}</span>
const Bullets = ({ items }: { items: string[] }) => <ul className="m-0 max-w-2xl list-disc space-y-1.5 ps-5">{items.map((x) => <li key={x}>{x}</li>)}</ul>
const ids = (p: Phase) => components.filter((c) => c.phase === p).map((c) => c.id)

export default function Handover() {
  const [done, setDone] = useState<string[]>([])
  const listed = firstVersion.flatMap(([, x]) => x)
  const rest = ids(1).filter((x) => !listed.includes(x))
  return (
    <>
      <PageHead title="Overdracht"><p>Wat het design system moet dekken, wat eerst komt en wat nog niet zeker is.</p></PageHead>
      <div className="mb-14 flex flex-wrap items-center gap-2"><Button onClick={() => save('componenteninventaris.md', toMarkdown(), 'text/markdown')}><Download aria-hidden />Inventaris als Markdown</Button><Button variant="outline" onClick={() => save('componenteninventaris.json', toJson(), 'application/json')}>Als JSON</Button><span className="text-sm text-muted-foreground">Alle {components.length} specificaties in één bestand</span></div>

      <section><H2>Ontwerpregels</H2><Bullets items={rules} /></section>

      <section className="mt-14"><H2>{phaseLabel[1]}</H2><p className="mb-3 max-w-2xl text-sm text-muted-foreground">Twaalf onderdelen die samen één ronde afmaken: verzoek, verduidelijken, plan, toestemming, uitvoering, resultaat en vervolg.</p>
        <dl className="m-0 divide-y divide-border border-y border-border text-sm">{firstVersion.map(([k, v]) => <div key={k} className="grid gap-x-6 gap-y-0.5 py-2.5 sm:grid-cols-[18rem_1fr]"><dt>{k}</dt><dd className="m-0"><Names ids={v} /></dd></div>)}{rest.length > 0 && <div className="grid gap-x-6 gap-y-0.5 py-2.5 sm:grid-cols-[18rem_1fr]"><dt>Hoort daarbij</dt><dd className="m-0"><Names ids={rest} /></dd></div>}</dl></section>
      <section className="mt-10"><H2>{phaseLabel[2]}</H2><div className="text-sm"><Names ids={ids(2)} /></div></section>
      <section className="mt-10"><H2>{phaseLabel[0]}</H2><p className="mb-3 max-w-2xl text-sm text-muted-foreground">Het onderzoek noemt deze componenten wel, maar plant ze niet. Bepaal samen wanneer ze aan de beurt zijn.</p><div className="text-sm"><Names ids={ids(0)} /></div></section>

      <section className="mt-14"><H2>Waar informatie vandaan komt</H2><p className="mb-3 max-w-2xl text-sm text-muted-foreground">De herkomst bepaalt hoe stellig de interface mag zijn.</p><dl className="m-0 divide-y divide-border border-y border-border text-sm">{origins.map(([k, a, b]) => <div key={k} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[9rem_1fr_1fr]"><dt className="font-medium">{k}</dt><dd className="m-0">{a}</dd><dd className="m-0 text-muted-foreground">{b}</dd></div>)}</dl></section>
      <section className="mt-14"><H2>Drie routes om iets te tonen</H2><dl className="m-0 max-w-2xl space-y-3 text-sm">{(Object.keys(routeLabel) as Route[]).map((r) => <div key={r}><dt className="font-medium">{routeLabel[r]}</dt><dd className="m-0 text-muted-foreground">{routeHelp[r]}</dd></div>)}</dl><p className="mt-3 max-w-2xl text-sm text-muted-foreground">Gebruik voor vragen, toestemming en herstel altijd een eigen of bestaand component. Een MCP App is voor rijke, losse weergaven. Voor een declaratieve route zoals A2UI is in OpenWork geen bewijs gevonden.</p></section>

      <section className="mt-14"><H2>Gevonden in de broncode van OpenWork</H2><p className="mb-3 max-w-2xl text-sm text-muted-foreground">Dit wijkt af van het onderzoek of vult het aan. Gelezen op 21 december 2026.</p><Bullets items={findings} /></section>
      <section className="mt-14"><H2>Nog niet zeker</H2><Bullets items={[...unsure, 'Trigger, gegevens en toestanden op deze site zijn voorstellen. De namen zijn geen officiële API van OpenWork.']} /></section>
      <section className="mt-14"><H2>Testen in jullie eigen build</H2><p className="mb-2 text-sm text-muted-foreground" role="status">{done.length} van {checks.length} afgevinkt. De vinkjes worden niet bewaard.</p><ul className="m-0 list-none p-0">{checks.map((c) => <li key={c}><Checkbox label={c} checked={done.includes(c)} onChange={(v) => setDone(v ? [...done, c] : done.filter((x) => x !== c))} /></li>)}</ul></section>
    </>
  )
}
