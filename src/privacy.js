/**
 * NEXORA never displays phone numbers between users. These helpers detect and
 * mask phone-like sequences (8 digits or more, with optional +, spaces, dots,
 * dashes or parentheses) before a text is shown.
 */
export const PHONE_MASK = '[numéro masqué]'

const PHONE_CANDIDATE = /[+(]{0,2}\d[\d\s().\-]{6,}\d/g

const ACADEMIC_YEAR = /^\(?\d{4}\s*[-/]\s*\d{4}\)?$/
const ISO_CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/

function digitCount(value) {
  return (value.match(/\d/g) ?? []).length
}

function isPhoneLike(candidate) {
  return digitCount(candidate) >= 8 && !ACADEMIC_YEAR.test(candidate.trim()) && !ISO_CALENDAR_DATE.test(candidate.trim())
}

export function containsPhoneNumber(value) {
  if (typeof value !== 'string') return false
  return (value.match(PHONE_CANDIDATE) ?? []).some(isPhoneLike)
}

/** @returns {{ text: string, masked: boolean }} */
export function maskPhoneNumbers(value) {
  if (typeof value !== 'string') return { text: '', masked: false }
  let masked = false
  const text = value.replace(PHONE_CANDIDATE, (candidate) => {
    if (!isPhoneLike(candidate)) return candidate
    masked = true
    return PHONE_MASK
  })
  return { text, masked }
}
