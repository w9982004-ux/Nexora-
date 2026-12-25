/**
 * Favorites as records { opportunityId, savedAt } so they map directly to a
 * future backend table (user_id, opportunity_id, created_at, unique pair).
 * All functions are pure and never create duplicates.
 */
export function isFavorite(list, opportunityId) {
  return list.some((item) => item.opportunityId === opportunityId)
}

export function addFavorite(list, opportunityId, savedAt = new Date().toISOString()) {
  if (!Number.isSafeInteger(opportunityId) || isFavorite(list, opportunityId)) return list
  return [{ opportunityId, savedAt }, ...list]
}

export function removeFavorite(list, opportunityId) {
  return isFavorite(list, opportunityId) ? list.filter((item) => item.opportunityId !== opportunityId) : list
}

export function toggleFavorite(list, opportunityId, savedAt) {
  return isFavorite(list, opportunityId) ? removeFavorite(list, opportunityId) : addFavorite(list, opportunityId, savedAt)
}

/** Ids, most recently saved first. */
export function favoriteIds(list) {
  return [...list].sort((a, b) => b.savedAt.localeCompare(a.savedAt)).map((item) => item.opportunityId)
}
