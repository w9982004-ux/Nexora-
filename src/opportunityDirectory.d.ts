export type OpportunitySearchable = {
  type: string
  kind?: string
  title: string
  organization: string
  location: string
  description: string
  tag?: string
  province: string | null
  city: string | null
  institution?: string | null
}

export type OpportunityFilters = {
  category?: string
  kind?: string
  kinds?: readonly string[]
  tag?: string
  province?: string
  city?: string
  query?: string
}

export function filterOpportunityListings<T extends OpportunitySearchable>(
  opportunities: readonly T[],
  filters?: OpportunityFilters,
): T[]
