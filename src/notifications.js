/** Local, in-memory notifications for the demo (no server, no push). */
export const MAX_NOTIFICATIONS = 20

export function addNotification(list, notification) {
  if (!notification || typeof notification.text !== 'string' || !notification.text.trim()) return list
  const nextId = list.reduce((max, item) => Math.max(max, item.id), 0) + 1
  return [
    { id: nextId, text: notification.text.trim(), page: notification.page ?? null, read: false },
    ...list,
  ].slice(0, MAX_NOTIFICATIONS)
}

export function markAllNotificationsRead(list) {
  return list.some((item) => !item.read) ? list.map((item) => (item.read ? item : { ...item, read: true })) : list
}

export function countUnread(list) {
  return list.filter((item) => !item.read).length
}
