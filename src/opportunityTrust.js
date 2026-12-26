/**
 * A listing is public only after a human/server verification and a traceable HTTPS source.
 * Demo fixtures and locally submitted drafts must never pass this gate.
 */
export function isPubliclyVerifiedOpportunity(item) {
  if (!item || item.verificationStatus !== 'verified') return false
  if (typeof item.verifiedBy !== 'string' || item.verifiedBy.trim().length < 2) return false
  if (typeof item.verifiedAt !== 'string' || !Number.isFinite(Date.parse(item.verifiedAt))) return false
  try {
    const source = new URL(item.sourceUrl)
    return source.protocol === 'https:' && Boolean(source.hostname.includes('.')) && !source.username && !source.password
  } catch {
    return false
  }
}
