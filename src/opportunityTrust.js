/**
 * Fail-closed public listing gate.
 *
 * A client-side status string is not proof of moderation. Public results are
 * enabled only when the app is connected to the trusted backend and the
 * backend returns its reserved verification marker plus audit metadata.
 * The server must enforce the same rule and must never accept these fields
 * from a publication form or ordinary user update.
 */
export function isPubliclyVerifiedOpportunity(item, { backendConnected = false } = {}) {
  if (backendConnected !== true || !item || item.verificationStatus !== 'verified') return false
  if (item.verifiedBy !== 'serveur') return false
  if (typeof item.verifiedAt !== 'string' || !Number.isFinite(Date.parse(item.verifiedAt))) return false
  try {
    const source = new URL(item.sourceUrl)
    return source.protocol === 'https:' && Boolean(source.hostname.includes('.')) && !source.username && !source.password
  } catch {
    return false
  }
}
