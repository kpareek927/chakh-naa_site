/**
 * The rules for what a visitor writes on a ticket. Plain functions, tested on their own.
 * A check returns null when the value is fine, or the key of the note to show.
 */
export type ErrorKey = 'name-missing' | 'shop-missing' | 'mobile-missing' | 'mobile-wrong' | 'pin-missing' | 'pin-wrong'

/** Who a slip is for: somebody's table, or a shop that wants to stock the cans. */
export type Kind = 'home' | 'shop'

/** The lines a visitor writes on. */
export type FieldName = 'name' | 'shop' | 'mobile' | 'pin'

export type SignupValues = { kind: Kind } & Record<FieldName, string>
export type SignupResult =
  | { ok: true; values: SignupValues }
  | { ok: false; errors: Partial<Record<FieldName, ErrorKey>> }

/** Anything that is not plainly a shop is a home. */
export function asKind(raw: unknown): Kind {
  return raw === 'shop' ? 'shop' : 'home'
}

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

/** Only a shop is asked what it is called. */
export function checkShop(raw: string, kind: Kind): ErrorKey | null {
  return kind === 'shop' && !raw.trim() ? 'shop-missing' : null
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
  const errors: Partial<Record<FieldName, ErrorKey>> = {}
  const name = checkName(raw.name)
  const shop = checkShop(raw.shop, raw.kind)
  const mobile = checkMobile(raw.mobile)
  const pin = checkPin(raw.pin)
  if (name) errors.name = name
  if (shop) errors.shop = shop
  if (mobile) errors.mobile = mobile
  if (pin) errors.pin = pin
  if (name || shop || mobile || pin) return { ok: false, errors }
  return {
    ok: true,
    values: {
      kind: raw.kind,
      name: raw.name.trim(),
      // a home slip never carries a shop's name, whatever was left in the field
      shop: raw.kind === 'shop' ? raw.shop.trim() : '',
      mobile: normaliseMobile(raw.mobile)!,
      pin: normalisePin(raw.pin)!,
    },
  }
}
