import { Component, type ReactNode } from 'react'
import { Button } from './primitives'

/** Vangt een onderdeel op dat niet laadt (netwerk weg, of een nieuwe versie online). De navigatie blijft werken. */
export class LoadGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert">
        <h1 className="text-2xl font-semibold">Deze pagina is niet geladen</h1>
        <p className="mt-2 mb-4 text-muted-foreground">Controleer je verbinding en probeer het nog eens.</p>
        <Button onClick={() => location.reload()}>Opnieuw laden</Button>
      </div>
    )
  }
}
