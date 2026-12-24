export type AppNotification = { id: number; text: string; page: string | null; read: boolean }
export const MAX_NOTIFICATIONS: number
export function addNotification(list: AppNotification[], notification: { text: string; page?: string | null }): AppNotification[]
export function markAllNotificationsRead(list: AppNotification[]): AppNotification[]
export function countUnread(list: AppNotification[]): number
