import { getPublicationType } from './publicationTypes.js'
import { isValidProvince } from './drcGeography.js'
import { containsPhoneNumber } from './privacy.js'

export const PUBLICATION_LIMITS = Object.freeze({ title: [5, 90], description: [30, 1500], organization: [2, 80], conditions: [0, 800], field: [0, 300] })

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function isValidCalendarDate(value) {
  if (!DATE_RE.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day
}
function isPublicHttpsUrl(value) {
  try {
    const url = new URL(value)
    const hostname = url.hostname.toLowerCase()\n    const isIpAddress = /^\\d{1,3}(\\.\\d{1,3}){3}$/.test(hostname) || hostname.includes(':')\n    const isLocalHost = hostname === 'localhost' || hostname.endsWith('.localhost') || hostname.endsWith('.local')\n    return url.protocol === 'https:' && hostname.includes('.') && !isIpAddress && !isLocalHost && !url.username && !url.password
  } catch {
    return false
  }
}

const clean = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '')
const cleanMultiline = (value) => (typeof value === 'string' ? value.trim().replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : '')

/**
 * Validates a publication.
 * - mode 'draft': only the type and a title are needed; other fields are checked if filled.
 * - mode 'submit': every required field of the type must be valid.
 * Phone numbers are refused everywhere: contact goes through the internal messaging.
 *
 * @returns {{ ok: boolean, errors: Record<string, string>, value: object }}
 */
export function validatePublication(input = {}, { mode = 'submit', today } = {}) {
  const errors = {}
  const submit = mode === 'submit'
  const type = getPublicationType(input.kind)
  const value = {
    kind: type ? type.id : '',
    category: type ? type.category : '',
    direction: input.direction === 'search' ? 'search' : 'propose',
    title: clean(input.title),
    description: cleanMultiline(input.description),
    organization: clean(input.organization),
    province: clean(input.province),
    city: clean(input.city),
    institution: clean(input.institution),
    deadline: clean(input.deadline),
    conditions: cleanMultiline(input.conditions),
    fields: {},
  }
  if (!type) errors.kind = 'Choisis un type d’annonce.'

  const [tMin, tMax] = PUBLICATION_LIMITS.title
  if (value.title.length < tMin) errors.title = `Le titre doit contenir au moins ${tMin} caractères.`
  else if (value.title.length > tMax) errors.title = `Le titre ne doit pas dépasser ${tMax} caractères.`

  const [dMin, dMax] = PUBLICATION_LIMITS.description
  if ((submit || value.description) && value.description.length < dMin) errors.description = `La description doit contenir au moins ${dMin} caractères.`
  else if (value.description.length > dMax) errors.description = `La description ne doit pas dépasser ${dMax} caractères.`

  const [oMin, oMax] = PUBLICATION_LIMITS.organization
  if ((submit || value.organization) && value.organization.length < oMin) errors.organization = 'Indique l’organisation ou ton nom public.'
  else if (value.organization.length > oMax) errors.organization = `Ce nom ne doit pas dépasser ${oMax} caractères.`

  if (submit && !value.province) errors.province = 'Choisis la province.'
  else if (value.province && !isValidProvince(value.province)) errors.province = 'Province inconnue.'
  if (value.city.length > 60) errors.city = 'Le nom de la ville est trop long.'
  if (submit && !value.city) errors.city = 'Indique la ville ou la localité.'
  if (value.institution.length > 100) errors.institution = 'Le nom de l’établissement est trop long.'
  if (value.conditions.length > PUBLICATION_LIMITS.conditions[1]) errors.conditions = `Ce texte ne doit pas dépasser ${PUBLICATION_LIMITS.conditions[1]} caractères.`

  if (value.deadline && !isValidCalendarDate(value.deadline)) errors.deadline = 'Date invalide.'
  else if (value.deadline && today && value.deadline < today) errors.deadline = 'L’échéance ne peut pas être déjà passée.'
  else if (submit && type?.deadline === 'required' && !value.deadline) errors.deadline = 'Indique la date limite de candidature.'

  for (const field of type?.fields ?? []) {
    const raw = field.kind === 'textarea' ? cleanMultiline(input.fields?.[field.id]) : clean(input.fields?.[field.id])
    if (raw) value.fields[field.id] = raw
    const key = `field.${field.id}`
    if (!raw) { if (submit && field.required) errors[key] = `Renseigne : ${field.label.toLowerCase()}.`; continue }
    if (raw.length > PUBLICATION_LIMITS.field[1]) errors[key] = `Ce champ ne doit pas dépasser ${PUBLICATION_LIMITS.field[1]} caractères.`
    else if (field.kind === 'select' && !field.options.includes(raw)) errors[key] = 'Choisis une option de la liste.'
    else if (field.kind === 'date' && !isValidCalendarDate(raw)) errors[key] = 'Date invalide.'
    else if (field.kind === 'date' && today && raw < today) errors[key] = 'Cette date est déjà passée.'
    else if (type?.id === 'bourse' && field.id === 'officialSource' && !isPublicHttpsUrl(raw)) errors[key] = 'Ajoute une adresse web publique en HTTPS. Son caractère officiel devra être vérifié par NEXORA.'
  }
  if (type?.id === 'universitaire' && submit && !value.institution) errors.institution = 'Indique l’université ou l’établissement concerné.'
  if (type?.id === 'evenement' && value.deadline && value.fields.eventDate && value.deadline > value.fields.eventDate) errors.deadline = 'L’échéance d’inscription doit précéder la date de l’événement.'

  const texts = [['title', value.title], ['description', value.description], ['organization', value.organization], ['city', value.city], ['institution', value.institution], ['conditions', value.conditions], ...(type?.fields ?? []).filter((f) => f.kind === 'text' || f.kind === 'textarea').map((f) => [`field.${f.id}`, value.fields[f.id] ?? ''])]
  for (const [key, text] of texts) if (!errors[key] && containsPhoneNumber(text)) errors[key] = 'Retire les numéros de téléphone : les contacts passeront par la messagerie NEXORA.'

  return { ok: Object.keys(errors).length === 0, errors, value }
}
