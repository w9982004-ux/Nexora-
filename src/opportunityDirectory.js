import { matchesSearchQuery } from './searchText.js'

/**
 * Filters fictional opportunity cards using the same fields rendered by the UI.
 * Search is accent-insensitive so French terms work with or without accents,
 * and every word of the query must match (order does not matter).
 * Kept dependency-free so Node's built-in test runner can exercise this logic.
 *
 * Filters:
 * - category: legacy display label (`item.type`), « Tout » keeps everything;
 * - kind / kinds: publication type id(s) (`item.kind`);
 * - tag, province, city, query.
 */
export function filterOpportunityListings(opportunities, filters = {}) {
  const kinds = Array.isArray(filters.kinds) && filters.kinds.length > 0 ? filters.kinds : null

  return opportunities.filter((item) => {
    const matchesCategory = !filters.category
      || filters.category === 'Tout'
      || item.type === filters.category
    const matchesKinds = !kinds || kinds.includes(item.kind)
    const matchesKind = !filters.kind || filters.kind === 'Tout' || item.kind === filters.kind
    const matchesTag = !filters.tag || filters.tag === 'Tout' || item.tag === filters.tag
    const matchesProvince = !filters.province || item.province === filters.province
    const matchesCity = !filters.city || item.city === filters.city
    const matchesQuery = matchesSearchQuery([
      item.title,
      item.organization,
      item.location,
      item.province,
      item.city,
      item.institution,
      item.description,
      item.tag,
      item.type,
    ], filters.query)

    return matchesCategory && matchesKinds && matchesKind && matchesTag && matchesProvince && matchesCity && matchesQuery
  })
}
