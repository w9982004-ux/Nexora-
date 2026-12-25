import { containsPhoneNumber } from './privacy.js'

export const CONTACT_SUBJECTS = Object.freeze([
  'Question sur NEXORA',
  'Signaler une annonce ou un abus',
  'Problème technique',
  'Partenariat ou établissement',
  'Autre',
])

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function clean(value) {
  return typeof value === 'string' ? value.trim().replace(/[ \t]+/g, ' ') : ''
}

/**
 * Validates the demo contact form. Nothing is sent: the result only says
 * whether the message would be ready.
 * @returns {{ message: null | { name: string, email: string, subject: string, body: string }, errors: Record<string, string> }}
 */
export function validateContactMessage(input) {
  const source = input && typeof input === 'object' ? input : {}
  const values = { name: clean(source.name), email: clean(source.email), subject: clean(source.subject), body: clean(source.body) }
  const errors = {}

  if (values.name.length > 60) errors.name = 'Le nom ne peut pas dépasser 60 caractères.'
  else if (containsPhoneNumber(values.name)) errors.name = 'N’indique pas de numéro de téléphone.'
  if (values.email && !EMAIL.test(values.email)) errors.email = 'Cette adresse e-mail ne semble pas valide.'
  if (!CONTACT_SUBJECTS.includes(values.subject)) errors.subject = 'Choisis un sujet.'
  if (values.body.length < 20) errors.body = 'Ton message doit contenir au moins 20 caractères.'
  else if (values.body.length > 1000) errors.body = 'Ton message ne peut pas dépasser 1 000 caractères.'
  else if (containsPhoneNumber(values.body)) errors.body = 'Retire les numéros de téléphone : NEXORA ne les demande pas.'

  return Object.keys(errors).length > 0 ? { message: null, errors } : { message: values, errors }
}
