import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_ACTIVITY, recordActivity } from '../src/activity.js'

test('enregistre les activités récentes, plus récente en tête, avec limite', () => {
  let list = recordActivity([], 'Profil créé', 'Mon profil', '2026-12-25T10:00:00Z')
  list = recordActivity(list, '  Favori ajouté ', 'Favoris')
  assert.deepEqual(list.map((a) => a.text), ['Favori ajouté', 'Profil créé'])
  assert.equal(recordActivity(list, '  '), list)
  for (let i = 0; i < MAX_ACTIVITY + 3; i += 1) list = recordActivity(list, `a${i}`)
  assert.equal(list.length, MAX_ACTIVITY)
})
