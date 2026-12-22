import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, FileText, Search, Upload } from 'lucide-react'
import { Button, Line, Options, Settled, Tile, cx, inputClass, useAdvance, type DemoProps } from '../ui/primitives'
import { QuestionCard } from './inhoud'

type Opt = { label: string; description?: string; hint?: string }

function Choice({ state, set, title, options, multiple, custom, settled, start }: DemoProps & { title: string; options: Opt[]; multiple?: boolean; custom?: boolean; settled: string; start?: string[] }) {
  const go = useAdvance(set)
  const [v, setV] = useState<string[]>([])
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const other = 'Anders…'
  const internal = useRef(false)
  const next = (to: string) => { if (to !== state) { internal.current = true; set(to) } }
  useEffect(() => {
    if (internal.current) { internal.current = false; return }
    if (state === 'open') { setV([]); setText('') }
    else if (state === 'anders') setV((x) => (x.includes(other) ? x : [other]))
    else setV((x) => (x.length ? x : start ?? [options[0].label]))
  }, [state]) // eslint-disable-line
  const busy = state === 'versturen'
  const value = v.filter((x) => x !== other).concat(v.includes(other) && text ? [text] : [])
  if (state === 'beantwoord') return <Settled label={settled} value={value.join(', ') || start?.join(', ') || options[0].label} />
  if (state === 'overgeslagen') return <Settled label="Overgeslagen:" value={title} />
  return (
    <QuestionCard
      title={title}
      note={state === 'fout' ? undefined : multiple && v.length ? `${v.length} gekozen` : undefined}
      actions={<><Button variant="ghost" disabled={busy} onClick={() => set('overgeslagen')}>Overslaan</Button><Button busy={busy} disabled={!value.length} onClick={() => go('versturen', 'beantwoord')}>{state === 'fout' ? 'Opnieuw versturen' : 'Versturen'}</Button></>}
    >
      {(id) => <>
        <Options labelledBy={id} multiple={multiple} busy={busy} options={custom ? [...options, { label: other }] : options} value={v}
          onChange={(n) => {
            setV(n)
            if (custom && n.includes(other)) { next('anders'); setTimeout(() => input.current?.focus(), 30) }
            else if (custom) next('open')
            else if (state === 'open') next('gekozen')
          }} />
        {v.includes(other) && <input ref={input} className={inputClass} aria-labelledby={id} placeholder="Typ je antwoord" value={text} disabled={busy} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && text) go('versturen', 'beantwoord') }} />}
        {state === 'fout' && <p role="alert" className="text-sm text-bad">Je antwoord is niet aangekomen. Je keuze staat er nog.</p>}
      </>}
    </QuestionCard>
  )
}

export const SingleChoice = (p: DemoProps) => <Choice {...p} title="Welke agenda moet ik gebruiken?" settled="Jij koos" options={[{ label: 'Werk', description: 'Je zakelijke agenda', hint: 'Aanbevolen' }, { label: 'Privé', description: 'Je persoonlijke agenda' }]} />
export const MultipleChoice = (p: DemoProps) => <Choice {...p} multiple title="Welke projecten neem ik mee?" settled="Jij koos" start={['Atlas', 'Horizon']} options={[{ label: 'Atlas' }, { label: 'Kompas' }, { label: 'Horizon' }, { label: 'Atlas Support' }]} />
export const CustomAnswer = (p: DemoProps) => <Choice {...p} custom title="In welke agenda moet ik de afspraak plaatsen?" settled="Agenda:" options={[{ label: 'Werk' }, { label: 'Privé' }]} />

export function Clarification(p: DemoProps) {
  if (p.state === 'vervallen') return <Settled label="Niet meer nodig:" value="Bedoel je Atlas of Atlas Support?" />
  if (p.state === 'elders') return <Line verb="Project:" object={<><span className="text-foreground">Atlas</span>, beantwoord op je telefoon</>} />
  return <Choice {...p} custom title="Bedoel je Atlas of Atlas Support?" settled="Project:" options={[{ label: 'Atlas', description: 'Nieuwbouw portaal, met Noor en Sam' }, { label: 'Atlas Support', description: 'Beheer en vragen, met Ilse' }]} />
}

export function FreeText({ state, set }: DemoProps) {
  const go = useAdvance(set)
  const [t, setT] = useState('')
  useEffect(() => { if (state === 'open') setT(''); else setT((x) => x || 'Waarom we de oplevering verschuiven, in drie zinnen.') }, [state])
  if (state === 'beantwoord') return <div><Line verb="Jij antwoordde" /><p className="border-s-2 border-slate-7 ps-3 text-sm">{t}</p></div>
  return (
    <QuestionCard title="Wat moet er in de introductie staan?" actions={<><Button variant="ghost" onClick={() => set('open')}>Overslaan</Button><Button busy={state === 'versturen'} disabled={!t.trim()} onClick={() => go('versturen', 'beantwoord')}>Versturen</Button></>}>
      {(id) => <textarea rows={3} aria-labelledby={id} placeholder="Typ je antwoord" className={cx(inputClass, 'h-auto py-2 pointer-coarse:h-auto')} value={t} onChange={(e) => { setT(e.target.value); if (state === 'open') set('typen') }} />}
    </QuestionCard>
  )
}

const bundle = [
  { q: 'Voor wie is het rapport?', h: 'Doelgroep', o: ['Directie', 'Projectteam', 'Opdrachtgever'] },
  { q: 'Hoe lang mag het zijn?', h: 'Lengte', o: ['Eén pagina', 'Twee pagina’s', 'Zo lang als nodig'] },
  { q: 'Welke toon past?', h: 'Toon', o: ['Zakelijk', 'Informeel'] },
]
export function BundledQuestions({ state, set }: DemoProps) {
  const [a, setA] = useState<string[]>(['Directie', 'Twee pagina’s', 'Zakelijk'])
  if (state === 'beantwoord') return <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">{bundle.map((b, i) => <div key={b.h} className="contents"><dt className="text-muted-foreground">{b.h}</dt><dd className="m-0">{a[i]}</dd></div>)}</dl>
  const i = Math.max(0, Number(state.slice(-1)) - 1) || 0
  const b = bundle[i]
  return (
    <QuestionCard title={b.q} note={`Vraag ${i + 1} van ${bundle.length}`} actions={<>{i > 0 && <Button variant="ghost" onClick={() => set(`stap${i}`)}>Terug</Button>}<Button onClick={() => set(i === 2 ? 'beantwoord' : `stap${i + 2}`)}>{i === 2 ? 'Versturen' : 'Volgende'}</Button></>}>
      {(id) => <Options labelledBy={id} options={b.o.map((label) => ({ label }))} value={[a[i]]} onChange={(v) => setA(a.map((x, k) => (k === i ? v[0] : x)))} />}
    </QuestionCard>
  )
}

export function Form({ state, set }: DemoProps) {
  const go = useAdvance(set)
  if (state === 'klaar') return <Settled label="Ingevuld:" value="Portaal fase 2, € 12.000, start 1 februari 2027" />
  const bad = state === 'ongeldig'
  const lab = 'grid gap-1 text-sm font-medium'
  return (
    <QuestionCard title="Gegevens voor het nieuwe project" actions={<><Button variant="ghost" onClick={() => set('open')}>Annuleren</Button><Button busy={state === 'versturen'} onClick={() => go('versturen', 'klaar')}>Project aanmaken</Button></>}>
      {() => <div className="grid gap-3 sm:grid-cols-2">
        <label className={cx(lab, 'sm:col-span-2')}>Naam<input className={inputClass} defaultValue="Portaal fase 2" /><span className="text-xs font-normal text-muted-foreground">Voorstel van de assistent</span></label>
        <label className={lab}>Budget<input key={state} className={cx(inputClass, bad && 'border-red-9')} inputMode="numeric" defaultValue={bad ? '-500' : '12.000'} aria-invalid={bad} aria-describedby={bad ? 'budget-fout' : undefined} onChange={() => bad && set('open')} />{bad && <span id="budget-fout" className="text-xs font-normal text-bad">Vul een bedrag boven nul in.</span>}</label>
        <label className={lab}>Startdatum<input type="date" className={inputClass} defaultValue="2027-02-01" /></label>
      </div>}
    </QuestionCard>
  )
}

const people = [{ n: 'Noor de Wit', d: 'Projectleider Atlas' }, { n: 'Noor Bakker', d: 'Finance, geen gedeelde projecten' }]
const Avatar = ({ n }: { n: string }) => <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-4 text-xs font-medium">{n.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span>
export function ObjectPicker({ state, set }: DemoProps) {
  const [sel, setSel] = useState('Noor de Wit')
  if (state === 'beantwoord') return <Settled label="Contact:" value={sel} />
  const q = state === 'leeg' ? 'Noortje' : state === 'zoeken' ? 'Noo' : 'Noor'
  return (
    <QuestionCard title="Welke Noor bedoel je?" actions={<Button disabled={state !== 'open'} onClick={() => set('beantwoord')}>Kies {state === 'open' ? sel : ''}</Button>}>
      {() => <div className="space-y-2">
        <div className="relative"><Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input key={state} className={cx(inputClass, 'ps-9')} defaultValue={q} aria-label="Zoek een contact" onChange={(e) => set(e.target.value.length > 5 ? 'leeg' : 'open')} /></div>
        {state === 'zoeken' ? <Line verb="Zoekt in contacten" tone="running" /> : state === 'leeg' ? <p className="px-1 text-sm">Geen contact met “Noortje”. <Button size="xs" variant="ghost" onClick={() => set('open')}>Zoek op Noor</Button></p>
          : <div role="radiogroup" aria-label="Gevonden contacten" className="-mx-2">{people.map((p) => <button key={p.n} type="button" role="radio" aria-checked={sel === p.n} onClick={() => setSel(p.n)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-start text-sm hover:bg-muted/70 aria-checked:bg-muted"><Avatar n={p.n} /><span><span className="block font-medium">{p.n}</span><span className="block text-xs text-muted-foreground">{p.d}</span></span></button>)}</div>}
      </div>}
    </QuestionCard>
  )
}

export function DatePicker({ state, set }: DemoProps) {
  const [v, setV] = useState<string[]>(['do 14 jan, 10:00'])
  const [own, setOwn] = useState({ d: '2027-01-18', t: '13:00' })
  const ownLabel = own.d && `${new Date(`${own.d}T12:00`).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })}, ${own.t}`
  if (state === 'beantwoord') return <Settled label="Moment:" value={v[0]} />
  const alt = state === 'anders'
  return (
    <QuestionCard title="Wanneer zal ik het overleg plannen?" note="1 uur" actions={<><Button variant="ghost" onClick={() => set(alt ? 'open' : 'anders')}>{alt ? 'Terug naar voorstellen' : 'Ander moment'}</Button><Button disabled={alt && (!own.d || !own.t)} onClick={() => { if (alt) setV([ownLabel]); set('beantwoord') }}>Kiezen</Button></>}>
      {(id) => alt ? <div className="flex flex-wrap gap-3"><label className="grid flex-1 gap-1 text-sm">Datum<input type="date" className={inputClass} value={own.d} onChange={(e) => setOwn({ ...own, d: e.target.value })} /></label><label className="grid flex-1 gap-1 text-sm">Tijd<input type="time" className={inputClass} value={own.t} onChange={(e) => setOwn({ ...own, t: e.target.value })} /></label></div>
        : <Options labelledBy={id} value={v} onChange={setV} options={[{ label: 'do 14 jan, 10:00', description: 'Jullie zijn allebei vrij', hint: 'Aanbevolen' }, { label: 'do 14 jan, 14:30', description: 'Sluit aan op je vorige afspraak' }, { label: 'vr 15 jan, 09:00', description: 'Noor heeft daarna een ander overleg' }]} />}
    </QuestionCard>
  )
}

export function FileRequest({ state, set }: DemoProps) {
  const go = useAdvance(set)
  if (state === 'klaar') return <Tile icon={<FileText />} title="Contract Atlas.pdf" meta="Ontvangen, 412 kB" actions={<Button size="xs" variant="ghost" onClick={() => set('open')}>Verwijderen</Button>} />
  return (
    <QuestionCard title="Ik heb het contract nodig om de opzegtermijn te controleren." actions={<Button variant="ghost" onClick={() => set('open')}>Overslaan</Button>}>
      {() => <div className={cx('flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center text-sm', state === 'fout' ? 'border-red-9' : 'border-slate-8')}>
        {state === 'uploaden' ? <><p role="status">Contract Atlas.pdf uploaden</p><span role="progressbar" aria-label="Uploaden" aria-valuenow={60} aria-valuemin={0} aria-valuemax={100} className="h-1 w-48 max-w-full overflow-hidden rounded-full bg-slate-5"><span className="block h-full w-3/5 bg-foreground" /></span></>
          : <><Upload className="size-5 text-muted-foreground" aria-hidden />{state === 'fout' ? <p role="alert" className="text-bad">notities.txt kan niet. Kies een pdf- of Word-bestand.</p> : <p className="pointer-coarse:hidden">Sleep een pdf- of Word-bestand hierheen</p>}<Button variant="outline" onClick={() => go('uploaden', 'klaar', 1500)}>Bestand kiezen</Button></>}
      </div>}
    </QuestionCard>
  )
}

export function Ranking({ state, set }: DemoProps) {
  const [items, setItems] = useState(['Oplevering halen', 'Budget bewaken', 'Team ontlasten'])
  const [msg, setMsg] = useState('')
  const move = (i: number, d: number) => { const n = [...items]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); setItems(n); setMsg(`${x} staat nu op plek ${i + d + 1}`) }
  if (state === 'beantwoord') return <div className="text-sm"><Line verb="Jouw volgorde" /><ol className="list-decimal ps-5">{items.map((x) => <li key={x}>{x}</li>)}</ol></div>
  return (
    <QuestionCard title="Zet deze doelen op prioriteit." note="Belangrijkste bovenaan" actions={<Button onClick={() => set('beantwoord')}>Volgorde vastleggen</Button>}>
      {() => <><ol className="space-y-1.5">{items.map((x, i) => <li key={x} className="flex items-center gap-3 rounded-lg bg-muted/60 py-1 ps-3 pe-1 text-sm"><span className="text-muted-foreground tabular-nums">{i + 1}</span><span className="flex-1">{x}</span>
        <Button size="xs" variant="ghost" disabled={i === 0} aria-label={`${x} omhoog`} onClick={() => move(i, -1)}><ArrowUp aria-hidden /></Button><Button size="xs" variant="ghost" disabled={i === items.length - 1} aria-label={`${x} omlaag`} onClick={() => move(i, 1)}><ArrowDown aria-hidden /></Button></li>)}</ol><span role="status" className="sr-only">{msg}</span></>}
    </QuestionCard>
  )
}
