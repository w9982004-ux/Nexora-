export const PHONE_MASK: string
export function containsPhoneNumber(value: unknown): boolean
export function maskPhoneNumbers(value: unknown): { text: string; masked: boolean }
