/** Lower-case text without accents, so “universite” finds “Université”. */
export function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr')
    .replace(/\s+/g, ' ')
    .trim()
}

/** True when every word of the query appears somewhere in the fields. */
export function matchesSearchQuery(fields, query) {
  const words = normalizeSearchText(query).split(' ').filter(Boolean)
  if (words.length === 0) return true
  const haystack = normalizeSearchText(fields.filter((value) => typeof value === 'string').join(' '))
  return words.every((word) => haystack.includes(word))
}
