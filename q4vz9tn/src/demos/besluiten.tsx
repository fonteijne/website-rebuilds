import { useEffect, useState } from 'react'
import { Archive, Calendar, CalendarClock, Check, Eye, FolderOpen, Lock, Mail, Pencil, Terminal } from 'lucide-react'
import { Badge, Button, Card, CardActions, CardTitle, Checkbox, Disclosure, Line, Mono, Options, Settled, cx, inputClass, useAdvance, type DemoProps } from '../ui/primitives'

/** Technische toestemming. Bron: ComposerApprovalPanel en ComposerApprovalHeader. */
function Approval({ icon, title, children, actions, extra }: { icon: React.ReactNode; title: string; children: React.ReactNode; actions: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <section aria-label={title} className="w-full overflow-hidden rounded-2xl border border-foreground/15 bg-muted/40">
      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="flex min-w-0 items-start gap-3">
          <span aria-hidden className="mt-0.5 shrink-0 text-muted-foreground [&_svg]:size-4">{icon}</span>
          <div className="min-w-0 flex-1"><p className="text-sm font-medium wrap-anywhere">{title}</p><div className="mt-0.5 text-xs text-muted-foreground">{children}</div></div>
        </div>
        {extra}
        <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>
      </div>
    </section>
  )
}

export function ExecutionPermission({ state, set }: DemoProps) {
  const go = useAdvance(set)
  const [scope, setScope] = useState('eenmalig')
  const allow = (s: string) => { setScope(s); go('versturen', 'toegestaan') }
  if (state === 'toegestaan') return <Settled label="Toegestaan:" value={`rapport exporteren, ${scope}`} />
  if (state === 'geweigerd') return <Settled label="Geweigerd:" value="rapport exporteren" />
  const busy = state === 'versturen'
  return (
    <Approval icon={<Terminal />} title="Mag de assistent een exportopdracht uitvoeren?"
      actions={<><Button variant="ghost" disabled={busy} onClick={() => set('geweigerd')}>Weigeren</Button><Button variant="outline" disabled={busy} onClick={() => allow('deze sessie')}>Deze sessie toestaan</Button><Button busy={busy} onClick={() => allow('eenmalig')}>Eén keer toestaan</Button></>}
      extra={<Disclosure label="Technische details" open={state === 'details'} onToggle={() => set(state === 'details' ? 'open' : 'details')}><Mono className="mt-1 bg-background">npm run export -- --project atlas{'\n'}Map: Documenten/Atlas</Mono></Disclosure>}>
      Maakt één pdf in de map Documenten/Atlas. Verandert geen bestaande bestanden.
    </Approval>
  )
}

export function AccessPermission({ state, set }: DemoProps) {
  const [scope, setScope] = useState('deze sessie')
  const allow = (s: string) => { setScope(s); set('toegestaan') }
  if (state === 'toegestaan') return <Settled label="Toegang tot" value={`Documenten/Atlas, ${scope}`} />
  if (state === 'geweigerd') return <Settled label="Geen toegang tot" value="Documenten/Atlas" />
  const write = state === 'schrijven'
  return (
    <Approval icon={write ? <Pencil /> : <FolderOpen />} title={write ? 'Mag de assistent bestanden in Documenten/Atlas wijzigen?' : 'Mag de assistent Documenten/Atlas lezen?'}
      actions={<><Button variant="ghost" onClick={() => set('geweigerd')}>Weigeren</Button><Button variant="outline" onClick={() => allow('deze sessie')}>Deze sessie toestaan</Button><Button onClick={() => allow('eenmalig')}>Eén keer toestaan</Button></>}>
      <span className="flex flex-wrap items-center gap-2 pt-1">{write ? <Badge tone="amber"><Pencil aria-hidden />Lezen en wijzigen</Badge> : <Badge><Eye aria-hidden />Alleen lezen</Badge>}12 bestanden, ook in submappen</span>
    </Approval>
  )
}

const Row = ({ k, children }: { k: string; children: React.ReactNode }) => <div className="flex gap-3 py-1.5 text-sm"><dt className="w-24 shrink-0 text-muted-foreground">{k}</dt><dd className="m-0 min-w-0 wrap-anywhere">{children}</dd></div>

export function ActionConfirmation({ state, set }: DemoProps) {
  const go = useAdvance(set)
  if (state === 'bevestigd') return <Settled label="Akkoord gegeven:" value="afspraak maken en Noor uitnodigen" />
  if (state === 'afgewezen') return <Settled label="Niet gedaan:" value="er is niets aangemaakt of verstuurd" />
  const busy = state === 'versturen'
  const old = state === 'verouderd'
  return (
    <Card aria-label="Afspraak bevestigen">
      <CardTitle>Afspraak maken en Noor uitnodigen?</CardTitle>
      {old && <p role="status" className="rounded-lg bg-amber-3 px-3 py-2 text-sm text-amber-12">De tijd is gewijzigd nadat je akkoord gaf. Controleer het nog een keer.</p>}
      <dl className="m-0 divide-y divide-border border-y border-border">
        <Row k="Afspraak">Atlas: voortgang</Row>
        <Row k="Wanneer">{old ? <><del className="text-muted-foreground">do 14 jan, 10:00</del> <ins className="font-medium no-underline">do 14 jan, 11:00</ins></> : 'do 14 jan, 10:00 tot 11:00'}</Row>
        <Row k="Uitnodiging">Noor de Wit krijgt een mail</Row>
      </dl>
      <div className="flex flex-wrap items-center gap-2"><span className="text-xs text-muted-foreground">Te annuleren, maar de mail is dan al weg</span>
        <div className="ms-auto flex flex-wrap justify-end gap-2"><Button variant="ghost" disabled={busy} onClick={() => set('afgewezen')}>Niet doen</Button><Button variant="outline" disabled={busy} onClick={() => set('verouderd')}>Aanpassen</Button><Button busy={busy} onClick={() => go('versturen', 'bevestigd')}>Uitnodiging versturen</Button></div></div>
    </Card>
  )
}

const body = 'Hoi Noor,\n\nDe oplevering van Atlas schuift naar 1 maart. De test begint op 8 februari. Kun jij de opdrachtgever voor vrijdag informeren?\n\nGroet'
export function DraftReview({ state, set }: DemoProps) {
  const go = useAdvance(set)
  const [text, setText] = useState(body)
  const [ask, setAsk] = useState('')
  if (state === 'weggegooid') return <Line verb="Concept weggegooid" action={<Button size="xs" variant="ghost" onClick={() => set('concept')}>Terughalen</Button>} />
  const sent = state === 'verstuurd'
  const rewriting = state === 'herschrijven'
  return (
    <Card aria-label="Mail aan Noor de Wit" className={sent ? undefined : 'border-dashed border-slate-8'}>
      <div className="flex flex-wrap items-center gap-2 text-sm"><Mail className="size-4 text-muted-foreground" aria-hidden /><span className="font-medium">Voortgang Atlas</span>{sent ? <Badge tone="green"><Check aria-hidden />Verstuurd om 10:04</Badge> : <Badge>Concept, niet verstuurd</Badge>}<span className="w-full text-xs text-muted-foreground">Aan Noor de Wit</span></div>
      {state === 'bewerken' ? <textarea aria-label="Tekst van de mail" rows={8} className={cx(inputClass, 'h-auto py-2 pointer-coarse:h-auto')} value={text} onChange={(e) => setText(e.target.value)} />
        : <div aria-busy={rewriting} className={cx('text-sm leading-6 whitespace-pre-line', rewriting && 'text-muted-foreground')}>{text}</div>}
      {rewriting && <Line verb="Herschrijft de mail" tone="running" />}
      {state === 'feedback' && <label className="grid gap-1 text-sm">Wat moet er anders?<input autoFocus className={inputClass} placeholder="Bijvoorbeeld: korter en informeler" value={ask} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go('herschrijven', 'concept', 1600)} /></label>}
      {!sent && !rewriting && <CardActions>
        {state === 'bewerken' ? <Button onClick={() => set('concept')}>Wijzigingen bewaren</Button> : state === 'feedback' ? <><Button variant="ghost" onClick={() => set('concept')}>Terug</Button><Button onClick={() => go('herschrijven', 'concept', 1600)}>Laten herschrijven</Button></>
          : <><Button variant="ghost" onClick={() => set('weggegooid')}>Weggooien</Button><Button variant="ghost" onClick={() => set('feedback')}>Wijziging vragen</Button><Button variant="outline" onClick={() => set('bewerken')}>Bewerken</Button><Button onClick={() => set('verstuurd')}>Mail versturen</Button></>}
      </CardActions>}
    </Card>
  )
}

const Del = ({ children }: { children: React.ReactNode }) => <del className="rounded bg-red-3 px-0.5 text-bad">{children}</del>
const Ins = ({ children }: { children: React.ReactNode }) => <ins className="rounded bg-green-3 px-0.5 text-ok no-underline">{children}</ins>
export function DiffReview({ state, set }: DemoProps) {
  if (state === 'geaccepteerd') return <Settled label="Wijziging geaccepteerd in" value="Projectplan Atlas" onUndo={() => set('inline')} />
  if (state === 'afgewezen') return <Settled label="Wijziging afgewezen in" value="Projectplan Atlas" onUndo={() => set('inline')} />
  const side = state === 'naast'
  return (
    <Card aria-label="Wijziging in Projectplan Atlas">
      <div className="flex flex-wrap items-center justify-between gap-2"><CardTitle>Projectplan Atlas</CardTitle><Button size="xs" variant="ghost" onClick={() => set(side ? 'inline' : 'naast')}>{side ? 'In de tekst tonen' : 'Naast elkaar tonen'}</Button></div>
      {side ? <div className="grid gap-3 text-sm sm:grid-cols-2"><div className="rounded-lg bg-muted/60 p-3"><p className="mb-1 text-xs text-muted-foreground">Oud</p>De oplevering is op <Del>1 februari</Del>. De test duurt <Del>één week</Del>.</div><div className="rounded-lg bg-muted/60 p-3"><p className="mb-1 text-xs text-muted-foreground">Nieuw</p>De oplevering is op <Ins>1 maart</Ins>. De test duurt <Ins>twee weken</Ins>.</div></div>
        : <p className="text-sm leading-7">De oplevering is op <Del>1 februari</Del> <Ins>1 maart</Ins>. De test duurt <Del>één week</Del> <Ins>twee weken</Ins>.</p>}
      <CardActions><Button variant="ghost" onClick={() => set('afgewezen')}>Afwijzen</Button><Button onClick={() => set('geaccepteerd')}>Wijziging accepteren</Button></CardActions>
    </Card>
  )
}

const changes = ['Opleverdatum naar 1 maart', 'Test verlengen naar twee weken', 'Noor als eigenaar van de communicatie', 'Budget verhogen met € 4.000', 'Tweede demo laten vervallen']
export function SelectiveApproval({ state, set }: DemoProps) {
  const go = useAdvance(set)
  const [sel, setSel] = useState(changes.slice(0, 3))
  useEffect(() => { if (state === 'geen') setSel([]); else setSel((s) => (s.length ? s : changes.slice(0, 3))) }, [state])
  if (state === 'klaar') return <div className="text-sm"><Settled label="Toegepast:" value={`${sel.length} van ${changes.length} wijzigingen`} /><ul className="m-0 list-none space-y-0.5 p-0">{changes.map((c) => <li key={c} className={cx('flex items-center gap-2', !sel.includes(c) && 'text-muted-foreground')}>{sel.includes(c) ? <Check className="size-3.5" aria-label="Toegepast" /> : <span aria-label="Niet toegepast" className="inline-block w-3.5 text-center">–</span>}{c}</li>)}</ul></div>
  const busy = state === 'toepassen'
  return (
    <Card aria-label="Wijzigingen kiezen">
      <CardTitle>Welke wijzigingen neem ik over in het projectplan?</CardTitle>
      <div className="flex flex-col">{changes.map((c) => <Checkbox key={c} label={c} disabled={busy} checked={sel.includes(c)} onChange={(v) => setSel(v ? [...sel, c] : sel.filter((x) => x !== c))} />)}</div>
      <CardActions><Button variant="ghost" disabled={busy} onClick={() => setSel([])}>Alles uit</Button><Button busy={busy} disabled={!sel.length} onClick={() => go('toepassen', 'klaar')}>{sel.length ? `${sel.length} van ${changes.length} toepassen` : 'Niets gekozen'}</Button></CardActions>
    </Card>
  )
}

const old = ['Notulen november', 'Demo voorbereiden (oktober)', 'Toegang regelen voor Sam', 'Offerte hosting', 'Kick-off plannen']
export function BulkDecision({ state, set }: DemoProps) {
  const go = useAdvance(set)
  if (state === 'klaar') return <Settled label="Gearchiveerd:" value="24 taken" onUndo={() => set('open')} />
  if (state === 'bezig') return <Line verb="Archiveert 24 taken" tone="running" />
  return (
    <Card aria-label="Taken archiveren">
      <div className="flex gap-3"><Archive className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><CardTitle>24 afgeronde taken archiveren?</CardTitle><p className="mt-1 text-sm text-muted-foreground">Allemaal ouder dan 30 dagen. Terughalen kan altijd.</p></div></div>
      <Disclosure label={state === 'lijst' ? 'Verberg de lijst' : 'Bekijk de lijst'} open={state === 'lijst'} onToggle={() => set(state === 'lijst' ? 'open' : 'lijst')}><ul className="m-0 mt-1 max-h-40 list-none divide-y divide-border overflow-auto p-0 text-sm" tabIndex={0}>{old.map((t) => <li key={t} className="py-1.5">{t}</li>)}<li className="py-1.5 text-muted-foreground">en 19 andere</li></ul></Disclosure>
      <CardActions><Button variant="ghost" onClick={() => set('open')}>Niet doen</Button><Button onClick={() => go('bezig', 'klaar')}>24 taken archiveren</Button></CardActions>
    </Card>
  )
}

export function Conflict({ state, set }: DemoProps) {
  const [v, setV] = useState<string[]>([])
  if (state === 'opgelost') return <Settled label="Opleverdatum:" value={v[0] === '1 maart' ? '1 maart, jouw versie' : '15 maart, versie van Noor'} />
  const val = state === 'gekozen' ? (v.length ? v : ['15 maart']) : []
  return (
    <Card aria-label="Twee versies van de opleverdatum">
      <CardTitle>Noor en jij hebben allebei de opleverdatum aangepast</CardTitle>
      <Options value={val} onChange={(x) => { setV(x); set('gekozen') }} options={[{ label: '1 maart', description: 'Jouw versie, vandaag 09:12' }, { label: '15 maart', description: 'Versie van Noor, vandaag 09:40' }]} />
      <CardActions><Button variant="ghost" onClick={() => set('open')}>Later beslissen</Button><Button disabled={!val.length} onClick={() => { setV(val); set('opgelost') }}>{val.length ? `${val[0]} gebruiken` : 'Kies een versie'}</Button></CardActions>
    </Card>
  )
}

/** Bron: ConnectionCard in OpenWork, inclusief alle toestanden. */
export function Authentication({ state, set }: DemoProps) {
  const go = useAdvance(set)
  if (state === 'verbonden') return <Line verb="Agenda verbonden" tone="done" icon={<Check />} />
  if (state === 'overgeslagen') return <Settled label="Overgeslagen:" value="Agenda" />
  const title = { open: 'Verbind je agenda om verder te gaan', openen: 'Inloggen bij Agenda', wachten: 'Rond het inloggen af in je browser', mislukt: 'Inloggen bij Agenda is niet afgerond', beheerder: 'Je beheerder moet Agenda eerst toevoegen' }[state]
  return (
    <section aria-label="Verbinding met Agenda" className="flex min-h-13 w-full flex-wrap items-center gap-3 rounded-2xl border border-foreground/15 px-3 py-2">
      <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-blue-3 text-info"><Calendar className="size-4" /></span>
      <p role={state === 'mislukt' ? 'alert' : 'status'} className={cx('flex min-w-40 flex-1 items-center gap-2 text-sm font-medium', state === 'wachten' && 'shimmer')}>{state === 'beheerder' && <Lock className="size-4 text-muted-foreground" aria-hidden />}{title}</p>
      <div className="ms-auto flex gap-1">{state === 'beheerder' ? <Button variant="outline" onClick={() => set('overgeslagen')}>Verder zonder agenda</Button> : <>
        <Button variant="ghost" onClick={() => set('overgeslagen')}>Overslaan</Button>
        <Button variant={state === 'wachten' ? 'outline' : 'default'} busy={state === 'openen'} onClick={() => (state === 'wachten' ? set('verbonden') : go('openen', 'wachten', 900))}>{state === 'wachten' ? 'Ik ben ingelogd' : state === 'mislukt' ? 'Opnieuw proberen' : 'Verbinden'}</Button></>}</div>
    </section>
  )
}

export function MemoryProposal({ state, set }: DemoProps) {
  const [t, setT] = useState('Overleg met Noor plan je het liefst in de ochtend.')
  if (state === 'onthouden') return <Line verb="Onthouden:" object={<span className="text-foreground">{t}</span>} action={<Button size="xs" variant="ghost">Beheren</Button>} />
  if (state === 'afgewezen') return <Settled label="Niet onthouden" />
  return (
    <div className="w-full max-w-xl rounded-xl bg-muted/60 px-3 py-2.5 text-sm">
      <p className="text-muted-foreground">Zal ik dit onthouden?</p>
      {state === 'aanpassen' ? <input aria-label="Te onthouden voorkeur" className={cx(inputClass, 'mt-2')} value={t} onChange={(e) => setT(e.target.value)} /> : <p className="mt-0.5">{t}</p>}
      <div className="mt-2 flex flex-wrap gap-1.5"><Button size="xs" onClick={() => set('onthouden')}>Onthouden</Button>{state === 'open' && <Button size="xs" variant="outline" onClick={() => set('aanpassen')}>Aanpassen</Button>}<Button size="xs" variant="ghost" onClick={() => set('afgewezen')}>Niet onthouden</Button></div>
    </div>
  )
}

export function RoutineProposal({ state, set }: DemoProps) {
  if (state === 'afgewezen') return <Settled label="Geen routine gemaakt" />
  const on = state === 'aan'
  return (
    <Card aria-label="Routine Weekoverzicht Atlas" className={on ? undefined : 'border-dashed border-slate-8'}>
      <div className="flex flex-wrap items-start gap-3"><CalendarClock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div className="min-w-40 flex-1"><CardTitle>Weekoverzicht Atlas</CardTitle><p className="mt-0.5 text-sm">Elke maandag om 08:30</p></div>{on ? <Badge tone="green"><Check aria-hidden />Staat aan</Badge> : <Badge>Voorstel</Badge>}</div>
      <p className="text-sm text-muted-foreground">Vat de voortgang samen en noem open besluiten.</p>
      {!on && <Disclosure label="Details" open={state === 'details'} onToggle={() => set(state === 'details' ? 'open' : 'details')}><dl className="m-0 mt-1"><Row k="Gebruikt">Agenda en Documenten/Atlas, alleen lezen</Row><Row k="Resultaat">Bericht in dit gesprek</Row><Row k="Eerste keer">ma 18 jan, 08:30</Row></dl></Disclosure>}
      <CardActions>{on ? <Button variant="outline">Routine openen</Button> : <><Button variant="ghost" onClick={() => set('afgewezen')}>Niet nodig</Button><Button onClick={() => set('aan')}>Routine aanzetten</Button></>}</CardActions>
    </Card>
  )
}
