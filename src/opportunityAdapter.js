/**
 * Convertit les annonces Supabase vers le modèle utilisé par les composants.
 * L'identifiant numérique est une clé d'affichage stable; backendId conserve l'UUID.
 */
const STATUS_MAP = Object.freeze({ pending: 'en_attente', published: 'publie', rejected: 'refuse', closed: 'ferme', draft: 'brouillon', archived: 'expire' })
const TONE_MAP = Object.freeze({ emploi: 'lavender', stage: 'lavender', universite: 'mint', service: 'peach', logement: 'peach', autre: 'lavender' })

function numericId(value) {
  let hash = 0
  for (const char of String(value ?? '')) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0
  return Math.abs(hash) || 1
}

export function adaptBackendOpportunity(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null
  if (!row.publication_type && !row.title) {
    return {
      ...row,
      status: STATUS_MAP[row.status] || 'inconnu',
      verificationStatus: row.verification_status === 'verified' ? 'verified' : row.verification_status === 'rejected' ? 'rejected' : 'pending',
      sourceUrl: typeof row.source_url === 'string' ? row.source_url : '',
      verifiedBy: typeof row.verified_by === 'string' ? row.verified_by : '',
      verifiedAt: typeof row.verified_at === 'string' ? row.verified_at : '',
      localDraft: row.localDraft === true,
    }
  }
  const kind = row.publication_type || 'emploi'
  const category = row.category || 'autre'
  const verificationStatus = row.verification_status === 'verified' ? 'verified' : row.verification_status === 'rejected' ? 'rejected' : 'pending'
  const location = [row.city, row.province].filter(Boolean).join(', ')
  const organization = row.organization || 'Organisation'
  const fields = row.fields && typeof row.fields === 'object' ? row.fields : {}
  return {
    id: numericId(row.id),
    backendId: row.id,
    ownerId: typeof row.owner_id === 'string' ? row.owner_id : '',
    kind,
    category,
    direction: row.direction === 'search' ? 'search' : 'propose',
    type: kind,
    title: row.title || '',
    organization,
    location,
    province: row.province || null,
    city: row.city || null,
    institution: row.institution || null,
    description: row.description || '',
    tag: kind,
    publishedAt: typeof row.created_at === 'string' ? row.created_at.slice(0, 10) : '',
    deadline: row.expires_at ? String(row.expires_at).slice(0, 10) : null,
    initials: organization.split(/\\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase() || '').join('') || 'N',
    tone: TONE_MAP[category] || 'lavender',
    details: { highlights: [], profile: [], conditions: [], duration: '', benefits: '', application: 'Contacte le publieur par la messagerie NEXORA.' },
    fields,
    extraInfo: row.conditions || '',
    status: STATUS_MAP[row.status] || 'inconnu',
    verificationStatus,
    sourceUrl: typeof row.source_url === 'string' ? row.source_url : '',
    verifiedBy: typeof row.verified_by === 'string' ? row.verified_by : '',
    verifiedAt: typeof row.verified_at === 'string' ? row.verified_at : '',
    localDraft: false,
  }
}

export function adaptBackendOpportunities(rows) {
  if (!Array.isArray(rows)) return []
  return rows.map(adaptBackendOpportunity).filter(Boolean)
}
