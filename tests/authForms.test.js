import test from 'node:test'
import assert from 'node:assert/strict'
import { passwordIssues, validateLogin, validateRegister, validateResetRequest } from '../src/authForms.js'

test('connexion : e-mail et mot de passe requis', () => {
  assert.deepEqual(Object.keys(validateLogin({}).errors).sort(), ['email', 'password'])
  assert.ok(validateLogin({ email: 'pas-un-email', password: 'x' }).errors.email)
  const ok = validateLogin({ email: ' Amina@Exemple.CD ', password: 'secret' })
  assert.equal(ok.ok, true)
  assert.equal(ok.value.email, 'amina@exemple.cd')
})

test('inscription : mot de passe robuste, confirmation, conditions', () => {
  assert.deepEqual(passwordIssues('abc'), ['au moins 8 caractères', 'un chiffre'])
  const r = validateRegister({ email: 'a@b.cd', password: 'motdepasse', confirm: 'autre' })
  assert.ok(r.errors.password && r.errors.confirm && r.errors.acceptTerms)
  assert.equal(validateRegister({ email: 'a@b.cd', password: 'motdepasse1', confirm: 'motdepasse1', acceptTerms: 'on' }).ok, true)
})

test('récupération : e-mail valide requis', () => {
  assert.equal(validateResetRequest({ email: '' }).ok, false)
  assert.equal(validateResetRequest({ email: 'a@b.cd' }).ok, true)
})
