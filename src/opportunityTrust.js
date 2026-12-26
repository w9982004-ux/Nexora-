/**
 * Fail-closed public listing gate.
 *
 * A client-side status string is not proof of moderation. Public results are
 * enabled only when the app is connected to the trusted backend and the
 * backend returns a non-empty authenticated moderator ID plus audit metadata.
 * The server must enforce the same rule and must never accept these fields
 * from a publication form or ordinary user update.
 */
function isPublicWebAddress(value) {
  try {
    const url = new URL(value)
    const hostname = url.hostname.toLowerCase()
    const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)
    const isIpv6 = hostname.includes(':') || hostname.startsWith('[')
    const isLocal = hostname === 'localhost' || hostname.endsWith('.localhost') || hostname.endsWith('.local')
    return url.protocol === 'https:'
      && hostname.includes('.')
      && !isIpv4
      && !isIpv6
      && !isLocal
      && !url.username
      && !url.password
  } catch {
    return false
  }
}

export function isPubliclyVerifiedOpportunity(item, { backendConnected = false } = {}) {
  if (backendConnected !== true || !item || item.localDraft === true || item.status !== 'publie' || item.verificationStatus !== 'verified') return false
  // Le backend SQL conserve l'identifiant authentifié du modérateur (verified_by),
  // pas une chaîne fixe comme « serveur ». Le backendConnected doit être fourni
  // uniquement par le futur adaptateur connecté à la source serveur de confiance.
  if (typeof item.verifiedBy !== 'string' || item.verifiedBy.trim().length === 0) return false
  if (typeof item.verifiedAt !== 'string' || !Number.isFinite(Date.parse(item.verifiedAt))) return false
  return isPublicWebAddress(item.sourceUrl)
}
