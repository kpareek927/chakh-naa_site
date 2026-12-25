/**
 * The rules for what a visitor writes on a ticket. Plain functions, tested on their own.
 * A check returns null when the value is fine, or the key of the note to show.
 */
export type ErrorKey = 'name-missing' | 'mobile-missing' | 'mobile-wrong' | 'pin-missing' | 'pin-wrong'

export type SignupValues = { name: string; mobile: string; pin: string }
export type SignupResult =
  | { ok: true; values: SignupValues }
  | { ok: false; errors: Partial<Record<keyof SignupValues, ErrorKey>> }

/** Ten digits starting 6 to 9. Spaces, dashes, brackets, +91, 91 and a leading 0 are dropped first. */
export function normaliseMobile(raw: string): string | null {
  let digits = raw.replace(/[\s\-().+]/g, '')
  if (!/^\d+$/.test(digits)) return null
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

export function checkName(raw: string): ErrorKey | null {
  return raw.trim() ? null : 'name-missing'
}

export function checkMobile(raw: string): ErrorKey | null {
  if (!raw.trim()) return 'mobile-missing'
  return normaliseMobile(raw) ? null : 'mobile-wrong'
}

function normalisePin(raw: string): string | null {
  const digits = raw.replace(/\s/g, '')
  return /^[1-9]\d{5}$/.test(digits) ? digits : null
}

export function checkPin(raw: string): ErrorKey | null {
  if (!raw.trim()) return 'pin-missing'
  return normalisePin(raw) ? null : 'pin-wrong'
}

export function checkSignup(raw: SignupValues): SignupResult {
  const errors: Partial<Record<keyof SignupValues, ErrorKey>> = {}
  const name = checkName(raw.name)
  const mobile = checkMobile(raw.mobile)
  const pin = checkPin(raw.pin)
  if (name) errors.name = name
  if (mobile) errors.mobile = mobile
  if (pin) errors.pin = pin
  if (name || mobile || pin) return { ok: false, errors }
  return { ok: true, values: { name: raw.name.trim(), mobile: normaliseMobile(raw.mobile)!, pin: normalisePin(raw.pin)! } }
}
