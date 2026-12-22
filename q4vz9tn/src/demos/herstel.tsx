import { useState } from 'react'
import { Check, Lock, SearchX } from 'lucide-react'
import { Button, Card, CardActions, CardTitle, Line, Mono, Settled, cx, inputClass, useAdvance, type DemoProps } from '../ui/primitives'

/** Bron: TaskRecovery in OpenWork: titel, uitleg en acties op één regel. */
function Problem({ title, children, actions, alert, icon }: { title: string; children?: React.ReactNode; actions?: React.ReactNode; alert?: boolean; icon?: React.ReactNode }) {
  return (
    <div className="w-full max-w-xl">
      <p role={alert ? 'alert' : 'status'} className="flex items-center gap-2 text-sm font-medium">{icon && <span aria-hidden className="text-muted-foreground [&_svg]:size-4">{icon}</span>}{title}</p>
      {children && <div className="mt-0.5 text-sm text-muted-foreground">{children}</div>}
      {actions && <div className="mt-2 flex flex-wrap gap-1.5">{actions}</div>}
    </div>
  )
}

export function ToolError({ state, set }: DemoProps) {
  const go = useAdvance(set)
  if (state === 'opnieuw') return <Line tone="running" verb="Probeert de agenda opnieuw" />
  if (state === 'hersteld') return <Line tone="done" verb="Agenda bijgewerkt" object="bij de tweede poging" icon={<Check />} />
  const open = state === 'details'
  return <Problem alert title="De afspraak is niet gemaakt" actions={<><Button onClick={() => go('opnieuw', 'hersteld', 1500)}>Opnieuw proberen</Button><Button variant="ghost" onClick={() => set(open ? 'fout' : 'details')} aria-expanded={open}>{open ? 'Details verbergen' : 'Details'}</Button></>}>De agenda reageerde niet. Er is niets verstuurd.{open && <Mono className="mt-2">{'calendar.create\nHTTP 502, poging 1 van 3'}</Mono>}</Problem>
}

const made = ['Offerte nalopen', 'Testplan afmaken', 'Demo voorbereiden', 'Opdrachtgever bellen']
export function PartialResult({ state, set }: DemoProps) {
  const go = useAdvance(set)
  if (state === 'compleet') return <Line tone="done" verb="Alle vijf taken aangemaakt" icon={<Check />} />
  if (state === 'gelaten') return <Settled label="Vier taken bewaard." value="Budget doornemen is niet aangemaakt." />
  return (
    <Card aria-label="Gedeeltelijk resultaat">
      <CardTitle>Vier van de vijf taken zijn aangemaakt</CardTitle>
      <ul className="m-0 list-none space-y-1 p-0 text-sm">{made.map((t) => <li key={t} className="flex items-center gap-2"><Check className="size-3.5 text-ok" aria-label="Aangemaakt" />{t}</li>)}</ul>
      <div className="border-t border-border pt-3 text-sm"><p className="font-medium">Niet gelukt: Budget doornemen</p><p className="text-muted-foreground">Je hebt geen toegang tot de lijst Finance.</p></div>
      {state === 'hervatten' ? <Line tone="running" verb="Maakt de laatste taak in je eigen lijst" /> : <CardActions><Button variant="ghost" onClick={() => set('gelaten')}>Zo laten</Button><Button onClick={() => go('hervatten', 'compleet', 1500)}>In mijn eigen lijst zetten</Button></CardActions>}
    </Card>
  )
}

export function NoResults({ state, set }: DemoProps) {
  if (state === 'verfijnd') return <Line verb="Opnieuw gezocht op" object={<span className="text-foreground">oplevering Atlas, 3 documenten gevonden</span>} />
  return <Problem icon={<SearchX />} title="Niets gevonden over “oplevering Atlas 2025”" actions={<><Button variant="outline" onClick={() => set('verfijnd')}>Zoek op “oplevering Atlas”</Button><Button variant="ghost">Ook in gedeelde mappen zoeken</Button></>}>Gezocht in Documenten en Mail.</Problem>
}

export function ConnectionRequired({ state, set }: DemoProps) {
  if (state === 'hersteld') return <div><Line tone="done" verb="Mail opnieuw verbonden" icon={<Check />} /><Line tone="running" verb="Gaat verder" object="bij mail 41 van 240" /></div>
  if (state === 'zonder') return <Line verb="Gaat verder zonder mail." object="De eerste 40 mails tellen wel mee." />
  const w = state === 'wachten'
  return <Problem alert={!w} title={w ? 'Rond het aanmelden af in je browser' : 'Je aanmelding bij Mail is verlopen'} actions={<><Button variant={w ? 'outline' : 'default'} onClick={() => set(w ? 'hersteld' : 'wachten')}>{w ? 'Ik ben aangemeld' : 'Opnieuw aanmelden'}</Button><Button variant="ghost" onClick={() => set('zonder')}>Verder zonder mail</Button></>}>40 van de 240 mails zijn al gelezen. Dat blijft bewaard.</Problem>
}

export function AccessDenied({ state, set }: DemoProps) {
  if (state === 'aangevraagd') return <Line icon={<Lock />} verb="Toegang aangevraagd" object="bij Beheer, vandaag 10:20" />
  return <Problem icon={<Lock />} title="Personeelsmap is geblokkeerd door je organisatie" actions={<><Button variant="outline" onClick={() => set('aangevraagd')}>Toegang aanvragen</Button><Button variant="ghost">Zonder deze map verder</Button></>}>Beheer kan dit wijzigen.</Problem>
}

export function Timeout({ state, set }: DemoProps) {
  if (state === 'gepauzeerd') return <Line verb="Gepauzeerd" object="op jouw verzoek, 40 van 240 mails gelezen" action={<Button size="xs" variant="outline" onClick={() => set('limiet')}>Hervatten</Button>} />
  const t = state === 'timeout'
  return <Problem title={t ? 'De exportdienst reageert niet' : 'De limiet voor Mail is bereikt'} actions={<><Button variant="outline">Nu proberen</Button><Button variant="ghost" onClick={() => set('gepauzeerd')}>Taak pauzeren</Button></>}>{t ? 'Ik heb 60 seconden gewacht. Je bestand is niet gemaakt.' : 'Ik ga om 10:15 vanzelf verder.'}</Problem>
}

export function InvalidInput({ state, set }: DemoProps) {
  const [v, setV] = useState('14 januari 2026')
  if (state === 'gecorrigeerd') return <Settled label="Deadline:" value="14 januari 2027" />
  return (
    <Card aria-label="Deadline aanpassen">
      <label className="grid gap-2"><CardTitle>Wat is de deadline?</CardTitle><input className={cx(inputClass, 'border-red-9')} aria-invalid aria-describedby="datum-fout" value={v} onChange={(e) => setV(e.target.value)} /></label>
      <p id="datum-fout" className="text-sm text-bad">Deze datum ligt in het verleden.</p>
      <CardActions><Button variant="ghost" onClick={() => set('gecorrigeerd')}>Gebruik 14 januari 2027</Button><Button disabled={v.includes('2026')} onClick={() => set('gecorrigeerd')}>Versturen</Button></CardActions>
    </Card>
  )
}

export function StaleInteraction({ state, set }: DemoProps) {
  if (state === 'elders') return <Line verb="Agenda:" object={<><span className="text-foreground">Werk</span>, beantwoord op je telefoon om 10:02</>} />
  if (state === 'vervangen') return <Line verb="Vervangen door een nieuwere vraag" action={<Button size="xs" variant="ghost">Naar de nieuwe vraag</Button>} />
  return <Card className="bg-muted/40" aria-label="Verlopen vraag"><div className="text-muted-foreground"><CardTitle>Welke agenda moet ik gebruiken?</CardTitle></div><div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>Deze vraag geldt niet meer. De taak is gestopt of al verder.</span><Button size="xs" variant="outline" onClick={() => set('elders')}>Status ophalen</Button></div></Card>
}

export function AbortedRun({ state, set }: DemoProps) {
  if (state === 'hervat') return <Line tone="running" verb="Gaat verder" object="bij stap 4 van 5" />
  const sys = state === 'systeem'
  return <Problem alert={sys} title={sys ? 'Onderbroken na stap 3 van 5' : 'Gestopt na stap 3 van 5'} actions={<><Button variant="outline" onClick={() => set('hervat')}>Hervatten</Button><Button variant="ghost">Bekijk wat er is</Button></>}>{sys && 'De verbinding viel weg. '}De agenda’s zijn vergeleken. Er is nog niemand uitgenodigd.</Problem>
}

export function UnsupportedView({ state, set }: DemoProps) {
  const go = useAdvance(set)
  if (state === 'laden') return <Line tone="running" verb="Laadt de budgetverdeler opnieuw" />
  return (
    <div className="w-full max-w-xl text-sm leading-6"><p className="m-0">Mijn voorstel voor € 12.000: 50% bouw (€ 6.000), 30% ontwerp (€ 3.600) en 20% test (€ 2.400).</p>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">De interactieve versie kan hier niet laden. <Button size="xs" variant="ghost" onClick={() => go('laden', 'tekst')}>Opnieuw laden</Button><Button size="xs" variant="ghost">Extern openen</Button></p></div>
  )
}

export function PolicyBoundary({ state, set }: DemoProps) {
  if (state === 'alternatief') return <Line verb="Betaling klaargezet." object="Jij rondt hem af bij je bank." />
  return <div className="w-full max-w-xl text-sm leading-6"><p className="m-0">Betalingen uitvoeren kan ik niet. Ik kan de betaling wel voor je klaarzetten, dan hoef jij alleen nog te bevestigen bij je bank.</p><div className="mt-2 flex flex-wrap gap-1.5"><Button variant="outline" onClick={() => set('alternatief')}>Betaling klaarzetten</Button></div></div>
}
