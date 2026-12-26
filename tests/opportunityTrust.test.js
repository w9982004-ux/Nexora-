import test from 'node:test'
import assert from 'node:assert/strict'
import { isPubliclyVerifiedOpportunity } from '../src/opportunityTrust.js'

const verified = { status: 'publie', verificationStatus: 'verified', sourceUrl: 'https://official.example.org/opportunities/1', verifiedAt: '2026-12-26T10:00:00Z', verifiedBy: 'moderator-user-123' }

test('a listing is public only when trusted backend is connected and returns verified audit metadata', () => {
  assert.equal(isPubliclyVerifiedOpportunity(verified), false, 'without backend, all records remain private')
  assert.equal(isPubliclyVerifiedOpportunity(verified, { backendConnected: true }), true)
})

test('demo, pending and unverified listings stay private', () => {
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, localDraft: true }, { backendConnected: true }), false, 'local drafts must never become public');
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, status: 'en_attente' }, { backendConnected: true }), false)
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, status: 'refuse' }, { backendConnected: true }), false)
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, status: undefined }, { backendConnected: true }), false)
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, verificationStatus: 'pending' }, { backendConnected: true }), false)
  assert.equal(isPubliclyVerifiedOpportunity({}, { backendConnected: true }), false)
  assert.equal(isPubliclyVerifiedOpportunity(null, { backendConnected: true }), false)
})

test('accepts the authenticated moderator identifier returned by the SQL backend', () => {
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, verifiedBy: 'moderator-user-123' }, { backendConnected: true }), true)
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, verifiedBy: '' }, { backendConnected: true }), false)
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, verifiedBy: '   ' }, { backendConnected: true }), false)
  assert.equal(isPubliclyVerifiedOpportunity(verified), false)
})

test('HTTPS alone does not make a listing verified', () => {
  assert.equal(isPubliclyVerifiedOpportunity({ sourceUrl: verified.sourceUrl }, { backendConnected: true }), false)
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, verifiedAt: 'date invalide' }, { backendConnected: true }), false)
})

test('rejects HTTP, malformed URLs and URLs containing credentials', () => {
  for (const sourceUrl of ['http://official.example.org', 'not-a-url', 'https://user:pass@official.example.org']) {
    assert.equal(isPubliclyVerifiedOpportunity({ ...verified, sourceUrl }, { backendConnected: true }), false, sourceUrl)
  }
})

test('rejects local hostnames and IP addresses even over HTTPS', () => {
  for (const sourceUrl of [
    'https://localhost/opportunities',
    'https://service.local/opportunities',
    'https://127.0.0.1/opportunities',
    'https://192.168.1.10/opportunities',
    'https://[::1]/opportunities',
  ]) {
    assert.equal(isPubliclyVerifiedOpportunity({ ...verified, sourceUrl }, { backendConnected: true }), false, sourceUrl)
  }
})
