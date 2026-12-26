import test from 'node:test'
import assert from 'node:assert/strict'
import { getLocalApplications } from '../src/applications.js'

const conversations = [
  { id: 1, name: 'Organisation A', context: { opportunityId: 12, title: 'Stage développeur', intent: 'candidature' }, messages: [{ id: 1, author: 'system', text: 'Démo', at: '2026-12-20T10:00:00Z' }] },
  { id: 2, name: 'Organisation B', context: { opportunityId: 13, title: 'Demande de contact', intent: 'contact' }, messages: [] },
  { id: 3, name: 'Organisation C', context: { opportunityId: 14, title: 'Bourse', intent: 'candidature' }, messages: [{ id: 1, author: 'me', text: 'Ma motivation', at: '2026-12-22T10:00:00Z' }] },
]

test('ne retient que les conversations identifiées comme candidatures', () => {
  assert.deepEqual(getLocalApplications(conversations).map((item) => item.opportunityId), [14, 12])
})

test('distingue une candidature à compléter d’une motivation locale', () => {
  const items = getLocalApplications(conversations)
  assert.equal(items[0].status, 'motivation_redigee_locale')
  assert.equal(items[0].ownMessageCount, 1)
  assert.equal(items[1].status, 'a_completer')
  assert.equal(items[1].ownMessageCount, 0)
})

test('ne présente jamais une candidature locale comme envoyée ou reçue', () => {
  assert.ok(getLocalApplications(conversations).every((item) => !['envoyee', 'recue', 'acceptee'].includes(item.status)))
})

test('gère les données manquantes sans planter', () => {
  assert.deepEqual(getLocalApplications(null), [])
  assert.deepEqual(getLocalApplications([{ id: 4, context: { intent: 'candidature', opportunityId: 2, title: 'Bourse' }, messages: [] }])[0].status, 'a_completer')
})
