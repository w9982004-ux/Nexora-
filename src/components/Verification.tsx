import { Clock3, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { VERIFICATION_STATES, displayedVerification, type Organization } from '../organizations.js'
import { BACKEND_CONNECTED } from '../services/backendContracts'

const ICONS = { non_verifie: ShieldQuestion, en_attente: Clock3, verifie: ShieldCheck, refuse: ShieldAlert }

/**
 * Badge de vérification. Le statut affiché passe toujours par
 * displayedVerification : sans confirmation d’un serveur connecté, « Vérifié »
 * est impossible, quelle que soit la donnée reçue.
 */
export function VerificationBadge({ org }: { org: Pick<Organization, 'verification'> }) {
  const id = displayedVerification(org, { backendConnected: BACKEND_CONNECTED })
  const state = VERIFICATION_STATES.find((item) => item.id === id) ?? VERIFICATION_STATES[0]
  const Icon = ICONS[id]
  return <span className={`verification-badge verification-${id}`} title={state.description}><Icon size={13} aria-hidden="true" /> {state.label}</span>
}

export function VerificationLegend() {
  return (
    <details className="status-legend">
      <summary>Que signifient les statuts de vérification ?</summary>
      <dl>{VERIFICATION_STATES.map((state) => <div key={state.id}><dt><span className={`verification-badge verification-${state.id}`}>{state.label}</span></dt><dd>{state.description}</dd></div>)}</dl>
      <p>Seule l’équipe de modération pourra attribuer « Vérifié » ou « Vérification refusée », depuis un serveur sécurisé. Dans cet aperçu, aucune structure n’est vérifiée.</p>
    </details>
  )
}
