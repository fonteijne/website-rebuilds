import { components, effectLabel, evidence, families, familyOf, phaseLabel, routeLabel, sourceUrl } from './catalog'

/** De hele inventaris als Markdown, voor Figma, Notion of een ticketsysteem. */
export function toMarkdown() {
  const out = [`# Componenteninventaris`, '', `${components.length} componenten in ${families.length} families. Trigger, gegevens en toestanden zijn voorstellen, geen officiële API van OpenWork.`]
  for (const f of families) {
    out.push('', `## ${f.nl}`, '', f.intro)
    for (const c of components.filter((x) => x.family === f.id)) {
      const fam = familyOf(c.family)
      const row = (k: string, v: string) => out.push(`- **${k}:** ${v}`)
      out.push('', `### ${c.name} (${c.nl})`, '', c.purpose, '')
      row('Planning', phaseLabel[c.phase]); row('Route', c.route.map((r) => routeLabel[r]).join(', ')); row('Herkomst', c.origin.join(', ')); row('Verschijnt als', c.trigger)
      row('Identiteit', c.identity ?? fam.identity); row('Acties', c.actions.join(', ')); row('Blokkeert de agent', [c.blocking, c.blockingNote].filter(Boolean).join('. '))
      row('Toestanden', c.states.map(([, l]) => l).join(', ')); row('Blijft zichtbaar', c.after); row('Neveneffect', effectLabel[c.effect]); row('Fallback', c.fallback ?? fam.fallback)
      row('Toegankelijkheid', c.a11y ?? fam.a11y); row('Bewijsstatus', evidence(c))
      out.push('', 'Vragen voor het ontwerp:', '', ...c.design.map((d) => `- ${d}`), '', '```json', JSON.stringify(c.payload, null, 2), '```')
      if (c.source) out.push('', 'In OpenWork:', '', ...c.source.map((s) => `- [${s.path}](${sourceUrl(s.path)}): ${s.note}`))
    }
  }
  return out.join('\n') + '\n'
}
export const toJson = () => JSON.stringify(components.map((c) => ({ ...c, identity: c.identity ?? familyOf(c.family).identity, fallback: c.fallback ?? familyOf(c.family).fallback, a11y: c.a11y ?? familyOf(c.family).a11y, evidence: evidence(c) })), null, 2)
