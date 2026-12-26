/**
 * Normalise les lignes d'opportunités renvoyées par le schéma SQL NEXORA
 * vers le contrat attendu par le frontend.
 *
 * Cette fonction ne vérifie PAS l'authenticité de la réponse. Elle doit être
 * utilisée uniquement sur des données obtenues depuis le backend de confiance.
 * Le garde-fou isPubliclyVerifiedOpportunity exige toujours backendConnected.
 */
const STATUS_MAP = Object.freeze({
  pending: 'en_attente',
  published: 'publie',
  rejected: 'refuse',
  closed: 'ferme',
})

export function adaptBackendOpportunity(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null

  const status = STATUS_MAP[row.status]
  const verificationStatus = row.verification_status === 'verified'
    ? 'verified'
    : row.verification_status === 'rejected'
      ? 'rejected'
      : 'pending'

  return {
    ...row,
    id: row.id,
    status: status ?? 'inconnu',
    verificationStatus,
    sourceUrl: typeof row.source_url === 'string' ? row.source_url : '',
    verifiedBy: typeof row.verified_by === 'string' ? row.verified_by : '',
    verifiedAt: typeof row.verified_at === 'string' ? row.verified_at : '',
    deadline: row.deadline ?? null,
    localDraft: row.localDraft === true,
  }
}

export function adaptBackendOpportunities(rows) {
  if (!Array.isArray(rows)) return []
  return rows.map(adaptBackendOpportunity).filter(Boolean)
}
