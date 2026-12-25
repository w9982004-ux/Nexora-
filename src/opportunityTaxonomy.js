export const OPPORTUNITY_DIRECTIONS = Object.freeze([
  { id: 'propose', label: 'Je propose' },
  { id: 'search', label: 'Je recherche' },
])

export const OPPORTUNITY_CATEGORIES = Object.freeze([
  { id: 'emploi', label: 'Emploi et petits boulots', subcategories: ['Temps plein', 'Temps partiel', 'Mission ponctuelle', 'Travail saisonnier'] },
  { id: 'service', label: 'Services indépendants', subcategories: ['Informatique', 'Design et création', 'Cours et soutien', 'Réparation', 'Transport et livraison', 'Autres services'] },
  { id: 'vente', label: 'Vente', subcategories: ['Vêtements', 'Électronique', 'Maison', 'Alimentation', 'Autres produits'] },
  { id: 'location', label: 'Location', subcategories: ['Logement', 'Équipement', 'Véhicule', 'Salle et espace', 'Autres locations'] },
  { id: 'partenariat', label: 'Partenariats', subcategories: ['Commercial', 'Associatif', 'Universitaire', 'Autres partenariats'] },
  { id: 'projet', label: 'Projets et collaborations', subcategories: ['Étudiant', 'Créatif', 'Professionnel', 'Communautaire'] },
  { id: 'evenement', label: 'Événements', subcategories: ['Conférence', 'Atelier', 'Culture et loisirs', 'Bénévolat et aide'] },
  { id: 'etudes', label: 'Études et formations', subcategories: ['Stage', 'Bourse', 'Formation', 'Concours', 'Programme universitaire'] },
])

const categoryIds = new Set(OPPORTUNITY_CATEGORIES.map(({ id }) => id))
const directionIds = new Set(OPPORTUNITY_DIRECTIONS.map(({ id }) => id))

export function isValidOpportunityCategory(value) {
  return typeof value === 'string' && categoryIds.has(value)
}

export function isValidOpportunityDirection(value) {
  return typeof value === 'string' && directionIds.has(value)
}

export function filterByOpportunityScope(items, { category = 'all', direction = 'all' } = {}) {
  return items.filter((item) => {
    const categoryMatches = category === 'all' || item.category === category
    const directionMatches = direction === 'all' || item.direction === direction
    return categoryMatches && directionMatches
  })
}
