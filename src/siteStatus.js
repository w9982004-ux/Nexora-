/**
 * Maintenance switch, read at build time. Build with
 *   VITE_NEXORA_MAINTENANCE=true npx vite build
 * to publish a site that only shows the maintenance screen. An optional
 * VITE_NEXORA_MAINTENANCE_MESSAGE replaces the default text.
 */
export const DEFAULT_MAINTENANCE_MESSAGE = 'NEXORA est temporairement indisponible pendant une opération de maintenance. Merci de revenir un peu plus tard.'

export function readSiteStatus(env) {
  const source = env && typeof env === 'object' ? env : {}
  const flag = String(source.VITE_NEXORA_MAINTENANCE ?? '').trim().toLowerCase()
  const maintenance = flag === 'true' || flag === '1'
  const custom = typeof source.VITE_NEXORA_MAINTENANCE_MESSAGE === 'string' ? source.VITE_NEXORA_MAINTENANCE_MESSAGE.trim().slice(0, 300) : ''
  return { maintenance, message: custom || DEFAULT_MAINTENANCE_MESSAGE }
}
