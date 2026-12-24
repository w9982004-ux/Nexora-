/**
 * Filters fictional opportunity cards using the same fields rendered by the UI.
 * Kept dependency-free so Node's built-in test runner can exercise this logic.
 *
 * @template {{ type: string, title: string, organization: string, location: string, description: string, tag: string, province: string | null, city: string | null }} T
 * @param {readonly T[]} opportunities
 * @param {{ category?: string, tag?: string, province?: string, city?: string, query?: string }} filters
 * @returns {T[]}
 */
export function filterOpportunityListings(opportunities, filters = {}) {
  const query = (filters.query ?? '').trim().toLocaleLowerCase('fr')

  return opportunities.filter((item) => {
    const matchesCategory = !filters.category
      || filters.category === 'Tout'
      || item.type === filters.category
    const matchesTag = !filters.tag || filters.tag === 'Tout' || item.tag === filters.tag
    const matchesProvince = !filters.province || item.province === filters.province
    const matchesCity = !filters.city || item.city === filters.city
    const searchable = [item.title, item.organization, item.location, item.description, item.tag, item.type]
      .filter((value) => typeof value === 'string')
      .join(' ')
      .toLocaleLowerCase('fr')

    return matchesCategory && matchesTag && matchesProvince && matchesCity && searchable.includes(query)
  })
}
