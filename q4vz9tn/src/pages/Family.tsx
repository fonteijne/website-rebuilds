import { components, type Family } from '../content/catalog'
import { Link } from '../router'
import { Demo } from '../ui/Demo'
import { PageHead, Tags } from '../ui/site'

export default function FamilyPage({ family }: { family: Family }) {
  const list = components.filter((c) => c.family === family.id)
  return (
    <>
      <PageHead title={family.nl}><p>{family.intro}</p></PageHead>
      <nav aria-label="Componenten op deze pagina" className="mb-10 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">{list.map((c) => <a key={c.id} href={`#${c.id}`} className="text-info hover:underline pointer-coarse:py-1.5">{c.name}</a>)}</nav>
      <div className="space-y-14">
        {list.map((c) => (
          <section key={c.id} id={c.id} aria-labelledby={`h-${c.id}`}>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
              <div className="min-w-0 max-w-xl"><h2 id={`h-${c.id}`} className="text-lg font-semibold"><Link href={`/component/${c.id}`} className="hover:underline">{c.name}</Link> <span className="font-normal text-muted-foreground">{c.nl}</span></h2><p className="mt-0.5 text-sm text-muted-foreground">{c.purpose}</p></div>
              <Tags c={c} />
            </div>
            <Demo c={c} />
            <Link href={`/component/${c.id}`} className="mt-2 inline-flex min-h-8 items-center text-sm text-info hover:underline">Specificatie van {c.name}</Link>
          </section>
        ))}
      </div>
    </>
  )
}
