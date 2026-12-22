/**
 * Bouwblokken in de stijl van OpenWork (different-ai/openwork, MIT).
 * Klassen zijn overgenomen of afgeleid van apps/app/src/components/ui en
 * question-modal.tsx / composer-approval-panel.tsx. Wijzigingen: zonder Base UI,
 * Nederlandse teksten, grotere tikdoelen op touch.
 */
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react'
import { useId, useState } from 'react'
import { Check, ChevronRight, LoaderCircle } from 'lucide-react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export type DemoProps = { state: string; set: (s: string) => void }

type Variant = 'default' | 'outline' | 'ghost' | 'destructive'
const variants: Record<Variant, string> = {
  default: 'border-transparent bg-foreground text-background hover:bg-foreground/80',
  outline: 'border-slate-7 bg-muted/20 hover:bg-muted hover:border-foreground/20',
  ghost: 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70',
  destructive: 'border-border text-bad hover:bg-red-9/10 hover:border-red-9/40',
}
export function Button({ variant = 'default', size = 'sm', busy, className, children, disabled, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'xs'; busy?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled || busy}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border font-medium whitespace-nowrap transition-colors duration-150 disabled:cursor-default disabled:opacity-50 [&_svg]:size-3.5 [&_svg]:shrink-0',
        size === 'sm' ? 'h-8 px-3 text-sm pointer-coarse:h-10' : 'h-6 px-2 text-xs pointer-coarse:h-9 pointer-coarse:px-3',
        variants[variant], className,
      )}
      {...p}
    >
      {busy && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

/** Kaart in het gesprek. Bron: QuestionPanel, variant "thread". */
export function Card({ className, ...p }: ComponentProps<'section'>) {
  return <section className={cx('flex w-full min-w-0 flex-col gap-3 rounded-2xl border border-foreground/15 bg-background px-4 py-3.5 text-foreground shadow-xs', className)} {...p} />
}
export const CardTitle = ({ children, id }: { children: ReactNode; id?: string }) => <div id={id} className="text-[15px] leading-snug font-medium wrap-anywhere">{children}</div>
export const CardActions = ({ children, note }: { children: ReactNode; note?: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2 border-t border-foreground/10 pt-3">
    {note && <span className="text-xs text-muted-foreground">{note}</span>}
    <div className="ms-auto flex flex-wrap items-center justify-end gap-2">{children}</div>
  </div>
)

/** Vlakke kaart voor resultaten. Bron: CreatedSkillCard. */
export function Tile({ icon, title, meta, actions, dashed, className, children }: { icon?: ReactNode; title: ReactNode; meta?: ReactNode; actions?: ReactNode; dashed?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={cx('w-full max-w-lg rounded-xl p-3', dashed ? 'border border-dashed border-slate-8 bg-background' : 'border border-transparent bg-slate-3/60', className)}>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {icon && <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-slate-4 text-muted-foreground [&_svg]:size-4.5 [&_svg]:stroke-[1.5]">{icon}</span>}
        <div className="min-w-36 flex-1">
          <p className="text-sm font-medium wrap-anywhere">{title}</p>
          {meta && <p className="pt-0.5 text-xs text-muted-foreground">{meta}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

type Tone = 'neutral' | 'amber' | 'green' | 'red' | 'blue'
const tones: Record<Tone, string> = {
  neutral: 'border-border text-muted-foreground', amber: 'border-amber-7/60 bg-amber-3/60 text-wait', green: 'border-green-6 bg-green-3 text-ok',
  red: 'border-red-6 bg-red-3 text-bad', blue: 'border-blue-6 bg-blue-3 text-info',
}
export const Badge = ({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) => (
  <span className={cx('inline-flex h-5 w-fit shrink-0 items-center gap-1 rounded-full border px-2 text-xs font-medium whitespace-nowrap [&_svg]:size-3', tones[tone], className)}>{children}</span>
)

/** Regel in de activiteitenrail: werkwoord donker, object lichter. Bron: TextSentenceLine. */
export function Line({ verb, object, tone = 'normal', icon, children, action }: { verb: ReactNode; object?: ReactNode; tone?: 'normal' | 'running' | 'failed' | 'waiting' | 'done'; icon?: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-7 min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground" role={tone === 'running' || tone === 'waiting' ? 'status' : undefined}>
      {icon && <span aria-hidden className="inline-flex shrink-0 [&_svg]:size-3.5">{icon}</span>}
      <span className="min-w-0 wrap-anywhere">
        <span className={cx(tone === 'running' && 'shimmer', tone === 'waiting' && 'text-wait', tone === 'failed' && 'text-bad', tone === 'done' && 'text-foreground')}>{verb}</span>
        {object && <> {object}</>}
      </span>
      {children}
      {action}
    </div>
  )
}

export function Disclosure({ label, open, onToggle, children }: { label: ReactNode; open: boolean; onToggle: () => void; children: ReactNode }) {
  const id = useId()
  return (
    <div className="min-w-0">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="flex min-h-7 max-w-full items-center gap-1.5 rounded text-start text-sm text-muted-foreground transition-colors hover:text-foreground pointer-coarse:min-h-10">
        <span className="min-w-0 wrap-anywhere">{label}</span>
        <ChevronRight aria-hidden className={cx('size-3 shrink-0 transition-transform duration-150', open && 'rotate-90')} />
      </button>
      <div id={id} hidden={!open}>{open && children}</div>
    </div>
  )
}

/** Afgerond werk: uitklappen toont wat er is gedaan, niet dat het weer loopt. */
export function Finished({ label, steps }: { label: string; steps: string[] }) {
  const [open, setOpen] = useState(false)
  return <Disclosure label={label} open={open} onToggle={() => setOpen(!open)}><ul className="m-0 mt-1 list-none space-y-1 rounded-lg bg-muted p-3 text-xs">{steps.map((s) => <li key={s} className="flex gap-2"><Check className="mt-0.5 size-3 shrink-0" aria-hidden />{s}</li>)}</ul></Disclosure>
}

export const Mono = ({ children, className }: { children: ReactNode; className?: string }) => (
  <pre tabIndex={0} className={cx('max-w-full overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs leading-5 text-foreground', className)}>{children}</pre>
)

export const inputClass = 'h-9 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground pointer-coarse:h-11 pointer-coarse:text-base'

/** Keuzerij of pil. Bron: QuestionPanel, variant "thread". */
export function Options({ options, value, onChange, multiple, labelledBy, busy }: { options: { label: string; description?: string; hint?: string }[]; value: string[]; onChange: (v: string[]) => void; multiple?: boolean; labelledBy?: string; busy?: boolean }) {
  const rows = options.some((o) => o.description)
  const pick = (l: string) => onChange(multiple ? (value.includes(l) ? value.filter((x) => x !== l) : [...value, l]) : [l])
  const stop = Math.max(0, options.findIndex((o) => value.includes(o.label)))
  return (
    <div
      role={multiple ? 'group' : 'radiogroup'} aria-labelledby={labelledBy}
      className={rows ? '-mx-2 -my-1 flex flex-col gap-0.5' : 'flex flex-wrap gap-1.5'}
      onKeyDown={multiple ? undefined : (e) => {
        const d = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 0
        if (!d || busy) return
        const r = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=radio]'))
        const i = r.indexOf(e.target as HTMLButtonElement)
        if (i < 0) return
        e.preventDefault()
        const n = (i + d + r.length) % r.length
        r[n].focus()
        pick(options[n].label)
      }}
    >
      {options.map((o, i) => {
        const on = value.includes(o.label)
        return (
          <button
            key={o.label} type="button" role={multiple ? 'checkbox' : 'radio'} aria-checked={on} disabled={busy}
            tabIndex={multiple ? undefined : i === stop ? 0 : -1} onClick={() => pick(o.label)}
            className={cx('inline-flex min-h-8 max-w-full gap-2.5 text-start text-sm transition-colors duration-150 disabled:opacity-60 pointer-coarse:min-h-10',
              rows ? 'w-full items-start rounded-lg px-2 py-2 hover:bg-muted/70 aria-checked:bg-muted' : 'items-center rounded-full border border-foreground/20 px-3 py-1 hover:bg-muted aria-checked:border-foreground aria-checked:bg-muted')}
          >
            {rows ? (
              <span aria-hidden className={cx('mt-0.5 grid size-4 shrink-0 place-items-center border', multiple ? 'rounded-[4px]' : 'rounded-full', on ? 'border-foreground bg-foreground text-background' : 'border-foreground/45')}>
                {on && (multiple ? <Check className="size-3" /> : <span className="size-1.5 rounded-full bg-background" />)}
              </span>
            ) : on && multiple && <Check aria-hidden className="size-3 shrink-0" />}
            <span className="min-w-0 wrap-anywhere">
              <span className={rows ? 'font-medium' : undefined}>{o.label}</span>
              {o.hint && <span className="ms-2 text-xs font-medium text-ok">{o.hint}</span>}
              {o.description && <span className="mt-0.5 block text-xs text-muted-foreground">{o.description}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function Checkbox({ checked, onChange, label, hideLabel, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hideLabel?: boolean; disabled?: boolean }) {
  return (
    <label className="inline-flex min-h-7 items-center gap-2.5 text-sm pointer-coarse:min-h-10">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="size-4 shrink-0 accent-(--foreground)" />
      <span className={hideLabel ? 'sr-only' : undefined}>{label}</span>
    </label>
  )
}

export const Skeleton = ({ className }: { className?: string }) => <span aria-hidden className={cx('block animate-pulse rounded bg-slate-4', className)} />

/** Beantwoorde of afgehandelde interactie: één rustige regel. Bron: QuestionTool. */
export const Settled = ({ label, value, onUndo }: { label: string; value?: ReactNode; onUndo?: () => void }) => (
  <Line verb={label} object={value && <span className="text-foreground">{value}</span>} action={onUndo && <Button size="xs" variant="ghost" onClick={onUndo}>Ongedaan maken</Button>} />
)

export const Prose = ({ children }: { children: ReactNode }) => <div className="max-w-prose text-[14px] leading-6 [&_h4]:mt-3 [&_h4]:mb-1 [&_h4]:font-semibold [&_li]:my-0.5 [&_ol]:list-decimal [&_ol]:ps-5 [&_p]:my-0 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:ps-5">{children}</div>

/** Laat een tijdelijke toestand na ms overgaan in de volgende. */
export { useAdvance } from './useAdvance'
