import test from 'node:test'
import assert from 'node:assert/strict'
import { PUBLICATION_TYPES, getPublicationType, isValidPublicationType, typesForCategory, typesForPage } from '../src/publicationTypes.js'
import { OPPORTUNITY_CATEGORIES } from '../src/opportunityTaxonomy.js'
import { PAGE_ROUTES } from '../src/pageRoutes.js'

test('onze types de publication, chacun rattaché à une catégorie et à une page existantes', () => {
  assert.deepEqual(PUBLICATION_TYPES.map(({ id }) => id), [
    'emploi', 'stage', 'bourse', 'formation', 'universitaire', 'service', 'vente', 'location', 'partenariat', 'projet', 'evenement',
  ])
  const categories = new Set(OPPORTUNITY_CATEGORIES.map(({ id }) => id))
  const pages = new Set(PAGE_ROUTES.map(({ page }) => page))
  for (const type of PUBLICATION_TYPES) {
    assert.ok(categories.has(type.category), type.id)
    assert.ok(pages.has(type.page), type.id)
  }
})

test('regroupe les types par page et par catégorie', () => {
  assert.deepEqual(typesForPage('Emplois et stages'), ['emploi', 'stage'])
  assert.deepEqual(typesForPage('Services et ventes'), ['service', 'vente'])
  assert.deepEqual(typesForPage('Partenariats et projets'), ['partenariat', 'projet'])
  assert.deepEqual(typesForCategory('etudes'), ['stage', 'bourse', 'formation', 'universitaire'])
  assert.deepEqual(typesForPage('Messages'), [])
})

test('valide les identifiants de type', () => {
  assert.equal(isValidPublicationType('location'), true)
  assert.equal(isValidPublicationType('Location'), false)
  assert.equal(isValidPublicationType(undefined), false)
  assert.equal(getPublicationType('vente')?.label, 'Vente')
  assert.equal(getPublicationType('inconnu'), null)
})
