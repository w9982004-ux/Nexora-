export type OrganizationTypeId = 'universite' | 'entreprise' | 'association' | 'organisation' | 'formation'
export type VerificationStateId = 'non_verifie' | 'en_attente' | 'verifie' | 'refuse'
export type AccountKindId = 'personnel' | 'organisation'
export type OrganizationVerification = { status: VerificationStateId; confirmedBy?: 'serveur'; requestedAt?: string; reviewNote?: string }
export type Organization = { id?: number; name: string; type: OrganizationTypeId; description: string; province: string; city: string; domain: string; publicInfo: string; verification: OrganizationVerification; initials?: string; tone?: string; demo?: boolean }
export const ORGANIZATION_TYPES: readonly { id: OrganizationTypeId; label: string }[]
export const ACCOUNT_KINDS: readonly { id: AccountKindId; label: string; description: string }[]
export const VERIFICATION_STATES: readonly { id: VerificationStateId; label: string; description: string }[]
export function displayedVerification(org: { verification?: { status?: string; confirmedBy?: string } } | null | undefined, options?: { backendConnected?: boolean }): VerificationStateId
export function verificationLabel(id: string): string
export function organizationTypeLabel(id: string): string
export function validateOrganizationProfile(input: Record<string, unknown>, provinces: readonly string[]): { organization: Organization | null; errors: Partial<Record<'name' | 'type' | 'description' | 'province' | 'city' | 'domain' | 'publicInfo', string>> }
export function filterOrganizations<T extends Organization>(list: T[], filters?: { query?: string; type?: string; verification?: string }, options?: { backendConnected?: boolean }): T[]
export function publicationsForOrganization<T extends { organization: string }>(org: { name: string } | null | undefined, listings: T[]): T[]
