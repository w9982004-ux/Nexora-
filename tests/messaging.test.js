import test from 'node:test'
import assert from 'node:assert/strict'
import { REPORT_REASONS, addOwnMessage, filterConversations, groupMessagesByDay, openConversation, reportConversation, seedConversations, setBlocked, sortConversations } from '../src/messaging.js'

const demo = [
  { id: 1, name: 'Équipe démo', initials: 'E', tone: 'mint', messages: ['Bonjour', 'Appelle le 0812345678'] },
  { id: 2, name: 'Support démo', initials: 'S', tone: 'peach', messages: ['Salut'] },
]
const NOW = Date.parse('2026-12-25T12:00:00Z')

test('données de départ datées, numéros masqués, plus récente en tête', () => {
  const list = seedConversations(demo, NOW)
  assert.ok(!list[0].messages[1].text.includes('0812345678'))
  assert.deepEqual(sortConversations(list).map((c) => c.id), [1, 2])
  assert.ok(list[0].messages[0].at < list[0].messages[1].at)
})

test('ouvre une conversation une seule fois par clé', () => {
  const base = seedConversations(demo, NOW)
  const a = openConversation(base, { key: 'opportunity:5', name: 'Org', initials: 'O', intro: 'Démo' }, '2026-12-25T12:30:00Z')
  assert.equal(a.created, true)
  assert.equal(a.list[0].messages[0].author, 'system')
  const b = openConversation(a.list, { key: 'opportunity:5', name: 'Org', initials: 'O' })
  assert.equal(b.created, false)
  assert.equal(b.id, a.id)
  assert.equal(b.list.length, 3)
})

test('masque aussi les numéros dans le message automatique de bienvenue', () => {
  const base = seedConversations(demo, NOW)
  const result = openConversation(base, {
    key: 'opportunity:phone-test',
    name: 'Organisation',
    initials: 'O',
    intro: 'Bonjour, contacte-nous au +243 812 345 678 pour la suite.',
  }, '2026-12-25T12:30:00Z')
  assert.equal(result.created, true)
  assert.ok(!result.list[0].messages[0].text.includes('812'))
  assert.ok(result.list[0].messages[0].text.includes('[numéro masqué]'))
})

test('masque aussi les numéros dans les noms et titres de conversation', () => {
  const base = seedConversations(demo, NOW)
  const result = openConversation(base, {
    key: 'opportunity:phone-name-test',
    name: 'Organisation 0812345678',
    initials: 'O',
    context: { opportunityId: 9, title: 'Stage à Kinshasa 0991234567', intent: 'candidature' },
  }, '2026-12-25T12:30:00Z')
  assert.ok(!result.list[0].name.includes('0812345678'))
  assert.ok(result.list[0].name.includes('[numéro masqué]'))
  assert.ok(!result.list[0].context.title.includes('0991234567'))
  assert.ok(result.list[0].context.title.includes('[numéro masqué]'))
})

test('ajoute un message local, masque les numéros, refuse vide et trop long', () => {
  const base = seedConversations(demo, NOW)
  const r = addOwnMessage(base, 2, ' Mon numéro : +243 812 345 678 ', '2026-12-25T13:00:00Z')
  assert.equal(r.ok, true)
  assert.equal(r.masked, true)
  const msg = r.list.find((c) => c.id === 2).messages.at(-1)
  assert.equal(msg.author, 'me')
  assert.equal(msg.delivery, 'local')
  assert.ok(!/812/.test(msg.text))
  assert.equal(addOwnMessage(base, 2, '   ').ok, false)
  assert.equal(addOwnMessage(base, 2, 'x'.repeat(1001)).ok, false)
  assert.deepEqual(sortConversations(r.list).map((c) => c.id), [2, 1])
})

test('blocage : impossible d’écrire, puis déblocage', () => {
  let list = setBlocked(seedConversations(demo, NOW), 1, true)
  assert.equal(addOwnMessage(list, 1, 'Bonjour').ok, false)
  list = setBlocked(list, 1, false)
  assert.equal(addOwnMessage(list, 1, 'Bonjour').ok, true)
})

test('signalement : motif requis, pas de téléphone, blocage optionnel', () => {
  const base = seedConversations(demo, NOW)
  assert.ok(reportConversation(base, 1, {}).errors.reason)
  assert.ok(reportConversation(base, 1, { reason: REPORT_REASONS[0], details: 'Il demande 0812345678' }).errors.details)
  const r = reportConversation(base, 1, { reason: REPORT_REASONS[0], details: 'Demande des frais.', block: true }, '2026-12-25T14:00:00Z')
  assert.equal(r.ok, true)
  const conv = r.list.find((c) => c.id === 1)
  assert.equal(conv.report.reason, REPORT_REASONS[0])
  assert.equal(conv.blocked, true)
})

test('regroupe par jour en ordre chronologique', () => {
  const messages = [
    { id: 2, author: 'me', text: 'b', at: '2026-12-25T10:00:00' },
    { id: 1, author: 'them', text: 'a', at: '2026-12-24T09:00:00' },
    { id: 3, author: 'them', text: 'c', at: '2026-12-20T09:00:00' },
  ]
  const groups = groupMessagesByDay(messages, new Date('2026-12-25T15:00:00'))
  assert.deepEqual(groups.map((g) => g.label.slice(0, 5)), [groups[0].label.slice(0, 5), 'Hier', 'Aujou'])
  assert.deepEqual(groups.flatMap((g) => g.messages.map((m) => m.id)), [3, 1, 2])
})

test('recherche de conversation sans accents', () => {
  const list = seedConversations(demo, NOW)
  assert.deepEqual(filterConversations(list, 'equipe').map((c) => c.id), [1])
  assert.equal(filterConversations(list, 'zzz').length, 0)
})


test('trie les horodatages avec fuseaux différents selon leur heure réelle', () => {
  const conversations = [
    { id: 1, messages: [{ id: 1, at: '2026-12-25T10:00:00+02:00' }] },
    { id: 2, messages: [{ id: 1, at: '2026-12-25T09:00:00Z' }] },
  ]
  assert.deepEqual(sortConversations(conversations).map((item) => item.id), [2, 1])
})

test('regroupe les messages dans leur ordre chronologique malgré les fuseaux', () => {
  const messages = [
    { id: 1, author: 'them', text: 'plus tôt', at: '2026-12-25T00:30:00+02:00' },
    { id: 2, author: 'me', text: 'plus tard', at: '2026-12-24T23:00:00Z' },
  ]
  const groups = groupMessagesByDay(messages, new Date('2026-12-26T12:00:00Z'))
  assert.deepEqual(groups.flatMap((group) => group.messages.map((message) => message.id)), [1, 2])
})
