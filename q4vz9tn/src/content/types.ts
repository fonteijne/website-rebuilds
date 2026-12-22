export type FamilyId = 'inhoud' | 'vragen' | 'besluiten' | 'uitvoering' | 'resultaten' | 'herstel'
export type Route = 'basis' | 'eigen' | 'app'
export type Origin = 'Model' | 'Toolaanroep' | 'Runtime' | 'Beleid' | 'Toolresultaat' | 'Applicatie'
/** 1 = eerste versie, 2 = daarna, 0 = in het onderzoek niet ingedeeld */
export type Phase = 0 | 1 | 2
export type Effect = 'lezen' | 'lokaal' | 'extern'

export type Family = {
  id: FamilyId
  name: string
  nl: string
  question: string
  intro: string
  identity: string
  fallback: string
  a11y: string
}

export type Component = {
  id: string
  family: FamilyId
  /** Engelse componentnaam, werktitel */
  name: string
  nl: string
  purpose: string
  route: Route[]
  phase: Phase
  origin: Origin[]
  trigger: string
  payload: Record<string, unknown>
  actions: string[]
  /** Wacht de agent hierop? */
  blocking: 'ja' | 'nee' | 'soms'
  blockingNote?: string
  /** [id, label] in volgorde van de levenscyclus */
  states: [string, string][]
  after: string
  effect: Effect
  identity?: string
  fallback?: string
  a11y?: string
  /** Vragen die het ontwerp moet beantwoorden */
  design: string[]
  /** Wat er in de OpenWork-broncode is aangetroffen */
  source?: { path: string; note: string }[]
  /** Niet als rij in de catalogus van het onderzoek, wel elders genoemd */
  extra?: string
}
