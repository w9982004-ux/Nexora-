import test from 'node:test'
import assert from 'node:assert/strict'
import { PROFILE_GOALS, validateSimpleProfile } from '../src/simpleProfile.js'

const provinces = ['Kinshasa', 'Nord-Kivu']
const valid = { displayName: '  Amina  ', province: 'Kinshasa', city: 'Kinshasa', institution: '', study: 'Gestion', goal: 'Stage' }

test('accepte un profil court sans établissement et nettoie les espaces', () => {
  const { profile, errors } = validateSimpleProfile(valid, provinces)
  assert.deepEqual(errors, {})
  assert.deepEqual(profile, { displayName: 'Amina', province: 'Kinshasa', city: 'Kinshasa', institution: '', study: 'Gestion', goal: 'Stage', bio: '', situation: '', skills: '', visibility: 'prive', showCity: false, showInstitution: false })
})

test('ne contient aucun champ CV, document ou téléphone', () => {
  const { profile } = validateSimpleProfile({ ...valid, cv: 'cv.pdf', phone: '0812345678' }, provinces)
  assert.deepEqual(Object.keys(profile).sort(), ['bio', 'city', 'displayName', 'goal', 'institution', 'province', 'showCity', 'showInstitution', 'situation', 'skills', 'study', 'visibility'])
  assert.ok(!Object.keys(profile).some((key) => /cv|document|phone|tel|email/i.test(key)))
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

import { PROFILE_SITUATIONS, profileCompleteness, publicProfileView } from '../src/simpleProfile.js'

test('champs facultatifs : présentation, situation, compétences', () => {
  const { profile } = validateSimpleProfile({ ...valid, bio: ' Étudiante  en gestion. ', situation: 'Étudiant(e)', skills: 'Excel, rédaction' }, provinces)
  assert.equal(profile.bio, 'Étudiante en gestion.')
  assert.ok(PROFILE_SITUATIONS.includes(profile.situation))
  assert.ok(validateSimpleProfile({ ...valid, situation: 'Directeur général' }, provinces).errors.situation)
  assert.ok(validateSimpleProfile({ ...valid, bio: 'x'.repeat(281) }, provinces).errors.bio)
  assert.ok(validateSimpleProfile({ ...valid, bio: 'Appelle-moi au 0812345678' }, provinces).errors.bio)
})

test('visibilité : privé par défaut, ville et établissement masqués par défaut', () => {
  const { profile } = validateSimpleProfile({ ...valid, institution: 'Université démo' }, provinces)
  assert.equal(publicProfileView(profile), null)
  const pub = validateSimpleProfile({ ...valid, institution: 'Université démo', visibility: 'public' }, provinces).profile
  assert.deepEqual([publicProfileView(pub).location, publicProfileView(pub).institution], ['Kinshasa', ''])
  const full = validateSimpleProfile({ ...valid, institution: 'Université démo', visibility: 'public', showCity: 'on', showInstitution: 'on' }, provinces).profile
  assert.deepEqual([publicProfileView(full).location, publicProfileView(full).institution], ['Kinshasa, Kinshasa', 'Université démo'])
  const members = validateSimpleProfile({ ...valid, visibility: 'membres' }, provinces).profile
  assert.equal(publicProfileView(members, 'public'), null)
  assert.ok(publicProfileView(members, 'membre'))
  assert.ok(validateSimpleProfile({ ...valid, visibility: 'tout le monde' }, provinces).errors.visibility)
  const corruptedVisibility = { ...members, visibility: 'unexpected-value' }
  assert.equal(publicProfileView(corruptedVisibility, 'membre'), null, 'une visibilité inconnue doit rester privée')
})

test('la vue publique ne contient aucune coordonnée', () => {
  const { profile } = validateSimpleProfile({ ...valid, visibility: 'public' }, provinces)
  assert.ok(!Object.keys(publicProfileView(profile)).some((key) => /phone|tel|email|contact/i.test(key)))
})

test('la vue publique masque aussi les numéros présents dans d’anciennes données', () => {
  const legacy = { ...validateSimpleProfile({ ...valid, visibility: 'public', showCity: true }, provinces).profile,
    displayName: 'Amina 0812345678',
    city: 'Kinshasa 0998765432',
    bio: 'Contact 0811223344',
    skills: 'Excel 0811223344',
  }
  const view = publicProfileView(legacy)
  for (const value of Object.values(view)) assert.doesNotMatch(value, /\\d{8,}/)
  assert.match(view.displayName, /numéro masqué/)
  assert.match(view.location, /numéro masqué/)
})

test('complétude indicative', () => {
  const { profile } = validateSimpleProfile(valid, provinces)
  assert.equal(profileCompleteness(profile), 56)
  assert.equal(profileCompleteness(null), 0)
})
