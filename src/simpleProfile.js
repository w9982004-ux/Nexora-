import { containsPhoneNumber } from './privacy.js'

/** Short student profile: no CV, no document, no phone number. */
export const PROFILE_GOALS = Object.freeze(['Stage', 'Emploi', 'Bourse', 'Formation', 'Autre'])

const LIMITS = {
  displayName: [2, 40],
  city: [2, 60],
  institution: [0, 80],
  study: [2, 60],
}

const LABELS = {
  displayName: 'Le nom affiché',
  city: 'La ville',
  institution: 'L’établissement',
  study: 'La filière',
}

function clean(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
}

/**
 * @param {Record<string, unknown>} input
 * @param {readonly string[]} provinces
 * @returns {{ profile: null | { displayName: string, province: string, city: string, institution: string, study: string, goal: string }, errors: Record<string, string> }}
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

  return Object.keys(errors).length > 0 ? { profile: null, errors } : { profile: values, errors }
}
