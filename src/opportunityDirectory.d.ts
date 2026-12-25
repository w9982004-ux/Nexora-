export type OpportunitySearchable = {
  type: string
  kind?: string
  category?: string
  title: string
  organization: string
  location: string
  description: string
  tag?: string
  province: string | null
  city: string | null
  institution?: string | null
  status?: string
  deadline?: string | null
  fields?: Record<string, string>
}

export type OpportunityFilters = {
  category?: string
  categoryId?: string
  kind?: string
  kinds?: readonly string[]
  tag?: string
  province?: string
  city?: string
  institution?: string
  query?: string
  includeExpired?: boolean
  today?: string
}

export function filterOpportunityListings<T extends OpportunitySearchable>(opportunities: readonly T[], filters?: OpportunityFilters): T[]
export function listingInstitutions(opportunities: readonly { institution?: string | null }[]): string[]
