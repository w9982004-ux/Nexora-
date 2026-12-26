import test from 'node:test'
import assert from 'node:assert/strict'
import { adaptBackendOpportunity, adaptBackendOpportunities } from '../src/opportunityAdapter.js'
import { isPubliclyVerifiedOpportunity } from '../src/opportunityTrust.js'

const backendRow = {
  id: 'opportunity-1',
  status: 'published',
  verification_status: 'verified',
  source_url: 'https://official.example.org/opportunities/1',
  verified_by: 'moderator-user-123',
  verified_at: '2026-12-26T10:00:00Z',
  deadline: '2027-01-15',
}

test('maps SQL opportunity fields to the frontend contract', () => {
  assert.deepEqual(adaptBackendOpportunity(backendRow), {
    ...backendRow,
    status: 'publie',
    verificationStatus: 'verified',
    sourceUrl: backendRow.source_url,
    verifiedBy: backendRow.verified_by,
    verifiedAt: backendRow.verified_at,
    localDraft: false,
  })
})

test('normalizes pending, rejected and unknown statuses safely', () => {
  assert.equal(adaptBackendOpportunity({ status: 'pending' }).status, 'en_attente')
  assert.equal(adaptBackendOpportunity({ status: 'rejected' }).status, 'refuse')
  assert.equal(adaptBackendOpportunity({ status: 'something_else' }).status, 'inconnu')
})

test('adapter does not bypass the trusted-backend publication gate', () => {
  const adapted = adaptBackendOpportunity(backendRow)
  assert.equal(isPubliclyVerifiedOpportunity(adapted), false)
  assert.equal(isPubliclyVerifiedOpportunity(adapted, { backendConnected: true }), true)
  const localDraft = adaptBackendOpportunity({ ...backendRow, localDraft: true })
  assert.equal(isPubliclyVerifiedOpportunity(localDraft, { backendConnected: true }), false)
})

test('invalid inputs and invalid collections fail closed', () => {
  assert.equal(adaptBackendOpportunity(null), null)
  assert.equal(adaptBackendOpportunity([]), null)
  assert.deepEqual(adaptBackendOpportunities(null), [])
  assert.deepEqual(adaptBackendOpportunities([backendRow, null]).length, 1)
})

test('missing verification evidence remains non-public after adaptation', () => {
  const adapted = adaptBackendOpportunity({
    ...backendRow,
    verified_by: null,
    verified_at: null,
    source_url: null,
  })
  assert.equal(isPubliclyVerifiedOpportunity(adapted, { backendConnected: true }), false)
})
