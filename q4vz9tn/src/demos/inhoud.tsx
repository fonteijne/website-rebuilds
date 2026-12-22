import { useEffect, useId, useState } from 'react'
import { ArrowDown, ArrowUp, Check, Copy, FileText, ImageOff, Info, Link2Off, Maximize2, Pause, Play, RefreshCw, TriangleAlert } from 'lucide-react'
import { Button, Card, CardTitle, Checkbox, Line, Mono, Options, Prose, Settled, Skeleton, cx, inputClass, type DemoProps } from '../ui/primitives'

export const answer = 'Je hebt vandaag drie afspraken. Om 09:30 begint het projectoverleg, daarna is je middag vrij tot 15:00.'

export function TextAnswer({ state, set }: DemoProps) {
  const words = answer.split(' ')
  const [n, setN] = useState(6)
  useEffect(() => {
    if (state !== 'streamen') return
    setN(1)
    const t = setInterval(() => setN((x) => Math.min(x + 1, words.length)), 110)
    return () => clearInterval(t)
  }, [state, words.length])
  if (state === 'wachten') return <Line verb="Denkt na" tone="running" />
  const text = state === 'klaar' ? answer : state === 'gestopt' ? words.slice(0, 9).join(' ') : words.slice(0, n).join(' ')
  return (
    <div>
      <Prose><p>{text}{state === 'streamen' && n < words.length && <span aria-hidden className="ms-1 inline-block h-3.5 w-1.5 translate-y-0.5 rounded-sm bg-slate-8" />}</p></Prose>
      <div className="mt-2 flex min-h-6 items-center gap-1">
        {state === 'klaar' && <><Button size="xs" variant="ghost"><Copy aria-hidden />Kopiëren</Button><Button size="xs" variant="ghost" onClick={() => set('streamen')}><RefreshCw aria-hidden />Opnieuw</Button></>}
        {state === 'gestopt' && <><span className="text-xs text-muted-foreground">Gestopt</span><Button size="xs" variant="ghost" onClick={() => set('streamen')}>Verder schrijven</Button></>}
      </div>
    </div>
  )
}

export function StructuredAnswer({ state, set }: DemoProps) {
  return (
    <div>
      <div className={cx(state === 'ingeklapt' && 'max-h-28 overflow-hidden mask-b-from-40%')}>
        <Prose>
          <p>Atlas ligt twee weken achter op schema. De oorzaak zit bij de test, niet bij de bouw.</p>
          <h4>Bevindingen</h4>
          <ol><li>De bouw is op tijd afgerond.</li><li>De testomgeving kwam negen dagen later beschikbaar.</li>{state !== 'streamen' && <li>Twee van de vijf testers zijn in februari afwezig.</li>}</ol>
          {state !== 'streamen' && <><h4>Vervolgstappen</h4><ul><li>Besluit nemen over de nieuwe opleverdatum.</li><li>Vervanging regelen voor de test.</li></ul></>}
        </Prose>
      </div>
      {state === 'streamen' && <div className="mt-2"><Line verb="Schrijft verder" tone="running" /></div>}
      {state === 'ingeklapt' && <Button size="xs" variant="ghost" className="mt-1" onClick={() => set('klaar')}>Toon alles</Button>}
      {state === 'klaar' && <Button size="xs" variant="ghost" className="mt-2" onClick={() => set('ingeklapt')}>Toon minder</Button>}
    </div>
  )
}

export const tasks = [
  { taak: 'Offerte nalopen', eigenaar: 'Noor', deadline: '15 jan', d: 15 },
  { taak: 'Testplan afmaken', eigenaar: 'Sam', deadline: '18 jan', d: 18 },
  { taak: 'Budget doornemen', eigenaar: 'Jij', deadline: '12 jan', d: 12 },
  { taak: 'Demo voorbereiden', eigenaar: 'Jij', deadline: '22 jan', d: 22 },
]
const th = 'px-3 py-2 text-start text-xs font-medium text-muted-foreground whitespace-nowrap'
const td = 'border-t border-border px-3 py-2 text-sm'

export function Table({ state, set }: DemoProps) {
  if (state === 'leeg') return <Prose><p>Er staan geen open taken voor Atlas.</p></Prose>
  const big = state === 'vergroot'
  return (
    <div className={cx(big && 'rounded-2xl border border-border bg-background p-3 shadow-(--shell-shadow)')}>
      <div className="mb-1 flex justify-end">
        <Button size="xs" variant="ghost" onClick={() => set(big ? 'klaar' : 'vergroot')}>{!big && <Maximize2 aria-hidden />}{big ? 'Sluiten' : 'Vergroten'}</Button>
      </div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabel met open taken">
        <table className="w-full border-collapse"><caption className="sr-only">Open taken voor Atlas</caption>
          <thead><tr>{['Taak', 'Eigenaar', 'Deadline'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{tasks.map((t) => <tr key={t.taak}><td className={cx(td, big && 'py-3')}>{t.taak}</td><td className={td}>{t.eigenaar}</td><td className={cx(td, 'whitespace-nowrap')}>{t.deadline}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}

export function DataTable({ state, set }: DemoProps) {
  const [asc, setAsc] = useState(true)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string[]>([])
  useEffect(() => { setQ(state === 'leeg' ? 'Kompas' : ''); setSel(state === 'selectie' ? ['Offerte nalopen', 'Budget doornemen'] : []) }, [state])
  const rows = tasks.filter((t) => t.taak.toLowerCase().includes(q.toLowerCase())).sort((a, b) => (asc ? a.d - b.d : b.d - a.d))
  const toggle = (t: string, v: boolean) => setSel(v ? [...sel, t] : sel.filter((x) => x !== t))
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="border-b border-border p-2"><input className={inputClass} placeholder="Filter op taak" aria-label="Filter op taak" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {state === 'laden' ? <div className="space-y-3 p-3" role="status" aria-label="Taken laden">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-5 w-full" />)}</div> : rows.length === 0 ? (
        <div className="p-4 text-sm">Geen taak met “{q}”. <Button size="xs" variant="ghost" onClick={() => { setQ(''); set('klaar') }}>Filter wissen</Button></div>
      ) : (
        <div className="overflow-x-auto"><table className="w-full border-collapse">
          <thead><tr><th className={th}><span className="sr-only">Selectie</span></th><th className={th}>Taak</th><th className={th} aria-sort={asc ? 'ascending' : 'descending'}><button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => setAsc(!asc)}>Deadline{asc ? <ArrowUp className="size-3" aria-hidden /> : <ArrowDown className="size-3" aria-hidden />}</button></th></tr></thead>
          <tbody>{rows.map((t) => <tr key={t.taak} className={cx(sel.includes(t.taak) && 'bg-muted/70')}><td className={cx(td, 'w-8 py-1')}><Checkbox hideLabel label={t.taak} checked={sel.includes(t.taak)} onChange={(v) => toggle(t.taak, v)} /></td><td className={td}>{t.taak}</td><td className={cx(td, 'whitespace-nowrap')}>{t.deadline}</td></tr>)}</tbody>
        </table></div>
      )}
      {sel.length > 0 && <div className="flex flex-wrap items-center gap-2 border-t border-border bg-muted/40 p-2 text-sm"><span className="ps-1">{sel.length} gekozen</span><Button className="ms-auto" onClick={() => setSel([])}>Deadline verschuiven</Button></div>}
    </div>
  )
}

const code = '{\n  "agenda": "werk",\n  "duur": 60,\n  "deelnemers": ["Noor de Wit"]\n}'
export function CodeBlock({ state, set }: DemoProps) {
  const long = state === 'lang'
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 py-1 ps-3 pe-1 text-xs text-muted-foreground"><span className="font-mono">instellingen.json</span>
        <Button size="xs" variant="ghost" onClick={() => set('gekopieerd')}>{state === 'gekopieerd' ? <Check aria-hidden /> : <Copy aria-hidden />}<span role="status">{state === 'gekopieerd' ? 'Gekopieerd' : 'Kopiëren'}</span></Button>
      </div>
      <Mono className={cx('rounded-none bg-transparent', long && 'max-h-32 overflow-y-hidden')}>{long ? Array.from({ length: 12 }, (_, i) => `regel_${i + 1}: waarde`).join('\n') : code}</Mono>
      {long && <div className="border-t border-border p-1"><Button size="xs" variant="ghost" onClick={() => set('klaar')}>Toon 48 regels</Button></div>}
    </div>
  )
}

const Cite = ({ n, title, on, gone, onClick }: { n: number; title: string; on?: boolean; gone?: boolean; onClick?: () => void }) => (
  <button type="button" onClick={onClick} aria-expanded={on} aria-label={`Bron ${n}: ${title}`} className={cx('mx-0.5 inline-flex h-5 max-w-44 items-center gap-1 rounded-md px-1.5 align-[-0.2em] text-xs transition-colors', on ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:text-foreground', gone && 'line-through')}>
    {gone ? <Link2Off className="size-3 shrink-0" aria-hidden /> : <FileText className="size-3 shrink-0" aria-hidden />}<span className="truncate">{title}</span>
  </button>
)
export function Citation({ state, set }: DemoProps) {
  const open = state === 'open'
  return (
    <div className="space-y-3">
      <Prose><p>De oplevering schuift naar 1 maart.<Cite n={1} title="Besluitenlijst" on={open} onClick={() => set(open ? 'klaar' : 'open')} /> De extra tijd gaat naar de test.<Cite n={2} title="Projectplan" gone={state === 'weg'} /></p></Prose>
      {open && <div className="appear max-w-md rounded-xl border border-border p-3 shadow-(--card-shadow)"><p className="text-sm font-medium">Besluitenlijst</p><p className="text-xs text-muted-foreground">Punt 3, bijgewerkt op 8 januari</p><p className="mt-2 text-sm">“De oplevering schuift naar 1 maart.”</p><Button size="xs" variant="outline" className="mt-3">Bron openen</Button></div>}
      {state === 'weg' && <p className="text-xs text-muted-foreground">Het projectplan is na dit antwoord verwijderd.</p>}
    </div>
  )
}

export function Quote({ state, set }: DemoProps) {
  const ctx = state === 'context'
  return (
    <figure className="m-0 max-w-xl border-s-2 border-slate-8 ps-4">
      <blockquote className="m-0 text-[14px] leading-6">
        {ctx && <span className="text-muted-foreground">Het team heeft de planning besproken. </span>}
        De oplevering <mark className="rounded bg-amber-4 px-0.5 text-amber-12">schuift naar 1 maart</mark>.
        {ctx && <span className="text-muted-foreground"> Noor informeert de opdrachtgever voor vrijdag.</span>}
      </blockquote>
      <figcaption className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><cite className="not-italic">Besluitenlijst, punt 3</cite><Button size="xs" variant="ghost" onClick={() => set(ctx ? 'klaar' : 'context')}>{ctx ? 'Minder context' : 'Meer context'}</Button></figcaption>
    </figure>
  )
}

export function Notice({ state, set }: DemoProps) {
  if (state === 'opgelost') return <Settled label="Bijgewerkt" value="zojuist" />
  const warn = state === 'let-op'
  return (
    <div role="note" className={cx('flex max-w-xl flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-3 py-2.5 text-sm', warn ? 'bg-amber-3 text-amber-12' : 'bg-muted')}>
      {warn ? <TriangleAlert className="size-4 shrink-0 text-wait" aria-hidden /> : <Info className="size-4 shrink-0 text-muted-foreground" aria-hidden />}
      <span className="min-w-40 flex-1">{warn ? 'Noor is in deze periode op vakantie.' : 'Deze gegevens zijn van vorige week.'}</span>
      {!warn && <Button size="xs" variant="outline" onClick={() => set('opgelost')}>Vernieuwen</Button>}
    </div>
  )
}

export function Assumption({ state, set }: DemoProps) {
  if (state === 'bevestigd') return <Settled label="Uitgegaan van" value="je werkagenda" />
  if (state === 'gecorrigeerd') return <Settled label="Aangepast naar" value="je privéagenda" />
  return (
    <div className="max-w-xl rounded-xl border border-dashed border-slate-8 px-3 py-2.5 text-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="min-w-40 flex-1">Ik ben uitgegaan van je <strong className="font-medium">werkagenda</strong>.</span>
        {state === 'open' && <span className="flex gap-1"><Button size="xs" variant="ghost" onClick={() => set('bevestigd')}>Klopt</Button><Button size="xs" variant="outline" onClick={() => set('wijzigen')}>Aanpassen</Button></span>}
      </div>
      {state === 'wijzigen' && <div className="appear mt-3"><Options options={[{ label: 'Werk' }, { label: 'Privé' }]} value={['Werk']} onChange={(v) => set(v[0] === 'Werk' ? 'bevestigd' : 'gecorrigeerd')} /></div>}
    </div>
  )
}

const Shot = () => (
  <svg viewBox="0 0 320 180" className="block w-full" role="img" aria-label="Formulier met foutmelding onder het veld Datum">
    <rect width="320" height="180" fill="var(--slate-3)" /><rect x="40" y="24" width="240" height="132" rx="8" fill="var(--slate-1)" stroke="var(--slate-6)" />
    <rect x="58" y="42" width="70" height="7" rx="3" fill="var(--slate-9)" /><rect x="58" y="56" width="204" height="20" rx="5" fill="var(--slate-3)" />
    <rect x="58" y="86" width="40" height="7" rx="3" fill="var(--slate-9)" /><rect x="58" y="100" width="204" height="20" rx="5" fill="var(--slate-1)" stroke="var(--red-9)" strokeWidth="1.5" />
    <rect x="58" y="127" width="120" height="6" rx="3" fill="var(--red-9)" />
  </svg>
)
export function Image({ state, set }: DemoProps) {
  if (state === 'laden') return <div role="status" aria-label="Afbeelding laden" className="w-full max-w-xs"><Skeleton className="aspect-video w-full rounded-xl" /></div>
  if (state === 'fout') return <div className="flex aspect-video w-full max-w-xs flex-col items-center justify-center gap-2 rounded-xl bg-muted p-4 text-center text-sm"><ImageOff className="size-5 text-muted-foreground" aria-hidden />Afbeelding laadt niet<Button size="xs" variant="outline" onClick={() => set('klaar')}>Opnieuw laden</Button></div>
  const big = state === 'vergroot'
  return (
    <figure className={cx('m-0 w-full', big ? 'max-w-xl rounded-2xl bg-slate-12 p-3 text-slate-1' : 'max-w-xs')}>
      <button type="button" onClick={() => set(big ? 'klaar' : 'vergroot')} aria-label={big ? 'Afbeelding verkleinen' : 'Afbeelding vergroten'} className="block w-full overflow-hidden rounded-xl border border-border"><Shot /></button>
      <figcaption className={cx('mt-1.5 text-xs', big ? 'text-slate-6' : 'text-muted-foreground')}>Gevonden op de boekingspagina</figcaption>
    </figure>
  )
}

const lines = [['03:58', 'Sam', 'De testomgeving is er pas sinds dinsdag.'], ['04:12', 'Noor', 'Dan schuiven we de oplevering op.'], ['04:31', 'Sam', 'Een maand, dan zitten we goed.']]
export function Media({ state, set }: DemoProps) {
  const playing = state === 'speelt'
  return (
    <div className="w-full max-w-lg rounded-xl border border-border p-3">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => set(playing ? 'klaar' : 'speelt')} aria-label={playing ? 'Pauzeren' : 'Afspelen'} className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground text-background pointer-coarse:size-11">{playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}</button>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">Projectoverleg 8 januari</p>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground tabular-nums"><span>04:12</span><span className="h-1 flex-1 overflow-hidden rounded-full bg-slate-5"><span className="block h-full w-[14%] bg-foreground" /></span><span>30:40</span></div>
        </div>
      </div>
      {state === 'transcript' ? <ul className="mt-3 border-t border-border pt-2">{lines.map(([t, who, text]) => <li key={t}><button type="button" className={cx('flex w-full gap-3 rounded-lg px-2 py-1.5 text-start text-sm hover:bg-muted', t === '04:12' && 'bg-muted')}><span className="text-xs leading-5 text-muted-foreground tabular-nums">{t}</span><span><span className="font-medium">{who}</span> {text}</span></button></li>)}</ul>
        : <Button size="xs" variant="ghost" className="mt-2" onClick={() => set('transcript')}>Transcript tonen</Button>}
    </div>
  )
}

/** Gedeelde opzet voor een vraag in het gesprek. */
export function QuestionCard({ title, children, actions, note }: { title: string; children: (id: string) => React.ReactNode; actions: React.ReactNode; note?: string }) {
  const id = useId()
  return <Card aria-labelledby={id}><CardTitle id={id}>{title}</CardTitle>{children(id)}<div className="flex flex-wrap items-center gap-2 border-t border-foreground/10 pt-3">{note && <span className="text-xs text-muted-foreground">{note}</span>}<div className="ms-auto flex flex-wrap items-center justify-end gap-2">{actions}</div></div></Card>
}
