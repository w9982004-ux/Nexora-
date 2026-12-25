/**
 * Publication types shown to users. Each type belongs to one of the eight
 * initial categories from opportunityTaxonomy.js, and to one browsing page.
 */
export const PUBLICATION_TYPES = Object.freeze([
  { id: 'emploi', label: 'Emploi', category: 'emploi', page: 'Emplois et stages', tone: 'lavender' },
  { id: 'stage', label: 'Stage', category: 'etudes', page: 'Emplois et stages', tone: 'lavender' },
  { id: 'bourse', label: 'Bourse', category: 'etudes', page: 'Bourses', tone: 'mint' },
  { id: 'formation', label: 'Formation', category: 'etudes', page: 'Universités et formations', tone: 'mint' },
  { id: 'universitaire', label: 'Opportunité universitaire', category: 'etudes', page: 'Universités et formations', tone: 'mint' },
  { id: 'service', label: 'Service', category: 'service', page: 'Services et ventes', tone: 'peach' },
  { id: 'vente', label: 'Vente', category: 'vente', page: 'Services et ventes', tone: 'peach' },
  { id: 'location', label: 'Location', category: 'location', page: 'Locations', tone: 'peach' },
  { id: 'partenariat', label: 'Partenariat', category: 'partenariat', page: 'Partenariats et projets', tone: 'lavender' },
  { id: 'projet', label: 'Projet et collaboration', category: 'projet', page: 'Partenariats et projets', tone: 'lavender' },
  { id: 'evenement', label: 'Événement', category: 'evenement', page: 'Événements', tone: 'mint' },
])

const byId = new Map(PUBLICATION_TYPES.map((item) => [item.id, item]))

export function getPublicationType(id) {
  return byId.get(id) ?? null
}

export function isValidPublicationType(id) {
  return typeof id === 'string' && byId.has(id)
}

/** Publication type ids listed on one browsing page, in display order. */
export function typesForPage(page) {
  return PUBLICATION_TYPES.filter((item) => item.page === page).map((item) => item.id)
}

/** Publication type ids that belong to one category. */
export function typesForCategory(category) {
  return PUBLICATION_TYPES.filter((item) => item.category === category).map((item) => item.id)
}
