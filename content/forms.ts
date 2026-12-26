import type { ErrorKey, Kind } from '@/forms/validate'
import type { Both } from './site'

/** The words on the sign-up slip. Labels are Hindi then English, and never disappear. */
export const signup = {
  title: { hi: 'पहले मैं', en: 'Me first' },
  intro: 'The cans are not out yet. Leave your number and we will tell you when they are.',
  /** Who the slip is for. A shop gets one more line to fill in, and the price list when there is one. */
  kind: {
    legend: { hi: 'किसके लिए', en: 'Who is it for' },
    home: { hi: 'घर', en: 'My table' },
    shop: { hi: 'दुकान', en: 'My shop' },
  } satisfies { legend: Both } & Record<Kind, Both>,
  fields: {
    name: { hi: 'नाम', en: 'Name' },
    shop: { hi: 'दुकान का नाम', en: 'Shop or firm' },
    mobile: { hi: 'व्हाट्सऐप नंबर', en: 'WhatsApp number' },
    pin: { hi: 'पिन कोड', en: 'PIN code' },
  },
  /** What the number is used for. Phone numbers are personal data: this sentence is the notice. */
  purpose: {
    home: 'We use your number only to tell you when the cans are out.',
    shop: 'We use your number only to send you the price list and to tell you when the cans are out.',
  } satisfies Record<Kind, string>,
  receipt: {
    stamp: { top: 'RECEIVED', mid: 'प्राप्त' },
    line: {
      home: 'We will message you on WhatsApp when the cans are out.',
      shop: 'We will message you on WhatsApp with the price list.',
    } satisfies Record<Kind, string>,
  },
  failed: 'It did not go through. Nothing you wrote is lost. Try again in a moment.',
  /** Shown in place of the fields where the site has no address to send a sign-up to. */
  closed: 'The cans are not out yet. Sign-ups open soon.',
  testOnly: 'Test only. Nothing was sent.',
} as const

/** An error note says what to fix, and starts with the Hindi for "again". */
export const again = 'फिर से.'
export const errors: Record<ErrorKey, string> = {
  'name-missing': 'Write your name.',
  'shop-missing': 'Write the name of your shop or firm.',
  'mobile-missing': 'Write your WhatsApp number.',
  'mobile-wrong': 'A mobile number has ten digits and starts with 6, 7, 8 or 9.',
  'pin-missing': 'Write your PIN code.',
  'pin-wrong': 'A PIN code has six digits.',
}
