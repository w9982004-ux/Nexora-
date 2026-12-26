/**
 * Cycle de vie d’une annonce. Seules les transitions listées sont permises.
 * « Publié », « Refusé » et « Expiré » dépendront d’une modération côté serveur :
 * dans la démonstration, une annonce soumise reste « En attente ».
 */
export const PUBLICATION_STATUSES = Object.freeze([
  { id: 'brouillon', label: 'Brouillon', description: 'Visible uniquement par toi. Tu peux la modifier ou la supprimer.' },
  { id: 'en_attente', label: 'En attente', description: 'Soumise pour vérification, pas encore visible publiquement.' },
  { id: 'publie', label: 'Publié', description: 'Visible par tout le monde après vérification.' },
  { id: 'refuse', label: 'Refusé', description: 'Non conforme aux règles ; tu peux la corriger puis la soumettre à nouveau.' },
  { id: 'expire', label: 'Expiré', description: 'L’échéance est passée ; l’annonce n’apparaît plus dans les résultats par défaut.' },
])

const TRANSITIONS = Object.freeze({
  brouillon: ['en_attente'],
  en_attente: ['brouillon', 'publie', 'refuse'],
  publie: ['expire'],
  refuse: ['brouillon'],
  expire: [],
})

export function getStatusLabel(id) {
  return PUBLICATION_STATUSES.find((item) => item.id === id)?.label ?? 'Inconnu'
}

export function canTransition(from, to) {
  return (TRANSITIONS[from] ?? []).includes(to)
}

/** Applies a transition or throws, so an invalid change can never be stored. */
export function transitionStatus(from, to) {
  if (!canTransition(from, to)) throw new Error(`Transition impossible : ${from} → ${to}`)
  return to
}

/** Today as AAAA-MM-JJ in local time. */
export function todayIso(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** A published listing whose deadline is before today is shown as expired. */
export function effectiveStatus(item, today = todayIso()) {
  // Fail closed: a missing or unknown status is never treated as public.
  const status = item?.status
  if (!PUBLICATION_STATUSES.some((entry) => entry.id === status)) return 'inconnu'
  if (status === 'publie' && typeof item?.deadline === 'string' && item.deadline && item.deadline < today) return 'expire'
  return status
}
