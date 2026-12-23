export type UniversitySearchable = {
  name: string
  city: string
  province: string
  domain: string
}

export type UniversityFilters = {
  query?: string
  province?: string
  city?: string
}

export function filterUniversityDirectory<T extends UniversitySearchable>(
  universities: readonly T[],
  filters?: UniversityFilters,
): T[]
