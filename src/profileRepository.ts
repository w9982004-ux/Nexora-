import { getSupabaseClient } from './lib/supabase.js'
import type { SimpleProfile } from './simpleProfile.js'

function toProfile(row: any): SimpleProfile {
  return {
    displayName: row.full_name || row.username || '',
    province: row.province || '',
    city: row.city || '',
    institution: row.institution || '',
    study: row.study || '',
    goal: row.goal || 'Autre',
    bio: row.bio || '',
    situation: row.situation || '',
    skills: row.skills || '',
    visibility: row.visibility || 'prive',
    showCity: row.show_city !== false,
    showInstitution: row.show_institution !== false,
  }
}
export async function loadMyProfile(): Promise<SimpleProfile | null> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Connexion NEXORA non configurée.')
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw authError
  if (!user) return null
  const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
  if (error) throw error
  return data ? toProfile(data) : null
}
export async function saveMyProfile(profile: SimpleProfile): Promise<SimpleProfile> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Connexion NEXORA non configurée.')
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw authError
  if (!user) throw new Error('Connecte-toi pour enregistrer ton profil.')
  const payload = {
    full_name: profile.displayName, province: profile.province, city: profile.city,
    institution: profile.institution, study: profile.study, goal: profile.goal,
    bio: profile.bio, situation: profile.situation, skills: profile.skills,
    visibility: profile.visibility, show_city: profile.showCity, show_institution: profile.showInstitution,
  }
  const { data, error } = await supabase.from('profiles').update(payload).eq('id', user.id).select('*').single()
  if (error) throw error
  return toProfile(data)
}
export async function loadPublicProfiles(): Promise<any[]> {
  const supabase = getSupabaseClient()
  if (!supabase) return []
  const { data, error } = await supabase.from('public_profiles').select('id,username,full_name,bio,province,city,institution,study,goal,situation,skills,show_city,show_institution').order('created_at', { ascending: false }).limit(100)
  if (error) throw error
  return (data || []).map((row: any) => ({
    id: row.id,
    backendId: row.id,
    name: row.full_name || row.username || 'Membre NEXORA',
    city: row.show_city ? row.city || '' : '',
    province: row.province || '',
    institution: row.show_institution ? row.institution || '' : '',
    study: row.study || '',
    goal: row.goal || '',
    initials: (row.full_name || row.username || 'N').trim().split(/\\s+/).slice(0,2).map((x: string) => x[0]?.toUpperCase()).join(''),
    tone: 'lavender',
  }))
}
