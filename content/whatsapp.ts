// the full file name, so that the unit tests, which run on Node without a bundler, can follow it
import { whatsapp } from './site.ts'

/**
 * There is no form on the site. Get it and Stock it open WhatsApp on the number in `site.ts`, with a message
 * already written. The visitor can change the message, and nothing is sent until they press send in WhatsApp.
 *
 * Each message ends where the visitor carries on writing, so it ends in a space. None of them holds anything
 * about the visitor: the address is the same for everyone who presses the button.
 */
export const messages = {
  getIt: 'Hi Chakh-Naa! I want the bhujia that pours. My PIN code is ',
  flavour: (name: string) => `Hi Chakh-Naa! I'd like the ${name} can. My PIN code is `,
  stockIt: "Hi Chakh-Naa! I'd like to stock your cans. My shop is in ",
} as const

/** The address that opens WhatsApp on the site's number with `message` written in the box. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${whatsapp.digits}?text=${encodeURIComponent(message)}`
}
