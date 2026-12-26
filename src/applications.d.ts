export type LocalApplication = {
  conversationId: number
  opportunityId: number
  title: string
  organization: string
  status: 'a_completer' | 'motivation_redigee_locale'
  ownMessageCount: number
  lastActivityAt: string | null
}
export function getLocalApplications(conversations: unknown[]): LocalApplication[]
