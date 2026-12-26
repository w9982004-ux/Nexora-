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
  assert.equal(addFavorite([], 2, 'date invalide').length, 0)
  assert.equal(addFavorite([], 0).length, 0)
})

test('restaure uniquement les favoris valides et sans doublons', async () => {
  const { readFavorites } = await import('../src/favorites.js')
  const storage = { getItem: () => JSON.stringify([
    { opportunityId: 2, savedAt: '2026-12-25T09:00:00Z' },
    { opportunityId: 2, savedAt: '2026-12-25T08:00:00Z' },
    { opportunityId: -1, savedAt: '2026-12-25T10:00:00Z' },
    { opportunityId: 3, savedAt: 'date invalide' },
    null,
  ]) }
  assert.deepEqual(readFavorites(storage), [{ opportunityId: 2, savedAt: '2026-12-25T09:00:00Z' }])
})

test('sauvegarde et gère un stockage indisponible', async () => {
  const { readFavorites, writeFavorites } = await import('../src/favorites.js')
  let value = null
  const storage = { getItem: () => value, setItem: (_key, next) => { value = next } }
  const list = [{ opportunityId: 8, savedAt: '2026-12-26T10:00:00Z' }]
  assert.equal(writeFavorites(storage, list), true)
  assert.deepEqual(readFavorites(storage), list)
  assert.equal(readFavorites({ getItem: () => '{broken json' }).length, 0)
  assert.equal(writeFavorites({ setItem: () => { throw new Error('blocked') } }, list), false)
  assert.equal(writeFavorites({}, list), false)
  assert.equal(writeFavorites(null, list), false)
})
