/**
 * Hash-based routing for NEXORA pages. Each page gets its own URL fragment so
 * the phone's Back button, reloads and shared links keep the current page.
 */
export const DEFAULT_PAGE = 'Accueil'

export const PAGE_ROUTES = Object.freeze([
  { page: 'Accueil', slug: '' },
  { page: 'Découvrir', slug: 'decouvrir' },
  { page: 'Organisations', slug: 'organisations' },
  { page: 'Emplois et stages', slug: 'emplois' },
  { page: 'Universités et formations', slug: 'universites' },
  { page: 'Bourses', slug: 'bourses' },
  { page: 'Services et ventes', slug: 'services-ventes' },
  { page: 'Locations', slug: 'locations' },
  { page: 'Partenariats et projets', slug: 'partenariats-projets' },
  { page: 'Événements', slug: 'evenements' },
  { page: 'Tableau de bord', slug: 'tableau-de-bord' },
  { page: 'Messages', slug: 'messages' },
  { page: 'Mes annonces', slug: 'mes-annonces' },
  { page: 'Favoris', slug: 'favoris' },
  { page: 'Mon profil', slug: 'profil' },
  { page: 'Notifications', slug: 'notifications' },
  { page: 'Aide et FAQ', slug: 'aide' },
  { page: 'Contact', slug: 'contact' },
  { page: 'Conditions d’utilisation', slug: 'conditions' },
  { page: 'Politique de confidentialité', slug: 'confidentialite' },
  { page: 'Administration', slug: 'administration' },
])

/** Old page names kept so earlier links and notifications still open a page. */
const PAGE_ALIASES = Object.freeze({
  'Emplois & offres': 'Emplois et stages',
  Universités: 'Universités et formations',
  'Centre d’aide': 'Aide et FAQ',
})

export function canonicalPage(page) {
  return PAGE_ALIASES[page] ?? page
}

export function pageHash(page) {
  const route = PAGE_ROUTES.find((item) => item.page === canonicalPage(page))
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
 * @returns {{ kind: 'page', page: string } | { kind: 'opportunity', id: number | null } | { kind: 'organization', id: number | null } | { kind: 'unknown' }}
 */
export function resolveHash(hash, validOpportunityIds, validOrganizationIds = []) {
  const page = readPageFromHash(hash)
  if (page) return { kind: 'page', page }
  if (typeof hash === 'string' && hash.startsWith('#opportunite/')) {
    const match = hash.match(/^#opportunite\/(\d+)$/)
    const id = match ? Number(match[1]) : NaN
    const valid = Number.isSafeInteger(id) && id > 0 && Array.isArray(validOpportunityIds) && validOpportunityIds.includes(id)
    return { kind: 'opportunity', id: valid ? id : null }
  }
  if (typeof hash === 'string' && hash.startsWith('#organisation/')) {
    const match = hash.match(/^#organisation\/(\d+)$/)
    const id = match ? Number(match[1]) : NaN
    const valid = Number.isSafeInteger(id) && id > 0 && Array.isArray(validOrganizationIds) && validOrganizationIds.includes(id)
    return { kind: 'organization', id: valid ? id : null }
  }
  return { kind: 'unknown' }
}

export function organizationHash(id) {
  if (!Number.isSafeInteger(id) || id <= 0) throw new TypeError(`Organisation invalide : ${String(id)}`)
  return `#organisation/${id}`
}
