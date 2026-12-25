import type { ErrorKey } from '@/forms/validate'

/** The words on the sign-up slip. Labels are Hindi then English, and never disappear. */
export const signup = {
  title: { hi: 'पहले मैं', en: 'Me first' },
  intro: 'The cans are not out yet. Leave your number and we will tell you when they are.',
  fields: {
    name: { hi: 'नाम', en: 'Name' },
    mobile: { hi: 'व्हाट्सऐप नंबर', en: 'WhatsApp number' },
    pin: { hi: 'पिन कोड', en: 'PIN code' },
  },
  /** What the number is used for. Phone numbers are personal data: this sentence is the notice. */
  purpose: 'We use your number only to tell you when the cans are out.',
  receipt: { stamp: { top: 'RECEIVED', mid: 'प्राप्त' }, line: 'We will message you on WhatsApp when the cans are out.' },
  failed: 'It did not go through. Nothing you wrote is lost. Try again in a moment.',
  /** Shown in place of the fields where the site has no address to send a sign-up to. */
  closed: 'The cans are not out yet. Sign-ups open soon.',
  testOnly: 'Test only. Nothing was sent.',
} as const

/** An error note says what to fix, and starts with the Hindi for "again". */
export const again = 'फिर से.'
export const errors: Record<ErrorKey, string> = {
  'name-missing': 'Write your name.',
  'mobile-missing': 'Write your WhatsApp number.',
  'mobile-wrong': 'A mobile number has ten digits and starts with 6, 7, 8 or 9.',
  'pin-missing': 'Write your PIN code.',
  'pin-wrong': 'A PIN code has six digits.',
}
