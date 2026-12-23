export function toggleFavoriteIds(currentIds, id) {
  return currentIds.includes(id)
    ? currentIds.filter((currentId) => currentId !== id)
    : [...currentIds, id]
}

export function prepareDemoMessage(value) {
  if (typeof value !== 'string') return ''
  return value.trim()
}

export function appendDemoMessage(messagesByConversation, conversationId, message) {
  const normalizedMessage = prepareDemoMessage(message)
  if (!normalizedMessage) return messagesByConversation

  return {
    ...messagesByConversation,
    [conversationId]: [
      ...(messagesByConversation[conversationId] ?? []),
      normalizedMessage,
    ],
  }
}
