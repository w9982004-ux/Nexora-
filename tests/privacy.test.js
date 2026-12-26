import test from 'node:test'
import assert from 'node:assert/strict'
import { PHONE_MASK, containsPhoneNumber, maskPhoneNumbers } from '../src/privacy.js'

test('masque les numéros congolais dans différents formats', () => {
  for (const number of ['+243 812 345 678', '0812345678', '00243-81-234-5678', '(+243) 99.123.45.67', '+243812345678']) {
    const result = maskPhoneNumbers(`Appelle-moi au ${number} demain`)
    assert.equal(result.masked, true, number)
    assert.equal(result.text, `Appelle-moi au ${PHONE_MASK} demain`, number)
    assert.equal(/\d{3}/.test(result.text), false, number)
  }
})

test('masque plusieurs numéros dans un même message', () => {
  const { text } = maskPhoneNumbers('0812345678 ou +243 99 123 4567')
  assert.equal(text, `${PHONE_MASK} ou ${PHONE_MASK}`)
})

test('conserve les années, heures et petits nombres', () => {
  for (const message of ['Année 2026–2027', 'Rendez-vous à 14h30', 'Salle 12, bâtiment 3', 'Promo 2025', 'Année 2026-2027', 'Période 2026/2027', 'Publié le 2026-12-18', 'Échéance : 2027-03-31']) {
    assert.deepEqual(maskPhoneNumbers(message), { text: message, masked: false })
    assert.equal(containsPhoneNumber(message), false)
  }
})

test('détecte un numéro et gère les valeurs non textuelles', () => {
  assert.equal(containsPhoneNumber('mon numéro : 081 234 56 78'), true)
  assert.equal(containsPhoneNumber(null), false)
  assert.deepEqual(maskPhoneNumbers(undefined), { text: '', masked: false })
})
