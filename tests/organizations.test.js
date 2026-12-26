import test from 'node:test'
import assert from 'node:assert/strict'
import { ACCOUNT_KINDS, ORGANIZATION_TYPES, VERIFICATION_STATES, displayedVerification, filterOrganizations, publicationsForOrganization, validateOrganizationProfile } from '../src/organizations.js'
import { PROVINCE_NAMES } from '../src/drcGeography.js'

const valid = { name: 'Association Démo Test', type: 'association', description: 'Association fictive qui accompagne les jeunes dans leurs projets.', province: 'Kinshasa', city: 'Kinshasa', domain: 'Accompagnement', publicInfo: 'Permanence le samedi matin.' }

test('cinq types de structures, deux types de comptes et quatre statuts de vérification', () => {
  assert.deepEqual(ORGANIZATION_TYPES.map((t) => t.id), ['universite', 'entreprise', 'association', 'organisation', 'formation'])
  assert.deepEqual(ACCOUNT_KINDS.map((k) => k.id), ['personnel', 'organisation'])
  assert.deepEqual(VERIFICATION_STATES.map((s) => s.label), ['Non vérifié', 'Vérification en attente', 'Vérifié', 'Vérification refusée'])
})

test('« Vérifié » n’est jamais affiché sans confirmation d’un serveur connecté', () => {
  const claimed = { verification: { status: 'verifie' } }
  const serverConfirmed = { verification: { status: 'verifie', confirmedBy: 'serveur' } }
  assert.equal(displayedVerification(claimed), 'non_verifie')
  assert.equal(displayedVerification(claimed, { backendConnected: true }), 'non_verifie')
  assert.equal(displayedVerification(serverConfirmed), 'non_verifie', 'sans backend, même une confirmation prétendue est ignorée')
  assert.equal(displayedVerification(serverConfirmed, { backendConnected: true }), 'verifie')
  assert.equal(displayedVerification({ verification: { status: 'en_attente' } }), 'en_attente')
  assert.equal(displayedVerification({ verification: { status: 'refuse' } }), 'refuse')
  assert.equal(displayedVerification({ verification: { status: 'n’importe quoi' } }), 'non_verifie')
  assert.equal(displayedVerification(null), 'non_verifie')
})

test('un profil d’organisation valide est toujours créé « Non vérifié »', () => {
  const { organization, errors } = validateOrganizationProfile({ ...valid, verification: { status: 'verifie', confirmedBy: 'serveur' } }, PROVINCE_NAMES)
  assert.deepEqual(errors, {})
  assert.equal(organization.verification.status, 'non_verifie')
  assert.equal(organization.verification.confirmedBy, undefined)
})

test('champs obligatoires, type, province et numéros refusés', () => {
  const empty = validateOrganizationProfile({}, PROVINCE_NAMES)
  assert.equal(empty.organization, null)
  for (const key of ['name', 'type', 'description', 'province', 'city', 'domain']) assert.ok(empty.errors[key], key)
  assert.equal(empty.errors.publicInfo, undefined)
  const phone = validateOrganizationProfile({ ...valid, publicInfo: 'Appelez le +243 812 345 678' }, PROVINCE_NAMES)
  assert.match(phone.errors.publicInfo, /numéro/)
  const cityPhone = validateOrganizationProfile({ ...valid, city: 'Kinshasa 0812345678' }, PROVINCE_NAMES)
  assert.match(cityPhone.errors.city, /numéro/)
  assert.ok(validateOrganizationProfile({ ...valid, province: 'Paris' }, PROVINCE_NAMES).errors.province)
  assert.ok(validateOrganizationProfile({ ...valid, type: 'admin' }, PROVINCE_NAMES).errors.type)
})

test('annuaire filtré par mots-clés sans accents, type et statut affiché', () => {
  const list = [
    { ...valid, verification: { status: 'en_attente' } },
    { ...valid, name: 'Université Démo Test', type: 'universite', domain: 'Études supérieures', verification: { status: 'verifie' } },
  ]
  assert.equal(filterOrganizations(list, { query: 'universite' }).length, 1)
  assert.equal(filterOrganizations(list, { type: 'association' }).length, 1)
  assert.equal(filterOrganizations(list, { verification: 'verifie' }).length, 0, 'un « vérifié » non confirmé n’est pas compté comme vérifié')
  assert.equal(filterOrganizations(list, { verification: 'non_verifie' }).length, 1)
})

test('publications associées par nom exact', () => {
  const items = [{ organization: 'Association Démo Test' }, { organization: 'Autre' }]
  assert.equal(publicationsForOrganization(valid, items).length, 1)
  assert.deepEqual(publicationsForOrganization(null, items), [])
})
