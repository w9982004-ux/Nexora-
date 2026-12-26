/**
 * Derive a transparent, session-only view of applications from conversation context.
 * A local draft is never represented as submitted or received by an organization.
 */
export function getLocalApplications(conversations) {
  if (!Array.isArray(conversations)) return []
  return conversations
    .filter((conversation) => conversation?.context?.intent === 'candidature')
    .map((conversation) => {
      const ownMessages = Array.isArray(conversation.messages)
        ? conversation.messages.filter((message) => message?.author === 'me')
        : []
      const dates = (conversation.messages ?? [])
        .map((message) => Date.parse(message?.at))
        .filter(Number.isFinite)
      return {
        conversationId: conversation.id,
        opportunityId: conversation.context.opportunityId,
        title: conversation.context.title,
        organization: conversation.name,
        status: ownMessages.length > 0 ? 'motivation_redigee_locale' : 'a_completer',
        ownMessageCount: ownMessages.length,
        lastActivityAt: dates.length ? new Date(Math.max(...dates)).toISOString() : null,
      }
    })
    .sort((a, b) => {
      if (!a.lastActivityAt || !b.lastActivityAt) return a.lastActivityAt ? -1 : b.lastActivityAt ? 1 : 0
      return Date.parse(b.lastActivityAt) - Date.parse(a.lastActivityAt)
    })
}
