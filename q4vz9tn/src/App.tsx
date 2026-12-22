import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, BookOpenCheck, CircleAlert, FileCheck2, LayoutList, ListTodo, Menu, MessageCircleQuestionMark, MessagesSquare, Moon, Palette, RefreshCcw, ShieldCheck, Sun, TextAlignStart, X } from 'lucide-react'
import { byId, families, familyOf } from './content/catalog'
import { Link, usePath } from './router'
import { LoadGuard } from './ui/LoadGuard'
import { cx } from './ui/primitives'

const Overview = lazy(() => import('./pages/Overview'))
const FamilyPage = lazy(() => import('./pages/Family'))
const ComponentPage = lazy(() => import('./pages/Component'))
const Conversation = lazy(() => import('./pages/Conversation'))
const Lifecycle = lazy(() => import('./pages/Lifecycle'))
const Places = lazy(() => import('./pages/Places'))
const Tokens = lazy(() => import('./pages/Tokens'))
const Handover = lazy(() => import('./pages/Handover'))

const icons = { inhoud: TextAlignStart, vragen: MessageCircleQuestionMark, besluiten: ShieldCheck, uitvoering: ListTodo, resultaten: FileCheck2, herstel: CircleAlert }
const top = [{ href: '/', label: 'Overzicht', icon: LayoutList }, { href: '/gesprek', label: 'Gesprek naspelen', icon: MessagesSquare }]
const bottom = [
  { href: '/levenscyclus', label: 'Levenscyclus', icon: RefreshCcw }, { href: '/plekken', label: 'Eén object, twee plekken', icon: ArrowLeftRight },
  { href: '/tokens', label: 'Tokens van OpenWork', icon: Palette }, { href: '/overdracht', label: 'Overdracht', icon: BookOpenCheck },
]

function resolve(path: string): { title: string; node: React.ReactNode; active: string } {
  const [, a, b] = path.split('/')
  if (!a) return { title: 'Overzicht', node: <Overview />, active: '/' }
  if (a === 'familie' && familyOf(b)) return { title: familyOf(b).nl, node: <FamilyPage key={b} family={familyOf(b)} />, active: path }
  const c = a === 'component' ? byId(b) : undefined
  if (c) return { title: c.name, node: <ComponentPage key={c.id} c={c} />, active: `/familie/${c.family}` }
  const pages: Record<string, [string, React.ReactNode]> = { gesprek: ['Gesprek naspelen', <Conversation />], levenscyclus: ['Levenscyclus', <Lifecycle />], plekken: ['Eén object, twee plekken', <Places />], tokens: ['Tokens', <Tokens />], overdracht: ['Overdracht', <Handover />] }
  if (pages[a]) return { title: pages[a][0], node: pages[a][1], active: `/${a}` }
  return { title: 'Niet gevonden', active: '', node: <div><h1 className="text-2xl font-semibold">Deze pagina bestaat niet</h1><p className="mt-2"><Link href="/" className="text-info underline">Naar het overzicht</Link></p></div> }
}

function ThemeToggle() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  return (
    <button type="button" className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-start text-sm text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => {
      const d = !dark
      setDark(d)
      if (d) document.documentElement.dataset.theme = 'dark'
      else delete document.documentElement.dataset.theme
      try { localStorage.setItem('theme', d ? 'dark' : 'light') } catch { /* geen opslag beschikbaar */ }
    }}>{dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}{dark ? 'Licht tonen' : 'Donker tonen'}</button>
  )
}

function Nav({ active }: { active: string }) {
  const Item = ({ href, label, icon: Icon }: { href: string; label: string; icon: typeof Menu }) => (
    <li><Link href={href} aria-current={active === href ? 'page' : undefined} className={cx('flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors pointer-coarse:min-h-11', active === href ? 'bg-slate-4 font-medium text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}><Icon className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />{label}</Link></li>
  )
  return (
    <nav aria-label="Hoofdnavigatie" className="flex flex-1 flex-col gap-5 overflow-y-auto">
      <ul className="m-0 list-none space-y-0.5 p-0">{top.map((x) => <Item key={x.href} {...x} />)}</ul>
      <div><p className="px-2.5 pb-1 text-xs text-muted-foreground">Families</p><ul className="m-0 list-none space-y-0.5 p-0">{families.map((f) => <Item key={f.id} href={`/familie/${f.id}`} label={f.nl} icon={icons[f.id]} />)}</ul></div>
      <div><p className="px-2.5 pb-1 text-xs text-muted-foreground">Achtergrond</p><ul className="m-0 list-none space-y-0.5 p-0">{bottom.map((x) => <Item key={x.href} {...x} />)}</ul></div>
      <div className="mt-auto pt-2"><ThemeToggle /></div>
    </nav>
  )
}

export function App() {
  const path = usePath()
  const { title, node, active } = resolve(path)
  const main = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const first = useRef(true)
  useEffect(() => {
    document.title = `${title} | Componentenoverzicht`
    dialog.current?.close()
    if (first.current) { first.current = false; return }
    main.current?.focus({ preventScroll: true })
  }, [path, title])
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a href="#inhoud" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-foreground focus:px-3 focus:py-2 focus:text-background">Naar de inhoud</a>
      <aside className="sticky top-0 hidden h-dvh flex-col gap-4 p-3 lg:flex"><Link href="/" className="px-2.5 pt-2 text-sm font-semibold">Componentenoverzicht</Link><Nav active={active} /></aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-sidebar ps-4 pe-2 lg:hidden">
        <Link href="/" className="text-sm font-semibold">Componentenoverzicht</Link>
        <button type="button" aria-label="Menu openen" onClick={() => dialog.current?.showModal()} className="grid size-11 place-items-center rounded-lg"><Menu className="size-5" aria-hidden /></button>
      </header>
      <dialog ref={dialog} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} className="m-0 ms-auto h-dvh max-h-none w-72 max-w-[85vw] bg-sidebar p-0 text-foreground backdrop:bg-slate-12/40 dark:backdrop:bg-slate-1/70">
        <div className="flex h-full flex-col gap-2 p-3"><button type="button" aria-label="Menu sluiten" onClick={() => dialog.current?.close()} className="ms-auto grid size-11 place-items-center rounded-lg"><X className="size-5" aria-hidden /></button><Nav active={active} /></div>
      </dialog>
      <main id="inhoud" ref={main} tabIndex={-1} className="min-w-0 bg-background px-4 py-8 outline-none sm:px-8 lg:my-2 lg:me-2 lg:min-h-[calc(100dvh-1rem)] lg:rounded-2xl lg:border lg:border-border lg:px-12 lg:py-12">
        <div className="mx-auto max-w-5xl"><LoadGuard key={path}><Suspense fallback={<div className="min-h-dvh" role="status"><span className="sr-only">Pagina laden</span></div>}>{node}</Suspense></LoadGuard></div>
      </main>
    </div>
  )
}
