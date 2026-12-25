export type NotificationType = 'reponse' | 'message' | 'publication' | 'statut' | 'alerte' | 'systeme'
export type AppNotification = { id: number; text: string; page: string | null; read: boolean; type: NotificationType; createdAt: string }
export const MAX_NOTIFICATIONS: number
export const NOTIFICATION_TYPES: readonly { id: NotificationType; label: string }[]
export function addNotification(list: AppNotification[], notification: { text: string; page?: string | null; type?: NotificationType; createdAt?: string } | null): AppNotification[]
export function setNotificationRead(list: AppNotification[], id: number, read?: boolean): AppNotification[]
export function markAllNotificationsRead(list: AppNotification[]): AppNotification[]
export function removeNotification(list: AppNotification[], id: number): AppNotification[]
export function countUnread(list: AppNotification[]): number
export function filterNotifications(list: AppNotification[], filter?: { type?: string; unreadOnly?: boolean }): AppNotification[]
