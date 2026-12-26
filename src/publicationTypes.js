/**
 * Publication types shown to users. Each type belongs to one of the eight
 * initial categories from opportunityTaxonomy.js, to one browsing page, and
 * declares the fields that are specific to it.
 *
 * Field kinds: text, textarea, select (with options), date.
 * deadline: 'required' | 'optional' — whether an échéance is asked.
 */
const t = (id, label, kind, required, extra = {}) => Object.freeze({ id, label, kind, required, ...extra })

export const PUBLICATION_TYPES = Object.freeze([
  { id: 'emploi', label: 'Emploi', category: 'emploi', page: 'Emplois et stages', tone: 'lavender', deadline: 'optional', fields: [
    t('contractType', 'Type de contrat', 'select', true, { options: ['Temps plein', 'Temps partiel', 'Mission ponctuelle', 'Travail saisonnier'] }),
    t('remuneration', 'Rémunération', 'text', false, { placeholder: 'Ex. 150 USD par mois, à négocier…' }),
    t('schedule', 'Horaires ou disponibilité', 'text', false, { placeholder: 'Ex. du lundi au vendredi, après-midi' }),
  ] },
  { id: 'stage', label: 'Stage', category: 'etudes', page: 'Emplois et stages', tone: 'lavender', deadline: 'optional', fields: [
    t('studyField', 'Domaine', 'text', true, { placeholder: 'Ex. comptabilité, communication' }),
    t('duration', 'Durée', 'text', true, { placeholder: 'Ex. 3 mois' }),
    t('allowance', 'Indemnité', 'text', false, { placeholder: 'Ex. non rémunéré, 50 USD par mois' }),
  ] },
  { id: 'bourse', label: 'Bourse', category: 'etudes', page: 'Bourses', tone: 'mint', deadline: 'required', fields: [
    t('level', 'Niveau d’études', 'select', true, { options: ['Secondaire', 'Licence', 'Master', 'Doctorat', 'Formation professionnelle', 'Tous niveaux'] }),
    t('coverage', 'Ce que couvre la bourse', 'text', true, { placeholder: 'Ex. frais académiques, logement' }),
    t('eligibility', 'Critères d’éligibilité', 'textarea', true, { placeholder: 'Qui peut candidater ?' }),
    t('officialSource', 'Lien officiel de la bourse (HTTPS)', 'text', true, { placeholder: 'https://site-officiel.org/bourses' }),
  ] },
  { id: 'formation', label: 'Formation', category: 'etudes', page: 'Universités et formations', tone: 'mint', deadline: 'optional', fields: [
    t('duration', 'Durée', 'text', true, { placeholder: 'Ex. 4 semaines' }),
    t('format', 'Format', 'select', true, { options: ['En présentiel', 'En ligne', 'Hybride'] }),
    t('cost', 'Coût', 'text', false, { placeholder: 'Ex. gratuit, 20 USD' }),
  ] },
  { id: 'universitaire', label: 'Opportunité universitaire', category: 'etudes', page: 'Universités et formations', tone: 'mint', deadline: 'optional', fields: [
    t('opportunityKind', 'Nature', 'select', true, { options: ['Admission', 'Concours', 'Programme d’échange', 'Orientation', 'Recherche', 'Autre'] }),
    t('level', 'Niveau visé', 'select', false, { options: ['Licence', 'Master', 'Doctorat', 'Tous niveaux'] }),
  ] },
  { id: 'service', label: 'Service', category: 'service', page: 'Services et ventes', tone: 'peach', deadline: 'optional', fields: [
    t('serviceKind', 'Type de service', 'select', true, { options: ['Informatique', 'Design et création', 'Cours et soutien', 'Réparation', 'Transport et livraison', 'Autres services'] }),
    t('area', 'Zone d’intervention', 'text', true, { placeholder: 'Ex. Bukavu et environs' }),
    t('rate', 'Tarif', 'text', false, { placeholder: 'Ex. à convenir, 10 USD l’heure' }),
  ] },
  { id: 'vente', label: 'Vente', category: 'vente', page: 'Services et ventes', tone: 'peach', deadline: 'optional', fields: [
    t('productKind', 'Type de produit', 'select', true, { options: ['Vêtements', 'Électronique', 'Maison', 'Alimentation', 'Autres produits'] }),
    t('price', 'Prix', 'text', true, { placeholder: 'Ex. 350 000 FC' }),
    t('condition', 'État', 'select', true, { options: ['Neuf', 'Très bon état', 'Bon état', 'À réparer'] }),
  ] },
  { id: 'location', label: 'Location', category: 'location', page: 'Locations', tone: 'peach', deadline: 'optional', fields: [
    t('rentalKind', 'Bien à louer', 'select', true, { options: ['Logement', 'Équipement', 'Véhicule', 'Salle et espace', 'Autres locations'] }),
    t('rent', 'Loyer ou prix de location', 'text', true, { placeholder: 'Ex. 80 USD par mois' }),
    t('minDuration', 'Durée minimale', 'text', false, { placeholder: 'Ex. 3 mois' }),
  ] },
  { id: 'partenariat', label: 'Partenariat', category: 'partenariat', page: 'Partenariats et projets', tone: 'lavender', deadline: 'optional', fields: [
    t('partnershipKind', 'Type de partenariat', 'select', true, { options: ['Commercial', 'Associatif', 'Universitaire', 'Autres partenariats'] }),
    t('contribution', 'Apport attendu ou proposé', 'textarea', false, { placeholder: 'Ce que chaque partenaire apporte' }),
  ] },
  { id: 'projet', label: 'Projet et collaboration', category: 'projet', page: 'Partenariats et projets', tone: 'lavender', deadline: 'optional', fields: [
    t('projectKind', 'Type de projet', 'select', true, { options: ['Étudiant', 'Créatif', 'Professionnel', 'Communautaire'] }),
    t('skills', 'Compétences recherchées', 'text', true, { placeholder: 'Ex. design, développement web' }),
    t('commitment', 'Engagement attendu', 'text', false, { placeholder: 'Ex. 3 heures par semaine' }),
  ] },
  { id: 'evenement', label: 'Événement', category: 'evenement', page: 'Événements', tone: 'mint', deadline: 'optional', fields: [
    t('eventKind', 'Type d’événement', 'select', true, { options: ['Conférence', 'Atelier', 'Culture et loisirs', 'Bénévolat et aide'] }),
    t('eventDate', 'Date de l’événement', 'date', true),
    t('venue', 'Lieu précis', 'text', true, { placeholder: 'Ex. salle polyvalente, Goma' }),
    t('participation', 'Participation', 'text', false, { placeholder: 'Ex. gratuite, sur inscription' }),
  ] },
].map((item) => Object.freeze({ ...item, fields: Object.freeze(item.fields) })))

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
