import { matchesSearchQuery } from './searchText.js'

/**
 * Filters the fictional university directory by text and location.
 *
 * @template {{ name: string, city: string, province: string, domain: string }} T
 * @param {readonly T[]} universities
 * @param {{ query?: string, province?: string, city?: string }} filters
 * @returns {T[]}
 */
export function filterUniversityDirectory(universities, filters = {}) {
  return universities.filter((item) => {
    return matchesSearchQuery([item.name, item.city, item.province, item.domain], filters.query)
      && (!filters.province || item.province === filters.province)
      && (!filters.city || item.city === filters.city)
  })
}
