import test from 'node:test'
import assert from 'node:assert/strict'
import { MODERATION_ACTIONS, attemptHistoryEntry, moderationStats, requestModerationAction, validateModerationDecision } from '../src/moderation.js'

test('un refus exige un motif d’au moins 10 caractères sans numéro', () => {
  assert.match(validateModerationDecision({ action: 'refuser', targetId: 3 }).errors.reason, /motif/)
  assert.match(validateModerationDecision({ action: 'refuser', targetId: 3, reason: 'Non' }).errors.reason, /10/)
  assert.match(validateModerationDecision({ action: 'refuser', targetId: 3, reason: 'Appelez le 0812345678 svp' }).errors.reason, /numéro/)
  const ok = validateModerationDecision({ action: 'refuser', targetId: 3, reason: '  Frais demandés   aux candidats. ' })
  assert.equal(ok.ok, true)
  assert.equal(ok.decision.reason, 'Frais demandés aux candidats.')
})

test('une approbation n’exige pas de motif ; action et cible inconnues refusées', () => {
  assert.equal(validateModerationDecision({ action: 'approuver', targetId: 1 }).ok, true)
  assert.ok(validateModerationDecision({ action: 'promouvoir_admin', targetId: 1 }).errors.action)
  assert.ok(validateModerationDecision({ action: 'approuver', targetId: 'x' }).errors.targetId)
})

test('aucune action n’est exécutée par le navigateur, même avec un rôle prétendu', () => {
  for (const action of Object.keys(MODERATION_ACTIONS)) {
    const decision = { action, targetId: 1, reason: 'Motif suffisamment long.' }
    const result = requestModerationAction({ ...decision, role: 'admin' })
    assert.equal(result.executed, false, action)
    assert.match(result.message, /non exécutée/)
  }
  const backendFlag = requestModerationAction({ action: 'approuver', targetId: 1 }, { backendConnected: true })
  assert.equal(backendFlag.executed, false, 'un booléen ne déclenche pas un appel serveur')
  assert.match(backendFlag.message, /aucun service.*connecté/i)
  assert.doesNotMatch(backendFlag.message, /transmise? au serveur/i)
  assert.equal(requestModerationAction(null).executed, false)
})

test('historique : une tentative est marquée non exécutée', () => {
  const entry = attemptHistoryEntry({ action: 'approuver', targetId: 2, reason: '' }, 'Annonce test', '2026-12-26T08:00:00.000Z')
  assert.equal(entry.executed, false)
  assert.equal(entry.demo, true, 'une tentative locale doit être explicitement identifiée comme aperçu')
  assert.equal(entry.label, 'Approuver la publication')
})

test('statistiques de base', () => {
  const stats = moderationStats({
    publications: [{ status: 'en_attente' }, { status: 'publie' }, { status: 'expire' }, { status: 'refuse' }],
    reports: [{ state: 'ouvert' }, { state: 'classe' }],
    users: [{ state: 'actif' }, { state: 'suspendu' }],
    organizations: [{ verification: { status: 'en_attente' } }, { verification: { status: 'non_verifie' } }],
  })
  assert.deepEqual(stats, { pending: 1, approved: 2, refused: 1, openReports: 1, users: 2, suspended: 1, verificationsPending: 1 })
})
