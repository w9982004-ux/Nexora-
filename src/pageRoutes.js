/**
 * Hash-based routing for NEXORA pages. Each page gets its own URL fragment so
 * the phone's Back button, reloads and shared links keep the current page.
 */
export const DEFAULT_PAGE = 'Découvrir'

export const PAGE_ROUTES = Object.freeze([
  { page: 'Découvrir', slug: '' },
  { page: 'Emplois & offres', slug: 'emplois' },
  { page: 'Universités', slug: 'universites' },
  { page: 'Messages', slug: 'messages' },
  { page: 'Favoris', slug: 'favoris' },
  { page: 'Mon profil', slug: 'profil' },
  { page: 'Centre d’aide', slug: 'aide' },
])

export function pageHash(page) {
  const route = PAGE_ROUTES.find((item) => item.page === page)
  if (!route) throw new TypeError(`Page inconnue : ${String(page)}`)
  return route.slug ? `#${route.slug}` : ''
}

/**
 * @returns {string | null} the page for a hash, the default page for an empty
 * hash, or null when the hash names no page (for example an opportunity).
 */
export function readPageFromHash(hash) {
  if (typeof hash !== 'string') return null
  if (hash === '' || hash === '#' || hash === '#/') return DEFAULT_PAGE
  const slug = hash.replace(/^#\/?/, '')
  const route = PAGE_ROUTES.find((item) => item.slug && item.slug === slug)
  return route ? route.page : null
}

/**
 * Describes what a URL fragment points to.
 * @returns {{ kind: 'page', page: string } | { kind: 'opportunity', id: number | null } | { kind: 'unknown' }}
 */
export function resolveHash(hash, validOpportunityIds) {
  const page = readPageFromHash(hash)
  if (page) return { kind: 'page', page }
  if (typeof hash === 'string' && hash.startsWith('#opportunite/')) {
    const match = hash.match(/^#opportunite\/(\d+)$/)
    const id = match ? Number(match[1]) : NaN
    const valid = Number.isSafeInteger(id) && id > 0 && Array.isArray(validOpportunityIds) && validOpportunityIds.includes(id)
    return { kind: 'opportunity', id: valid ? id : null }
  }
  return { kind: 'unknown' }
}
