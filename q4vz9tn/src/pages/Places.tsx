import { useId, useState } from 'react'
import { CircleQuestionMark, ShieldCheck } from 'lucide-react'
import { places } from '../content/guide'
import { ActionConfirmation } from '../demos/besluiten'
import { QuestionCard } from '../demos/inhoud'
import { Badge, Button, Options, Settled } from '../ui/primitives'
import { H2, PageHead } from '../ui/site'

type Q = { value: string; done: boolean; where: string }
const options = [{ label: 'Werk', description: 'Je zakelijke agenda' }, { label: 'Privé', description: 'Je persoonlijke agenda' }]

export default function Places() {
  const [q, setQ] = useState<Q>({ value: '', done: false, where: '' })
  const [a, setA] = useState('open')
  const qid = useId()
  const settledA = a === 'bevestigd' || a === 'afgewezen'
  const open = Number(!q.done) + Number(!settledA)
  return (
    <>
      <PageHead title="Eén object, twee plekken"><p>Een vraag in het gesprek is dezelfde vraag als in het overzicht met beslissingen. Beantwoord er links of rechts een en kijk wat er aan de andere kant gebeurt.</p></PageHead>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section aria-label="In het gesprek" className="min-w-0 rounded-2xl border border-border p-4">
          <h2 className="mb-4 text-sm font-semibold">In het gesprek</h2>
          <div className="space-y-5">
            {q.done ? <Settled label={q.where === 'inbox' ? 'Beantwoord in Beslissingen:' : 'Jij koos'} value={q.value} />
              : <QuestionCard title="Welke agenda moet ik gebruiken?" actions={<Button disabled={!q.value} onClick={() => setQ({ ...q, done: true, where: 'gesprek' })}>Versturen</Button>}>{(id) => <Options labelledBy={id} options={options} value={q.value ? [q.value] : []} onChange={([value]) => setQ({ ...q, value })} />}</QuestionCard>}
            <ActionConfirmation state={a} set={setA} />
          </div>
        </section>
        <section aria-label="In Beslissingen" className="min-w-0 rounded-2xl border border-border bg-sidebar p-4">
          <div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-semibold">In Beslissingen</h2><span role="status" className="text-xs text-muted-foreground">{open === 0 ? 'Alles afgehandeld' : `${open} open`}</span></div>
          <ul className="m-0 list-none divide-y divide-border p-0">
            <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 text-sm"><CircleQuestionMark className="size-4 text-muted-foreground" aria-hidden /><div className="min-w-44 flex-1"><p id={qid} className="font-medium">Welke agenda moet ik gebruiken?</p><p className="text-xs text-muted-foreground">Vraag uit “Overleg met Noor”</p></div>
              {q.done ? <Badge>{q.value}</Badge> : <div className="flex gap-1.5" role="group" aria-labelledby={qid}>{options.map((o) => <Button key={o.label} size="xs" variant="outline" onClick={() => setQ({ value: o.label, done: true, where: 'inbox' })}>{o.label}</Button>)}</div>}</li>
            <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 text-sm"><ShieldCheck className="size-4 text-muted-foreground" aria-hidden /><div className="min-w-44 flex-1"><p className="font-medium">Afspraak maken en Noor uitnodigen</p><p className="text-xs text-muted-foreground">{a === 'verouderd' ? 'do 14 jan, 11:00 (gewijzigd). Noor krijgt een mail.' : 'do 14 jan, 10:00. Noor krijgt een mail.'}</p></div>
              {settledA ? <Badge>{a === 'bevestigd' ? 'Akkoord' : 'Niet gedaan'}</Badge> : <div className="flex gap-1.5"><Button size="xs" variant="ghost" onClick={() => setA('afgewezen')}>Niet doen</Button><Button size="xs" onClick={() => setA('bevestigd')}>Uitnodiging versturen</Button></div>}</li>
          </ul>
          <Button size="xs" variant="ghost" className="mt-2" onClick={() => { setQ({ value: '', done: false, where: '' }); setA('open') }}>Voorbeeld opnieuw</Button>
        </section>
      </div>
      <section className="mt-14"><H2>Waar een object nog meer staat</H2><p className="mb-3 max-w-2xl text-sm text-muted-foreground">Het zijn weergaven van hetzelfde object, geen kopieën. Ontwerp dus per object een vorm voor het gesprek en een compacte vorm voor een lijst.</p>
        <dl className="m-0 divide-y divide-border border-y border-border text-sm">{places.map(([k, v]) => <div key={k} className="grid grid-cols-2 gap-4 py-2.5"><dt>{k}</dt><dd className="m-0 text-muted-foreground">{v}</dd></div>)}</dl></section>
    </>
  )
}
