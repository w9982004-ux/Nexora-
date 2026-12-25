export type ProfileVisibility = 'public' | 'membres' | 'prive'
export type SimpleProfile = {
  displayName: string
  province: string
  city: string
  institution: string
  study: string
  goal: string
  bio: string
  situation: string
  skills: string
  visibility: ProfileVisibility
  showCity: boolean
  showInstitution: boolean
}
export type PublicProfileView = { displayName: string; location: string; institution: string; study: string; situation: string; goal: string; bio: string; skills: string }
export const PROFILE_GOALS: readonly string[]
export const PROFILE_SITUATIONS: readonly string[]
export const PROFILE_VISIBILITY: readonly { id: ProfileVisibility; label: string; description: string }[]
export function validateSimpleProfile(
  input: Record<string, unknown>,
  provinces: readonly string[],
): { profile: SimpleProfile | null; errors: Partial<Record<keyof SimpleProfile, string>> }
export function publicProfileView(profile: SimpleProfile | null, viewer?: 'public' | 'membre'): PublicProfileView | null
export function profileCompleteness(profile: SimpleProfile | null): number
