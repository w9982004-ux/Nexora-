import test from 'node:test'
import assert from 'node:assert/strict'
import { filterStudentProfiles } from '../src/studentDirectory.js'

const profiles = [
  { id: 1, name: 'Amina — profil exemple', city: 'Kinshasa', province: 'Kinshasa', institution: 'Université Démo de Kinshasa', study: 'Gestion', goal: 'Recherche un stage administratif.' },
  { id: 2, name: 'David — profil exemple', city: 'Goma', province: 'Nord-Kivu', institution: 'Campus Démo du Kivu', study: 'Informatique', goal: 'Souhaite découvrir le support informatique.' },
  { id: 3, name: 'Grâce — profil exemple', city: 'Matadi', province: 'Kongo-Central', institution: 'Académie Démo du Kongo', study: 'Communication', goal: 'Intéressée par les missions créatives.' },
]

test('returns every profile when no filters are selected', () => {
  assert.deepEqual(filterStudentProfiles(profiles).map((item) => item.id), [1, 2, 3])
})

test('searches across institution, study domain, city and goal without case sensitivity', () => {
  assert.deepEqual(filterStudentProfiles(profiles, { query: '  INFORMATIQUE ' }).map((item) => item.id), [2])
  assert.deepEqual(filterStudentProfiles(profiles, { query: 'matadi' }).map((item) => item.id), [3])
  assert.deepEqual(filterStudentProfiles(profiles, { query: 'stage administratif' }).map((item) => item.id), [1])
})

test('combines province, city and institution filters', () => {
  assert.deepEqual(filterStudentProfiles(profiles, {
    province: 'Nord-Kivu',
    city: 'Goma',
    institution: 'Campus Démo du Kivu',
  }).map((item) => item.id), [2])
})

test('returns an empty list when the selected filters do not match', () => {
  assert.deepEqual(filterStudentProfiles(profiles, { province: 'Kinshasa', city: 'Goma' }), [])
})

test('trims the search query and keeps the original profile records', () => {
  const result = filterStudentProfiles(profiles, { query: '  grâce  ' })
  assert.equal(result[0], profiles[2])
})
