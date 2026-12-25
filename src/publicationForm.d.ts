import type { PublicationTypeId } from './publicationTypes.js'
export type PublicationInput = { kind?: string; direction?: string; title?: string; description?: string; organization?: string; province?: string; city?: string; institution?: string; deadline?: string; conditions?: string; fields?: Record<string, string> }
export type PublicationValue = { kind: PublicationTypeId | ''; category: string; direction: 'propose' | 'search'; title: string; description: string; organization: string; province: string; city: string; institution: string; deadline: string; conditions: string; fields: Record<string, string> }
export const PUBLICATION_LIMITS: Readonly<Record<'title' | 'description' | 'organization' | 'conditions' | 'field', [number, number]>>
export function validatePublication(input?: PublicationInput, options?: { mode?: 'draft' | 'submit'; today?: string }): { ok: boolean; errors: Record<string, string>; value: PublicationValue }
