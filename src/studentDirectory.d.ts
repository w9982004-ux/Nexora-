export type StudentProfileSearchable = {
  name: string
  institution: string
  study: string
  city: string
  province: string
  goal: string
}

export type StudentProfileFilters = {
  query?: string
  province?: string
  city?: string
  institution?: string
}

export function filterStudentProfiles<T extends StudentProfileSearchable>(
  students: readonly T[],
  filters?: StudentProfileFilters,
): T[]
