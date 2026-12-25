/** Recent activity of the user in this session (demo only, newest first). */
export const MAX_ACTIVITY = 30

export function recordActivity(list, text, page = null, at = new Date().toISOString()) {
  if (typeof text !== 'string' || !text.trim()) return list
  const id = list.reduce((max, item) => Math.max(max, item.id), 0) + 1
  return [{ id, text: text.trim(), page, at }, ...list].slice(0, MAX_ACTIVITY)
}
