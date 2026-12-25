export type PublicationStatusId = 'brouillon' | 'en_attente' | 'publie' | 'refuse' | 'expire'
export const PUBLICATION_STATUSES: readonly { id: PublicationStatusId; label: string; description: string }[]
export function getStatusLabel(id: string): string
export function canTransition(from: string, to: string): boolean
export function transitionStatus(from: PublicationStatusId, to: PublicationStatusId): PublicationStatusId
export function todayIso(now?: Date): string
export function effectiveStatus(item: { status?: string; deadline?: string | null }, today?: string): PublicationStatusId
