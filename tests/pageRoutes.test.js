import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_PAGE, PAGE_ROUTES, pageHash, readPageFromHash, resolveHash } from '../src/pageRoutes.js'

test('chaque page a un fragment unique et réversible', () => {
  const slugs = PAGE_ROUTES.map((route) => route.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const { page } of PAGE_ROUTES) assert.equal(readPageFromHash(pageHash(page)), page)
})

test('un fragment vide ouvre la page Découvrir', () => {
  assert.equal(readPageFromHash(''), DEFAULT_PAGE)
  assert.equal(readPageFromHash('#'), DEFAULT_PAGE)
  assert.equal(pageHash('Découvrir'), '')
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
