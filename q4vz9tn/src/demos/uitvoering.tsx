import { useEffect, useState } from 'react'
import { ArrowUpRight, Bell, BellOff, Check, Circle, CircleDot, FileText, X } from 'lucide-react'
import { Badge, Button, Disclosure, Finished, Line, Mono, Skeleton, cx, useAdvance, type DemoProps } from '../ui/primitives'

function useSeconds(from: number) {
  const [s, setS] = useState(from)
  useEffect(() => { setS(from); const t = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(t) }, [from])
  return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`
}

export function ActiveRun({ state, set }: DemoProps) {
  const t = useSeconds(state === 'lang' ? 74 : 4)
  if (state === 'klaar') return <Finished label="Klaar in 1 min 19 s, 4 stappen" steps={['Contact opgezocht', 'Twee agenda’s gelezen', 'Vrije momenten vergeleken', 'Afspraak gemaakt']} />
  return (
    <div>
      <Line tone="running" verb={state === 'start' ? 'Begint' : 'Controleert de projectdocumenten'} action={<Button size="xs" variant="ghost" onClick={() => set('klaar')}>Stoppen</Button>}>{state !== 'start' && <span aria-hidden className="text-xs tabular-nums">{t}</span>}</Line>
      {state === 'lang' && <p className="text-sm text-muted-foreground">Er zijn 48 documenten. Je kunt intussen iets anders doen.</p>}
    </div>
  )
}

export function ToolActivity({ state, set }: DemoProps) {
  const files = <ul className="m-0 mt-1 list-none space-y-0.5 rounded-lg bg-muted p-3 text-xs"><li>Projectplan Atlas.docx</li><li>Besluitenlijst.docx</li><li>Planning.xlsx</li></ul>
  if (state === 'bezig') return <Line tone="running" verb="Leest" object="de projectdocumenten" />
  if (state === 'groep') return <Disclosure open={false} onToggle={() => set('open')} label={<><span className="text-foreground">4 stappen:</span> 3 bestanden gelezen, 1 zoekopdracht</>}>{null}</Disclosure>
  if (state === 'mislukt') return <div><Line verb="Drie bestanden" object="gelezen" /><Line tone="failed" verb="Kon Planning.xlsx niet openen" action={<Button size="xs" variant="ghost">Details</Button>} /><Line verb="Las in plaats daarvan" object="Planning.pdf" /></div>
  return <Disclosure open={state === 'open'} onToggle={() => set(state === 'open' ? 'klaar' : 'open')} label={<><span className="text-foreground">Drie bestanden</span> gelezen in Documenten/Atlas</>}>{files}</Disclosure>
}

type S = 'klaar' | 'bezig' | 'open' | 'vervallen'
const Step = ({ s, children, note }: { s: S; children: React.ReactNode; note?: string }) => (
  <li className="flex items-start gap-2.5 py-1 text-sm">
    <span className="mt-0.5 grid size-4 shrink-0 place-items-center text-muted-foreground">{s === 'klaar' ? <Check className="size-3.5" aria-label="Klaar" /> : s === 'bezig' ? <CircleDot className="size-3.5 text-foreground" aria-label="Bezig" /> : s === 'vervallen' ? <X className="size-3.5" aria-label="Vervallen" /> : <Circle className="size-3.5" aria-label="Nog te doen" />}</span>
    <span className={cx(s === 'bezig' && 'font-medium', (s === 'klaar' || s === 'vervallen') && 'text-muted-foreground', s === 'vervallen' && 'line-through')}>{children}</span>{note && <Badge>{note}</Badge>}
  </li>
)
export function Plan({ state }: DemoProps) {
  if (state === 'klaar') return <Finished label="Plan afgerond, 4 stappen" steps={['Agenda’s van Noor en jou vergeleken', 'Passend moment gezocht', 'Ruimte gereserveerd', 'Uitnodiging klaargezet']} />
  const p = state === 'voorstel'
  const st = (i: number): S => (p ? 'open' : i === 0 ? 'klaar' : i === 1 ? 'bezig' : 'open')
  return (
    <section aria-label="Plan" className="w-full max-w-xl">
      <p className="text-sm font-medium">{p ? 'Dit ga ik doen' : 'Plan'}{!p && <span className="ms-2 font-normal text-muted-foreground">1 van 4 klaar</span>}</p>
      <ol className="m-0 mt-1 list-none p-0"><Step s={st(0)}>Agenda’s van Noor en jou vergelijken</Step><Step s={st(1)}>Passend moment zoeken</Step>{state === 'gewijzigd' && <Step s="open" note="Toegevoegd">Reistijd meenemen</Step>}<Step s={state === 'gewijzigd' ? 'vervallen' : 'open'}>Ruimte reserveren</Step><Step s="open">Uitnodiging klaarzetten</Step></ol>
    </section>
  )
}

export function Progress({ state, set }: DemoProps) {
  const [n, setN] = useState(8)
  useEffect(() => { if (state === 'teller') setN(8) }, [state])
  if (state === 'klaar') return <Line verb="12 documenten verwerkt" tone="done" icon={<Check />} />
  if (state === 'fase') return <div><Line tone="running" verb="Vergelijkt de documenten" /><p className="text-xs text-muted-foreground">Stap 2 van 3. Hoe lang dit duurt is niet bekend.</p></div>
  return (
    <div className="w-full max-w-md">
      <div className="flex items-center justify-between text-sm"><span>Documenten verwerken</span><span className="text-muted-foreground tabular-nums">{n} van 12</span></div>
      <div role="progressbar" aria-label="Documenten verwerken" aria-valuemin={0} aria-valuemax={12} aria-valuenow={n} aria-valuetext={`${n} van 12 documenten`} className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-5"><div className="h-full origin-left bg-foreground transition-transform duration-300" style={{ transform: `scaleX(${n / 12})` }} /></div>
      <Button size="xs" variant="ghost" className="mt-1 -ms-2" onClick={() => (n >= 11 ? set('klaar') : setN(n + 1))}>Volgend document (demo)</Button>
    </div>
  )
}

const Task = ({ name, status, tone, action }: { name: string; status: string; tone?: 'run' | 'wait' | 'fail'; action?: React.ReactNode }) => (
  <li className="flex min-h-9 flex-wrap items-center gap-x-3 border-t border-border py-1 text-sm first:border-0"><span className="min-w-0 flex-1">{name}</span><span className={cx('text-xs', tone === 'run' ? 'shimmer' : tone === 'wait' ? 'text-wait' : tone === 'fail' ? 'text-bad' : 'text-muted-foreground')}>{status}</span>{action}</li>
)
export function ParallelWork({ state, set }: DemoProps) {
  if (state === 'klaar') return <Finished label="Agenda, taken en mail opgehaald" steps={['14 afspraken', '5 open taken', '240 mails']} />
  const w = state === 'aandacht'
  return (
    <section aria-label="Lopende activiteiten" className="w-full max-w-xl rounded-xl border border-border px-3 py-1.5">
      <p className="py-1 text-sm font-medium">{w ? '1 wacht op jou, 1 bezig, 1 klaar' : state === 'deels' ? '1 bezig, 2 klaar' : '3 bezig'}</p>
      <ul className="m-0 list-none p-0">
        {w && <Task name="Mail doorzoeken" status="Wacht op toestemming" tone="wait" action={<Button size="xs" variant="outline" onClick={() => set('deels')}>Bekijken</Button>} />}
        <Task name="Agenda ophalen" status={state === 'bezig' ? 'Bezig' : 'Klaar'} tone={state === 'bezig' ? 'run' : undefined} />
        <Task name="Taken ophalen" status={state === 'deels' ? 'Klaar' : 'Bezig'} tone={state === 'deels' ? undefined : 'run'} />
        {!w && <Task name="Mail doorzoeken" status="Bezig" tone="run" />}
      </ul>
    </section>
  )
}

export function SubagentCard({ state, set }: DemoProps) {
  const t = useSeconds(38)
  const m: Record<string, [string, 'run' | 'wait' | 'fail' | undefined]> = { bezig: [`Bezig, ${t}`, 'run'], vraag: ['Heeft een vraag', 'wait'], toestemming: ['Wacht op toestemming', 'wait'], klaar: ['Klaar in 1 min 12 s', undefined], mislukt: ['Niet gelukt', 'fail'], gestopt: ['Gestopt', undefined] }
  const [label, tone] = m[state] ?? m.bezig
  return (
    <div className="w-full max-w-xl rounded-xl border border-border px-3 py-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><span aria-hidden className="grid size-7 place-items-center rounded-full bg-slate-4 text-xs font-medium">On</span><div className="min-w-36 flex-1"><p className="text-sm font-medium">Onderzoeker</p><p className="text-xs text-muted-foreground">Bronnen over Atlas analyseren</p></div>
        <span role="status" className={cx('text-xs', tone === 'run' ? 'shimmer' : tone === 'wait' ? 'text-wait' : tone === 'fail' ? 'text-bad' : 'text-muted-foreground')}>{label}</span>
        {state === 'bezig' ? <Button size="xs" variant="ghost" onClick={() => set('gestopt')}>Stoppen</Button> : <Button size="xs" variant="ghost">Openen<ArrowUpRight aria-hidden /></Button>}</div>
      {state === 'vraag' && <div className="mt-2 border-t border-border pt-2 text-sm"><p>Neem ik ook de mails van vóór december mee?</p><div className="mt-2 flex flex-wrap gap-1.5"><Button size="xs" variant="outline" onClick={() => set('bezig')}>Ja</Button><Button size="xs" variant="outline" onClick={() => set('bezig')}>Nee, alleen nieuwere</Button></div></div>}
      {state === 'toestemming' && <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border pt-2 text-sm"><span className="flex-1">Mag Onderzoeker je mail lezen?</span><Button size="xs" variant="ghost" onClick={() => set('gestopt')}>Weigeren</Button><Button size="xs" onClick={() => set('bezig')}>Eén keer toestaan</Button></div>}
      {state === 'mislukt' && <p className="mt-2 border-t border-border pt-2 text-sm">De mailmap was niet bereikbaar. <Button size="xs" variant="ghost" onClick={() => set('bezig')}>Opnieuw proberen</Button></p>}
    </div>
  )
}

export function WaitingUser({ state, set }: DemoProps) {
  if (state === 'uit-beeld') return <button type="button" onClick={() => set('nu')} className="mx-auto flex min-h-9 items-center gap-2 rounded-full border border-amber-7/60 bg-background px-4 text-sm text-wait shadow-(--card-shadow)"><span aria-hidden className="size-2 rounded-full bg-amber-9" />De assistent wacht op jouw agendakeuze</button>
  return <div><Line tone="waiting" verb="Wacht op jou" object={state === 'lang' ? 'sinds 09:12' : 'om een agenda te kiezen'} action={state === 'lang' && <Button size="xs" variant="outline" onClick={() => set('nu')}>Naar de vraag</Button>} />{state === 'lang' && <p className="text-sm text-muted-foreground">Er is intussen niets gewijzigd. Je kunt verder waar je was.</p>}</div>
}

export function WaitingSystem({ state, set }: DemoProps) {
  if (state === 'klaar') return <Line verb="Export ontvangen" tone="done" icon={<Check />} />
  return <div><Line verb="Wacht op de exportdienst" tone="running" action={<Button size="xs" variant="ghost" onClick={() => set('klaar')}>Annuleren</Button>} />{state === 'traag' && <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">Dit duurt langer dan normaal. Ik kijk over een minuut weer. <Button size="xs" variant="outline">Op de achtergrond verder</Button></p>}</div>
}

export function BackgroundTask({ state, set }: DemoProps) {
  const [n, setN] = useState(true)
  if (state === 'klaar') return <div className="flex flex-wrap items-center gap-2 text-sm"><Line verb="Analyse van 240 mails is klaar" tone="done" /><Button size="xs" variant="outline">Resultaat openen</Button></div>
  if (state === 'mislukt') return <div className="flex flex-wrap items-center gap-2 text-sm"><Line verb="Analyse stopte na 180 mails" tone="failed" /><Button size="xs" variant="outline" onClick={() => set('bezig')}>Hervatten</Button></div>
  return (
    <div className="flex w-full max-w-xl flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-muted/60 px-3 py-2 text-sm"><span className="min-w-44 flex-1">Analyse van 240 mails<span className="block text-xs text-muted-foreground">Loopt door, ook als je dit gesprek sluit</span></span>
      <Button size="xs" variant="ghost" aria-pressed={n} onClick={() => setN(!n)}>{n ? <Bell aria-hidden /> : <BellOff aria-hidden />}{n ? 'Melding aan' : 'Melding uit'}</Button><Button size="xs" variant="ghost" onClick={() => set('mislukt')}>Stoppen</Button></div>
  )
}

const found = ['Projectplan Atlas', 'Besluitenlijst', 'Planning Q1', 'Verslag testoverleg', 'Offerte hosting']
export function ResultStream({ state, set }: DemoProps) {
  const go = useAdvance(set)
  const n = state === 'eerste' ? 2 : state === 'meer' ? 4 : 5
  return (
    <div className="w-full max-w-xl"><ul className="m-0 list-none divide-y divide-border p-0">{found.slice(0, n).map((f) => <li key={f} className="flex items-center gap-2.5 py-2 text-sm"><FileText className="size-4 text-muted-foreground" aria-hidden />{f}</li>)}{state !== 'compleet' && <li className="py-2.5"><Skeleton className="h-4 w-40" /></li>}</ul>
      {state === 'compleet' ? <p className="mt-1 text-xs text-muted-foreground">5 documenten gevonden</p> : <Line tone="running" verb={`${n} gevonden, zoekt verder`} action={<Button size="xs" variant="ghost" onClick={() => go('meer', 'compleet')}>Dit is genoeg</Button>} />}</div>
  )
}

const log = [['10:02:14', 'Agenda opvragen', '0,4 s'], ['10:02:15', 'Agenda van Noor opvragen', '0,6 s'], ['10:02:17', 'Vrije momenten vergelijken', '1,1 s']]
export function ExecutionLog({ state, set }: DemoProps) {
  return (
    <Disclosure label="Technische details, 3 stappen" open={state !== 'dicht'} onToggle={() => set(state === 'dicht' ? 'open' : 'dicht')}>
      <ul className="m-0 mt-1 list-none divide-y divide-border rounded-xl border border-border p-0">{log.map(([t, l, d], i) => <li key={t} className="px-3 py-1"><button type="button" aria-expanded={state === 'stap' && i === 0} onClick={() => set(state === 'stap' ? 'open' : 'stap')} className="flex min-h-8 w-full items-center gap-3 text-start text-sm"><span className="font-mono text-xs text-muted-foreground">{t}</span><span className="min-w-0 flex-1">{l}</span><span className="text-xs text-muted-foreground tabular-nums">{d}</span></button>{state === 'stap' && i === 0 && <Mono className="mb-2">{'calendar.list\n{ "dagen": 5, "agenda": "werk" }\n\n14 afspraken'}</Mono>}</li>)}</ul>
    </Disclosure>
  )
}
