import test from 'node:test'
import assert from 'node:assert/strict'
import { readSiteStatus, DEFAULT_MAINTENANCE_MESSAGE } from '../src/siteStatus.js'

test('le site est disponible par défaut', () => {
  assert.deepEqual(readSiteStatus({}), { maintenance: false, message: DEFAULT_MAINTENANCE_MESSAGE })
  assert.equal(readSiteStatus(undefined).maintenance, false)
  assert.equal(readSiteStatus({ VITE_NEXORA_MAINTENANCE: 'false' }).maintenance, false)
})

test('la maintenance s’active avec true ou 1', () => {
  assert.equal(readSiteStatus({ VITE_NEXORA_MAINTENANCE: 'true' }).maintenance, true)
  assert.equal(readSiteStatus({ VITE_NEXORA_MAINTENANCE: ' TRUE ' }).maintenance, true)
  assert.equal(readSiteStatus({ VITE_NEXORA_MAINTENANCE: '1' }).maintenance, true)
})

test('le message personnalisé est limité à 300 caractères', () => {
  assert.equal(readSiteStatus({ VITE_NEXORA_MAINTENANCE: 'true', VITE_NEXORA_MAINTENANCE_MESSAGE: 'Retour à 14 h.' }).message, 'Retour à 14 h.')
  assert.equal(readSiteStatus({ VITE_NEXORA_MAINTENANCE_MESSAGE: 'x'.repeat(400) }).message.length, 300)
  assert.equal(readSiteStatus({ VITE_NEXORA_MAINTENANCE_MESSAGE: '   ' }).message, DEFAULT_MAINTENANCE_MESSAGE)
})
