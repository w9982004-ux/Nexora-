export function readOpportunityIdFromHash(hash, validIds) {
  if (typeof hash !== 'string' || !Array.isArray(validIds)) return null

  const match = hash.match(/^#opportunite\/(\d+)$/)
  if (!match) return null

  const id = Number(match[1])
  if (!Number.isSafeInteger(id) || id <= 0) return null
  return validIds.includes(id) ? id : null
}

export function opportunityHash(id) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new TypeError('L’identifiant de l’opportunité doit être un entier positif.')
  }
  return `#opportunite/${id}`
}
