import test from 'node:test'
import assert from 'node:assert/strict'
import { changeLocalPublicationStatus, createLocalPublication, deleteLocalPublication, toListing, updateLocalPublication } from '../src/localPublications.js'
import { filterOpportunityListings } from '../src/opportunityDirectory.js'

const value = { kind: 'vente', category: 'vente', direction: 'propose', title: 'Table en bois', description: '', organization: '', province: 'Kinshasa', city: 'Kinshasa', institution: '', deadline: '', conditions: '', fields: { price: '20 USD', condition: 'Bon état' } }
const now = '2026-12-25T10:00:00.000Z'

test('crée, modifie, soumet, retire et supprime une annonce locale', () => {
  let list = createLocalPublication([], value, { now })
  assert.equal(list[0].status, 'brouillon')
  list = updateLocalPublication(list, 1, { ...value, title: 'Table basse en bois' }, { now })
  assert.equal(list[0].value.title, 'Table basse en bois')
  list = changeLocalPublicationStatus(list, 1, 'en_attente', { now })
  assert.equal(list[0].status, 'en_attente')
  assert.throws(() => updateLocalPublication(list, 1, value))
  assert.throws(() => changeLocalPublicationStatus(list, 1, 'expire'))
  list = changeLocalPublicationStatus(list, 1, 'brouillon', { now })
  list = createLocalPublication(list, value, { now })
  assert.deepEqual(list.map((item) => item.id), [2, 1])
  assert.deepEqual(deleteLocalPublication(list, 1).map((item) => item.id), [2])
})

test('la conversion en fiche utilise les libellés et reste hors des résultats publics', () => {
  const listing = toListing(createLocalPublication([], value, { now })[0])
  assert.equal(listing.id, -1)
  assert.equal(listing.localDraft, true)
  assert.deepEqual(listing.fields, { Prix: '20 USD', État: 'Bon état' })
  assert.equal(listing.location, 'Kinshasa, Kinshasa')
  assert.deepEqual(filterOpportunityListings([listing], {}), [])
})
