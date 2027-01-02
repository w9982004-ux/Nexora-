import type { Opportunity } from './data/demoContent'

export function adaptBackendOpportunity(row: Record<string, unknown>): Opportunity | null
export function adaptBackendOpportunities(rows: Record<string, unknown>[]): Opportunity[]
