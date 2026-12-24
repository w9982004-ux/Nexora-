import test from 'node:test'
import assert from 'node:assert/strict'
import { PROFILE_GOALS, validateSimpleProfile } from '../src/simpleProfile.js'

const provinces = ['Kinshasa', 'Nord-Kivu']
const valid = { displayName: '  Amina  ', province: 'Kinshasa', city: 'Kinshasa', institution: '', study: 'Gestion', goal: 'Stage' }

test('accepte un profil court sans établissement et nettoie les espaces', () => {
  const { profile, errors } = validateSimpleProfile(valid, provinces)
  assert.deepEqual(errors, {})
  assert.deepEqual(profile, { displayName: 'Amina', province: 'Kinshasa', city: 'Kinshasa', institution: '', study: 'Gestion', goal: 'Stage' })
})

test('ne contient aucun champ CV, document ou téléphone', () => {
  const { profile } = validateSimpleProfile({ ...valid, cv: 'cv.pdf', phone: '0812345678' }, provinces)
  assert.deepEqual(Object.keys(profile).sort(), ['city', 'displayName', 'goal', 'institution', 'province', 'study'])
})

test('signale les champs obligatoires manquants', () => {
  const { profile, errors } = validateSimpleProfile({}, provinces)
  assert.equal(profile, null)
  assert.deepEqual(Object.keys(errors).sort(), ['city', 'displayName', 'goal', 'province', 'study'])
})

test('refuse une province ou un objectif hors liste', () => {
  const { errors } = validateSimpleProfile({ ...valid, province: 'Paris', goal: 'CV complet' }, provinces)
  assert.ok(errors.province)
  assert.ok(errors.goal)
})

test('refuse un numéro de téléphone dans un champ du profil', () => {
  const { profile, errors } = validateSimpleProfile({ ...valid, displayName: 'Amina 0812345678' }, provinces)
  assert.equal(profile, null)
  assert.match(errors.displayName, /téléphone/)
})

test('limite la longueur des champs', () => {
  const { errors } = validateSimpleProfile({ ...valid, institution: 'x'.repeat(81) }, provinces)
  assert.ok(errors.institution)
  assert.ok(PROFILE_GOALS.includes('Bourse'))
})
