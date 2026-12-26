export type FavoriteRecord = { opportunityId: number; savedAt: string }
export function isFavorite(list: readonly FavoriteRecord[], opportunityId: number): boolean
export function addFavorite(list: FavoriteRecord[], opportunityId: number, savedAt?: string): FavoriteRecord[]
export function removeFavorite(list: FavoriteRecord[], opportunityId: number): FavoriteRecord[]
export function toggleFavorite(list: FavoriteRecord[], opportunityId: number, savedAt?: string): FavoriteRecord[]
export function favoriteIds(list: readonly FavoriteRecord[]): number[]
export function readFavorites(storage: Pick<Storage, 'getItem'>, key?: string): FavoriteRecord[]
export function writeFavorites(storage: Pick<Storage, 'setItem'>, list: FavoriteRecord[], key?: string): boolean
