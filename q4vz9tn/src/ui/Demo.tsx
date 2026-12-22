import { useState } from 'react'
import type { Component } from '../content/catalog'
import { demos } from '../demos'
import { cx } from './primitives'
import { Segmented } from './site'

/** Begint met de herkenbaarste toestand, niet met een laadscherm. */
const start = (c: Component) => (['laden', 'maken', 'wachten', 'streamen'].includes(c.states[0][0]) && c.states.some(([k]) => k === 'klaar') ? 'klaar' : c.states[0][0])

/** Werkend voorbeeld met toestandkiezer. */
export function Demo({ c, narrow, initial }: { c: Component; narrow?: boolean; initial?: string }) {
  const [state, set] = useState(initial ?? start(c))
  const View = demos[c.id]
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-sidebar" data-demo={c.id} data-state={state}>
      <div className="border-b border-border px-3 py-2"><Segmented label={`Toestand van ${c.name}`} options={c.states} value={state} onChange={set} /></div>
      <div className="p-4 sm:p-6"><div className={cx('mx-auto flex min-h-20 min-w-0 flex-col justify-center', narrow ? 'max-w-[328px]' : 'max-w-2xl')}><View state={state} set={set} /></div></div>
    </div>
  )
}
