import { Component, type ErrorInfo, type ReactNode } from 'react'
import { RefreshCw, Search, ShieldCheck, TriangleAlert } from 'lucide-react'

export function PageIntro({ eyebrow, title, description, icon, children }: { eyebrow: string; title: string; description: string; icon: ReactNode; children?: ReactNode }) {
  return <><section className="page-intro"><div className="page-intro-icon" aria-hidden="true">{icon}</div><div><div className="eyebrow muted">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div></section>{children}</>
}

export function DemoNotice({ text }: { text: string }) {
  return <div className="demo-notice" role="note"><ShieldCheck size={17} aria-hidden="true" /><span>{text}</span></div>
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state" role="status"><Search size={25} aria-hidden="true" /><strong>{title}</strong><span>{description}</span>{action}</div>
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

/** Formats an AAAA-MM-JJ date for display; returns the input when it is not a date. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return value
  return dateFormatter.format(new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))))
}

type BoundaryState = { failed: boolean }

/** Shows a readable error screen instead of a blank page if a section crashes. */
export class ErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { failed: false }

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NEXORA — erreur d’affichage', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="error-screen" role="alert">
        <TriangleAlert size={30} aria-hidden="true" />
        <h1>Cette page n’a pas pu s’afficher</h1>
        <p>Un problème inattendu est survenu. Tes informations de démonstration ne sont pas enregistrées, un rechargement repart de zéro.</p>
        <button className="search-submit" type="button" onClick={() => window.location.reload()}><RefreshCw size={16} aria-hidden="true" /> Recharger la page</button>
      </div>
    )
  }
}
