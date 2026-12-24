export const MAX_DEMO_MESSAGE_LENGTH: 1000
export function toggleFavoriteIds(currentIds: number[], id: number): number[]
export function prepareDemoMessage(value: unknown): string
export function appendDemoMessage(
  messagesByConversation: Record<number, string[]>,
  conversationId: number,
  message: unknown,
): Record<number, string[]>
