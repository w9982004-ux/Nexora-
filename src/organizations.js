import { containsPhoneNumber } from './privacy.js'
import { normalizeSearchText } from './searchText.js'

/** Types de profils d’organisation. Un compte personnel reste distinct. */
export const ORGANIZATION_TYPES = Object.freeze([
  { id: 'universite', label: 'Université' },
  { id: 'entreprise', label: 'Entreprise' },
  { id: 'association', label: 'Association' },
  { id: 'organisation', label: 'Organisation' },
  { id: 'formation', label: 'Établissement de formation' },
])

export const ACCOUNT_KINDS = Object.freeze([
  { id: 'personnel', label: 'Compte personnel', description: 'Pour une personne : profil simple, candidatures, favoris et messages.' },
  { id: 'organisation', label: 'Compte organisationnel', description: 'Pour une université, une entreprise, une association, une organisation ou un établissement de formation : profil public et annonces au nom de la structure.' },
])

/**
 * Statuts de vérification. Seul le serveur pourra attribuer « Vérifié » ou
 * « Vérification refusée » après examen par l’équipe de modération.
 */
export const VERIFICATION_STATES = Object.freeze([
  { id: 'non_verifie', label: 'Non vérifié', description: 'Aucune vérification n’a été faite. Reste prudent avant de transmettre des informations.' },
  { id: 'en_attente', label: 'Vérification en attente', description: 'Une demande a été reçue et attend l’examen de l’équipe de modération.' },
  { id: 'verifie', label: 'Vérifié', description: 'L’équipe NEXORA a confirmé l’existence de la structure et le lien du compte avec elle.' },
  { id: 'refuse', label: 'Vérification refusée', description: 'Les éléments fournis n’ont pas permis de confirmer la structure.' },
])

const STATE_IDS = VERIFICATION_STATES.map((item) => item.id)

/**
 * Statut réellement affiché. « Vérifié » n’apparaît que si un serveur connecté
 * l’a confirmé (champ confirmedBy === 'serveur' rempli par le backend, jamais
 * par le navigateur). Dans tous les autres cas, une valeur « verifie » est
 * ramenée à « non_verifie » : aucune donnée locale ne peut produire le badge.
 * @param {{ verification?: { status?: string, confirmedBy?: string } } | null | undefined} org
 * @param {{ backendConnected?: boolean }} [options]
 */
export function displayedVerification(org, { backendConnected = false } = {}) {
  const status = org?.verification?.status
  if (!STATE_IDS.includes(status)) return 'non_verifie'
  if (status !== 'verifie') return status
  return backendConnected === true && org.verification.confirmedBy === 'serveur' ? 'verifie' : 'non_verifie'
}

export function verificationLabel(id) {
  return VERIFICATION_STATES.find((item) => item.id === id)?.label ?? 'Non vérifié'
}

export function organizationTypeLabel(id) {
  return ORGANIZATION_TYPES.find((item) => item.id === id)?.label ?? 'Organisation'
}

const LIMITS = { name: [2, 80], description: [30, 600], city: [2, 60], domain: [2, 80], publicInfo: [0, 300] }
const LABELS = { name: 'Le nom', description: 'La description', city: 'La ville', domain: 'Le domaine d’activité', publicInfo: 'Les informations publiques' }
const clean = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '')

/**
 * Valide un profil d’organisation préparé localement. Le statut est toujours
 * « non_verifie » : le navigateur ne peut pas en choisir un autre.
 * @returns {{ organization: object | null, errors: Record<string, string> }}
 */
export function validateOrganizationProfile(input, provinces) {
  const source = input && typeof input === 'object' ? input : {}
  const values = {
    name: clean(source.name),
    type: clean(source.type),
    description: typeof source.description === 'string' ? source.description.trim().replace(/[ \t]+/g, ' ') : '',
    province: clean(source.province),
    city: clean(source.city),
    domain: clean(source.domain),
    publicInfo: clean(source.publicInfo),
  }
  const errors = {}
  for (const [key, [min, max]] of Object.entries(LIMITS)) {
    const length = values[key].length
    if (min > 0 && length === 0) errors[key] = `${LABELS[key]} est obligatoire.`
    else if (length > 0 && length < min) errors[key] = `${LABELS[key]} doit contenir au moins ${min} caractères.`
    else if (length > max) errors[key] = `${LABELS[key]} ne doit pas dépasser ${max} caractères.`
  }
  if (!ORGANIZATION_TYPES.some((item) => item.id === values.type)) errors.type = 'Choisis le type de structure.'
  if (!Array.isArray(provinces) || !provinces.includes(values.province)) errors.province = 'Choisis une province de la RDC.'
  for (const key of ['name', 'description', 'city', 'domain', 'publicInfo']) {
    if (!errors[key] && containsPhoneNumber(values[key])) errors[key] = 'Retire le numéro de téléphone : NEXORA n’affiche aucun numéro. Les échanges passent par la messagerie.'
  }
  if (Object.keys(errors).length > 0) return { organization: null, errors }
  return { organization: { ...values, verification: { status: 'non_verifie' } }, errors }
}

/** Filtre l’annuaire par mots-clés (sans accents), type et statut affiché. */
export function filterOrganizations(list, { query = '', type = '', verification = '' } = {}, options = {}) {
  const words = normalizeSearchText(query).split(' ').filter(Boolean)
  return list.filter((org) => {
    if (type && org.type !== type) return false
    if (verification && displayedVerification(org, options) !== verification) return false
    if (words.length === 0) return true
    const haystack = normalizeSearchText([org.name, org.description, org.domain, org.city, org.province, organizationTypeLabel(org.type)].join(' '))
    return words.every((word) => haystack.includes(word))
  })
}

/** Annonces publiées sous le nom exact de l’organisation. */
export function publicationsForOrganization(org, listings) {
  if (!org || !Array.isArray(listings)) return []
  return listings.filter((item) => item.organization === org.name)
}
