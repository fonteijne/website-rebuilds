import type { Component, Effect, Phase, Route } from './types'
import { inhoud, vragen } from './c1'
import { besluiten, uitvoering } from './c2'
import { resultaten, herstel } from './c3'

export * from './types'
export { families, familyOf } from './families'

export const components: Component[] = [...inhoud, ...vragen, ...besluiten, ...uitvoering, ...resultaten, ...herstel]
export const byId = (id: string) => components.find((c) => c.id === id)

/** Verwijst naar de commit waarop de broncode is gelezen, zodat links blijven kloppen. */
export const SOURCE_COMMIT = 'b998d4aaa5f99268d20ddcc20fd866ad2e448109'
export const sourceUrl = (path: string) => `https://github.com/different-ai/openwork/blob/${SOURCE_COMMIT}/${path}`

export const routeLabel: Record<Route, string> = { basis: 'Basis', eigen: 'Eigen component', app: 'MCP App' }
export const routeHelp: Record<Route, string> = {
  basis: 'OpenWork of OpenCode heeft hier een bouwsteen voor.',
  eigen: 'Jullie laag tekent dit zelf op basis van gestructureerde data.',
  app: 'Een rijkere weergave die via MCP Apps wordt ingeladen.',
}
export const phaseLabel: Record<Phase, string> = { 1: 'Eerste versie', 2: 'Daarna', 0: 'Nog in te delen' }
export const effectLabel: Record<Effect, string> = {
  lezen: 'Alleen lezen', lokaal: 'Wijzigt iets binnen de assistent', extern: 'Kan iets buiten de assistent wijzigen',
}
/** Bewijsstatus volgt uit de routes in het onderzoek. */
export const evidence = (c: Component) =>
  c.route.includes('basis')
    ? c.route.length > 1 ? 'Deels in de basis, verder eigen uitbreiding. Controleer in jullie build.' : 'Bestaand in de basis. Controleer in jullie build of de hele keten werkt.'
    : 'Eigen uitbreiding.'
