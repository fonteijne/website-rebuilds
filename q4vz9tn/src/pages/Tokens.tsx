import { useState } from 'react'
import { sourceUrl } from '../content/catalog'
import { Button, Line, Mono } from '../ui/primitives'
import { H2, PageHead } from '../ui/site'

const roles: [string, string, string][] = [
  ['background', 'slate-1', 'Hoofdvlak, kaarten'], ['sidebar', 'slate-2', 'Zijbalk en achtergrond'], ['muted', 'slate-3', 'Berichtbubbel, gekozen rij'], ['border', 'slate-5', 'Randen en lijnen'],
  ['muted-foreground', 'slate-11', 'Ondersteunende tekst'], ['foreground', 'slate-12', 'Tekst en hoofdknop'], ['primary', 'blue-9', 'Accent en focus'], ['amber-11', 'amber-11', 'Wacht op jou'], ['green-11', 'green-11', 'Bevestigd'], ['red-11', 'red-11', 'Fout'],
]
const scales = ['slate', 'blue', 'amber', 'red', 'green', 'indigo']
const radii: [string, string, string][] = [['radius-lg', '7,2 px', 'Rijen en codevlakken'], ['radius-xl', '10 px', 'Knoppen en velden'], ['radius-2xl', '13 px', 'Kaarten in het gesprek'], ['radius-3xl', '16 px', 'Berichtbubbel']]
const type: [string, string, string][] = [['12 px / 1,45', 'text-xs', 'Hulptekst en labels'], ['13 px / 1,5', 'text-sm', 'Interface en activiteit'], ['14 px / 24 px', 'text-[14px] leading-6', 'Berichten'], ['15 px / 1,375', 'text-[15px] font-medium', 'Vraag of titel van een kaart']]

export default function Tokens() {
  const [copied, setCopied] = useState('')
  const [css, setCss] = useState('')
  const copy = async (name: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(name) } catch { setCopied('mislukt') }
  }
  const val = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${n}`).trim()
  const all = () => `:root {\n${scales.flatMap((s) => Array.from({ length: 12 }, (_, i) => `  --${s}-${i + 1}: ${val(`${s}-${i + 1}`)};`)).join('\n')}\n  --radius: ${val('radius')};\n}`
  return (
    <>
      <PageHead title="Tokens van OpenWork"><p>Deze waarden komen uit de broncode van OpenWork en zijn het vertrekpunt. Vervang eerst de rollen en laat de schalen volgen. Dan verandert elke component mee.</p></PageHead>
      <p role="status" className="mb-4 min-h-5 text-sm text-muted-foreground">{copied === 'mislukt' ? 'Kopiëren lukt niet in deze browser.' : copied ? `${copied} gekopieerd` : 'Klik op een kleur om de waarde te kopiëren.'}</p>
      <section><H2>Rollen</H2><ul className="m-0 grid list-none gap-x-8 p-0 sm:grid-cols-2">{roles.map(([n, s, use]) => <li key={n} className="border-t border-border"><button type="button" onClick={() => copy(n, val(s))} className="flex w-full items-center gap-3 py-2.5 text-start text-sm hover:bg-muted/60"><span aria-hidden className="size-8 shrink-0 rounded-lg border border-border" style={{ background: `var(--${s})` }} /><span className="min-w-0 flex-1"><span className="font-medium">{n}</span><span className="block text-xs text-muted-foreground">{use}</span></span><span className="font-mono text-xs text-muted-foreground">{s}</span></button></li>)}</ul></section>
      <section className="mt-14"><H2>Schalen</H2><p className="mb-4 max-w-2xl text-sm text-muted-foreground">Radix Colors, stap 1 tot en met 12. Stap 11 en 12 zijn bedoeld voor tekst. OpenWork gebruikt grijs 9 en 10 ook als tekstkleur. Dat haalt op een lichte achtergrond 3,2:1 en 3,7:1, onder de norm van 4,5:1. Neem dat niet over. Gekleurde tekst is op deze site iets donkerder dan stap 11, omdat die op een getint vlak net te licht is.</p>
        <div className="space-y-3">{scales.map((s) => <div key={s} className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[4rem_1fr]"><span className="text-sm">{s}</span><div className="flex overflow-hidden rounded-lg border border-border">{Array.from({ length: 12 }, (_, i) => <button key={i} type="button" aria-label={`Kopieer ${s} ${i + 1}`} title={`${s}-${i + 1}`} onClick={() => copy(`${s}-${i + 1}`, val(`${s}-${i + 1}`))} className="h-10 flex-1 -outline-offset-2" style={{ background: `var(--${s}-${i + 1})` }} />)}</div></div>)}</div></section>
      <section className="mt-14"><H2>Tekst</H2><p className="mb-3 text-sm text-muted-foreground">OpenWork gebruikt het systeemlettertype.</p><ul className="m-0 list-none divide-y divide-border border-y border-border p-0">{type.map(([size, cls, use]) => <li key={size} className="flex flex-wrap items-baseline justify-between gap-x-6 py-3"><span className={cls}>{use}</span><span className="font-mono text-xs text-muted-foreground">{size}</span></li>)}</ul></section>
      <section className="mt-14"><H2>Hoeken</H2><p className="mb-3 text-sm text-muted-foreground">Alles rekent vanaf één basiswaarde van 0,45 rem.</p><ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-4">{radii.map(([n, px, use]) => <li key={n} className="text-sm"><span aria-hidden className="mb-2 block h-16 border border-slate-8 bg-muted" style={{ borderRadius: `var(--${n}, calc(var(--radius) * ${{ 'radius-lg': 1, 'radius-xl': 1.4, 'radius-2xl': 1.8, 'radius-3xl': 2.2 }[n]}))` }} />{use}<span className="block font-mono text-xs text-muted-foreground">{px}</span></li>)}</ul></section>
      <section className="mt-14"><H2>Beweging</H2><p className="mb-3 max-w-2xl text-sm text-muted-foreground">Overgangen duren 120 tot 200 ms en lopen af naar het einde. Alleen lopend werk beweegt. Met verminderde beweging staat alles stil.</p><Line tone="running" verb="Leest de projectdocumenten" /></section>
      <section className="mt-14"><H2>Alles overnemen</H2><div className="flex flex-wrap gap-2"><Button onClick={() => { const t = all(); setCss(t); void copy('CSS-variabelen', t) }}>Kopieer als CSS</Button><a href={sourceUrl('apps/app/src/app/index.css')} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center px-2 text-sm text-info hover:underline">Bekijk het origineel</a></div><p className="mt-2 text-sm text-muted-foreground">Je krijgt de waarden van het thema dat nu aanstaat.</p>{css && <Mono className="mt-3 max-h-64">{css}</Mono>}</section>
    </>
  )
}
