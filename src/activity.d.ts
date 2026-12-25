export type ActivityEntry = { id: number; text: string; page: string | null; at: string }
export const MAX_ACTIVITY: number
export function recordActivity(list: ActivityEntry[], text: string, page?: string | null, at?: string): ActivityEntry[]
