import { REVIEW } from '@/content/site'
import type { SignupValues } from './validate'

/**
 * Sending a sign-up. The site is static, so the slip posts to one address outside it, set in
 * NEXT_PUBLIC_SIGNUP_URL. That address answers with JSON: { "number": "0417" }.
 *
 * With no address set, nothing can be sent. In development and in a review build the slip then pretends, and
 * says so on the receipt. Anywhere else it reports a failure: a visitor is never shown a receipt for something
 * that did not go.
 */
export type Outcome = { ok: true; number: string | null; test: boolean } | { ok: false }

export const SIGNUP_URL = process.env.NEXT_PUBLIC_SIGNUP_URL ?? ''
export const CAN_PRETEND = process.env.NODE_ENV === 'development' || REVIEW
export const SIGNUP_OPEN = SIGNUP_URL !== '' || CAN_PRETEND

export async function sendSignup(values: SignupValues): Promise<Outcome> {
  if (!SIGNUP_URL) return CAN_PRETEND ? { ok: true, number: null, test: true } : { ok: false }
  try {
    const body = new URLSearchParams({
      form: 'signup',
      ...values,
      page: window.location.pathname,
      // the tag on the link the visitor arrived by, such as ?from=reel, so a reel can be told from a shop's QR code
      from: new URLSearchParams(window.location.search).get('from') ?? '',
    })
    const response = await fetch(SIGNUP_URL, { method: 'POST', body })
    if (!response.ok) return { ok: false }
    const answer: unknown = await response.json().catch(() => null)
    const number =
      answer && typeof answer === 'object' && 'number' in answer && typeof answer.number === 'string' ? answer.number : null
    return { ok: true, number, test: false }
  } catch {
    return { ok: false }
  }
}
