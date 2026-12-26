import { containsPhoneNumber, maskPhoneNumbers } from './privacy.js'

/** Short student profile: no CV, no document, no phone number. */
export const PROFILE_GOALS = Object.freeze(['Stage', 'Emploi', 'Bourse', 'Formation', 'Autre'])

/** Situation actuelle : une information professionnelle simple, sans CV. */
export const PROFILE_SITUATIONS = Object.freeze(['Élève', 'Étudiant(e)', 'Jeune diplômé(e)', 'En emploi', 'Indépendant(e)', 'En recherche d’emploi', 'Autre'])

/**
 * Qui peut voir le profil :
 * - public : toute personne qui consulte NEXORA ;
 * - membres : uniquement les personnes connectées (quand les comptes existeront) ;
 * - prive : personne, le profil sert seulement à personnaliser ton espace.
 */
export const PROFILE_VISIBILITY = Object.freeze([
  { id: 'public', label: 'Public', description: 'Visible par toute personne qui consulte NEXORA.' },
  { id: 'membres', label: 'Membres connectés', description: 'Visible seulement par les personnes ayant un compte.' },
  { id: 'prive', label: 'Privé', description: 'Visible par toi seul(e) ; sert à personnaliser ton espace.' },
])

const LIMITS = {
  displayName: [2, 40],
  city: [2, 60],
  institution: [0, 80],
  study: [2, 60],
  bio: [0, 280],
  skills: [0, 120],
}

const LABELS = {
  displayName: 'Le nom affiché',
  city: 'La ville',
  institution: 'L’établissement',
  study: 'La filière',
  bio: 'La présentation',
  skills: 'Les compétences',
}

function clean(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
}

/**
 * @param {Record<string, unknown>} input
 * @param {readonly string[]} provinces
 * Required: displayName, province, city, study, goal. Optional: institution, bio,
 * situation, skills. Visibility settings default to the most private choice.
 * No contact field exists: e-mail and phone are never part of the profile.
 */
export function validateSimpleProfile(input, provinces) {
  const source = input && typeof input === 'object' ? input : {}
  const values = {
    displayName: clean(source.displayName),
    province: clean(source.province),
    city: clean(source.city),
    institution: clean(source.institution),
    study: clean(source.study),
    goal: clean(source.goal),
    bio: typeof source.bio === 'string' ? source.bio.trim().replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : '',
    situation: clean(source.situation),
    skills: clean(source.skills),
    visibility: clean(source.visibility) || 'prive',
    showCity: source.showCity === true || source.showCity === 'on' || source.showCity === 'true',
    showInstitution: source.showInstitution === true || source.showInstitution === 'on' || source.showInstitution === 'true',
  }
  const errors = {}

  for (const [field, [min, max]] of Object.entries(LIMITS)) {
    const value = values[field]
    if (min > 0 && value.length < min) errors[field] = `${LABELS[field]} doit contenir au moins ${min} caractères.`
    else if (value.length > max) errors[field] = `${LABELS[field]} ne peut pas dépasser ${max} caractères.`
    else if (containsPhoneNumber(value)) errors[field] = 'N’indique pas de numéro de téléphone dans ton profil.'
  }
  if (!Array.isArray(provinces) || !provinces.includes(values.province)) errors.province = 'Choisis ta province.'
  if (!PROFILE_GOALS.includes(values.goal)) errors.goal = 'Choisis ce que tu recherches.'
  if (values.situation && !PROFILE_SITUATIONS.includes(values.situation)) errors.situation = 'Choisis une situation de la liste.'
  if (!PROFILE_VISIBILITY.some((item) => item.id === values.visibility)) errors.visibility = 'Choisis qui peut voir ton profil.'

  return Object.keys(errors).length > 0 ? { profile: null, errors } : { profile: values, errors }
}

/**
 * What other people would see, following the visibility settings.
 * Returns null when the profile is private. Never contains contact details.
 */
export function publicProfileView(profile, viewer = 'public') {
  // Fail closed: only explicitly supported visibility values may expose a profile.
  if (!profile || !PROFILE_VISIBILITY.some((item) => item.id === profile.visibility)) return null
  if (profile.visibility === 'prive') return null
  if (profile.visibility === 'membres' && viewer !== 'membre') return null
  // Stored/demo data may predate validation; mask phone-like text again at the public boundary.
  const safe = (value) => maskPhoneNumbers(typeof value === 'string' ? value : '').text
  return {
    displayName: safe(profile.displayName),
    location: profile.showCity ? `${safe(profile.city)}, ${safe(profile.province)}` : safe(profile.province),
    institution: profile.showInstitution && profile.institution ? safe(profile.institution) : '',
    study: safe(profile.study),
    situation: safe(profile.situation),
    goal: safe(profile.goal),
    bio: safe(profile.bio),
    skills: safe(profile.skills),
  }
}

/** Share of optional information filled, to suggest (not require) completing the profile. */
export function profileCompleteness(profile) {
  if (!profile) return 0
  const optional = ['institution', 'bio', 'situation', 'skills']
  const filled = optional.filter((key) => typeof profile[key] === 'string' && profile[key].trim() !== '').length
  return Math.round(((5 + filled) / (5 + optional.length)) * 100)
}
