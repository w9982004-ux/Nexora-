import test from 'node:test'
import assert from 'node:assert/strict'
import { PUBLICATION_STATUSES, canTransition, effectiveStatus, getStatusLabel, todayIso, transitionStatus } from '../src/publicationStatus.js'

test('les cinq statuts sont définis', () => {
  assert.deepEqual(PUBLICATION_STATUSES.map((s) => s.label), ['Brouillon', 'En attente', 'Publié', 'Refusé', 'Expiré'])
  assert.equal(getStatusLabel('en_attente'), 'En attente')
})

test('transitions autorisées et interdites', () => {
  assert.equal(canTransition('brouillon', 'en_attente'), true)
  assert.equal(canTransition('brouillon', 'publie'), false)
  assert.equal(canTransition('refuse', 'brouillon'), true)
  assert.equal(canTransition('expire', 'publie'), false)
  assert.throws(() => transitionStatus('brouillon', 'publie'))
  assert.equal(transitionStatus('en_attente', 'brouillon'), 'brouillon')
})

test('une annonce publiée dont l’échéance est passée est expirée', () => {
  assert.equal(effectiveStatus({ status: 'publie', deadline: '2026-12-01' }, '2026-12-25'), 'expire')
  assert.equal(effectiveStatus({ status: 'publie', deadline: '2026-12-25' }, '2026-12-25'), 'publie')
  assert.equal(effectiveStatus({ deadline: null }, '2026-12-25'), 'inconnu', 'une annonce sans statut explicite ne doit jamais devenir publique')
  assert.equal(effectiveStatus({}, '2026-12-25'), 'inconnu')
  assert.equal(effectiveStatus({ status: 'publie-par-moi' }, '2026-12-25'), 'inconnu')
  assert.equal(effectiveStatus({ status: 'brouillon', deadline: '2026-01-01' }, '2026-12-25'), 'brouillon')
})

test('todayIso formate la date locale', () => {
  assert.equal(todayIso(new Date(2027, 0, 5)), '2027-01-05')
})
