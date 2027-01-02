import { getSupabaseClient } from './lib/supabase.js'
export type UniversityRecord = { id: string; name: string; city: string; province: string; domain: string; description: string; initials: string; tone: string; website?: string; verified: boolean }
export async function loadUniversities(): Promise<UniversityRecord[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('universities').select('id,name,acronym,website,description,is_verified,locations(province,city)').order('name').limit(500)
  if (error) throw error
  return (data || []).map((row: any) => {
    const location = Array.isArray(row.locations) ? row.locations[0] : row.locations
    const name = row.name || ''
    return { id: row.id, name, city: location?.city || '', province: location?.province || '', domain: row.acronym || 'Établissement supérieur', description: row.description || '', initials: (row.acronym || name).split(/\\s+/).slice(0,2).map((x: string) => x[0]?.toUpperCase()).join(''), tone: row.is_verified ? 'mint' : 'lavender', website: row.website || '', verified: row.is_verified === true }
  })
}
