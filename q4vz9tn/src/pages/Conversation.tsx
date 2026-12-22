import { useEffect, useRef, useState } from 'react'
import { ArrowUp, RotateCcw } from 'lucide-react'
import { byId } from '../content/catalog'
import { scenarios, type Node, type Scenario } from '../content/scenarios'
import { demos } from '../demos'
import { Link } from '../router'
import { Button, Prose, cx } from '../ui/primitives'
import { PageHead } from '../ui/site'

type Turn = { key: string; state: string; moved: boolean }
const make = (s: Scenario, key: string): Turn => { const n = s.nodes[key]; return { key, state: n.kind === 'component' ? n.start : '', moved: false } }
/** Stappen waarin start- en eindtoestand gelijk zijn, gaan na een korte pauze door. */
const isStill = (n: Node) => n.kind === 'component' && n.next[n.start] !== undefined

function Play({ s, notes }: { s: Scenario; notes: boolean }) {
  const [turns, setTurns] = useState<Turn[]>([])
  const end = useRef<HTMLDivElement>(null)
  const last = turns.at(-1)
  const node = last && s.nodes[last.key]
  const done = node?.kind === 'say'
  const waiting = node?.kind === 'component' && !node.auto && !isStill(node)

  const change = (i: number, state: string) => setTurns((ts) => {
    const copy = ts.map((t, k) => (k === i ? { ...t, state } : t))
    const n = s.nodes[copy[i].key]
    if (i !== copy.length - 1 || copy[i].moved || n.kind !== 'component' || !n.next[state]) return copy
    copy[i] = { ...copy[i], moved: true }
    return [...copy, make(s, n.next[state])]
  })

  useEffect(() => {
    if (!last || last.moved || node?.kind !== 'component') return
    const target = node.auto?.[0] ?? (isStill(node) ? node.start : undefined)
    if (!target) return
    const t = setTimeout(() => change(turns.length - 1, target), node.auto?.[1] ?? 1400)
    return () => clearTimeout(t)
  }, [turns.length]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (turns.length < 2) return
    end.current?.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [turns.length])

  return (
    <div className="rounded-2xl border border-border">
      <div className={cx('min-h-80 space-y-6 px-4 py-6 sm:px-6', turns.length === 0 && 'grid place-items-center')}>
        {turns.length === 0 && <p className="text-sm text-muted-foreground">Verstuur het bericht hieronder om te beginnen.</p>}
        {turns.length > 0 && <div className="flex justify-end"><p className="m-0 max-w-[85%] rounded-3xl bg-muted px-4 py-2.5 text-[14px] leading-6 sm:max-w-[75%]">{s.request}</p></div>}
        {turns.map((t, i) => {
          const n = s.nodes[t.key]
          if (n.kind === 'say') return <div key={i} className="appear" role="status"><Prose><p>{n.text}</p></Prose></div>
          if (n.transient && t.moved) return null
          const c = byId(n.id)!
          const View = demos[n.id]
          return (
            <div key={i} className={cx('appear', notes && 'gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_14rem]')} data-turn={n.id}>
              <div className="min-w-0 max-w-2xl"><View state={t.state} set={(v) => change(i, v)} /></div>
              {notes && <aside aria-label={`Uitleg bij ${c.name}`} className="mt-2 border-s-2 border-blue-6 ps-3 text-xs text-muted-foreground lg:mt-0"><Link href={`/component/${c.id}`} className="font-medium text-info hover:underline">{c.name}</Link><span className="block">{c.states.find(([k]) => k === t.state)?.[1]}. Bron: {c.origin.join(', ').toLowerCase()}.</span><span className="mt-1 block">{n.why}</span></aside>}
            </div>
          )
        })}
        <div ref={end} className="scroll-mb-6" />
      </div>
      <div className="p-3 pt-0">
        <div className="flex items-end gap-3 rounded-[18px] border border-border bg-background p-2 ps-4 shadow-(--card-shadow)">
          <p className="m-0 min-w-0 flex-1 py-1.5 text-[14px]" role="status">{turns.length === 0 ? s.request : <span className="text-muted-foreground">{done ? 'Einde van dit voorbeeld' : waiting ? 'De assistent wacht op jouw antwoord hierboven' : 'De assistent werkt'}</span>}</p>
          {turns.length === 0 ? <button type="button" aria-label="Bericht versturen" onClick={() => setTurns([make(s, 'start')])} className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground text-background hover:bg-foreground/80 pointer-coarse:size-11"><ArrowUp className="size-4" aria-hidden /></button>
            : <Button variant={done ? 'default' : 'ghost'} onClick={() => setTurns([])}><RotateCcw aria-hidden />Opnieuw</Button>}
        </div>
      </div>
    </div>
  )
}

export default function Conversation() {
  const [id, setId] = useState(scenarios[0].id)
  const [notes, setNotes] = useState(true)
  return (
    <>
      <PageHead title="Gesprek naspelen"><p>Hier zie je de componenten in volgorde. Jouw keuzes sturen het vervolg: weiger eens iets, of sla een vraag over. Het is een vast script zonder taalmodel, dus de voorbeeldgegevens veranderen niet mee.</p></PageHead>
      <div className="mb-4 grid gap-2 sm:grid-cols-3" role="group" aria-label="Kies een gesprek">
        {scenarios.map((s) => <button key={s.id} type="button" aria-pressed={s.id === id} onClick={() => setId(s.id)} className="rounded-xl border border-border px-3 py-2.5 text-start text-sm transition-colors hover:bg-muted/60 aria-pressed:border-foreground aria-pressed:bg-muted/60"><span className="font-medium">{s.label}</span><span className="mt-0.5 block text-xs text-muted-foreground">{s.summary}</span></button>)}
      </div>
      <label className="mb-3 inline-flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-(--foreground)" checked={notes} onChange={(e) => setNotes(e.target.checked)} />Toon componentnamen en uitleg</label>
      <Play key={id} s={scenarios.find((s) => s.id === id)!} notes={notes} />
    </>
  )
}
