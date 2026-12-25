import test from 'node:test'
import assert from 'node:assert/strict'
import {
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_DIRECTIONS,
  filterByOpportunityScope,
  isValidOpportunityCategory,
  isValidOpportunityDirection,
} from '../src/opportunityTaxonomy.js'

test('NEXORA exposes the eight initial opportunity categories', () => {
  assert.deepEqual(OPPORTUNITY_CATEGORIES.map(({ id }) => id), [
    'emploi', 'service', 'vente', 'location', 'partenariat', 'projet', 'evenement', 'etudes',
  ])
  assert.ok(OPPORTUNITY_CATEGORIES.every(({ label, subcategories }) => label && subcategories.length > 0))
})

test('NEXORA supports both propose and search directions', () => {
  assert.deepEqual(OPPORTUNITY_DIRECTIONS.map(({ id }) => id), ['propose', 'search'])
  assert.equal(isValidOpportunityDirection('propose'), true)
  assert.equal(isValidOpportunityDirection('search'), true)
  assert.equal(isValidOpportunityDirection('sell'), false)
})

test('category validation rejects unknown values', () => {
  assert.equal(isValidOpportunityCategory('emploi'), true)
  assert.equal(isValidOpportunityCategory('location'), true)
  assert.equal(isValidOpportunityCategory('unknown'), false)
  assert.equal(isValidOpportunityCategory(null), false)
})

test('scope filtering combines category and direction without mutating input', () => {
  const items = [
    { id: 1, category: 'emploi', direction: 'search' },
    { id: 2, category: 'emploi', direction: 'propose' },
    { id: 3, category: 'service', direction: 'search' },
  ]
  const result = filterByOpportunityScope(items, { category: 'emploi', direction: 'search' })
  assert.deepEqual(result, [items[0]])
  assert.equal(items.length, 3)
  assert.equal(filterByOpportunityScope(items).length, 3)
})
