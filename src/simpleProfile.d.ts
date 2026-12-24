export type SimpleProfile = {
  displayName: string
  province: string
  city: string
  institution: string
  study: string
  goal: string
}
export const PROFILE_GOALS: readonly string[]
export function validateSimpleProfile(
  input: Record<string, unknown>,
  provinces: readonly string[],
): { profile: SimpleProfile | null; errors: Partial<Record<keyof SimpleProfile, string>> }
