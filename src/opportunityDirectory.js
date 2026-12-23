/**
 * Filters fictional opportunity cards using the same fields rendered by the UI.
 * Kept dependency-free so Node's built-in test runner can exercise this logic.
 *
 * @template {{ type: string, title: string, organization: string, location: string, description: string, province: string | null, city: string | null }} T
 * @param {readonly T[]} opportunities
 * @param {{ category?: string, province?: string, city?: string, query?: string }} filters
 * @returns {T[]}
 */
export function filterOpportunityListings(opportunities, filters = {}) {
  const query = (filters.query ?? '').trim().toLocaleLowerCase('fr')

  return opportunities.filter((item) => {
    const matchesCategory = !filters.category
      || filters.category === 'Tout'
      || item.type === filters.category
    const matchesProvince = !filters.province || item.province === filters.province
    const matchesCity = !filters.city || item.city === filters.city
    const searchable = [item.title, item.organization, item.location, item.description]
      .join(' ')
      .toLocaleLowerCase('fr')

    return matchesCategory && matchesProvince && matchesCity && searchable.includes(query)
  })
}
