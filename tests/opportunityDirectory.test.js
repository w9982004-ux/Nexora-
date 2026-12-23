import test from 'node:test'
import assert from 'node:assert/strict'
import { filterOpportunityListings } from '../src/opportunityDirectory.js'

const listings = [
  { id: 1, type: 'Emploi', title: 'Assistant administratif', organization: 'Kivu Innovation Hub', location: 'Gombe, Kinshasa', province: 'Kinshasa', city: 'Kinshasa', description: 'Stage administratif à temps partiel.' },
  { id: 2, type: 'Université', title: 'Bourse d’excellence', organization: 'Programme Avenir RDC', location: 'Candidature nationale', province: null, city: null, description: 'Accompagnement des étudiants.' },
  { id: 3, type: 'Emploi', title: 'Stage en communication', organization: 'Studio Démo Mosaïque', location: 'Lingwala, Kinshasa', province: 'Kinshasa', city: 'Kinshasa', description: 'Projets créatifs et communication digitale.' },
  { id: 4, type: 'Emploi', title: 'Assistant en classement', organization: 'Bureau Démo Horizon', location: 'Matadi, Kongo Central', province: 'Kongo-Central', city: 'Matadi', description: 'Mission administrative.' },
]

test('returns every listing when no filters are selected', () => {
  assert.deepEqual(filterOpportunityListings(listings).map((item) => item.id), [1, 2, 3, 4])
})

test('filters by category while Tout keeps every category', () => {
  assert.deepEqual(filterOpportunityListings(listings, { category: 'Emploi' }).map((item) => item.id), [1, 3, 4])
  assert.deepEqual(filterOpportunityListings(listings, { category: 'Tout' }).map((item) => item.id), [1, 2, 3, 4])
})

test('searches title, organization, location and description case-insensitively', () => {
  assert.deepEqual(filterOpportunityListings(listings, { query: '  MOSAÏQUE ' }).map((item) => item.id), [3])
  assert.deepEqual(filterOpportunityListings(listings, { query: 'matadi' }).map((item) => item.id), [4])
  assert.deepEqual(filterOpportunityListings(listings, { query: 'temps partiel' }).map((item) => item.id), [1])
})

test('combines category, province and city filters', () => {
  assert.deepEqual(filterOpportunityListings(listings, {
    category: 'Emploi',
    province: 'Kinshasa',
    city: 'Kinshasa',
  }).map((item) => item.id), [1, 3])
})

test('keeps national listings without a province when no location filter is active', () => {
  assert.deepEqual(filterOpportunityListings(listings, { category: 'Université' }).map((item) => item.id), [2])
  assert.deepEqual(filterOpportunityListings(listings, { province: 'Kinshasa' }).map((item) => item.id), [1, 3])
})

test('returns an empty array for conflicting filters and preserves original records', () => {
  assert.deepEqual(filterOpportunityListings(listings, { province: 'Kinshasa', city: 'Matadi' }), [])
  assert.equal(filterOpportunityListings(listings, { query: 'assistant administratif' })[0], listings[0])
})
