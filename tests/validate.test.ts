import test from 'node:test'
import assert from 'node:assert/strict'
import { asKind, checkMobile, checkName, checkPin, checkShop, checkSignup, normaliseMobile } from '../forms/validate.ts'

test('a mobile number is ten digits starting with 6, 7, 8 or 9', () => {
  assert.equal(normaliseMobile('9876543210'), '9876543210')
  assert.equal(normaliseMobile('5876543210'), null)
  assert.equal(normaliseMobile('987654321'), null)
  assert.equal(normaliseMobile('98765432101'), null)
})

test('spaces, dashes, +91 and a leading zero are how people write numbers, not mistakes', () => {
  assert.equal(normaliseMobile('98765 43210'), '9876543210')
  assert.equal(normaliseMobile('+91 98765-43210'), '9876543210')
  assert.equal(normaliseMobile('919876543210'), '9876543210')
  assert.equal(normaliseMobile('09876543210'), '9876543210')
  assert.equal(normaliseMobile(' (+91) 98765 43210 '), '9876543210')
})

test('a mobile number that is all letters, empty or too long is refused', () => {
  assert.equal(checkMobile(''), 'mobile-missing')
  assert.equal(checkMobile('abcdefghij'), 'mobile-wrong')
  assert.equal(checkMobile('98765'), 'mobile-wrong')
  assert.equal(checkMobile('98765 43210'), null)
})

test('a PIN code is six digits and does not start with zero', () => {
  assert.equal(checkPin('110001'), null)
  assert.equal(checkPin('1100'), 'pin-wrong')
  assert.equal(checkPin('010001'), 'pin-wrong')
  assert.equal(checkPin('11 00 01'), null)
  assert.equal(checkPin(''), 'pin-missing')
})

test('a name is anything but nothing', () => {
  assert.equal(checkName('Meera'), null)
  assert.equal(checkName('   '), 'name-missing')
  assert.equal(checkName('म'), null)
})

test('checking a whole slip returns clean values or the errors by field', () => {
  assert.deepEqual(checkSignup({ kind: 'home', name: ' Meera ', shop: '', mobile: '+91 98765 43210', pin: '110 001' }), {
    ok: true, values: { kind: 'home', name: 'Meera', shop: '', mobile: '9876543210', pin: '110001' },
  })
  assert.deepEqual(checkSignup({ kind: 'home', name: '', shop: '', mobile: '12', pin: '110001' }), {
    ok: false, errors: { name: 'name-missing', mobile: 'mobile-wrong' },
  })
})

test('a shop has to say what it is called, and a home is never asked', () => {
  assert.equal(checkShop('', 'shop'), 'shop-missing')
  assert.equal(checkShop('   ', 'shop'), 'shop-missing')
  assert.equal(checkShop('Gupta Stores', 'shop'), null)
  assert.equal(checkShop('', 'home'), null)
  assert.deepEqual(checkSignup({ kind: 'shop', name: 'Meera', shop: '', mobile: '9876543210', pin: '110001' }), {
    ok: false, errors: { shop: 'shop-missing' },
  })
  assert.deepEqual(checkSignup({ kind: 'shop', name: 'Meera', shop: ' Gupta Stores ', mobile: '9876543210', pin: '110001' }), {
    ok: true, values: { kind: 'shop', name: 'Meera', shop: 'Gupta Stores', mobile: '9876543210', pin: '110001' },
  })
})

test('a home slip never carries a shop name, whatever was left in the field', () => {
  const result = checkSignup({ kind: 'home', name: 'Meera', shop: 'Gupta Stores', mobile: '9876543210', pin: '110001' })
  assert.equal(result.ok && result.values.shop, '')
})

test('anything that is not plainly a shop is a home', () => {
  assert.equal(asKind('shop'), 'shop')
  for (const other of ['home', '', 'SHOP', 'shops', null, undefined, 7]) assert.equal(asKind(other), 'home')
})
