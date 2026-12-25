import type { OpportunityCategoryId } from './opportunityTaxonomy.js'
export type PublicationTypeId = 'emploi' | 'stage' | 'bourse' | 'formation' | 'universitaire' | 'service' | 'vente' | 'location' | 'partenariat' | 'projet' | 'evenement'
export type PublicationType = { id: PublicationTypeId; label: string; category: OpportunityCategoryId; page: string; tone: string }
export const PUBLICATION_TYPES: readonly PublicationType[]
export function getPublicationType(id: unknown): PublicationType | null
export function isValidPublicationType(id: unknown): id is PublicationTypeId
export function typesForPage(page: string): PublicationTypeId[]
export function typesForCategory(category: string): PublicationTypeId[]
