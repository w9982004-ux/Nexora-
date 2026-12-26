/**
 * Client-side checks for the account forms. They only help the user fill the
 * form: no account exists yet. A real backend must repeat every check, hash
 * passwords and send reset e-mails itself.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (!email) return { email, error: 'Indique ton adresse e-mail.' }
  if (email.length > 254 || !EMAIL_RE.test(email)) return { email, error: 'Adresse e-mail invalide (exemple : nom@domaine.cd).' }
  return { email, error: '' }
}

export function validateLogin(input = {}) {
  const errors = {}
  const { email, error } = validateEmail(input.email)
  if (error) errors.email = error
  if (typeof input.password !== 'string' || input.password.length === 0) errors.password = 'Indique ton mot de passe.'
  return { ok: Object.keys(errors).length === 0, errors, value: { email } }
}

export function passwordIssues(password) {
  const issues = []
  if (typeof password !== 'string' || password.length < 8) issues.push('au moins 8 caractères')
  if (!/[A-Za-zÀ-ÿ]/.test(password ?? '')) issues.push('une lettre')
  if (!/\d/.test(password ?? '')) issues.push('un chiffre')
  return issues
}

export function validateRegister(input = {}) {
  const errors = {}
  const { email, error } = validateEmail(input.email)
  if (error) errors.email = error
  const issues = passwordIssues(input.password)
  if (issues.length > 0) errors.password = `Le mot de passe doit contenir ${issues.join(', ')}.`
  if (input.confirm !== input.password) errors.confirm = 'Les deux mots de passe ne correspondent pas.'
  const accepted = input.acceptTerms === true || input.acceptTerms === 'on'
  if (!accepted) errors.acceptTerms = 'Accepte les conditions d’utilisation pour continuer.'
  const accountKind = input.accountKind === undefined || input.accountKind === '' ? 'personnel' : input.accountKind
  if (accountKind !== 'personnel' && accountKind !== 'organisation') errors.accountKind = 'Choisis un compte personnel ou organisationnel.'
  return { ok: Object.keys(errors).length === 0, errors, value: { email, accountKind } }
}

export function validateResetRequest(input = {}) {
  const { email, error } = validateEmail(input.email)
  return { ok: !error, errors: error ? { email: error } : {}, value: { email } }
}
