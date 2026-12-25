import { transitionStatus } from './publicationStatus.js'
import { getPublicationType } from './publicationTypes.js'

/**
 * Local, in-memory store of the user's own publications for the demo.
 * Shape is close to what a backend row would be (id, status, timestamps, value)
 * so it can later be replaced by API calls without changing the UI.
 */
export function createLocalPublication(list, value, { status = 'brouillon', now = new Date().toISOString() } = {}) {
  const id = list.reduce((max, item) => Math.max(max, item.id), 0) + 1
  return [{ id, status, value, createdAt: now, updatedAt: now }, ...list]
}

export function updateLocalPublication(list, id, value, { now = new Date().toISOString() } = {}) {
  return list.map((item) => {
    if (item.id !== id) return item
    if (item.status !== 'brouillon' && item.status !== 'refuse') throw new Error('Seuls les brouillons et les annonces refusées peuvent être modifiés.')
    return { ...item, value, status: 'brouillon', updatedAt: now }
  })
}

export function changeLocalPublicationStatus(list, id, to, { now = new Date().toISOString() } = {}) {
  return list.map((item) => (item.id === id ? { ...item, status: transitionStatus(item.status, to), updatedAt: now } : item))
}

export function deleteLocalPublication(list, id) {
  return list.filter((item) => item.id !== id)
}

/** Converts a local publication to the listing shape used by cards and detail pages. */
export function toListing(publication) {
  const { value } = publication
  const type = getPublicationType(value.kind)
  const fields = {}
  for (const field of type?.fields ?? []) if (value.fields?.[field.id]) fields[field.label] = value.fields[field.id]
  const words = (value.organization || value.title).split(/\s+/).filter(Boolean)
  return {
    id: -publication.id,
    kind: value.kind,
    category: value.category,
    direction: value.direction,
    type: type?.label ?? '',
    title: value.title,
    organization: value.organization || 'Organisation à préciser',
    location: [value.city, value.province].filter(Boolean).join(', ') || 'Localisation à préciser',
    province: value.province || null,
    city: value.city || null,
    institution: value.institution || null,
    description: value.description || 'Description à compléter.',
    tag: type?.label ?? '',
    publishedAt: publication.updatedAt.slice(0, 10),
    deadline: value.deadline || null,
    initials: words.slice(0, 2).map((word) => word[0]?.toUpperCase() ?? '').join('') || 'N',
    tone: type?.tone ?? 'lavender',
    details: { highlights: [], profile: [], conditions: [], duration: '', benefits: '', application: 'La prise de contact se fera par la messagerie NEXORA une fois l’annonce publiée.' },
    fields,
    extraInfo: value.conditions || '',
    status: publication.status,
    localDraft: true,
  }
}
