import test from 'node:test'
import assert from 'node:assert/strict'
import { opportunityHash, readOpportunityIdFromHash } from '../src/opportunityNavigation.js'

const validIds = [1, 2, 7]

test('lit une URL de fiche valide', () => {
  assert.equal(readOpportunityIdFromHash('#opportunite/2', validIds), 2)
})

test('refuse un identifiant qui ne correspond à aucune annonce', () => {
  assert.equal(readOpportunityIdFromHash('#opportunite/99', validIds), null)
})

test('refuse les fragments mal formés ou les suffixes inattendus', () => {
  for (const hash of ['', '#opportunite', '#opportunite/2/extra', '#autre/2', '#opportunite/-2', '#opportunite/2?x=1']) {
    assert.equal(readOpportunityIdFromHash(hash, validIds), null)
  }
})

test('refuse les entrées qui ne sont pas des chaînes ou une liste valide', () => {
  assert.equal(readOpportunityIdFromHash(null, validIds), null)
  assert.equal(readOpportunityIdFromHash('#opportunite/1', null), null)
})

test('construit le fragment attendu pour une fiche', () => {
  assert.equal(opportunityHash(7), '#opportunite/7')
})

test('refuse les identifiants non positifs ou non entiers', () => {
  for (const id of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => opportunityHash(id), TypeError)
  }
})
