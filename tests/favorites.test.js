import test from 'node:test'
import assert from 'node:assert/strict'
import { addFavorite, favoriteIds, isFavorite, removeFavorite, toggleFavorite } from '../src/favorites.js'

test('ajoute sans doublon et retire', () => {
  let list = addFavorite([], 3, '2026-12-25T10:00:00Z')
  const same = addFavorite(list, 3, '2026-12-25T11:00:00Z')
  assert.equal(same, list)
  list = addFavorite(list, 5, '2026-12-25T12:00:00Z')
  assert.deepEqual(favoriteIds(list), [5, 3])
  assert.equal(isFavorite(list, 3), true)
  list = removeFavorite(list, 3)
  assert.deepEqual(favoriteIds(list), [5])
  assert.equal(removeFavorite(list, 99), list)
})

test('bascule et refuse un identifiant invalide', () => {
  let list = toggleFavorite([], 1, '2026-12-25T10:00:00Z')
  assert.equal(list.length, 1)
  list = toggleFavorite(list, 1)
  assert.equal(list.length, 0)
  assert.equal(addFavorite([], Number.NaN).length, 0)
})
