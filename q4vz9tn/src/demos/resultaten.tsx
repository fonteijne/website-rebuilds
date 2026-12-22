import { useEffect, useId, useState } from 'react'
import { AppWindow, Calendar, Check, CircleDashed, ExternalLink, FileText, ListTodo, Maximize2, Minimize2, PanelRight } from 'lucide-react'
import { Badge, Button, Card, CardActions, CardTitle, Disclosure, Line, Mono, Settled, Skeleton, Tile, cx, inputClass, useAdvance, type DemoProps } from '../ui/primitives'

export function FileCard({ state, set }: DemoProps) {
  if (state === 'maken') return <Tile icon={<FileText />} title="Voortgang Atlas.pdf" meta={<span className="shimmer">Wordt gemaakt</span>} actions={<Button size="xs" variant="outline" disabled>Openen</Button>} />
  if (state === 'weg') return <Tile icon={<FileText />} title={<span className="text-muted-foreground">Voortgang Atlas.pdf</span>} meta="Verplaatst of verwijderd" actions={<Button size="xs" variant="outline" onClick={() => set('maken')}>Opnieuw maken</Button>} />
  return <Tile icon={<FileText />} title="Voortgang Atlas.pdf" meta="Pdf, 2 pagina’s, 184 kB" actions={<><Button size="xs" variant="ghost">Downloaden</Button><Button size="xs" variant="outline">Openen</Button></>} />
}

export function DocumentPreview({ state, set }: DemoProps) {
  const full = state === 'volledig'
  return (
    <section aria-label="Preview van Voortgang Atlas" className={cx('w-full overflow-hidden rounded-xl border border-border bg-background', !full && 'max-w-lg', full && 'shadow-(--shell-shadow)')}>
      <header className="flex min-h-10 items-center gap-2 border-b border-border py-1 ps-3 pe-1 text-sm"><FileText className="size-4 text-muted-foreground" aria-hidden /><span className="min-w-0 flex-1 truncate font-medium">Voortgang Atlas</span><span className="text-xs text-muted-foreground">Versie 2</span><Button size="xs" variant="ghost" aria-label={full ? 'Kleiner weergeven' : 'Groter weergeven'} onClick={() => set(full ? 'klaar' : 'volledig')}>{full ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}</Button></header>
      {state === 'laden' ? <div role="status" aria-label="Document laden" className="space-y-3 p-5"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-11/12" /><Skeleton className="h-3 w-4/5" /></div>
        : <div className={cx('text-sm leading-6', full ? 'mx-auto max-w-prose px-6 py-8' : 'max-h-52 overflow-hidden p-5 mask-b-from-60%')}><p className="text-lg font-semibold">Voortgang Atlas</p><p className="mt-2">Atlas ligt twee weken achter op schema. De bouw is afgerond, de test begint op 8 februari.</p><p className="mt-3 font-semibold">Besluit</p><p>De oplevering schuift naar 1 maart. Zo blijft er tijd voor twee testrondes en het herstellen van bevindingen.</p><p className="mt-3 font-semibold">Risico’s</p><p>Twee van de vijf testers zijn in februari afwezig.</p></div>}
    </section>
  )
}

export function EditableDraft({ state, set }: DemoProps) {
  const go = useAdvance(set)
  const [t, setT] = useState('Atlas ligt twee weken achter op schema. We stellen voor de oplevering te verplaatsen naar 1 maart.')
  const done = state === 'definitief'
  const label = { concept: 'Concept', bewerken: 'Jij bewerkt', agent: 'Assistent herschrijft', definitief: 'Definitief' }[state]
  return (
    <Card aria-label="Conceptnotitie" className={done ? undefined : 'border-dashed border-slate-8'}>
      <div className="flex flex-wrap items-center gap-2"><CardTitle>Notitie oplevering</CardTitle><Badge tone={done ? 'green' : 'neutral'}>{done && <Check aria-hidden />}{label}</Badge></div>
      {state === 'bewerken' ? <textarea rows={4} aria-label="Tekst van de notitie" className={cx(inputClass, 'h-auto py-2 pointer-coarse:h-auto')} value={t} onChange={(e) => setT(e.target.value)} /> : <p aria-busy={state === 'agent'} className={cx('text-sm leading-6', state === 'agent' && 'shimmer')}>{t}</p>}
      <CardActions>{done ? <Button variant="outline" onClick={() => set('concept')}>Weer als concept</Button> : state === 'bewerken' ? <Button onClick={() => set('concept')}>Klaar met bewerken</Button> : <><Button variant="ghost" disabled={state === 'agent'} onClick={() => go('agent', 'concept', 1600)}>Laten herschrijven</Button><Button variant="outline" disabled={state === 'agent'} onClick={() => set('bewerken')}>Bewerken</Button><Button disabled={state === 'agent'} onClick={() => set('definitief')}>Definitief maken</Button></>}</CardActions>
    </Card>
  )
}

const edits = [['Projectplan Atlas', '2 zinnen aangepast'], ['Planning Q1', '4 datums verschoven'], ['Besluitenlijst', '1 besluit toegevoegd'], ['Risicolijst', '1 risico toegevoegd']]
export function ChangeSummary({ state, set }: DemoProps) {
  if (state === 'ongedaan') return <Settled label="Teruggedraaid:" value="wijzigingen in 4 bestanden" />
  return (
    <div className="w-full max-w-xl rounded-xl border border-border px-3 py-2">
      <div className="flex items-center justify-between gap-2"><p className="text-sm font-medium">4 bestanden gewijzigd</p><Button size="xs" variant="ghost" onClick={() => set('ongedaan')}>Ongedaan maken</Button></div>
      <ul className="m-0 mt-1 list-none divide-y divide-border p-0">{edits.map(([f, w], i) => <li key={f} className="py-1.5 text-sm">{i === 0 ? <><Disclosure label={<><span className="text-foreground">{f}</span> {w}</>} open={state === 'open'} onToggle={() => set(state === 'open' ? 'klaar' : 'open')}><p className="rounded-lg bg-muted p-3 text-sm">De oplevering is op <del className="text-bad">1 februari</del> <ins className="text-ok no-underline">1 maart</ins>.</p></Disclosure></> : <span className="flex min-h-7 items-center gap-1.5">{f} <span className="text-muted-foreground">{w}</span></span>}</li>)}</ul>
    </div>
  )
}

export function ObjectCard({ state, set }: DemoProps) {
  const real = state === 'bestaat', off = state === 'geannuleerd'
  const badge = { voorstel: <Badge><CircleDashed aria-hidden />Voorstel</Badge>, concept: <Badge>Concept, niet verstuurd</Badge>, bestaat: <Badge tone="green"><Check aria-hidden />In je agenda</Badge>, geannuleerd: <Badge>Geannuleerd</Badge> }[state]
  return (
    <Tile dashed={!real && !off} className="max-w-xl" icon={<Calendar />} title={<span className="flex flex-wrap items-center gap-2"><span className={off ? 'text-muted-foreground line-through' : undefined}>Atlas: voortgang</span>{badge}</span>} meta="do 14 jan, 10:00 tot 11:00, met Noor de Wit"
      actions={state === 'voorstel' ? <><Button size="xs" variant="ghost" onClick={() => set('concept')}>Aanpassen</Button><Button size="xs" onClick={() => set('bestaat')}>Afspraak maken</Button></> : state === 'concept' ? <Button size="xs" onClick={() => set('bestaat')}>Afspraak maken</Button> : real ? <Button size="xs" variant="outline">Openen in agenda</Button> : undefined} />
  )
}

export const proposedTasks = [['Offerte nalopen', '15 jan'], ['Testplan afmaken', '18 jan'], ['Budget doornemen', '12 jan'], ['Demo voorbereiden', '22 jan'], ['Opdrachtgever bellen', '13 jan']]
export function ObjectCollection({ state, set }: DemoProps) {
  const [gone, setGone] = useState<string[]>([])
  useEffect(() => { if (state === 'voorstel') setGone([]) }, [state])
  const made = state === 'aangemaakt'
  const list = proposedTasks.filter(([t]) => !gone.includes(t))
  const shown = state === 'voorstel' ? list.slice(0, 3) : list
  return (
    <div className={cx('w-full max-w-xl rounded-xl border px-3 py-2', made ? 'border-border' : 'border-dashed border-slate-8')}>
      <div className="flex flex-wrap items-center gap-2 py-1"><ListTodo className="size-4 text-muted-foreground" aria-hidden /><p className="flex-1 text-sm font-medium">{list.length} taken</p>{made ? <Badge tone="green"><Check aria-hidden />Aangemaakt</Badge> : <Badge>Voorstel</Badge>}</div>
      <ul className="m-0 list-none divide-y divide-border p-0">{shown.map(([t, d]) => <li key={t} className="flex min-h-9 items-center gap-3 text-sm"><span className="flex-1">{t}</span><span className="text-xs text-muted-foreground">{d}</span>{made ? <Button size="xs" variant="ghost">Openen</Button> : <Button size="xs" variant="ghost" aria-label={`${t} weglaten`} onClick={() => setGone([...gone, t])}>Weglaten</Button>}</li>)}</ul>
      {!made && <div className="flex justify-between gap-2 border-t border-border pt-2">{state === 'voorstel' && list.length > 3 ? <Button size="xs" variant="ghost" onClick={() => set('meer')}>Toon alle {list.length}</Button> : <span />}<Button size="xs" disabled={!list.length} onClick={() => set('aangemaakt')}>{list.length} taken aanmaken</Button></div>}
    </div>
  )
}

const hits = [['Besluitenlijst', '“De oplevering schuift naar 1 maart.”', 'Bevat het besluit'], ['Projectplan Atlas', '“Oplevering gepland op 1 februari.”', 'Oude datum, voor het besluit'], ['Verslag testoverleg', '“Zonder extra weken halen we het niet.”', 'Geeft de reden']]
export function SearchResults({ state, set }: DemoProps) {
  if (state === 'laden') return <div role="status" aria-label="Zoeken" className="w-full max-w-xl space-y-4 py-1">{[1, 2, 3].map((i) => <div key={i} className="space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-72 max-w-full" /></div>)}</div>
  if (state === 'gekozen') return <Line verb="Gebruikt in antwoord:" object={<span className="text-foreground">Besluitenlijst</span>} action={<Button size="xs" variant="ghost" onClick={() => set('klaar')}>Andere resultaten</Button>} />
  return <ul className="m-0 w-full max-w-xl list-none divide-y divide-border p-0">{hits.map(([t, s, r]) => <li key={t} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm"><span className="min-w-52 flex-1"><span className="font-medium">{t}</span><span className="block text-muted-foreground">{s}</span><span className="block text-xs text-muted-foreground">{r}</span></span><Button size="xs" variant="outline" onClick={() => set('gekozen')}>Gebruiken</Button></li>)}</ul>
}

const crit = [['Doorlooptijd', '4 weken', '2 weken', '4 weken'], ['Kosten', 'Geen', '€ 4.000', 'Geen'], ['Risico', 'Laag', 'Middel', 'Hoog'], ['Opdrachtgever', 'Informeren', 'Informeren', 'Informeren']]
const opts = ['Uitstellen', 'Extra testers', 'Korter testen']
export function Comparison({ state, set }: DemoProps) {
  const rows = state === 'verschillen' ? crit.slice(0, 3) : crit
  const pick = state === 'gekozen'
  return (
    <div className="w-full">
      <div className="hidden sm:block"><table className="w-full border-collapse text-sm"><caption className="sr-only">Drie oplossingen vergeleken</caption><thead><tr><td />{opts.map((o, i) => <th key={o} scope="col" className={cx('rounded-t-lg px-3 py-2 text-start font-medium', pick && i === 0 && 'bg-muted')}>{o}{pick && i === 0 && <Badge className="ms-2"><Check aria-hidden />Gekozen</Badge>}</th>)}</tr></thead>
        <tbody>{rows.map(([k, ...v]) => <tr key={k} className="border-t border-border"><th scope="row" className="py-2 pe-3 text-start font-normal text-muted-foreground">{k}</th>{v.map((x, i) => <td key={i} className={cx('px-3 py-2', pick && i === 0 && 'bg-muted')}>{x}</td>)}</tr>)}</tbody></table></div>
      <div className="space-y-3 sm:hidden">{rows.map(([k, ...v]) => <div key={k}><p className="text-xs text-muted-foreground">{k}</p><dl className="m-0">{v.map((x, i) => <div key={i} className={cx('flex justify-between rounded px-2 py-1 text-sm', pick && i === 0 && 'bg-muted font-medium')}><dt>{opts[i]}</dt><dd className="m-0">{x}</dd></div>)}</dl></div>)}</div>
      <div className="mt-3 flex flex-wrap gap-2"><Button size="xs" variant="outline" onClick={() => set(pick ? 'klaar' : 'gekozen')}>{pick ? 'Keuze wissen' : 'Kies Uitstellen'}</Button>{!pick && <Button size="xs" variant="ghost" onClick={() => set(state === 'klaar' ? 'verschillen' : 'klaar')}>{state === 'klaar' ? 'Alleen verschillen' : 'Alles tonen'}</Button>}</div>
    </div>
  )
}

export function DecisionProposal({ state, set }: DemoProps) {
  if (state === 'overgenomen') return <Line verb="Besloten om 10:12:" object={<span className="text-foreground">oplevering naar 1 maart</span>} action={<Button size="xs" variant="ghost" onClick={() => set('voorstel')}>Herzien</Button>} />
  return (
    <Card aria-label="Voorstel voor de oplevering">
      <div><p className="text-xs text-muted-foreground">Mijn voorstel</p><CardTitle>Verplaats de oplevering naar 1 maart</CardTitle></div>
      <ul className="m-0 list-disc space-y-0.5 ps-5 text-sm"><li>De test kost twee weken en begint op 8 februari.</li><li>Er blijft een week over voor herstel.</li></ul>
      <Disclosure label="Twee alternatieven" open={state === 'alternatieven'} onToggle={() => set(state === 'alternatieven' ? 'voorstel' : 'alternatieven')}><ul className="m-0 list-none divide-y divide-border p-0 text-sm"><li className="py-2"><span className="font-medium">Extra testers inhuren.</span> Sneller klaar, kost € 4.000.</li><li className="py-2"><span className="font-medium">Korter testen.</span> Datum blijft staan, meer kans op fouten.</li></ul></Disclosure>
      <CardActions note="Dit wijzigt nog niets in de planning"><Button onClick={() => set('overgenomen')}>Voorstel overnemen</Button></CardActions>
    </Card>
  )
}

export function Diagram({ state, set }: DemoProps) {
  const N = ({ x, y, t }: { x: number; y: number; t: string }) => <g><rect x={x} y={y} width="104" height="36" rx="8" fill="var(--slate-1)" stroke="var(--slate-8)" /><text x={x + 52} y={y + 23} textAnchor="middle" fontSize="13" fill="var(--slate-12)">{t}</text></g>
  if (state === 'fout') return <div className="w-full max-w-xl space-y-2 text-sm"><p role="status">Het diagram kon niet worden getekend. Dit zijn de stappen:</p><ol className="m-0 list-decimal ps-5"><li>Aanvraag</li><li>Controle</li><li>Akkoord, of terug naar de aanvrager</li></ol></div>
  return (
    <div className="w-full max-w-xl">
      {state === 'bron' ? <Mono>{'flowchart LR\n  Aanvraag --> Controle\n  Controle -->|goed| Akkoord\n  Controle -->|vraag| Aanvraag'}</Mono>
        : <svg viewBox="0 0 440 116" className="w-full rounded-xl bg-muted/50" role="img" aria-label="Aanvraag gaat naar Controle. Is het goed, dan volgt Akkoord. Bij een vraag gaat het terug naar Aanvraag."><defs><marker id="pijl" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="var(--slate-11)" /></marker></defs><g stroke="var(--slate-11)" fill="none" markerEnd="url(#pijl)"><path d="M120 42H164" /><path d="M272 42H316" /><path d="M220 62V90H68V64" /></g><N x={16} y={24} t="Aanvraag" /><N x={168} y={24} t="Controle" /><N x={320} y={24} t="Akkoord" /><g fontSize="11" fill="var(--slate-11)" textAnchor="middle"><text x="293" y="34">goed</text><text x="144" y="84">vraag</text></g></svg>}
      <Button size="xs" variant="ghost" className="mt-1" onClick={() => set(state === 'bron' ? 'klaar' : 'bron')}>{state === 'bron' ? 'Diagram tonen' : 'Broncode tonen'}</Button>
    </div>
  )
}

const load = [['Atlas', 32], ['Kompas', 21], ['Horizon', 14], ['Atlas Support', 8]] as const
export function Chart({ state, set }: DemoProps) {
  const id = useId()
  const [hot, setHot] = useState<string | null>(null)
  const table = state === 'tabel'
  return (
    <section aria-labelledby={id} className="w-full max-w-xl">
      <div className="flex flex-wrap items-baseline justify-between gap-2"><p id={id} className="text-sm font-medium">Werkbelasting per project</p><span className="text-xs text-muted-foreground">Uren per week, stand 11 januari</span></div>
      {state === 'laden' ? <div role="status" aria-label="Grafiek laden" className="mt-3 space-y-2.5">{['w-full', 'w-2/3', 'w-1/2', 'w-1/4'].map((w) => <Skeleton key={w} className={cx('h-5', w)} />)}</div>
        : table ? <table className="mt-2 w-full border-collapse text-sm"><thead><tr><th className="py-1.5 text-start text-xs font-medium text-muted-foreground">Project</th><th className="py-1.5 text-end text-xs font-medium text-muted-foreground">Uren</th></tr></thead><tbody>{load.map(([n, v]) => <tr key={n} className="border-t border-border"><td className="py-1.5">{n}</td><td className="py-1.5 text-end tabular-nums">{v}</td></tr>)}</tbody></table>
          : <ul className="m-0 mt-3 list-none space-y-1 p-0">{load.map(([n, v]) => <li key={n} tabIndex={0} onMouseEnter={() => setHot(n)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(n)} onBlur={() => setHot(null)} className="grid grid-cols-[6.5rem_1fr] items-center gap-2 rounded text-sm"><span className="truncate">{n}</span><span className="flex items-center gap-2"><span className={cx('h-5 rounded-e transition-colors', hot === n ? 'bg-blue-11' : 'bg-blue-9')} style={{ width: `${(v / 32) * 82}%` }} /><span className="text-xs text-muted-foreground tabular-nums">{v}</span></span></li>)}</ul>}
      <Button size="xs" variant="ghost" className="mt-1 -ms-2" onClick={() => set(table ? 'klaar' : 'tabel')}>{table ? 'Als grafiek' : 'Als tabel'}</Button>
    </section>
  )
}

const plan = [['8 feb', 'Test ronde 1', 'Vijf testers, vier dagen'], ['15 feb', 'Bevindingen herstellen', 'Bouwteam'], ['22 feb', 'Test ronde 2', 'Drie testers beschikbaar'], ['1 mrt', 'Oplevering', 'Met de opdrachtgever']]
export function Timeline({ state, set }: DemoProps) {
  return (
    <div className="w-full max-w-xl">
      {state === 'lijst' ? <ul className="m-0 list-none divide-y divide-border p-0">{plan.map(([d, t]) => <li key={d} className="flex gap-4 py-2 text-sm"><span className="w-14 text-muted-foreground">{d}</span>{t}</li>)}</ul>
        : <ol className="m-0 list-none border-s border-slate-7 p-0 ps-5">{plan.map(([d, t, x], i) => <li key={d} className="relative pb-3 text-sm last:pb-0"><span aria-hidden className={cx('absolute top-1.5 -start-[25px] size-2.5 rounded-full border-2 border-background', i === 3 ? 'bg-blue-9' : 'bg-slate-9')} /><button type="button" aria-expanded={state === 'item' && i === 0} onClick={() => set(state === 'item' ? 'klaar' : 'item')} className="text-start"><span className="me-3 text-muted-foreground">{d}</span><span className="font-medium">{t}</span></button>{state === 'item' && i === 0 && <p className="mt-1 text-muted-foreground">{x}</p>}</li>)}</ol>}
      <Button size="xs" variant="ghost" className="mt-2 -ms-2" onClick={() => set(state === 'lijst' ? 'klaar' : 'lijst')}>{state === 'lijst' ? 'Als tijdlijn' : 'Als lijst'}</Button>
    </div>
  )
}

export function InteractiveApp({ state, set }: DemoProps) {
  const [bouw, setBouw] = useState(50)
  const eur = (p: number) => `€ ${(120 * p).toLocaleString('nl-NL')}`
  const rest = 100 - bouw
  if (state === 'toegepast') return <Settled label="Verdeling gebruikt:" value={`bouw ${bouw}%, overig ${rest}%`} onUndo={() => set('klaar')} />
  return (
    <section aria-label="Budgetverdeler, app van Planbureau" className="w-full max-w-xl overflow-hidden rounded-xl border border-border">
      <header className="flex h-10 items-center gap-2 border-b border-border bg-muted/40 ps-3 pe-1 text-sm"><AppWindow className="size-4 text-muted-foreground" aria-hidden /><span className="font-medium">Budgetverdeler</span><span className="flex-1 truncate text-xs text-muted-foreground">App van Planbureau</span><Button size="xs" variant="ghost" aria-label="Openen in paneel"><PanelRight aria-hidden /></Button></header>
      {state === 'laden' ? <div role="status" aria-label="App laden" className="space-y-3 p-4"><Skeleton className="h-4 w-32" /><Skeleton className="h-8 w-full" /></div>
        : <div className="space-y-3 p-4 text-sm"><label className="grid gap-2"><span className="flex justify-between"><span>Bouw</span><span className="tabular-nums">{bouw}%, {eur(bouw)}</span></span><input type="range" min={20} max={80} step={5} value={bouw} onChange={(e) => setBouw(+e.target.value)} className="w-full accent-(--blue-9)" /></label><div className="flex justify-between text-muted-foreground"><span>Ontwerp en test</span><span className="tabular-nums">{rest}%, {eur(rest)}</span></div></div>}
      <footer className="flex justify-end border-t border-border p-2"><Button size="xs" disabled={state === 'laden'} onClick={() => set('toegepast')}>Verdeling gebruiken</Button></footer>
    </section>
  )
}

export function ExecutionReceipt({ state, set }: DemoProps) {
  if (state === 'ongedaan') return <Settled label="Teruggedraaid:" value="afspraak geannuleerd, Noor krijgt bericht" />
  if (state === 'onbevestigd') return <div className="flex w-full max-w-xl flex-wrap items-center gap-3 rounded-xl border border-amber-7/60 bg-amber-3/50 px-3 py-2.5 text-sm"><CircleDashed className="size-4 text-wait" aria-hidden /><span className="min-w-52 flex-1">De agenda gaf geen bevestiging. Mogelijk is de afspraak wel gemaakt.</span><Button size="xs" variant="outline" onClick={() => set('klaar')}>Controleren</Button></div>
  return (
    <div className="flex w-full max-w-xl flex-wrap items-center gap-3 rounded-xl border border-green-6 bg-green-2 px-3 py-2.5">
      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-green-11 text-slate-1"><Check className="size-3.5" /></span>
      <div className="min-w-52 flex-1"><p className="text-sm font-medium">Afspraak gemaakt, Noor is uitgenodigd</p><p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">do 14 jan, 10:00. Bevestigd door Agenda om 10:04, <span className="font-mono">evt_8c21</span></p></div>
      <div className="flex gap-1"><Button size="xs" variant="ghost" onClick={() => set('ongedaan')}>Ongedaan maken</Button><Button size="xs" variant="outline">Openen<ExternalLink aria-hidden /></Button></div>
    </div>
  )
}
