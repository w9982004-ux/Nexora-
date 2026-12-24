import test from 'node:test'
import assert from 'node:assert/strict'
import {
  appendDemoMessage,
  prepareDemoMessage,
  toggleFavoriteIds,
} from '../src/localInteractions.js'

test('ajoute un favori absent sans modifier la liste d’origine', () => {
  const current = [1, 3]
  assert.deepEqual(toggleFavoriteIds(current, 2), [1, 3, 2])
  assert.deepEqual(current, [1, 3])
})

test('retire un favori existant', () => {
  assert.deepEqual(toggleFavoriteIds([1, 2, 3], 2), [1, 3])
})

test('supprime aussi les doublons éventuels du favori retiré', () => {
  assert.deepEqual(toggleFavoriteIds([2, 1, 2], 2), [1])
})

test('nettoie les espaces autour d’un message', () => {
  assert.equal(prepareDemoMessage('  Bonjour NEXORA  '), 'Bonjour NEXORA')
})

test('refuse les messages vides ou les valeurs non textuelles', () => {
  assert.equal(prepareDemoMessage('   '), '')
  assert.equal(prepareDemoMessage(null), '')
  assert.equal(prepareDemoMessage(42), '')
})

test('accepte un message de 1000 caractères', () => {
  assert.equal(prepareDemoMessage('a'.repeat(1000)).length, 1000)
})

test('refuse un message dépassant 1000 caractères sans le tronquer', () => {
  assert.equal(prepareDemoMessage('a'.repeat(1001)), '')
})

test('ajoute un message uniquement à la conversation choisie', () => {
  const current = { 1: ['Salut'], 2: ['Bonjour'] }
  const next = appendDemoMessage(current, 2, '  Merci  ')
  assert.deepEqual(next, { 1: ['Salut'], 2: ['Bonjour', 'Merci'] })
  assert.deepEqual(current, { 1: ['Salut'], 2: ['Bonjour'] })
})

test('ne modifie pas les conversations si le message est vide', () => {
  const current = { 1: ['Salut'] }
  assert.equal(appendDemoMessage(current, 1, '  '), current)
})

test('ne modifie pas les conversations si le message dépasse la limite', () => {
  const current = { 1: ['Salut'] }
  assert.equal(appendDemoMessage(current, 1, 'a'.repeat(1001)), current)
})

test('crée une liste pour une nouvelle conversation', () => {
  assert.deepEqual(appendDemoMessage({}, 3, 'Nouveau message'), { 3: ['Nouveau message'] })
})
