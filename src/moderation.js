import { containsPhoneNumber } from './privacy.js'

/**
 * Modération côté interface. Le navigateur ne détient AUCUN privilège :
 * il prépare une décision (action + motif) et la valide, mais ne peut jamais
 * changer lui-même un statut. Seul un serveur qui vérifie le rôle modérateur
 * de la session pourra exécuter la décision (voir docs/ADMINISTRATION.md).
 */
export const MODERATION_ACTIONS = Object.freeze({
  approuver: { label: 'Approuver la publication', target: 'publication', needsReason: false, confirm: 'L’annonce deviendra visible par tout le monde.' },
  refuser: { label: 'Refuser la publication', target: 'publication', needsReason: true, confirm: 'L’annonce ne sera pas publiée. Le publieur verra le motif et pourra la corriger.' },
  retirer: { label: 'Retirer l’annonce signalée', target: 'signalement', needsReason: true, confirm: 'L’annonce ne sera plus visible. Le publieur sera informé du motif.' },
  classer: { label: 'Classer le signalement sans suite', target: 'signalement', needsReason: true, confirm: 'Le signalement sera fermé sans action sur l’annonce.' },
  suspendre: { label: 'Suspendre le compte', target: 'utilisateur', needsReason: true, confirm: 'La personne ne pourra plus publier ni écrire de messages pendant la suspension.' },
  verifier: { label: 'Confirmer la vérification', target: 'organisation', needsReason: false, confirm: 'Le badge « Vérifié » sera affiché sur le profil de la structure.' },
  refuser_verification: { label: 'Refuser la vérification', target: 'organisation', needsReason: true, confirm: 'La structure restera non vérifiée. Elle verra le motif.' },
})

export const REASON_LIMITS = Object.freeze([10, 300])

/**
 * @param {{ action?: string, targetId?: unknown, reason?: unknown }} input
 * @returns {{ ok: boolean, errors: Record<string, string>, decision: { action: string, targetId: number, reason: string } | null }}
 */
export function validateModerationDecision(input = {}) {
  const errors = {}
  const spec = MODERATION_ACTIONS[input.action]
  if (!spec) errors.action = 'Action de modération inconnue.'
  const targetId = Number(input.targetId)
  if (!Number.isSafeInteger(targetId) || targetId <= 0) errors.targetId = 'Élément introuvable.'
  const reason = typeof input.reason === 'string' ? input.reason.trim().replace(/\s+/g, ' ') : ''
  const [min, max] = REASON_LIMITS
  if (spec?.needsReason && reason.length === 0) errors.reason = 'Indique le motif : il sera communiqué à la personne concernée.'
  else if (spec?.needsReason && reason.length < min) errors.reason = `Le motif doit contenir au moins ${min} caractères.`
  else if (reason.length > max) errors.reason = `Le motif ne doit pas dépasser ${max} caractères.`
  else if (containsPhoneNumber(reason)) errors.reason = 'Retire le numéro de téléphone du motif.'
  const ok = Object.keys(errors).length === 0
  return { ok, errors, decision: ok ? { action: input.action, targetId, reason } : null }
}

/**
 * Tente d’exécuter une décision. Sans backend, rien n’est exécuté, quel que soit
 * le rôle prétendu : un rôle fourni par le navigateur n’est jamais pris en compte.
 * @returns {{ executed: false, message: string }}
 */
export function requestModerationAction(decision, { backendConnected = false } = {}) {
  if (!decision || !MODERATION_ACTIONS[decision.action]) return { executed: false, message: 'Décision invalide : rien n’a été fait.' }
  if (!backendConnected) {
    return { executed: false, message: 'Action non exécutée : la modération nécessite un serveur qui vérifie le rôle modérateur de ton compte. Aucun statut n’a changé.' }
  }
  // Avec un backend, l’appel passera par ModerationService (backendContracts.ts) ;
  // le statut affiché ne changera qu’après la réponse du serveur.
  return { executed: false, message: 'Décision transmise au serveur : le statut changera après sa confirmation.' }
}

/** Entrée d’historique pour une tentative faite dans l’aperçu (jamais exécutée). */
export function attemptHistoryEntry(decision, targetLabel, now = new Date().toISOString()) {
  return { id: `tentative-${now}-${decision.action}-${decision.targetId}`, at: now, action: decision.action, label: MODERATION_ACTIONS[decision.action]?.label ?? decision.action, target: targetLabel, reason: decision.reason, executed: false, demo: false }
}

/** Statistiques simples calculées à partir des listes fournies. */
export function moderationStats({ publications = [], reports = [], users = [], organizations = [] } = {}) {
  const count = (list, predicate) => list.filter(predicate).length
  return {
    pending: count(publications, (item) => item.status === 'en_attente'),
    approved: count(publications, (item) => item.status === 'publie' || item.status === 'expire'),
    refused: count(publications, (item) => item.status === 'refuse'),
    openReports: count(reports, (item) => item.state === 'ouvert'),
    users: users.length,
    suspended: count(users, (item) => item.state === 'suspendu'),
    verificationsPending: count(organizations, (item) => item.verification?.status === 'en_attente'),
  }
}
