import test from 'node:test'
import assert from 'node:assert/strict'
import { validatePublication } from '../src/publicationForm.js'
import { PUBLICATION_TYPES } from '../src/publicationTypes.js'

const today = '2026-12-25'
const base = { kind: 'emploi', direction: 'propose', title: 'Assistant comptable débutant', description: 'Exemple de description suffisamment longue pour passer la validation.', organization: 'Organisation démo', province: 'Kinshasa', city: 'Kinshasa', fields: { contractType: 'Temps partiel' } }

test('une annonce d’emploi complète est valide', () => {
  const { ok, errors, value } = validatePublication(base, { today })
  assert.equal(ok, true, JSON.stringify(errors))
  assert.equal(value.category, 'emploi')
  assert.deepEqual(value.fields, { contractType: 'Temps partiel' })
})

test('les champs obligatoires communs sont exigés à la soumission', () => {
  const { ok, errors } = validatePublication({ kind: 'emploi' }, { today })
  assert.equal(ok, false)
  for (const key of ['title', 'description', 'organization', 'province', 'city', 'field.contractType']) assert.ok(errors[key], key)
})

test('un brouillon n’exige que le type et le titre', () => {
  assert.equal(validatePublication({ kind: 'vente', title: 'Table en bois' }, { mode: 'draft', today }).ok, true)
  assert.ok(validatePublication({ kind: 'vente', title: 'abc' }, { mode: 'draft', today }).errors.title)
  assert.ok(validatePublication({ title: 'Table en bois' }, { mode: 'draft', today }).errors.kind)
})

test('chaque type a des champs propres et les exige', () => {
  for (const type of PUBLICATION_TYPES) {
    assert.ok(type.fields.length >= 2, type.id)
    const { errors } = validatePublication({ ...base, kind: type.id, fields: {} }, { today })
    for (const field of type.fields.filter((f) => f.required)) assert.ok(errors[`field.${field.id}`], `${type.id}.${field.id}`)
  }
})

test('la bourse exige une échéance et refuse une date passée', () => {
  const bourse = { ...base, kind: 'bourse', fields: { level: 'Master', coverage: 'Frais académiques', eligibility: 'Étudiants inscrits en master.', officialSource: 'https://universite.example.org/bourses' } }
  assert.ok(validatePublication(bourse, { today }).errors.deadline)
  assert.ok(validatePublication({ ...bourse, deadline: '2026-12-01' }, { today }).errors.deadline)
  assert.equal(validatePublication({ ...bourse, deadline: '2027-02-01' }, { today }).ok, true)
})

test('une bourse exige un lien HTTPS public, sans prétendre que le lien est déjà officiel', () => {
  const bourse = { ...base, kind: 'bourse', deadline: '2027-02-01', fields: { level: 'Master', coverage: 'Frais académiques', eligibility: 'Étudiants inscrits en master.', officialSource: 'http://site.example.org/bourse' } }
  assert.match(validatePublication(bourse, { today }).errors['field.officialSource'], /https/i)
  assert.match(validatePublication({ ...bourse, fields: { ...bourse.fields, officialSource: 'javascript:alert(1)' } }, { today }).errors['field.officialSource'], /https/i)
  assert.equal(validatePublication({ ...bourse, fields: { ...bourse.fields, officialSource: 'https://site.example.org/bourse' } }, { today }).ok, true)\n  for (const officialSource of ['https://localhost/bourse', 'https://service.local/bourse', 'https://127.0.0.1/bourse', 'https://user:pass@site.example.org/bourse']) {\n    assert.ok(validatePublication({ ...bourse, fields: { ...bourse.fields, officialSource } }, { today }).errors['field.officialSource'], officialSource)\n  }\n})

test('l’opportunité universitaire exige un établissement', () => {
  const item = { ...base, kind: 'universitaire', fields: { opportunityKind: 'Admission' } }
  assert.ok(validatePublication(item, { today }).errors.institution)
  assert.equal(validatePublication({ ...item, institution: 'Université démo' }, { today }).ok, true)
})

test('événement : date future, échéance avant l’événement', () => {
  const ev = { ...base, kind: 'evenement', fields: { eventKind: 'Atelier', eventDate: '2027-01-20', venue: 'Salle démo' } }
  assert.equal(validatePublication(ev, { today }).ok, true)
  assert.ok(validatePublication({ ...ev, fields: { ...ev.fields, eventDate: '2026-12-01' } }, { today }).errors['field.eventDate'])
  assert.ok(validatePublication({ ...ev, deadline: '2027-01-25' }, { today }).errors.deadline)
})

test('une option hors liste et une province inconnue sont refusées', () => {
  assert.ok(validatePublication({ ...base, fields: { contractType: 'CDI à vie' } }, { today }).errors['field.contractType'])
  assert.ok(validatePublication({ ...base, province: 'Katanga' }, { today }).errors.province)
})

test('les numéros de téléphone sont refusés dans tous les textes', () => {
  const { errors } = validatePublication({ ...base, description: 'Appelez le +243 812 345 678 pour en savoir plus, merci.', fields: { contractType: 'Temps partiel', remuneration: 'Voir 0991234567' } }, { today })
  assert.ok(errors.description)
  assert.ok(errors['field.remuneration'])
})

test('les numéros sont aussi refusés dans la ville et l’établissement', () => {
  const city = validatePublication({ ...base, city: 'Kinshasa 0812345678' }, { today })
  assert.ok(city.errors.city)
  const institution = validatePublication({ ...base, kind: 'universitaire', institution: 'Université 0812345678', fields: { opportunityKind: 'Admission' } }, { today })
  assert.ok(institution.errors.institution)
})


test('refuse les dates impossibles même si leur format semble correct', () => {
  const bourse = { ...base, kind: 'bourse', fields: { level: 'Master', coverage: 'Frais académiques', eligibility: 'Étudiants inscrits en master.' } }
  for (const deadline of ['2027-13-01', '2027-02-29', '2027-04-31', '2027-00-10']) {
    assert.ok(validatePublication({ ...bourse, deadline }, { today }).errors.deadline, deadline)
  }
  const event = { ...base, kind: 'evenement', fields: { eventKind: 'Atelier', eventDate: '2027-02-29', venue: 'Salle démo' } }
  assert.ok(validatePublication(event, { today }).errors['field.eventDate'])
  assert.equal(validatePublication({ ...event, fields: { ...event.fields, eventDate: '2028-02-29' } }, { today }).ok, true)
})
