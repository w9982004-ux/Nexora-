/**
 * Local, in-memory notifications for the demo (no server, no push, no SMS or e-mail).
 * Each notification has a type so a future backend can send the same shape.
 */
export const MAX_NOTIFICATIONS = 20

export const NOTIFICATION_TYPES = Object.freeze([
  { id: 'reponse', label: 'Réponses' },
  { id: 'message', label: 'Messages' },
  { id: 'publication', label: 'Publications' },
  { id: 'statut', label: 'Changements de statut' },
  { id: 'alerte', label: 'Alertes importantes' },
  { id: 'systeme', label: 'Informations' },
])

const TYPE_IDS = new Set(NOTIFICATION_TYPES.map((item) => item.id))

export function addNotification(list, notification) {
  if (!notification || typeof notification.text !== 'string' || !notification.text.trim()) return list
  const nextId = list.reduce((max, item) => Math.max(max, item.id), 0) + 1
  const type = TYPE_IDS.has(notification.type) ? notification.type : 'systeme'
  return [
    { id: nextId, text: notification.text.trim(), page: notification.page ?? null, read: false, type, createdAt: notification.createdAt ?? new Date().toISOString() },
    ...list,
  ].slice(0, MAX_NOTIFICATIONS)
}

export function setNotificationRead(list, id, read = true) {
  return list.map((item) => (item.id === id && item.read !== read ? { ...item, read } : item))
}

export function markAllNotificationsRead(list) {
  return list.some((item) => !item.read) ? list.map((item) => (item.read ? item : { ...item, read: true })) : list
}

export function removeNotification(list, id) {
  return list.filter((item) => item.id !== id)
}

export function countUnread(list) {
  return list.filter((item) => !item.read).length
}

/** filter: { type?: string, unreadOnly?: boolean } */
export function filterNotifications(list, filter = {}) {
  return list.filter((item) => (!filter.type || item.type === filter.type) && (!filter.unreadOnly || !item.read))
}
