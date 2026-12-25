export type DrcProvince = { name: string; capital: string; cities: string[] }
export const DRC_PROVINCES: readonly DrcProvince[]
export const PROVINCE_NAMES: readonly string[]
export function isValidProvince(name: unknown): boolean
export function citiesForProvince(name: string): string[]
export function provinceOfCity(city: string): string | null
