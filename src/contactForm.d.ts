export const CONTACT_SUBJECTS: readonly string[]
export type ContactMessage = { name: string; email: string; subject: string; body: string }
export function validateContactMessage(input: Record<string, unknown>): { message: ContactMessage | null; errors: Partial<Record<keyof ContactMessage, string>> }
