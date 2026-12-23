/**
 * Filters the fictional university directory by text and location.
 *
 * @template {{ name: string, city: string, province: string, domain: string }} T
 * @param {readonly T[]} universities
 * @param {{ query?: string, province?: string, city?: string }} filters
 * @returns {T[]}
 */
export function filterUniversityDirectory(universities, filters = {}) {
  const query = (filters.query ?? '').trim().toLocaleLowerCase('fr')

  return universities.filter((item) => {
    const searchable = [item.name, item.city, item.province, item.domain]
      .join(' ')
      .toLocaleLowerCase('fr')
    return searchable.includes(query)
      && (!filters.province || item.province === filters.province)
      && (!filters.city || item.city === filters.city)
  })
}
