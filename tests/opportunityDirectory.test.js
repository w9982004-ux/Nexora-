import test from 'node:test'
import assert from 'node:assert/strict'
import { filterOpportunityListings } from '../src/opportunityDirectory.js'

const listings = [
  { id: 1, status: 'publie', type: 'Emploi', title: 'Assistant administratif', organization: 'Kivu Innovation Hub', location: 'Gombe, Kinshasa', province: 'Kinshasa', city: 'Kinshasa', description: 'Stage administratif à temps partiel.' },
  { id: 2, status: 'publie', type: 'Université', title: 'Bourse d’excellence', organization: 'Programme Avenir RDC', location: 'Candidature nationale', province: null, city: null, description: 'Accompagnement des étudiants.' },
  { id: 3, status: 'publie', type: 'Emploi', title: 'Stage en communication', organization: 'Studio Démo Mosaïque', location: 'Lingwala, Kinshasa', province: 'Kinshasa', city: 'Kinshasa', description: 'Projets créatifs et communication digitale.' },
  { id: 4, status: 'publie', type: 'Emploi', title: 'Assistant en classement', organization: 'Bureau Démo Horizon', location: 'Matadi, Kongo Central', province: 'Kongo-Central', city: 'Matadi', description: 'Mission administrative.' },
]

test('returns every listing when no filters are selected', () => {
  assert.deepEqual(filterOpportunityListings(listings).map((item) => item.id), [1, 2, 3, 4])
})

test('filters by category while Tout keeps every category', () => {
  assert.deepEqual(filterOpportunityListings(listings, { category: 'Emploi' }).map((item) => item.id), [1, 3, 4])
  assert.deepEqual(filterOpportunityListings(listings, { category: 'Tout' }).map((item) => item.id), [1, 2, 3, 4])
})

test('searches title, organization, location and description case-insensitively', () => {
  assert.deepEqual(filterOpportunityListings(listings, { query: '  MOSAÏQUE ' }).map((item) => item.id), [3])
  assert.deepEqual(filterOpportunityListings(listings, { query: 'matadi' }).map((item) => item.id), [4])
  assert.deepEqual(filterOpportunityListings(listings, { query: 'temps partiel' }).map((item) => item.id), [1])
})

test('combines category, province and city filters', () => {
  assert.deepEqual(filterOpportunityListings(listings, {
    category: 'Emploi',
    province: 'Kinshasa',
    city: 'Kinshasa',
  }).map((item) => item.id), [1, 3])
})

test('keeps national listings without a province when no location filter is active', () => {
  assert.deepEqual(filterOpportunityListings(listings, { category: 'Université' }).map((item) => item.id), [2])
  assert.deepEqual(filterOpportunityListings(listings, { province: 'Kinshasa' }).map((item) => item.id), [1, 3])
})

test('returns an empty array for conflicting filters and preserves original records', () => {
  assert.deepEqual(filterOpportunityListings(listings, { province: 'Kinshasa', city: 'Matadi' }), [])
  assert.equal(filterOpportunityListings(listings, { query: 'assistant administratif' })[0], listings[0])
})

const taggedListings = [
  { id: 1, status: 'publie', type: 'Emploi', tag: 'Temps partiel', title: 'Assistant administratif', organization: 'Hub', location: 'Kinshasa', province: 'Kinshasa', city: 'Kinshasa', description: 'Mission.' },
  { id: 2, status: 'publie', type: 'Université', tag: 'Bourse', title: 'Programme d’excellence', organization: 'Avenir', location: 'National', province: null, city: null, description: 'Accompagnement.' },
  { id: 3, status: 'publie', type: 'Emploi', tag: 'Stage', title: 'Communication digitale', organization: 'Studio', location: 'Goma', province: 'Nord-Kivu', city: 'Goma', description: 'Projets créatifs.' },
]

test('finds a listing by its tag or category label', () => {
  assert.deepEqual(filterOpportunityListings(taggedListings, { query: 'bourse' }).map((item) => item.id), [2])
  assert.deepEqual(filterOpportunityListings(taggedListings, { query: 'stage' }).map((item) => item.id), [3])
  assert.deepEqual(filterOpportunityListings(taggedListings, { query: 'université' }).map((item) => item.id), [2])
})

test('filters by tag and combines it with category and location', () => {
  assert.deepEqual(filterOpportunityListings(taggedListings, { tag: 'Stage' }).map((item) => item.id), [3])
  assert.deepEqual(filterOpportunityListings(taggedListings, { tag: 'Tout', category: 'Emploi' }).map((item) => item.id), [1, 3])
  assert.deepEqual(filterOpportunityListings(taggedListings, { tag: 'Stage', province: 'Kinshasa' }), [])
})

test('does not match the text “undefined” when a field is missing', () => {
  assert.deepEqual(filterOpportunityListings(listings, { query: 'undefined' }), [])
})


test('search ignores accents in French words and locations', () => {
  assert.deepEqual(filterOpportunityListings(listings, { query: 'universite' }).map((item) => item.id), [2])
  assert.deepEqual(filterOpportunityListings(listings, { query: 'KONGO CENTRAL' }).map((item) => item.id), [4])
})

test('search covers explicit province and city fields', () => {
  const withProvince = [{ ...listings[0], province: 'Nord-Kivu', city: 'Goma' }]
  assert.deepEqual(filterOpportunityListings(withProvince, { query: 'nord-kivu' }).map((item) => item.id), [1])
  assert.deepEqual(filterOpportunityListings(withProvince, { query: 'goma' }).map((item) => item.id), [1])
})

const kindListings = [
  { id: 1, status: 'publie', kind: 'emploi', type: 'Emploi', title: 'Vendeur en boutique', organization: 'Démo', location: 'Goma', province: 'Nord-Kivu', city: 'Goma', description: 'Temps partiel.' },
  { id: 2, status: 'publie', kind: 'stage', type: 'Stage', title: 'Stage comptable', organization: 'Démo', location: 'Bukavu', province: 'Sud-Kivu', city: 'Bukavu', description: 'Trois mois.' },
  { id: 3, status: 'publie', kind: 'vente', type: 'Vente', title: 'Téléphone d’occasion', organization: 'Démo', location: 'Goma', province: 'Nord-Kivu', city: 'Goma', description: 'Bon état.' },
]

test('filters a page by its list of publication types', () => {
  assert.deepEqual(filterOpportunityListings(kindListings, { kinds: ['emploi', 'stage'] }).map((item) => item.id), [1, 2])
  assert.deepEqual(filterOpportunityListings(kindListings, { kinds: ['emploi', 'stage'], kind: 'stage' }).map((item) => item.id), [2])
  assert.deepEqual(filterOpportunityListings(kindListings, { kinds: [] }).map((item) => item.id), [1, 2, 3])
  assert.deepEqual(filterOpportunityListings(kindListings, { kinds: ['emploi', 'stage'], province: 'Nord-Kivu' }).map((item) => item.id), [1])
})

test('every query word must match, in any order', () => {
  assert.deepEqual(filterOpportunityListings(kindListings, { query: 'goma vendeur' }).map((item) => item.id), [1])
  assert.deepEqual(filterOpportunityListings(kindListings, { query: 'vendeur bukavu' }), [])
})

import { listingInstitutions } from '../src/opportunityDirectory.js'


test('refuse les annonces sans statut explicite ou avec un statut inconnu', () => {
  const unverified = [{ ...listings[0], status: undefined }, { ...listings[1], status: 'verified-by-user' }]
  assert.deepEqual(filterOpportunityListings(unverified), [])
})

const combo = [
  { id: 1, kind: 'stage', category: 'etudes', type: 'Stage', title: 'Stage en comptabilité', organization: 'Démo A', location: 'Goma', province: 'Nord-Kivu', city: 'Goma', institution: 'Campus Démo du Kivu', description: 'Exemple', tag: 'Stage', status: 'publie', deadline: null },
  { id: 2, kind: 'bourse', category: 'etudes', type: 'Bourse', title: 'Bourse de master', organization: 'Démo B', location: 'Goma', province: 'Nord-Kivu', city: 'Goma', institution: null, description: 'Exemple', tag: 'Bourse', status: 'publie', deadline: '2026-11-30' },
  { id: 3, kind: 'vente', category: 'vente', type: 'Vente', title: 'Téléphone', organization: 'Démo C', location: 'Bukavu', province: 'Sud-Kivu', city: 'Bukavu', institution: null, description: 'Exemple', tag: 'Électronique', status: 'publie', deadline: null, fields: { Prix: '100 USD' } },
  { id: 4, kind: 'stage', category: 'etudes', type: 'Stage', title: 'Stage brouillon', organization: 'Démo D', location: 'Goma', province: 'Nord-Kivu', city: 'Goma', institution: null, description: 'Exemple', tag: 'Stage', status: 'brouillon', deadline: null },
]
const today = '2026-12-25'

test('combine catégorie, province, ville et mot-clé', () => {
  assert.deepEqual(filterOpportunityListings(combo, { today, categoryId: 'etudes', province: 'Nord-Kivu', city: 'Goma', query: 'comptabilite' }).map((i) => i.id), [1])
})

test('masque les annonces expirées par défaut et les montre sur demande', () => {
  assert.deepEqual(filterOpportunityListings(combo, { today, categoryId: 'etudes' }).map((i) => i.id), [1])
  assert.deepEqual(filterOpportunityListings(combo, { today, categoryId: 'etudes', includeExpired: true }).map((i) => i.id), [1, 2])
})

test('n’affiche jamais les brouillons', () => {
  assert.ok(!filterOpportunityListings(combo, { today, includeExpired: true }).some((i) => i.id === 4))
})

test('filtre par établissement et recherche dans les champs propres', () => {
  assert.deepEqual(filterOpportunityListings(combo, { today, institution: 'Campus Démo du Kivu' }).map((i) => i.id), [1])
  assert.deepEqual(filterOpportunityListings(combo, { today, query: 'kivu campus' }).map((i) => i.id), [1])
  assert.deepEqual(filterOpportunityListings(combo, { today, query: '100 usd' }).map((i) => i.id), [3])
  assert.deepEqual(listingInstitutions(combo), ['Campus Démo du Kivu'])
})

test('une combinaison sans résultat renvoie une liste vide', () => {
  assert.deepEqual(filterOpportunityListings(combo, { today, categoryId: 'vente', province: 'Nord-Kivu' }), [])
})
