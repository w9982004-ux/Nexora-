import test from 'node:test'
import assert from 'node:assert/strict'
import { CONTACT_SUBJECTS, validateContactMessage } from '../src/contactForm.js'

const valid = { name: 'Amina', email: 'amina@exemple.cd', subject: CONTACT_SUBJECTS[0], body: 'Bonjour, comment publier une annonce de stage ?' }

test('accepte un message complet, nom et e-mail facultatifs', () => {
  assert.deepEqual(validateContactMessage(valid).errors, {})
  const anonymous = validateContactMessage({ subject: 'Autre', body: 'Une question assez longue pour passer.' })
  assert.equal(anonymous.message?.email, '')
})

test('refuse un sujet inconnu, un message trop court et un e-mail invalide', () => {
  const { message, errors } = validateContactMessage({ email: 'pas-un-email', subject: 'Spam', body: 'Court' })
  assert.equal(message, null)
  assert.deepEqual(Object.keys(errors).sort(), ['body', 'email', 'subject'])
})

test('refuse les numéros de téléphone dans le nom et le message', () => {
  assert.ok(validateContactMessage({ ...valid, body: 'Appelle-moi au +243 812 345 678 pour en parler.' }).errors.body)
  assert.ok(validateContactMessage({ ...valid, name: 'Amina 0812345678' }).errors.name)
})

test('ne confond pas une année universitaire avec un numéro', () => {
  assert.deepEqual(validateContactMessage({ ...valid, body: 'Question sur la bourse 2026-2027 et ses critères.' }).errors, {})
})
