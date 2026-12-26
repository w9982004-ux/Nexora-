import test from 'node:test'
import assert from 'node:assert/strict'
import { isPubliclyVerifiedOpportunity } from '../src/opportunityTrust.js'

const verified = { verificationStatus: 'verified', sourceUrl: 'https://official.example.org/opportunities/1', verifiedAt: '2026-12-26T10:00:00Z', verifiedBy: 'moderator-1' }

test('a listing is public only with a verified status, HTTPS source and audit metadata', () => {
  assert.equal(isPubliclyVerifiedOpportunity(verified), true)
})

test('demo, pending and unverified listings stay private', () => {
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, verificationStatus: 'pending' }), false)
  assert.equal(isPubliclyVerifiedOpportunity({}), false)
  assert.equal(isPubliclyVerifiedOpportunity(null), false)
})

test('HTTPS alone does not make a listing verified', () => {
  assert.equal(isPubliclyVerifiedOpportunity({ sourceUrl: verified.sourceUrl }), false)
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, verifiedBy: '' }), false)
  assert.equal(isPubliclyVerifiedOpportunity({ ...verified, verifiedAt: 'date invalide' }), false)
})

test('rejects HTTP, malformed URLs and URLs containing credentials', () => {
  for (const sourceUrl of ['http://official.example.org', 'not-a-url', 'https://user:pass@official.example.org']) {
    assert.equal(isPubliclyVerifiedOpportunity({ ...verified, sourceUrl }), false, sourceUrl)
  }
})
