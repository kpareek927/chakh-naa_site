import assert from 'node:assert/strict'
import { test } from 'node:test'
import { whatsapp } from '../content/site.ts'
import { messages, whatsappLink } from '../content/whatsapp.ts'

/** What a wa.me address carries, read back the way WhatsApp reads it. */
function read(link: string) {
  const url = new URL(link)
  return { origin: url.origin, number: url.pathname.slice(1), text: url.searchParams.get('text'), keys: [...url.searchParams.keys()] }
}

test('the number is the one Diksha gave, written both ways', () => {
  assert.equal(whatsapp.digits, '919251211854')
  assert.match(whatsapp.digits, /^91\d{10}$/)
  // the number as it is shown is the same number, with a plus and spaces
  assert.equal(whatsapp.shown.replace(/[^\d]/g, ''), whatsapp.digits)
  assert.match(whatsapp.shown, /^\+91 \d{5} \d{5}$/)
})

test('a link opens WhatsApp on that number and carries the message whole', () => {
  for (const message of [messages.getIt, messages.stockIt, messages.flavour('Peri Peri')]) {
    const { origin, number, text, keys } = read(whatsappLink(message))
    assert.equal(origin, 'https://wa.me')
    assert.equal(number, whatsapp.digits)
    assert.equal(text, message)
    assert.deepEqual(keys, ['text'])
  }
})

test('a message with marks that mean something in an address still arrives as written', () => {
  const awkward = 'Two cans & a shelf? 50% off = no. #1 + “quotes” / पुदीना\nsecond line'
  assert.equal(read(whatsappLink(awkward)).text, awkward)
  // nothing but the one question mark and the one equals sign of the address is left unescaped
  const query = whatsappLink(awkward).split('?text=')[1]!
  assert.doesNotMatch(query, /[&?#=\s+]/)
})

test('every message names the brand, ends where the visitor carries on, and is short', () => {
  for (const message of [messages.getIt, messages.stockIt, messages.flavour('Pudina')]) {
    assert.match(message, /^Hi Chakh-Naa! /)
    assert.match(message, / is $| in $/)
    assert.ok(message.length <= 80, message)
  }
})

test('a flavour message names its flavour, and no message says anything about the visitor', () => {
  for (const name of ['Peri Peri', 'Pudina', 'Classic']) assert.match(messages.flavour(name), new RegExp(`the ${name} can`))
  for (const message of [messages.getIt, messages.stockIt, messages.flavour('Classic')]) {
    assert.doesNotMatch(message, /\d{3,}|@/)
  }
})
