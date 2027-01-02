export type ChatMessage = { id: number; author: 'me' | 'them' | 'system'; text: string; at: string; delivery?: 'local'; backendId?: string }
export type ConversationContext = { opportunityId: number; title: string; intent: 'candidature' | 'contact' } | null
export type ChatConversation = { id: number; key: string; name: string; initials: string; tone: string; context: ConversationContext; blocked: boolean; report: { reason: string; details: string; at: string } | null; messages: ChatMessage[]; backendId?: string }
export const MAX_MESSAGE_LENGTH: number
export const REPORT_REASONS: readonly string[]
export function seedConversations(demo: readonly { id: number; name: string; initials: string; tone: string; messages: string[] }[], now?: number): ChatConversation[]
export function openConversation(list: ChatConversation[], spec: { key: string; name: string; initials: string; tone?: string; context?: ConversationContext; intro?: string }, now?: string): { list: ChatConversation[]; id: number; created: boolean }
export function prepareMessage(value: unknown): { ok: true; text: string; masked: boolean } | { ok: false; error: string }
export function addOwnMessage(list: ChatConversation[], id: number, value: string, now?: string): { list: ChatConversation[]; ok: boolean; error?: string; masked?: boolean }
export function setBlocked(list: ChatConversation[], id: number, blocked: boolean): ChatConversation[]
export function reportConversation(list: ChatConversation[], id: number, input: { reason?: string; details?: string; block?: boolean }, now?: string): { ok: boolean; errors: { reason?: string; details?: string }; list: ChatConversation[] }
export function lastMessage(conversation: ChatConversation): ChatMessage | null
export function sortConversations(list: ChatConversation[]): ChatConversation[]
export function filterConversations(list: ChatConversation[], query: string): ChatConversation[]
export function groupMessagesByDay(messages: ChatMessage[], now?: Date): { key: string; label: string; messages: ChatMessage[] }[]
