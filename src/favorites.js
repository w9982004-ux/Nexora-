/**
 * Favorites as records { opportunityId, savedAt } so they map directly to a
 * future backend table (user_id, opportunity_id, created_at, unique pair).
 * All functions are pure and never create duplicates.
 */
export function isFavorite(list, opportunityId) {
  return list.some((item) => item.opportunityId === opportunityId)
}

export function addFavorite(list, opportunityId, savedAt = new Date().toISOString()) {
  if (!Number.isSafeInteger(opportunityId) || opportunityId <= 0 || isFavorite(list, opportunityId)) return list
  if (typeof savedAt !== 'string' || !Number.isFinite(Date.parse(savedAt))) return list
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

/** Safely restore local favorites. Invalid or duplicate records are ignored. */
export function readFavorites(storage, key = 'nexora:favorites') {
  try {
    const raw = storage?.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const records = []
    for (const item of parsed) {
      if (!item || !Number.isSafeInteger(item.opportunityId) || item.opportunityId <= 0) continue
      if (typeof item.savedAt !== 'string' || !Number.isFinite(Date.parse(item.savedAt))) continue
      if (!isFavorite(records, item.opportunityId)) records.push({ opportunityId: item.opportunityId, savedAt: item.savedAt })
    }
    return records.sort((a, b) => b.savedAt.localeCompare(a.savedAt))
  } catch {
    return []
  }
}

/** Persist favorites locally; returns false when browser storage is unavailable. */
export function writeFavorites(storage, list, key = 'nexora:favorites') {
  try {
    if (typeof storage?.setItem !== 'function') return false
    storage.setItem(key, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}
