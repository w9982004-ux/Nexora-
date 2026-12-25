export type OpportunityCategoryId = 'emploi' | 'service' | 'vente' | 'location' | 'partenariat' | 'projet' | 'evenement' | 'etudes'
export type OpportunityDirectionId = 'propose' | 'search'
export type OpportunityCategory = { id: OpportunityCategoryId; label: string; subcategories: string[] }
export type OpportunityDirection = { id: OpportunityDirectionId; label: string }
export const OPPORTUNITY_DIRECTIONS: readonly OpportunityDirection[]
export const OPPORTUNITY_CATEGORIES: readonly OpportunityCategory[]
export function isValidOpportunityCategory(value: unknown): value is OpportunityCategoryId
export function isValidOpportunityDirection(value: unknown): value is OpportunityDirectionId
export function filterByOpportunityScope<T extends { category?: string; direction?: string }>(items: T[], scope?: { category?: string; direction?: string }): T[]
