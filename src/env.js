/**
 * Read and validate the public Vite configuration.
 * VITE_* values are shipped to the browser: never put credentials or secrets here.
 */
export function readPublicEnvironment(env) {
  const source = env && typeof env === 'object' ? env : {}
  const raw = typeof source.VITE_NEON_DATABASE_URL === 'string'
    ? source.VITE_NEON_DATABASE_URL.trim()
    : ''

  if (!raw) {
    return {
      neonConfigured: false,
      neonDatabaseUrl: null,
      error: 'VITE_NEON_DATABASE_URL is not configured.',
    }
  }

  let parsed
  try {
    parsed = new URL(raw)
  } catch {
    return {
      neonConfigured: false,
      neonDatabaseUrl: null,
      error: 'VITE_NEON_DATABASE_URL must be a valid HTTPS URL.',
    }
  }

  const validHost = parsed.hostname === 'neon.tech' || parsed.hostname.endsWith('.neon.tech')
  if (
    parsed.protocol !== 'https:' ||
    !validHost ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash
  ) {
    return {
      neonConfigured: false,
      neonDatabaseUrl: null,
      error: 'Use the public HTTPS Neon Data API URL without credentials, query parameters, or fragments.',
    }
  }

  return {
    neonConfigured: true,
    neonDatabaseUrl: parsed.toString().replace(/\\/$/, ''),
    error: null,
  }
}
