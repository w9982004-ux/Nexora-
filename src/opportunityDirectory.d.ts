export type OpportunitySearchable = {
  type: string
  title: string
  organization: string
  location: string
  description: string
  tag: string
  province: string | null
  city: string | null
}

export type OpportunityFilters = {
  category?: string
  tag?: string
  province?: string
  city?: string
  query?: string
}

export function filterOpportunityListings<T extends OpportunitySearchable>(
  opportunities: readonly T[],
  filters?: OpportunityFilters,
): T[]
