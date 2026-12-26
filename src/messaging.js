import { maskPhoneNumbers, containsPhoneNumber } from './privacy.js'
import { matchesSearchQuery } from './searchText.js'

/**
 * Demo messaging model (in memory only).
 * Shapes follow what a backend would store: conversations with participants'
 * public names only, and messages with an author and an ISO timestamp.
 * Delivery states (sent / received / read) are NOT modelled: they need a real
 * server. Own messages are marked 'local' so the UI can say so honestly.
 */
export const MAX_MESSAGE_LENGTH = 1000

export const REPORT_REASONS = Object.freeze([
  'Arnaque ou demande d’argent',
  'Harcèlement ou propos insultants',
  'Contenu inapproprié',
  'Fausse identité',
  'Spam ou publicité non sollicitée',
  'Autre',
])

const MINUTE = 60_000

/** Turns the demo conversations (plain strings) into dated messages. */
export function seedConversations(demo, now = Date.now()) {
  const offsets = [2 * 60, 26 * 60, 3 * 24 * 60]
  return demo.map((conv, index) => {
    const start = now - (offsets[index] ?? (index + 1) * 24 * 60) * MINUTE
    return {
      id: conv.id,
      key: `demo:${conv.id}`,
      name: maskPhoneNumbers(conv.name).text,
      initials: conv.initials,
      tone: conv.tone,
      context: null,
      blocked: false,
      report: null,
      messages: conv.messages.map((text, i) => ({ id: i + 1, author: 'them', text: maskPhoneNumbers(text).text, at: new Date(start + i * MINUTE).toISOString() })),
    }
  })
}

/**
 * Opens an existing conversation with the same key, or creates it.
 * spec: { key, name, initials, tone, context?, intro? }
 */
export function openConversation(list, spec, now = new Date().toISOString()) {
  const existing = list.find((item) => item.key === spec.key)
  if (existing) return { list, id: existing.id, created: false }
  const id = list.reduce((max, item) => Math.max(max, item.id), 0) + 1
  const messages = spec.intro ? [{ id: 1, author: 'system', text: maskPhoneNumbers(spec.intro).text, at: now }] : []
  const context = spec.context && typeof spec.context === 'object'
    ? { ...spec.context, ...(typeof spec.context.title === 'string' ? { title: maskPhoneNumbers(spec.context.title).text } : {}) }
    : null
  const conversation = { id, key: spec.key, name: maskPhoneNumbers(typeof spec.name === 'string' ? spec.name : '').text, initials: spec.initials, tone: spec.tone ?? 'lavender', context, blocked: false, report: null, messages }
  return { list: [conversation, ...list], id, created: true }
}

export function prepareMessage(value) {
  if (typeof value !== 'string') return { ok: false, error: 'Message invalide.' }
  const text = value.trim()
  if (!text) return { ok: false, error: 'Écris un message avant de l’ajouter.' }
  if (text.length > MAX_MESSAGE_LENGTH) return { ok: false, error: `Le message ne doit pas dépasser ${MAX_MESSAGE_LENGTH} caractères.` }
  const { text: masked, masked: hadPhone } = maskPhoneNumbers(text)
  return { ok: true, text: masked, masked: hadPhone }
}

/** Adds the user's message. Refused when the conversation is blocked. */
export function addOwnMessage(list, id, value, now = new Date().toISOString()) {
  const conversation = list.find((item) => item.id === id)
  if (!conversation) return { list, ok: false, error: 'Conversation introuvable.' }
  if (conversation.blocked) return { list, ok: false, error: 'Tu as bloqué cette personne : débloque-la pour écrire de nouveau.' }
  const prepared = prepareMessage(value)
  if (!prepared.ok) return { list, ok: false, error: prepared.error }
  const nextId = conversation.messages.reduce((max, m) => Math.max(max, m.id), 0) + 1
  const message = { id: nextId, author: 'me', text: prepared.text, at: now, delivery: 'local' }
  return { list: list.map((item) => (item.id === id ? { ...item, messages: [...item.messages, message] } : item)), ok: true, masked: prepared.masked }
}

export function setBlocked(list, id, blocked) {
  return list.map((item) => (item.id === id ? { ...item, blocked: Boolean(blocked) } : item))
}

/** Records a report locally. Details are optional, limited and may not contain a phone number. */
export function reportConversation(list, id, input = {}, now = new Date().toISOString()) {
  const errors = {}
  const reason = typeof input.reason === 'string' ? input.reason : ''
  const details = typeof input.details === 'string' ? input.details.trim() : ''
  if (!REPORT_REASONS.includes(reason)) errors.reason = 'Choisis le motif du signalement.'
  if (details.length > 500) errors.details = 'La description ne doit pas dépasser 500 caractères.'
  else if (containsPhoneNumber(details)) errors.details = 'Retire les numéros de téléphone de la description.'
  if (!list.some((item) => item.id === id)) errors.reason = 'Conversation introuvable.'
  if (Object.keys(errors).length > 0) return { ok: false, errors, list }
  const block = Boolean(input.block)
  return { ok: true, errors, list: list.map((item) => (item.id === id ? { ...item, report: { reason, details, at: now }, blocked: item.blocked || block } : item)) }
}

export function lastMessage(conversation) {
  return conversation.messages[conversation.messages.length - 1] ?? null
}

/** Most recent activity first; conversations without messages keep their place at the top. */
export function sortConversations(list) {
  const timestamp = (conversation) => {
    const value = lastMessage(conversation)?.at
    if (!value) return null
    const parsed = Date.parse(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return [...list].sort((a, b) => {
    const aTime = timestamp(a)
    const bTime = timestamp(b)
    if (aTime === null || bTime === null) {
      if (aTime === bTime) return 0
      return aTime === null ? -1 : 1
    }
    return bTime - aTime
  })
}

export function filterConversations(list, query) {
  if (!query || !String(query).trim()) return list
  return list.filter((item) => matchesSearchQuery([item.name, item.context?.title, ...item.messages.map((m) => m.text)], query))
}

const dayKey = (iso) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'date-inconnue'
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Groups messages by calendar day in chronological order, with French labels. */
export function groupMessagesByDay(messages, now = new Date()) {
  const sorted = [...messages].sort((a, b) => {
    const aTime = Date.parse(a.at)
    const bTime = Date.parse(b.at)
    const aValid = Number.isFinite(aTime)
    const bValid = Number.isFinite(bTime)
    if (aValid !== bValid) return aValid ? -1 : 1
    if (!aValid) return a.id - b.id
    return aTime - bTime || a.id - b.id
  })
  const today = dayKey(now.toISOString())
  const yesterdayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  const yesterday = dayKey(yesterdayDate.toISOString())
  const groups = []
  for (const message of sorted) {
    const key = dayKey(message.at)
    let group = groups[groups.length - 1]
    if (!group || group.key !== key) {
      const label = key === 'date-inconnue' ? 'Date inconnue' : key === today ? 'Aujourd’hui' : key === yesterday ? 'Hier' : new Date(message.at).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
      group = { key, label, messages: [] }
      groups.push(group)
    }
    group.messages.push(message)
  }
  return groups
}
