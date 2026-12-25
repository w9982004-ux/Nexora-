import test from 'node:test'
import assert from 'node:assert/strict'
import { filterUniversityDirectory } from '../src/universityDirectory.js'

const universities = [
  { id: 1, name: 'Université Démo de Kinshasa', city: 'Kinshasa', province: 'Kinshasa', domain: 'Sciences & gestion' },
  { id: 2, name: 'Institut Démo du Numérique', city: 'Kinshasa', province: 'Kinshasa', domain: 'Informatique & numérique' },
  { id: 3, name: 'Académie Démo du Kongo', city: 'Matadi', province: 'Kongo-Central', domain: 'Économie & administration' },
  { id: 4, name: 'Institut Démo du Lualaba', city: 'Kolwezi', province: 'Lualaba', domain: 'Sciences appliquées' },
]

test('returns all universities without filters', () => {
  assert.deepEqual(filterUniversityDirectory(universities).map((item) => item.id), [1, 2, 3, 4])
})

test('searches names, cities, provinces and domains without case sensitivity', () => {
  assert.deepEqual(filterUniversityDirectory(universities, { query: '  NUMÉRIQUE ' }).map((item) => item.id), [2])
  assert.deepEqual(filterUniversityDirectory(universities, { query: 'matadi' }).map((item) => item.id), [3])
  assert.deepEqual(filterUniversityDirectory(universities, { query: 'sciences' }).map((item) => item.id), [1, 4])
})

test('filters by province and city together', () => {
  assert.deepEqual(filterUniversityDirectory(universities, { province: 'Kinshasa', city: 'Kinshasa' }).map((item) => item.id), [1, 2])
  assert.deepEqual(filterUniversityDirectory(universities, { province: 'Lualaba', city: 'Kolwezi' }).map((item) => item.id), [4])
})

test('returns no results for conflicting location filters', () => {
  assert.deepEqual(filterUniversityDirectory(universities, { province: 'Kinshasa', city: 'Matadi' }), [])
})

test('preserves original university records', () => {
  assert.equal(filterUniversityDirectory(universities, { query: 'académie' })[0], universities[2])
})

test('la recherche d’établissement ignore les accents', async () => {
  const { filterUniversityDirectory } = await import('../src/universityDirectory.js')
  const list = [{ name: 'Université Démo', city: 'Goma', province: 'Nord-Kivu', domain: 'Économie' }]
  assert.equal(filterUniversityDirectory(list, { query: 'universite demo economie' }).length, 1)
})
