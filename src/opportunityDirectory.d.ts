export type OpportunitySearchable = {
  type: string
  title: string
  organization: string
  location: string
  description: string
  province: string | null
  city: string | null
}

export type OpportunityFilters = {
  category?: string
  province?: string
  city?: string
  query?: string
}

export function filterOpportunityListings<T extends OpportunitySearchable>(
  opportunities: readonly T[],
  filters?: OpportunityFilters,
): T[]
