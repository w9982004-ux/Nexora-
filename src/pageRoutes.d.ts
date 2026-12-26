export const DEFAULT_PAGE: string
export const PAGE_ROUTES: ReadonlyArray<{ page: string; slug: string }>
export function canonicalPage(page: string): string
export function pageHash(page: string): string
export function readPageFromHash(hash: unknown): string | null
export type ResolvedHash =
  | { kind: 'page'; page: string }
  | { kind: 'opportunity'; id: number | null }
  | { kind: 'organization'; id: number | null }
  | { kind: 'unknown' }
export function resolveHash(hash: unknown, validOpportunityIds: number[], validOrganizationIds?: number[]): ResolvedHash
export function organizationHash(id: number): string
