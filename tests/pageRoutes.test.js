import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_PAGE, PAGE_ROUTES, canonicalPage, pageHash, readPageFromHash, resolveHash } from '../src/pageRoutes.js'

test('chaque page a un fragment unique et réversible', () => {
  const slugs = PAGE_ROUTES.map((route) => route.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const { page } of PAGE_ROUTES) assert.equal(readPageFromHash(pageHash(page)), page)
})

test('un fragment vide ouvre la page Accueil', () => {
  assert.equal(DEFAULT_PAGE, 'Accueil')
  assert.equal(readPageFromHash(''), 'Accueil')
  assert.equal(readPageFromHash('#'), 'Accueil')
  assert.equal(pageHash('Accueil'), '')
  assert.equal(pageHash('Découvrir'), '#decouvrir')
})

test('expose toutes les pages complémentaires avec une adresse propre', () => {
  const expected = {
    'Emplois et stages': '#emplois',
    'Universités et formations': '#universites',
    Bourses: '#bourses',
    'Services et ventes': '#services-ventes',
    Locations: '#locations',
    'Partenariats et projets': '#partenariats-projets',
    Événements: '#evenements',
    'Aide et FAQ': '#aide',
    Contact: '#contact',
    'Conditions d’utilisation': '#conditions',
    'Politique de confidentialité': '#confidentialite',
  }
  for (const [page, hash] of Object.entries(expected)) {
    assert.equal(pageHash(page), hash)
    assert.equal(readPageFromHash(hash), page)
  }
})

test('les anciens noms de pages restent reconnus', () => {
  assert.equal(canonicalPage('Emplois & offres'), 'Emplois et stages')
  assert.equal(pageHash('Universités'), '#universites')
  assert.equal(pageHash('Centre d’aide'), '#aide')
  assert.equal(canonicalPage('Messages'), 'Messages')
})

test('construit les fragments attendus', () => {
  assert.equal(pageHash('Messages'), '#messages')
  assert.equal(pageHash('Mon profil'), '#profil')
  assert.equal(pageHash('Centre d’aide'), '#aide')
})

test('refuse une page inconnue', () => {
  assert.throws(() => pageHash('Résultats'), TypeError)
  assert.equal(readPageFromHash('#inconnu'), null)
  assert.equal(readPageFromHash(42), null)
})

test('distingue pages, fiches valides, fiches introuvables et fragments inconnus', () => {
  assert.deepEqual(resolveHash('#favoris', [1, 2]), { kind: 'page', page: 'Favoris' })
  assert.deepEqual(resolveHash('#opportunite/2', [1, 2]), { kind: 'opportunity', id: 2 })
  assert.deepEqual(resolveHash('#opportunite/99', [1, 2]), { kind: 'opportunity', id: null })
  assert.deepEqual(resolveHash('#opportunite/abc', [1, 2]), { kind: 'opportunity', id: null })
  assert.deepEqual(resolveHash('#autre', [1, 2]), { kind: 'unknown' })
})

test('adresses des organisations et de l’administration', async () => {
  const { resolveHash, organizationHash, pageHash } = await import('../src/pageRoutes.js')
  assert.equal(pageHash('Organisations'), '#organisations')
  assert.equal(pageHash('Administration'), '#administration')
  assert.equal(organizationHash(3), '#organisation/3')
  assert.deepEqual(resolveHash('#organisation/3', [], [1, 3]), { kind: 'organization', id: 3 })
  assert.deepEqual(resolveHash('#organisation/9', [], [1, 3]), { kind: 'organization', id: null })
  assert.deepEqual(resolveHash('#organisation/abc', [], [1]), { kind: 'organization', id: null })
  assert.deepEqual(resolveHash('#organisation/1', []), { kind: 'organization', id: null })
  assert.throws(() => organizationHash(0))
})
