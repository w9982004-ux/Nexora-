export type ModerationActionId = 'approuver' | 'refuser' | 'retirer' | 'classer' | 'suspendre' | 'verifier' | 'refuser_verification'
export type ModerationDecision = { action: ModerationActionId; targetId: number; reason: string }
export type ModerationHistoryEntry = { id: string; at: string; action: string; label: string; target: string; reason: string; executed: boolean; demo: boolean }
export const MODERATION_ACTIONS: Readonly<Record<ModerationActionId, { label: string; target: 'publication' | 'signalement' | 'utilisateur' | 'organisation'; needsReason: boolean; confirm: string }>>
export const REASON_LIMITS: readonly [number, number]
export function validateModerationDecision(input?: { action?: string; targetId?: unknown; reason?: unknown }): { ok: boolean; errors: Partial<Record<'action' | 'targetId' | 'reason', string>>; decision: ModerationDecision | null }
export function requestModerationAction(decision: ModerationDecision | null, options?: { backendConnected?: boolean }): { executed: false; message: string }
export function attemptHistoryEntry(decision: ModerationDecision, targetLabel: string, now?: string): ModerationHistoryEntry
export function moderationStats(input?: { publications?: { status?: string }[]; reports?: { state?: string }[]; users?: { state?: string }[]; organizations?: { verification?: { status?: string } }[] }): { pending: number; approved: number; refused: number; openReports: number; users: number; suspended: number; verificationsPending: number }
