import { getSupabaseClient } from './lib/supabase.js'
import { getPublicationType } from './publicationTypes.js'
import type { PublicationValue } from './publicationForm.js'

const CATEGORY_MAP: Record<string, string> = {
  emploi: 'emploi', stage: 'stage', bourse: 'universite', formation: 'universite',
  universitaire: 'universite', service: 'service', vente: 'service',
  location: 'logement', partenariat: 'autre', projet: 'autre', evenement: 'autre',
}
const STATUS_TO_DB: Record<string, string> = { brouillon: 'draft', en_attente: 'pending', publie: 'published', refuse: 'archived', expire: 'closed' }
const STATUS_FROM_DB: Record<string, string> = { draft: 'brouillon', pending: 'en_attente', published: 'publie', archived: 'refuse', closed: 'expire' }

function idNumber(id: string) {
  let hash = 0
  for (const char of String(id)) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0
  return Math.abs(hash) || 1
}

function rowToPublication(row: Record<string, any>): any {
  const kind = row.publication_type || 'emploi'
  const type = getPublicationType(kind)
  const fields = row.fields && typeof row.fields === 'object' ? row.fields : {}
  return {
    id: idNumber(row.id),
    backendId: row.id,
    status: STATUS_FROM_DB[row.status] || 'brouillon',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    value: {
      kind,
      category: type?.category || 'emploi',
      direction: row.direction || 'propose',
      title: row.title || '',
      description: row.description || '',
      organization: row.organization || '',
      province: row.province || '',
      city: row.city || '',
      institution: row.institution || '',
      deadline: row.expires_at ? row.expires_at.slice(0, 10) : '',
      conditions: row.conditions || '',
      fields,
    },
  }
}

function toDatabase(value: PublicationValue, ownerId: string | undefined, status = 'draft'): Record<string, any> {
  return {
    owner_id: ownerId,
    category: CATEGORY_MAP[value.kind] || 'autre',
    publication_type: value.kind,
    direction: value.direction,
    title: value.title,
    description: value.description,
    organization: value.organization,
    province: value.province || null,
    city: value.city || null,
    institution: value.institution || null,
    conditions: value.conditions || '',
    fields: value.fields || {},
    expires_at: value.deadline ? new Date(value.deadline + 'T23:59:59.000Z').toISOString() : null,
    status,
    verification_status: 'pending',
    verified_by: null,
    verified_at: null,
    source_url: null,
  }
}

export async function loadMyListings() {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('La connexion à la base NEXORA n’est pas configurée.')
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError) throw userError
  if (!user) return []
  const { data, error } = await supabase.from('listings').select('*').eq('owner_id', user.id).order('updated_at', { ascending: false })
  if (error) throw error
  return (data || []).map(rowToPublication)
}

export async function loadPublicListings() {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('listings')
    .select('*')
    .eq('status', 'published')
    .eq('verification_status', 'verified')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function createListing(value: PublicationValue, submit = false): Promise<any> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('La connexion à la base NEXORA n’est pas configurée.')
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError) throw userError
  if (!user) throw new Error('Connecte-toi pour enregistrer une annonce.')
  const { data, error } = await supabase.from('listings')
    .insert(toDatabase(value, user.id, 'draft'))
    .select('*')
    .single()
  if (error) throw error
  const saved = rowToPublication(data)
  return submit ? submitListing(data.id) : saved
}

export async function updateListing(backendId: string, value: PublicationValue): Promise<any> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('La connexion à la base NEXORA n’est pas configurée.')
  const { data, error } = await supabase.from('listings')
    .update({ ...toDatabase(value, undefined, 'draft'), owner_id: undefined })
    .eq('id', backendId)
    .select('*')
    .single()
  if (error) throw error
  return rowToPublication(data)
}

export async function submitListing(backendId: string): Promise<any> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('La connexion à la base NEXORA n’est pas configurée.')
  const { data, error } = await supabase.from('listings')
    .update({ status: 'pending' })
    .eq('id', backendId)
    .eq('status', 'draft')
    .select('*')
    .single()
  if (error) throw error
  return rowToPublication(data)
}

export async function deleteListing(backendId: string): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('La connexion à la base NEXORA n’est pas configurée.')
  const { error } = await supabase.from('listings').delete().eq('id', backendId)
  if (error) throw error
}

export async function withdrawListing(backendId: string): Promise<any> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('La connexion à la base NEXORA n’est pas configurée.')
  const { data, error } = await supabase.from('listings')
    .update({ status: 'draft' })
    .eq('id', backendId)
    .eq('status', 'pending')
    .select('*')
    .single()
  if (error) throw error
  return rowToPublication(data)
}
