import test from 'node:test'
import assert from 'node:assert/strict'
import { readPublicEnvironment } from '../src/env.js'

test('une variable absente laisse Neon non configuré sans planter', () => {
  assert.deepEqual(readPublicEnvironment({}), {
    neonConfigured: false,
    neonDatabaseUrl: null,
    error: 'VITE_NEON_DATABASE_URL is not configured.',
  })
})

test('accepte une URL HTTPS Neon publique', () => {
  const result = readPublicEnvironment({
    VITE_NEON_DATABASE_URL: 'https://ep-example.c-2.us-east-1.aws.neon.tech/neondb',
  })
  assert.equal(result.neonConfigured, true)
  assert.equal(result.neonDatabaseUrl, 'https://ep-example.c-2.us-east-1.aws.neon.tech/neondb')
  assert.equal(result.error, null)
})

test('refuse HTTP et les domaines qui ne sont pas Neon', () => {
  assert.equal(readPublicEnvironment({ VITE_NEON_DATABASE_URL: 'http://ep-example.neon.tech/db' }).neonConfigured, false)
  assert.equal(readPublicEnvironment({ VITE_NEON_DATABASE_URL: 'https://example.com/db' }).neonConfigured, false)
})

test('refuse les identifiants, paramètres et fragments', () => {
  const unsafe = [
    'https://user:password@ep-example.neon.tech/db',
    'https://ep-example.neon.tech/db?token=secret',
    'https://ep-example.neon.tech/db#private',
  ]
  for (const value of unsafe) {
    assert.equal(readPublicEnvironment({ VITE_NEON_DATABASE_URL: value }).neonConfigured, false)
  }
})

test('rejette une URL mal formée', () => {
  assert.equal(readPublicEnvironment({ VITE_NEON_DATABASE_URL: 'pas-une-url' }).neonConfigured, false)
})
