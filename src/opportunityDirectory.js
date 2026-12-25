import { matchesSearchQuery } from './searchText.js'
import { effectiveStatus } from './publicationStatus.js'

/**
 * Filters fictional opportunity cards using the same fields rendered by the UI.
 * Search is accent-insensitive so French terms work with or without accents,
 * and every word of the query must match (order does not matter).
 * Kept dependency-free so Node's built-in test runner can exercise this logic.
 *
 * Filters (all combinable):
 * - category: legacy display label (`item.type`), « Tout » keeps everything;
 * - categoryId: one of the eight category ids (`item.category`);
 * - kind / kinds: publication type id(s) (`item.kind`);
 * - tag, province, city, institution, query;
 * - includeExpired: also keep listings whose deadline is past (default: hidden);
 * - today: AAAA-MM-JJ used to detect expired listings.
 * Listings that are not published (brouillon, en attente, refusé) are never returned.
 */
export function filterOpportunityListings(opportunities, filters = {}) {
  const kinds = Array.isArray(filters.kinds) && filters.kinds.length > 0 ? filters.kinds : null

  return opportunities.filter((item) => {
    const status = effectiveStatus(item, filters.today)
    const visible = status === 'publie' || (filters.includeExpired === true && status === 'expire')
    const matchesCategory = !filters.category
      || filters.category === 'Tout'
      || item.type === filters.category
    const matchesCategoryId = !filters.categoryId || item.category === filters.categoryId
    const matchesKinds = !kinds || kinds.includes(item.kind)
    const matchesKind = !filters.kind || filters.kind === 'Tout' || item.kind === filters.kind
    const matchesTag = !filters.tag || filters.tag === 'Tout' || item.tag === filters.tag
    const matchesProvince = !filters.province || item.province === filters.province
    const matchesCity = !filters.city || item.city === filters.city
    const matchesInstitution = !filters.institution || item.institution === filters.institution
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
      ...Object.values(item.fields ?? {}),
    ], filters.query)

    return visible && matchesCategory && matchesCategoryId && matchesKinds && matchesKind && matchesTag
      && matchesProvince && matchesCity && matchesInstitution && matchesQuery
  })
}

/** Distinct institutions named by listings, sorted, for the institution filter. */
export function listingInstitutions(opportunities) {
  return [...new Set(opportunities.map((item) => item.institution).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'))
}
