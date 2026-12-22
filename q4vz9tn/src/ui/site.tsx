/** Onderdelen van de site zelf (niet van de getoonde interface). */
import type { ReactNode } from 'react'
import { phaseLabel, routeLabel, type Component } from '../content/catalog'
import { Badge, cx } from './primitives'

export const PageHead = ({ title, children }: { title: string; children?: ReactNode }) => (
  <header className="mb-8 max-w-2xl"><h1 className="text-[26px] leading-tight font-semibold sm:text-3xl">{title}</h1>{children && <div className="mt-3 text-base text-muted-foreground">{children}</div>}</header>
)
export const H2 = ({ children, id }: { children: ReactNode; id?: string }) => <h2 id={id} className="mb-3 text-lg font-semibold">{children}</h2>

export const Tags = ({ c }: { c: Component }) => (
  <span className="flex flex-wrap gap-1.5">{c.route.map((r) => <Badge key={r} tone={r === 'basis' ? 'blue' : 'neutral'}>{routeLabel[r]}</Badge>)}{c.phase === 1 && <Badge tone="green">{phaseLabel[1]}</Badge>}</span>
)

export function Segmented({ options, value, onChange, label }: { options: [string, string][]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={cx('min-h-7 rounded-full px-2.5 text-xs transition-colors pointer-coarse:min-h-10 pointer-coarse:px-3.5', v === value ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-slate-4 hover:text-foreground')}>{l}</button>)}
    </div>
  )
}
