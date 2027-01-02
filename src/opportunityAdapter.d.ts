import type { Opportunity } from './data/demoContent'
export type BackendOpportunity = Opportunity & { backendId: string; ownerId: string }
export function adaptBackendOpportunity(row: Record<string, unknown>): BackendOpportunity | null
export function adaptBackendOpportunities(rows: Record<string, unknown>[]): BackendOpportunity[]
